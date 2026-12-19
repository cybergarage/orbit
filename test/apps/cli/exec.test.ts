// Copyright (c) 2026 The Orbit Authors
// SPDX-License-Identifier: Apache-2.0

import {expect} from 'chai'

import type {AgentOptions, Model} from '../../../src/core/models/index.js'

import {runExecCommand} from '../../../src/apps/cli/exec.js'
import {resolveAgentOptions, resolveWorkspaceAgentOptions} from '../../../src/core/chat.js'
import {Agent, Message, MessageType, OperatorType, Role} from '../../../src/core/models/index.js'

describe('runExecCommand', () => {
  it('carries verified context settings into a v3 CLI Run and closes it', async () => {
    let observedVersion: number | undefined
    let preparations = 0
    class VerifiedAgent extends Agent {
      constructor(options: AgentOptions = {}) {
        super({
          ...options,
          deps: {
            createModel: () => ({
              getModel: () => 'fixed',
              getName: () => 'fixed',
              getProvider: () => 'ollama',
              async invoke() {
                throw new Error('No legacy invocation')
              },
              prepare() {
                preparations++
                return {invoke: async () => new Message(MessageType.Assistant, {content: 'verified CLI'}), request: {}}
              },
            }),
          },
          toolProfile: 'none',
        })
        observedVersion = this.state.getSession().formatVersion
      }
    }
    const response = await runExecCommand({prompt: 'hello'}, undefined, '/tmp/orbit-fixed-cli', {
      agentClass: VerifiedAgent,
      contextLoader: async () => [],
      ollamaModelSelector: async () => 'fixed',
      settingsLoader: async () => ({
        interruptionPolicy: {mode: 'verified-not-dispatched', revision: 1},
        model: 'fixed',
        provider: 'ollama',
      }),
    })
    expect(response).equal('verified CLI')
    expect(observedVersion).equal(3)
    expect(preparations).equal(1)
  })

  it('builds a system and user message and passes them to model.invoke', async () => {
    const calls: {messages: Message[]; options?: AgentOptions}[] = []

    class TestAgent extends Agent {
      constructor(options: AgentOptions = {}) {
        super({
          ...options,
          deps: {
            createModel: (): Model => ({
              getModel() {
                return options.model?.name ?? ''
              },
              getName() {
                return OperatorType.Model
              },
              getProvider() {
                return options.model?.provider ?? 'ollama'
              },
              async invoke(messages) {
                calls.push({messages, options})
                return new Message(MessageType.Assistant, {content: 'mocked response'})
              },
            }),
          },
        })
      }
    }

    const response = await runExecCommand(
      {lang: 'ja', model: 'test-model', prompt: 'hello', provider: 'ollama'},
      undefined,
      '/tmp/workspace',
      {
        agentClass: TestAgent,
        contextLoader: async () => [
          {content: 'Workspace instructions', source: {kind: 'none'} as const},
          {content: 'Project instructions', source: {kind: 'none'} as const},
        ],
        ollamaModelSelector: async () => 'test-model',
      },
    )

    expect(response).to.equal('mocked response')
    expect(
      calls.map((call) => ({
        messages: call.messages.map((message) => ({content: message.content, role: message.role})),
        options: formatAgentOptions(call.options),
      })),
    ).to.deep.equal([
      {
        messages: [
          {
            content: 'Workspace instructions',
            role: Role.System,
          },
          {
            content: 'Project instructions',
            role: Role.System,
          },
          {content: 'hello', role: Role.User},
        ],
        options: {
          cwd: '/tmp/workspace',
          defaultToolProfile: 'coding',
          messages: [
            {
              content: 'Workspace instructions',
              role: Role.System,
            },
            {
              content: 'Project instructions',
              role: Role.System,
            },
          ],
          model: {
            name: 'test-model',
            provider: 'ollama',
          },
          settings: {
            model: 'test-model',
            provider: 'ollama',
          },
        },
      },
    ])
  })

  it('uses workspace provider and model when CLI values are omitted', async () => {
    const calls: {options?: AgentOptions}[] = []

    class TestAgent extends Agent {
      constructor(options: AgentOptions = {}) {
        super({
          ...options,
          deps: {
            createModel: (): Model => ({
              getModel() {
                return options.model?.name ?? ''
              },
              getName() {
                return OperatorType.Model
              },
              getProvider() {
                return options.model?.provider ?? 'ollama'
              },
              async invoke() {
                calls.push({options})
                return new Message(MessageType.Assistant, {content: 'ok'})
              },
            }),
          },
        })
      }
    }

    await runExecCommand({prompt: 'hello'}, undefined, '/tmp/workspace', {
      agentClass: TestAgent,
      contextLoader: async () => [{content: '', source: {kind: 'none'} as const}],
      settingsLoader: async () => ({model: 'claude-sonnet', provider: 'anthropic'}),
    })

    expect(calls.map((call) => ({options: formatAgentOptions(call.options)}))).to.deep.equal([
      {
        options: {
          cwd: '/tmp/workspace',
          defaultToolProfile: 'coding',
          messages: [],
          model: {
            name: 'claude-sonnet',
            provider: 'anthropic',
          },
          settings: {
            model: 'claude-sonnet',
            provider: 'anthropic',
          },
        },
      },
    ])
  })

  it('defaults to GPT-6 Luna only when OpenAI has no explicit model', () => {
    expect(resolveAgentOptions({provider: 'openai'}).model).equals('gpt-6-luna')
    expect(resolveAgentOptions({}, {model: 'gpt-4o', provider: 'openai'}).model).equals('gpt-4o')
  })

  it('keeps CLI provider and model ahead of workspace settings', () => {
    expect(
      resolveAgentOptions({model: 'cli-model', provider: 'openai'}, {model: 'workspace-model', provider: 'ollama'}),
    ).to.deep.equal({
      lang: undefined,
      model: 'cli-model',
      provider: 'openai',
      settings: {
        model: 'cli-model',
        provider: 'openai',
      },
    })
  })

  it('keeps CLI provider settings ahead of workspace settings', () => {
    expect(
      resolveAgentOptions(
        {model: 'qwen3:latest', settings: {providers: {openai: {apiKeyEnv: 'CLI_OPENAI_KEY'}}}},
        {providers: {openai: {apiKeyEnv: 'WORKSPACE_OPENAI_KEY'}}},
      ).settings,
    ).to.deep.equal({
      model: 'qwen3:latest',
      provider: 'ollama',
      providers: {
        openai: {apiKeyEnv: 'CLI_OPENAI_KEY'},
      },
    })
  })

  it('discovers an installed Ollama model when startup settings omit the model', async () => {
    const calls: Array<Record<string, unknown>> = []

    const resolved = await resolveWorkspaceAgentOptions(
      {},
      '/tmp/workspace',
      async () => ({provider: 'ollama', providers: {ollama: {host: 'http://ollama.test'}}}),
      async (provider, options) => {
        calls.push({host: provider.getHost(), options})
        return 'qwen3:latest'
      },
    )

    expect(resolved).to.deep.equal({
      lang: undefined,
      model: 'qwen3:latest',
      provider: 'ollama',
      settings: {
        model: 'qwen3:latest',
        provider: 'ollama',
        providers: {ollama: {host: 'http://ollama.test'}},
      },
    })
    expect(calls).to.deep.equal([
      {
        host: 'http://ollama.test',
        options: {},
      },
    ])
  })

  it('requires an Ollama model in synchronous option resolution', () => {
    expect(() => resolveAgentOptions({provider: 'ollama'})).to.throw('No model specified for provider: ollama')
  })
})

function formatAgentOptions(options?: AgentOptions): Record<string, unknown> | undefined {
  if (options === undefined) {
    return undefined
  }

  const rest = {...options}
  expect(options.execution?.policy?.profile).to.equal('workspace-confirm')
  expect(options.execution?.responderScope).to.equal('local-cli')
  expect(options.execution?.onApproval).to.be.a('function')
  delete rest.execution
  delete rest.logger
  return {
    ...rest,
    messages: options.messages?.map((message) => ({content: message.content, role: message.role})),
  }
}
