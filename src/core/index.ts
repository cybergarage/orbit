// Copyright (c) 2026 The Orbit Authors
// SPDX-License-Identifier: Apache-2.0

export {AgentEventType} from './agent-events.js'
export type {
  AgentEvent,
  AgentEventHandler,
  AgentMessageCompletedEvent,
  AgentModelStartedEvent,
  AgentToolCompletedEvent,
  AgentToolStartedEvent,
  AgentToolUpdatedEvent,
} from './agent-events.js'
export {Agent} from './agent.js'
export type {AgentExecutionOptions, AgentInvokeOptions, AgentOptions, AgentTool} from './agent.js'
export {
  APP_NAME,
  configureApp,
  DOT_APP_DIR_NAME,
  ensureDir,
  getPaths,
  logsDir,
  sessionsDir,
  setAppName,
  SETTINGS_FILE_NAME,
} from './app.js'
export type {AppConfig} from './app.js'
export {guiSlashCommandHelpMessage, OrbitApplicationService} from './application.js'
export type {
  GuiPreferences,
  OrbitApplicationServiceOptions,
  RuntimeContextSource,
  RuntimeSettingsSource,
  RuntimeSnapshot,
  StartApplicationRunResult,
} from './application.js'
export {createMacKeychainCredentialStore} from './credentials/mac-keychain.js'
export type {MacKeychainCredentialStoreOptions} from './credentials/mac-keychain.js'
export {CredentialStoreError} from './credentials/store.js'
export type {CredentialStore, CredentialStoreErrorCode} from './credentials/store.js'
export {attachDiagnosticLogger, DiagnosticCapture, DiagnosticEventBus, DiagnosticLevel} from './diagnostics/index.js'
export type {
  DiagnosticContext,
  DiagnosticData,
  DiagnosticEvent,
  DiagnosticEventBusOptions,
  DiagnosticEventHandler,
  DiagnosticEventInput,
} from './diagnostics/index.js'
export {
  ContextOverflowError,
  IncompleteModelResponseError,
  InvalidConfigurationError,
  InvalidInputError,
  ModelAbortError,
  OperatorSequenceEmptyError,
  OrbitError,
  OrbitErrorCode,
} from './errors/index.js'
export type {OrbitErrorOptions} from './errors/index.js'
export {
  compareEvaluationReports,
  EVALUATION_FORMAT_LIMITS,
  evaluationClaimsDigest,
  evaluationDigest,
  inspectEvaluationEvidence,
  sealEvaluationReport,
  validateEvaluationPlan,
} from './evaluation/index.js'
export type {
  EvaluationAttempt,
  EvaluationCategory,
  EvaluationComparison,
  EvaluationDisposition,
  EvaluationEvidence,
  EvaluationImports,
  EvaluationInspection,
  EvaluationMeasurement,
  EvaluationMetric,
  EvaluationMetricSummary,
  EvaluationPlan,
  EvaluationReport,
  EvaluationReportPayload,
  EvaluationRow,
  EvaluationVariantSummary,
} from './evaluation/index.js'
export * from './execution/index.js'
export {DurableWorkStore} from './execution/scheduled-work.js'
export type {
  ScheduledRun,
  WorkAttempt,
  WorkClaim,
  WorkEnqueueOptions,
  WorkOccurrence,
  WorkSchedule,
  WorkState,
  WorkStatus,
} from './execution/scheduled-work.js'
export type {
  PreparedWorkspaceCommand,
  PreparedWorkspaceOperation,
  WorkspaceCommandAdapter,
  WorkspaceCommandOutcome,
  WorkspaceCommandProfile,
  WorkspaceExecutor,
} from './execution/workspace-executor.js'
export {runInteractiveSession} from './interactive.js'
export type {
  InteractiveAgentClass,
  InteractiveSessionOptions,
  InteractiveState,
  ModelCommandResult,
} from './interactive.js'
export {createCompositeLogger, createLogger, createNoopLogger} from './logger/index.js'
export type {LogFields, Logger, LoggerBindings, LoggerOptions, LogLevel, LogMethod, LogValue} from './logger/index.js'
export {
  FileSessionLogStore,
  getLogContext,
  LogCategory,
  LogEventType,
  LogOutcome,
  MemorySessionLogStore,
  runWithLogContext,
  StoreSessionLoggerFactory,
} from './logs/index.js'
export type {
  FileSessionLogStoreOptions,
  LegacyLogRecord,
  LogCorrelation,
  LogPage,
  LogQuery,
  LogRecord,
  LogRecordHandler,
  LogStoreHealth,
  LogUsage,
  MemorySessionLogStoreOptions,
  SessionLoggerFactory,
  SessionLogStore,
  SessionLogStoreOptions,
  StoreSessionLoggerFactoryOptions,
} from './logs/index.js'
export {executeInitialization, planInitialization} from './maintenance/initialization.js'
export type {
  InitializationConsent,
  InitializationMode,
  InitializationPlan,
  InitializationProfile,
  InitializationTarget,
} from './maintenance/initialization.js'
export {createMcpClient, createMcpToolManager, createMcpTransport, mcpToolName} from './mcp.js'
export type {
  McpClient,
  McpClientFactory,
  McpToolDefinition,
  McpToolManager,
  McpToolManagerFactoryOptions,
  McpToolManagerOptions,
  McpTransportFactory,
} from './mcp.js'
export {Message, MessageType, UserMessage} from './message/index.js'
export type {MessageOptions, MessagePayload} from './message/index.js'
export {PrometheusOperationalMetrics} from './metrics.js'
export type {OperationalMetrics} from './metrics.js'
export {ModelCatalog} from './model-catalog.js'
export type {
  CatalogModel,
  CatalogProvider,
  CodingProvider,
  ModelCatalogOptions,
  ModelCatalogSnapshot,
} from './model-catalog.js'
export {ModelGateway, modelGatewayRoutes} from './model-gateway.js'
export type {ModelGatewayOptions} from './model-gateway.js'
export {createAppleMemoryChannel} from './models/adapters/apple-memory-ipc.js'
export type {
  AppleMemoryChannel,
  AppleMemoryChannelFactory,
  AppleMemoryFrame,
} from './models/adapters/apple-memory-ipc.js'
export {AppleProjectMemoryAgent} from './models/adapters/apple-memory.js'
export type {AppleProjectMemoryOptions} from './models/adapters/apple-memory.js'
export {AppleFoundationModelsAgent, AppleHelperClient} from './models/adapters/apple.js'
export type {AppleAvailability, AppleFoundationModelsOptions, AppleHelperTransport} from './models/adapters/apple.js'
export {canIncludeModelTools, resolveModelCapabilities} from './models/capabilities.js'
export type {
  ModelCapabilities,
  ModelCapabilityOptions,
  ModelCapabilitySupport,
  ResolvedModelCapabilities,
} from './models/capabilities.js'
export {resolveModelContextCapacity} from './models/context-capacity.js'
export type {ModelContextCapacity, ModelContextInfo, ModelContextOptions} from './models/context-capacity.js'
export {DEFAULT_MODELS, getModel, getModelRegistry, ModelRegistry, registerModelProvider} from './models/factory.js'
export type {ModelProviderRegistration} from './models/factory.js'
export type {
  Model,
  ModelAssistantPayload,
  ModelInvokeOptions,
  ModelOutputPart,
  ModelResponseMetadata,
  ModelTokenUsage,
  ModelToolCall,
  ModelToolCallPayload,
  ModelToolResultPayload,
} from './models/model.js'
export type {PreparedModelInvocation} from './models/model.js'
export type {Prompt} from './models/prompt.js'
export {splitSystemPrompt} from './models/prompt.js'
export type {Provider, ProviderName} from './models/provider.js'
export {createProvider, getProvider, getProviderNames, isProvider, isProviderName} from './models/provider.js'
export {getRoles, Role} from './models/role.js'
export {PLUGIN_MCP_SCHEMA, PLUGIN_SCHEMA, PluginCatalog} from './plugins/index.js'
export type {
  LoadedPlugins,
  PluginDiagnostic,
  PluginInspection,
  PluginInstance,
  PluginManifest,
} from './plugins/index.js'
export {inspectGraphRun} from './processor/graph-inspection.js'
export type {GraphInspection, GraphTranscriptEvidence} from './processor/graph-inspection.js'
export {CompiledProcessorGraph, compileProcessorGraph, DEFAULT_GRAPH_PROFILE} from './processor/index.js'
export type {
  GraphAdapter,
  GraphDefinition,
  GraphDescriptor,
  GraphJSON,
  GraphNode,
  GraphProfile,
  GraphSnapshot,
  GraphValue,
} from './processor/index.js'
export {OperatorSequence, ProcessorRegistry} from './processor/index.js'

export {OperatorType} from './processor/index.js'

export type {
  Operator,
  OperatorInput,
  OperatorOptions,
  OperatorOutput,
  Processor,
  ProcessorInput,
  ProcessorOptions,
  ProcessorOutput,
  ProcessorType,
} from './processor/index.js'
export * from './projects/index.js'

export * from './selection/index.js'
export {createModelContextPolicy} from './session/context-policy.js'
export {
  createSessionInformation,
  encodeSessionEntry,
  formatSessionInformation,
  parseSessionFile,
  Session,
  SESSION_FORMAT_VERSION,
  SessionContextBuilder,
  SessionDeletionService,
  sessionDisplayName,
  SessionEntryType,
  sessionFilePath,
  SessionHeader,
  SessionRecorder,
  SessionRepository,
  TurnPhase,
} from './session/index.js'

export type {
  AppendMessageOptions,
  CreateSessionOptions,
  FindLatestSessionOptions,
  ParsedSessionFile,
  PersistedMessage,
  RecordTurnContextOptions,
  RecordTurnEventOptions,
  SessionEntry,
  SessionError,
  SessionHeaderEntry,
  SessionHeaderOptions,
  SessionInformation,
  SessionInformationOverrides,
  SessionListError,
  SessionListOptions,
  SessionListResult,
  SessionMessageEntry,
  SessionMetadata,
  SessionModelContext,
  SessionOptions,
  SessionRenameOptions,
  SessionRepositoryOptions,
  SessionStatus,
  SessionSummary,
  SessionThreadCloser,
  SessionTitle,
  SessionTurnContextEntry,
  SessionTurnEventEntry,
} from './session/index.js'
export {
  coordinationPaths,
  initializeSessionStorage,
  inspectRestartCommandResult,
  inspectRestartRun,
  inspectSessionStorage,
  isSessionLocked,
  recoverSessionWriter,
  resumeSessionStorage,
  retrySessionCleanup,
  verifyRestartCommandApproval,
} from './session/index.js'

export type {
  OfflineStorageConditions,
  RegistrationResumeOptions,
  RestartCommandApprovalBinding,
  RestartCommandResultInspection,
  RestartRunInspection,
  SessionScope,
  SessionWriterLease,
  StorageRegistrationInspection,
} from './session/index.js'

export {
  ContextBudgetError,
  estimateJSONRequest,
  migrateSessionTranscript,
  validateContextProfile,
} from './session/index.js'
export type {
  ContextPolicy,
  ContextPreparationEvent,
  ContextProfile,
  ContextSummary,
  RequestEstimate,
  RequestEstimator,
  SessionCompactionEntry,
  SummaryFact,
  SummaryTest,
} from './session/index.js'

export {
  DEFAULT_PROJECTION_LIMITS,
  inspectTranscriptMigration,
  migrateSessionTranscriptV3,
  parseInterruptionPolicy,
  VerifiedContextError,
} from './session/index.js'

export type {ContextProjectionEntry, InterruptionPolicy} from './session/index.js'
export type {TranscriptMigrationInspection} from './session/index.js'

export {modelSelectionSchema} from './session/model-selection.js'
export type {ModelSelection} from './session/model-selection.js'

export {
  loadWorkspaceSettings,
  loadWorkspaceSettingsSync,
  loadWorkspaceSettingsWithSources,
  loadWorkspaceSettingsWithSourcesSync,
  mergeWorkspaceSettings,
} from './settings.js'
export type {
  McpServerSettings,
  McpSettings,
  ProviderConnectionSettings,
  ProviderSettings,
  ResolvedWorkspaceSettings,
  ToolSettings,
  WorkspaceSettings,
  WorkspaceSettingsSource,
} from './settings.js'

export * from './skills/index.js'
export {State} from './state.js'

export {serializeMessage, ThreadEventType, ThreadManager, ThreadStatus} from './thread.js'
export type {
  CreateThreadOptions,
  ThreadAgent,
  ThreadAgentFactory,
  ThreadError,
  ThreadEvent,
  ThreadEventHandler,
  ThreadManagerOptions,
  ThreadMessage,
  ThreadMessageCompletedEvent,
  ThreadModelStartedEvent,
  ThreadRunCancelledEvent,
  ThreadRunCompletedEvent,
  ThreadRunFailedEvent,
  ThreadRunHandle,
  ThreadRunOptions,
  ThreadRunStartedEvent,
  ThreadSnapshot,
  ThreadToolCompletedEvent,
  ThreadToolStartedEvent,
  ThreadToolUpdatedEvent,
} from './thread.js'
export {GptTokenizer} from './tokenizer/index.js'
export type {Tokenizer} from './tokenizer/index.js'
export {
  BuiltinToolName,
  createBashTool,
  createBuiltinTools,
  createEditTool,
  createGlobTool,
  createGrepTool,
  createListTool,
  createReadTool,
  createWriteTool,
  getBuiltinToolNames,
  tool,
  Tool,
  ToolProfile,
  ToolRegistry,
  ToolRuntime,
  ToolSnapshot,
} from './tools/index.js'
export type {
  BashToolInput,
  BuiltinToolSelection,
  EditToolInput,
  GlobToolInput,
  GrepToolInput,
  JsonSchema,
  ListToolInput,
  ModelToolSpec,
  ReadToolInput,
  ToolConfig,
  ToolContent,
  ToolContext,
  ToolDefinition,
  ToolExecutionContext,
  ToolExecutionResult,
  ToolHandler,
  ToolInput,
  ToolInputCodec,
  ToolOptions,
  ToolOutput,
  ToolProfileName,
  ToolResult,
  ToolScheduling,
  ToolSource,
  WriteToolInput,
} from './tools/index.js'

export {LocalWorkspaceLocator} from './workspace.js'
export type {LocalWorkspaceLocatorOptions, WorkspaceLocator} from './workspace.js'
