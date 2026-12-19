// Copyright (c) 2026 The Orbit Authors
// SPDX-License-Identifier: Apache-2.0

import type {
  ChatCompletionMessage,
  ChatCompletionMessageFunctionToolCall,
  ChatCompletionMessageParam,
  ChatCompletionMessageToolCall,
  ChatCompletionTool,
} from 'openai/resources/chat/completions'

import {performance} from 'node:perf_hooks'
import {OpenAI} from 'openai'

import type {Message} from '../../message/index.js'
import type {ModelCapabilities, ModelCapabilityOptions} from '../capabilities.js'
import type {ModelContextInfo} from '../context-capacity.js'
import type {
  Model,
  ModelInvokeOptions,
  ModelOutputPart,
  ModelResponseMetadata,
  ModelToolCall,
  PreparedModelInvocation,
} from '../model.js'
import type {Provider, ProviderName} from '../provider.js'

import {ContextOverflowError} from '../../errors/index.js'
import {Message as CoreMessage, MessageType} from '../../message/index.js'
import {formatOperatorName, OperatorType} from '../../processor/index.js'
import {unknownModelCapabilities} from '../capabilities.js'
import {metadataRecord} from '../context-capacity.js'
import {emitModelFailure, emitModelRequest, emitModelResponse} from '../diagnostics.js'
import {freezeModelRequest} from '../prepared.js'
import {redactProviderAuthenticationError} from '../provider-errors.js'
import {openAIChatReasoningOptions, supportsOpenAIChatTools} from './openai-capabilities.js'
import {openAIContextInfo} from './openai-context.js'
import {nativeCapabilityRoute} from './provider-capabilities.js'
import {getToolCalls, getToolResult, stringifyToolResult} from './tools.js'

export interface OpenAIAgentOptions {
  client?: Partial<Pick<OpenAI, 'baseURL'>> & Pick<OpenAI, 'chat'>
}

export class OpenAIAgent implements Model {
  private client: (Partial<Pick<OpenAI, 'baseURL'>> & Pick<OpenAI, 'chat'>) | undefined
  private readonly hasInjectedClient: boolean

  constructor(
    private readonly model: string,
    private readonly provider: Provider,
    options: OpenAIAgentOptions = {},
  ) {
    this.client = options.client
    this.hasInjectedClient = options.client !== undefined
  }

  async getCapabilities(options: ModelCapabilityOptions = {}): Promise<ModelCapabilities> {
    options.signal?.throwIfAborted()
    const native = nativeCapabilityRoute({
      client: this.client,
      environment: process.env.OPENAI_BASE_URL,
      host: this.provider.getHost(),
      injected: this.hasInjectedClient,
      nativeURL: 'https://api.openai.com/v1',
    })
    return native && supportsOpenAIChatTools(this.model)
      ? {source: 'catalog', tools: 'supported'}
      : unknownModelCapabilities()
  }

  async getContextInfo(): Promise<ModelContextInfo> {
    return openAIContextInfo(this.model, this.provider.getContextWindow?.() ?? null)
  }

  getModel(): string {
    return this.model
  }

  getName(suffix?: string): string {
    return formatOperatorName(OperatorType.Model, suffix)
  }

  getProvider(): ProviderName {
    return this.provider.getName()
  }

  async invoke(messages: Message[], options?: Partial<ModelInvokeOptions>): Promise<Message> {
    return this.prepare(messages, options).invoke()
  }

  // Request mapping and optional provider metadata are kept together at the adapter boundary.

  prepare(messages: Message[], options?: Partial<ModelInvokeOptions>): PreparedModelInvocation {
    const request = freezeModelRequest(
      {
        messages: messages.map((message) => toOpenAIMessage(message)),
        model: this.model,
        ...openAIChatReasoningOptions(this.model),
        // Provider wire field.
        // eslint-disable-next-line camelcase
        ...(options?.responseFormat === 'json' ? {response_format: {type: 'json_object' as const}} : {}),
        // Provider wire field.
        // eslint-disable-next-line camelcase
        ...(options?.maxOutputTokens === undefined ? {} : {max_completion_tokens: options.maxOutputTokens}),
        ...(options?.tools && options.tools.length > 0 ? {tools: options.tools.map((tool) => toOpenAITool(tool))} : {}),
      },
      options?.maxOutputTokens,
    )
    return {
      invoke: async () => {
        emitModelRequest(
          options,
          {
            messageCount: request.messages.length,
            model: this.model,
            provider: this.getProvider(),
            toolCount: options?.tools?.length ?? 0,
          },
          request,
        )
        const startedAt = performance.now()
        let response
        try {
          response = await this.getClient().chat.completions.create(request, {signal: options?.signal})
        } catch (error) {
          const failure = redactProviderAuthenticationError(error, this.getProvider())
          emitModelFailure(
            options,
            {durationMs: performance.now() - startedAt, model: this.model, provider: this.getProvider()},
            failure,
          )
          const details = metadataRecord(error)
          if (details.status === 400 && details.code === 'context_length_exceeded')
            throw new ContextOverflowError('OpenAI context window exceeded', {cause: error})
          throw failure
        }

        const choice = response.choices[0]
        if (choice === undefined) throw new Error('OpenAI returned a chat completion without choices.')
        const {message} = choice
        const toolCalls =
          message.tool_calls
            ?.filter((toolCall) => isOpenAIFunctionToolCall(toolCall))
            .map((toolCall) => toOpenAIModelToolCall(toolCall)) ?? []
        const content = message.content || message.refusal || message.audio?.transcript || ''
        const parts = toOpenAIOutputParts(message, toolCalls)
        const metadata: ModelResponseMetadata = {
          durationMs: performance.now() - startedAt,
          model: response.model,
          provider: this.getProvider(),
          responseId: response.id,
          stopReason: choice.finish_reason,
          ...(response.usage === undefined
            ? {}
            : {
                usage: {
                  ...(response.usage.prompt_tokens_details?.cached_tokens === undefined
                    ? {}
                    : {cachedInputTokens: response.usage.prompt_tokens_details.cached_tokens}),
                  inputTokens: response.usage.prompt_tokens,
                  outputTokens: response.usage.completion_tokens,
                  ...(response.usage.completion_tokens_details?.reasoning_tokens === undefined
                    ? {}
                    : {reasoningTokens: response.usage.completion_tokens_details.reasoning_tokens}),
                  totalTokens: response.usage.total_tokens,
                },
              }),
        }
        emitModelResponse(options, {content, metadata, response, toolCalls})

        return new CoreMessage(MessageType.Assistant, {
          content,
          payload: {
            ...(parts.length > 0 ? {parts} : {}),
            response: metadata,
            ...(toolCalls.length > 0 ? {toolCalls} : {}),
          },
        })
      },
      request,
    }
  }

  private getClient(): Pick<OpenAI, 'chat'> {
    this.client ??= new OpenAI({...createOpenAIOptions(this.provider), logLevel: 'off', maxRetries: 0})
    return this.client
  }
}

export function createOpenAIOptions(provider: Provider): ConstructorParameters<typeof OpenAI>[0] {
  const apiKey = provider.getAPIKey()
  return apiKey === undefined ? {} : {apiKey}
}

export function toOpenAIMessage(message: Message): ChatCompletionMessageParam {
  const toolResult = getToolResult(message)
  if (message.type === MessageType.Tool && toolResult !== undefined) {
    return {
      content: stringifyToolResult(toolResult),
      role: 'tool',
      // OpenAI's SDK expects snake_case for this field.
      // eslint-disable-next-line camelcase
      tool_call_id: toolResult.toolCallId,
    }
  }

  const toolCalls = getToolCalls(message)
  if (toolCalls.length > 0) {
    return {
      content: message.content || null,
      role: 'assistant',
      // OpenAI's SDK expects snake_case for this field.
      // eslint-disable-next-line camelcase
      tool_calls: toolCalls.map((toolCall) => toOpenAIToolCall(toolCall)),
    }
  }

  return {
    content: message.content,
    role: message.role,
  } as ChatCompletionMessageParam
}

function toOpenAIOutputParts(message: ChatCompletionMessage, toolCalls: ModelToolCall[]): ModelOutputPart[] {
  const parts: ModelOutputPart[] = []
  if (message.content !== null && message.content.length > 0) parts.push({text: message.content, type: 'text'})
  if (message.refusal !== null && message.refusal.length > 0) parts.push({text: message.refusal, type: 'refusal'})
  if (message.audio !== null && message.audio !== undefined) {
    parts.push({
      data: message.audio.data,
      id: message.audio.id,
      transcript: message.audio.transcript,
      type: 'audio',
    })
  }

  for (const annotation of message.annotations ?? []) {
    parts.push({
      endIndex: annotation.url_citation.end_index,
      startIndex: annotation.url_citation.start_index,
      title: annotation.url_citation.title,
      type: 'citation',
      url: annotation.url_citation.url,
    })
  }

  parts.push(...toolCalls.map((toolCall): ModelOutputPart => ({toolCall, type: 'tool-call'})))
  return parts
}

export function toOpenAITool(tool: NonNullable<ModelInvokeOptions['tools']>[number]): ChatCompletionTool {
  return {
    function: {
      description: tool.description,
      name: tool.name,
      parameters: tool.inputSchema,
    },
    type: 'function',
  }
}

function toOpenAIToolCall(toolCall: ModelToolCall): ChatCompletionMessageToolCall {
  return {
    function: {
      arguments: JSON.stringify(toolCall.input),
      name: toolCall.name,
    },
    id: toolCall.id,
    type: 'function',
  }
}

export function toOpenAIModelToolCall(toolCall: ChatCompletionMessageFunctionToolCall): ModelToolCall {
  return {
    id: toolCall.id,
    input: parseToolArguments(toolCall.function.arguments),
    name: toolCall.function.name,
  }
}

function isOpenAIFunctionToolCall(
  toolCall: ChatCompletionMessageToolCall,
): toolCall is ChatCompletionMessageFunctionToolCall {
  return toolCall.type === 'function'
}

function parseToolArguments(argumentsText: string): unknown {
  try {
    return JSON.parse(argumentsText)
  } catch {
    return argumentsText
  }
}
