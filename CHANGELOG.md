# Changelog

## Unreleased

- Default to GPT-6 Luna when OpenAI is selected without a model. Use
  non-reasoning Chat Completions mode for Luna function calling. Explicit
  selections, existing sessions, and non-OpenAI defaults are unchanged.

## 0.9.4-next.3 — Prerelease candidate

- Export `inspectRestartCommandResult` to distinguish a matched restart
  approval from the matching successful result already recorded by Core.
- Keep the existing pending-only approval API and writer protection unchanged.
  This diagnostic neither validates executor effects nor authorizes replay.
- Target the npm `next` channel only. Keep `latest` on stable 0.9.3.

## 0.9.4-next.2 — Prerelease candidate

- Export `verifyRestartCommandApproval` to match a host receipt's binding
  against a pending command and its explicit approval in the original Core journal.
- The match is read-only. It neither verifies executor effects nor unlocks
  the session or permits replay.
- Target the npm `next` channel only. Keep `latest` on stable 0.9.3.

## 0.9.4-next.1 — Prerelease

- Export `inspectRestartRun(scope, runId)` so trusted hosts can inspect
  exact-run interruption evidence for a registered storage pair without
  mutating storage or acquiring writer access.
- Diagnostic evidence does not authorize replay, recovery, or clearing any
  retained coordination guard.
- Target the npm `next` channel only. Keep `latest` on stable 0.9.3.

## 0.9.4-next.0 — Prerelease

- Prepare an exact npm dependency for Orbit App's Project memory and managed
  workspace integration. The Core APIs for hosted command approval remain
  opt-in; this candidate does not enable those commands in Orbit App.
- Target the npm `next` channel only. Keep `latest` on stable 0.9.3.

## 0.9.3 — 2026-10-17

Published as the v0.9.3 GitHub release and to npm.

### Added

- Export `planInitialization`, `executeInitialization` and their public types
  for trusted hosts. Preview exact target paths, counts and retained scope without
  returning settings values or conversation contents.
- Add `orbit initialize settings|data|all` and embedded GUI Settings →
  Initialization. Both use the same default profile, including GUI scheduled work.
  Require selected settings sources, explicit permanent confirmation, offline
  declarations and fresh target identity checks. GUI shutdown drains admitted
  work and closes runtime resources before its separately confirmed final plan.
- Validate the initialization API and its declarations from an independently
  installed package, using only newly synthesized temporary data.

### Changed

- Replace the embedded GUI Details control with an accessible Logs icon and
  retain the More icon menu. Align header typography, conversation background
  and divider; refine Logs pane typography, colors, spacing, wrapping and bounded
  scrolling. Preserve conversation information, limits, Skills and Project memory.
- Add scoped light/dark colors for the header, conversation surface and Logs
  pane. This is not a whole-application dark theme.

### Upgrade notes

- This compatible 0.9.x update adds an opt-in public maintenance capability.
  Existing `orbit storage reset` semantics and storage formats remain unchanged.
  An upgrade never authorizes initialization or mixed-version writers.
- Initialization is permanent, non-atomic deletion with no backup or OS Trash.
  Stop all writers and restarters, maintain exclusive control, and review partial
  failures before retrying. Working files, shared skills/context, plugin data,
  environment credentials, Docker and Ollama are retained. See
  [Initialization](docs/initialization.md) for scope and ownership constraints.
- The release consumer example pinned 0.9.3 for independent tarball validation.

## 0.9.2 — 2026-10-16

Published to npm and as the v0.9.2 GitHub release.

### Fixed

- Keep coordination guard and owner creation descriptors open until identity
  verification and unlink complete. This prevents false identity-change failures
  on bind mounts that change path inode identity after the last handle closes.
- Release owned descriptors on acquisition, cleanup and transcript-maintenance
  failures while retaining uncertain or replaced coordination evidence. Device,
  inode, file type, link count and owner-token checks remain enforced.

### Upgrade notes

- This patch does not change storage formats or migrate existing data. Stop all
  writers before upgrading; mixed-version writers remain unsupported.
- Existing retained guards are not removed automatically. If a previous failure
  left coordination evidence, inspect it under the documented offline recovery
  conditions rather than deleting guards or weakening identity checks.
- The release consumer example pinned `@cybergarage/orbit@0.9.2`. Orbit App
  adoption remains a separate dependency update.

## 0.9.1 — 2026-10-15

Published to npm and as the v0.9.1 GitHub release.

### Added

- Add Project deletion and persistent Session archive, plus CLI commands for
  Project and Session lifecycle operations.
- Add revisioned Project and Session display names through the public library,
  CLI and embedded GUI. Rename retries are bound to operation IDs and expected
  revisions; names do not replace durable IDs or rewrite conversation history.
- Add Home, Scheduled and Settings workspaces to the embedded GUI, including
  opt-in local scheduling and the existing core scheduling controls.

### Fixed

- Align the embedded GUI with the approved conversation layout. Group Session
  information, model/context, next-run limits and Skills, and logs in a shared
  Details panel that docks on wide windows and overlays compact windows.
- Present operation approvals in a native modal dialog. Preserve pending
  approval on dismissal, prevent duplicate or expired decisions, contain
  keyboard focus and keep important Run states visible with Details closed.

### Upgrade notes

- Version 0.9.1 is published with the Project/Session lifecycle and display-name
  APIs. Applications should pin their exact dependency and validate upgrades.
- Session `title` and `titleRevision` metadata and the rename APIs are included
  in this source version. Hosts should refresh stale revisions and retry only
  the same operation payload after an uncertain response.
- Existing 0.9.0 publication records remain historical. Stop writers and follow
  the documented storage maintenance procedure when changing runtime versions;
  a package upgrade does not authorize mixed-version writers.

## 0.9.0 — 2026-10-14

Source release for the current application-development runtime. GitHub
release creation and npm publication are separate steps.

### Added

- Add public `DurableWorkStore` and scheduling types for single-owner local
  hosts. Persist schedules, occurrences, stable request IDs, attempts, approvals,
  cancellation and results. Interrupted read work can return to the queue;
  uncertain opaque effects require explicit reconciliation. See
  [Durable scheduled work](docs/scheduled-work.md).
- Add the optional `apple` provider, `AppleFoundationModelsAgent` and
  `AppleHelperClient`, with a separately compiled Swift helper included in the
  package. Support local text generation and alternating text turns on eligible
  Macs; tools, streaming and structured generation remain unsupported. See
  [Apple Foundation Models](docs/apple-foundation-models.md).
- Add Orbit branding and links to the Orbit App and Orbit Nest projects.

### Fixed

- Support Windows storage registration, writer coordination, migration and
  managed execution with explicit file-flush acknowledgements. Use writable
  file handles for synchronization and preserve native realpath identity,
  including expanded Windows short paths. Explicit unsupported directory-sync
  guarantees still fail; errors are not silently ignored. See
  [Platform acknowledgement](docs/session-storage.md#platform-acknowledgement).

### Upgrade notes

- Pin application dependencies to `@cybergarage/orbit@0.9.0` and retain the
  application lockfile. The consumer example now targets this version.
- Existing v0.8.1 execution APIs remain available. This release does not add a
  Session or execution-journal format migration. Existing or interrupted data
  still requires the applicable [storage maintenance](docs/session-storage.md)
  procedure before changing writers.
- Windows defaults to `file-sync`; Linux and macOS retain
  `file-and-directory-sync`. Hosts requiring the stronger level must request it
  explicitly and handle rejection on unsupported platforms. File-only
  acknowledgement does not establish namespace durability across power loss.
- Scheduling supplies host storage primitives, not a background daemon or
  calendar/timezone recurrence. Apple model use requires explicit native setup
  and a text-only configuration; other provider installations remain portable.

### Validation scope

Deterministic tests and an independently installed package consumer validate the
runtime and distribution surface. Live-provider quality, deployment recovery
and physical power-loss behavior require separate qualification. The existing
stale-lock reclamation race remains documented in
[Development](docs/development.md#tests-and-validation).

## 0.8.1 — 2026-10-02

Source release with compatible public execution APIs. npm publication remains
a separate step.

### Added

- Add public `OperationExecutor`, binding a Run and its policy for tool and
  prepared-operation execution, and reusable `AgentExecutionOptions`.

### Changed

- Route Agent, Graph tool nodes and managed MCP startup through the same
  operation executor. Encapsulate shared resource ownership without changing
  its conflict domain, approval protocol or journal/storage formats.
- Preserve `executeManagedTool` and `executePrepared` as compatible delegates.
  Settings merging and session parsing remain standalone transformations.

### Fixed

- Refuse new operation preparation and recording through retained executors or
  compatibility calls after their Run has terminated.

See [Managed Execution](docs/execution.md) for ownership and API selection.

## 0.8.0 — 2026-10-01

Source release for the Orbit version used as the technical book's source
baseline. npm publication and the book's full source comparison are tracked
separately.

### Added

- Add transactional Project catalogs, SQLite-backed storage, Session membership
  and explicitly curated cross-session memory, with GUI management and sidebar
  navigation. See [Projects and Memory](docs/projects.md).
- Load local Agent Plugins containing Skills and stdio MCP configuration through
  managed discovery, preparation and execution. See [Agent Plugins](docs/plugins.md).
- Add CLI inventories for tools, MCP servers and plugins, and confirmed offline
  storage reset. See the [CLI Reference](docs/cli.md).
- Add opt-in Prometheus operational metrics. See [Metrics](docs/metrics.md).
- Add local Ollama/Docker coding evaluations, pinned SWE-bench grading and
  independent checks of generated patches. Preserve dated conditions, failures
  and limitations in the [evaluation results](e2e/results/README.md).

### Changed

- Support unlimited execution budgets by default, configurable finite limits
  and explicit GUI continuation after budget stops. Applications that require
  bounded execution must configure limits; see [Managed Execution](docs/execution.md).
- Resolve model context capacity from provider metadata and settings, and compact
  completed rounds within long-running turns. See [Model Context Capacity](docs/model-context-capacity.md)
  and [Compaction](docs/context-compaction.md).
- Preserve descriptive Skill metadata, including license and compatibility.
- Pin the standalone consumer example to package version 0.8.0.

### Fixed

- Reject incomplete model responses before tool dispatch and preserve unhandled
  shell test failures.
- Recover truncated, empty and incomplete context summaries with bounded
  batching, validated regeneration and retained output allowances.
- Preserve source-derived edit and command observations beside checkpoints,
  and factor repeated summary tool output losslessly.
- Restore application-specific workspace instruction files and improve
  interactive input handling and GUI layout.

### Validation scope

Deterministic runtime and installed-package checks are separate from live-model
quality and deployment validation. Local SWE-bench results are diagnostic
observations, not general model-reliability estimates. Summary semantic errors
remain in recorded live diagnostics. The known stale-lock reclamation race and
its diagnostic probe remain documented in [Development](docs/development.md).
Existing installations must follow the applicable storage guides before
changing writers or storage formats.

## 0.6.1 — 2026-09-15

First npm publication; the GitHub 0.6.0 source release remains unchanged.

- Describe Orbit as an agent framework for building agent applications.
- Move generated CLI usage and commands to `docs/cli.md`; keep the root README
  focused on framework installation, application development and guide links.
- Route `docs:commands`, the version hook and Makefile through the same oclif
  generator with an explicit documentation path.
- Rename the application guide to `docs/building-agents.md` and the example to
  `examples/agent`. The example now uses `AGENT_WORKSPACE`, `AGENT_DATA_DIR`
  and `.agent` as its default data directory. Existing example data can be
  retained by setting `AGENT_DATA_DIR` to the previous `.assistant` path.
- Preserve model message roles and the public API.

## 0.6.0 — 2026-09-15

First public release as `@cybergarage/orbit`. The command remains `orbit`.

### Application development

- Document the Node.js application boundary, host-owned capabilities and 0.x
  compatibility policy. Planned milestones are 0.8 for book publication and
  1.0 for a completed assistant application and stable runtime API contract.
- Add a standalone TypeScript assistant example with an offline model adapter,
  persistent conversations, approvals, cancellation, logs and restart/resume.
- Update maintained guide imports to use the scoped package and correct GUI
  integration guidance for storage setup, admission and observation.

### Distribution

- Build the runtime, type declarations, GUI bundle and CLI manifest before
  packing; keep README generation separate from package publication.
- Validate the installed tarball from an independent consumer and run that
  check in release/publish workflows and Linux CI on Node.js 20.19 and 24.

### Included runtime

The initial release includes OpenAI, Anthropic and Ollama adapters; coding and
MCP tools; managed Run budgets, approvals, cancellation and journals; persistent
Sessions and storage maintenance; explicit Skill selection; and bounded
processor graphs with workflow evaluation and application-owned selection.
See the [documentation map](docs/README.md) for behavior and limitations.

This is an evolving 0.x runtime, not a complete autonomous assistant product.
Persistent storage must be initialized under offline exclusive control. Existing
development installations must follow the applicable storage migration guides.
Live provider, deployment, Windows persistence and physical-failure validation
are separate from the deterministic consumer checks.
