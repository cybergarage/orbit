# Architecture Decision Records

Orbit stores research-backed Architecture Decision Records (ADRs) in this
directory. Each ADR captures one cohesive, architecturally significant
decision together with the repository evidence, external implementation
research, alternatives, consequences, and implementation evidence needed to
understand why Orbit has its current shape.

ADRs supplement maintained product and API documentation. Current code and
maintained documentation remain authoritative for implemented behavior.
Concept documents under `docs/concepts/` define durable vocabulary and mental
models but do not approve architecture or replace decision rationale.

## When to write an ADR

Write or update an ADR before implementing a decision that materially affects
system structure, public or provider contracts, persistent formats, security or
privacy boundaries, cross-cutting runtime behavior, major dependencies, or a
choice that would be costly to reverse. Routine fixes, local refactors, progress
reports, chat transcripts, and temporary plans do not require ADRs.

Use the repository skill at
`.agents/skills/architecture-decision-record/SKILL.md` to create, review,
migrate, finalize, or supersede an ADR.

## Requesting ADR work from coding agents

Codex can select the ADR skill automatically when a request clearly matches its
description. For an architecturally significant task, prefer explicit
invocation by starting the request with `$architecture-decision-record`. Codex
CLI and the IDE extension support `$` mentions and `/skills`, while the ChatGPT
desktop app exposes project skills in its Skills sidebar; see the [official
OpenAI skill documentation](https://learn.chatgpt.com/docs/build-skills).

Creating an ADR does not approve it and does not authorize implementation.
State the intended lifecycle boundary and whether commits are required in every
request.

### Propose an ADR without implementation

```text
$architecture-decision-record

Create an ADR for <describe the architectural decision to be made>.

Purpose:
- <describe the problem, goal, or expected outcome>

Scope and constraints:
- <identify the affected components, contracts, or workflows>
- <list important technical, compatibility, security, or delivery constraints>

Research:
- <identify the Orbit source, tests, and documentation to inspect>
- <identify relevant external implementations and pinned source revisions>
- <identify official documentation or other primary sources>

Consider:
- <list the decision drivers>
- <list known options or alternatives>
- <list trade-offs, risks, and open questions that must be evaluated>

Create and commit only the proposed ADR. Do not implement it.
```

This request leaves `status` as `proposed`, `decision-date` as `null`, and
`implementation-status` as `not-started`.

### Accept or reject an ADR

After reviewing a proposal, identify the exact record and state the decision
explicitly:

```text
$architecture-decision-record

Accept docs/adr/YYYY-MM-DD-openai-responses-api.md. Set its status and
decision-date, confirm its unresolved questions and implementation conditions,
and commit only the ADR update. Do not start implementation.
```

For a rejection, request `rejected` instead and require the rationale to remain
in the record.

### Implement an accepted ADR

```text
$architecture-decision-record

Implement the accepted decision in
docs/adr/YYYY-MM-DD-openai-responses-api.md.

Keep the change within the ADR scope, update tests and maintained
documentation, run the repository validation set, and commit the
implementation. After that commit exists, record its full hash, the completion
date, confirmation evidence, and remaining follow-up work in the ADR, then
create a separate ADR finalization commit.
```

The finalization must be a later commit because a tracked file cannot contain
the final hash of the commit that includes that file.

### Request the complete workflow

A single request may authorize the entire lifecycle. A separate acceptance or
rejection request is not required when the original request explicitly
delegates that decision, but the `proposed` to `accepted` or `rejected` state
transition is still required. Never implement an ADR while it remains
`proposed`.

The coding agent must perform the complete workflow in this order:

1. Research the repository, relevant external implementations, and primary
   sources.
2. Create and commit the ADR with `status: proposed`, `decision-date: null`, and
   `implementation-status: not-started`.
3. Review the proposal against its evidence, decision drivers, constraints,
   alternatives, risks, and unresolved questions.
4. If the proposal is supported, change it to `accepted`, set `decision-date`,
   and commit the decision before implementation. If it is not supported,
   change it to `rejected`, set `decision-date`, record the rationale, commit
   the rejection, and stop.
5. Implement only the accepted scope, including tests and maintained
   documentation, then run the repository validation set.
6. Commit the implementation without claiming that the ADR itself contains
   that commit's final hash.
7. In a later documentation commit, record the full implementation commit
   hashes, completion date, confirmation evidence, remaining follow-up work,
   and `implementation-status: completed`.

Use this request template:

```text
$architecture-decision-record

Research and deliver an ADR for <describe the architectural decision>.

I delegate the acceptance or rejection decision for this workflow. Complete
these steps in order:

1. Create and commit a proposed ADR.
2. Review the proposal against the gathered evidence.
3. If supported, accept it explicitly, set decision-date, and commit the
   decision. If unsupported, reject it with a rationale and stop.
4. Implement only the accepted scope with tests and maintained documentation.
5. Validate and commit the implementation.
6. Finalize the ADR with the implementation commit hashes in a later commit.

Do not implement while the ADR remains proposed. Stop before acceptance if a
material question remains unresolved.
```

For decisions that need human review, prefer separate proposal and
implementation requests. The shortest useful requests are:

```text
$architecture-decision-record
Create and commit an ADR for <decision>. Do not implement it.
```

```text
$architecture-decision-record
Accept and implement docs/adr/YYYY-MM-DD-<topic>.md. Commit the implementation,
then finalize the ADR in a separate commit.
```

## File names

Name decision records using the proposal date and a concise lowercase English
topic slug:

```text
docs/adr/YYYY-MM-DD-<topic>.md
```

Keep the original filename while a decision advances through its lifecycle.
When an accepted decision changes materially, create a new dated ADR and link
the old and new records through `superseded-by` rather than rewriting history.

## Metadata

Every ADR begins with YAML front matter using this schema:

```yaml
---
status: proposed
proposed-date: YYYY-MM-DD
decision-date: null
implementation-status: not-started
implementation-completed-date: null
implementation-commits: []
superseded-by: []
---
```

Allowed decision statuses are `proposed`, `accepted`, `rejected`, `deprecated`,
and `superseded`. Allowed implementation statuses are `not-started`,
`in-progress`, `partial`, `completed`, and `not-applicable`.

Use ISO 8601 dates and full 40-character commit hashes. `decision-date` records
the date of an explicit acceptance or rejection and is required when a new ADR
moves to either status. It remains `null` while the ADR is proposed. Do not set
it from `implementation-completed-date`: decision and implementation are
separate lifecycle events and share a date only when both actually occur on the
same day.

Historical ADRs migrated after implementation may retain a null
`decision-date` when no acceptance or rejection date was recorded. This is a
legacy-data exception, not the normal accepted or rejected state. Do not infer
the missing date from an implementation commit. `implementation-commits` lists
the commits that completed the decision's defined scope, not every later change
in the same area.

## Required structure

Put the decision and its effects before detailed research so both people and
agents can find the outcome quickly. New ADRs use these top-level sections,
adapting subsections to the topic:

1. `Purpose`
2. `Decision`
3. `Consequences`
4. `Context and Problem Statement`
5. `Decision Drivers`
6. `External Implementation Research`
7. `Considered Options`
8. `Implementation and Confirmation`
9. `Follow-up Work`
10. `References`

The purpose, decision, and consequences must stand on their own. Detailed
repository evidence and source research may be extensive, but each ADR should
still represent one cohesive decision. Split independent decisions into
separate records.

Records that predate this convention retain their historical detailed section
structure and links. Their migration adds the standard metadata plus explicit
purpose, decision, consequences, and implementation confirmation summaries;
future substantive revisions should converge on the complete structure above.

Clearly distinguish verified facts, inferences, proposals, and future work.
Record positive, negative, and neutral consequences rather than presenting only
benefits.

## External implementation research

For decisions about agent runtimes, models, tools, sessions, context assembly,
CLI or GUI agent workflows, persistence, or observability, research both Codex
and Pi Coding Agent by default. Record for each inspected system:

- the version, tag, or full source commit and investigation date;
- the source files or official documentation inspected;
- verified behavior relevant to the decision; and
- what Orbit should and should not adopt.

Add other implementations when they are more directly relevant. If Codex or Pi
does not apply, state the reason instead of adding a ceremonial comparison.
Never describe a moving branch as point-in-time source evidence without pinning
its revision.

Reusable or extensive point-in-time investigations may be stored separately in
`docs/research/` under the rules in
[Engineering Research](../research/README.md). An ADR may link those notes as
supporting evidence, but its purpose, decision, consequences, decision-relevant
facts, and rationale must remain understandable without opening another file.
Research notes are non-binding and never authorize implementation.

When an accepted ADR changes maintained terminology, invariants, or runtime
structure, its implementation must also update the relevant concept documents
and `docs/architecture.md`. Link those maintained documents from the ADR when
they help readers locate the resulting contract; keep the full rationale in the
ADR.

## Lifecycle

1. Create and commit a `proposed` ADR before implementation.
2. Record explicit acceptance or rejection in `status` and `decision-date`.
3. Update `implementation-status` as work proceeds.
4. After the implementation commits exist, use a separate documentation commit
   to record their full hashes, the completion date, confirmation evidence, and
   `completed` status.
5. Preserve the accepted context, decision, and original rationale. Clarify
   wording and add implementation evidence or newly observed consequences, but
   create a superseding ADR for a material decision change.

The separate finalization commit is required because a commit cannot contain
its own final hash in a tracked file.

## Decision index

[Optional Workspace Executor](2026-11-20-workspace-executor.md) separates managed
coding-tool dispatch from the Agent and Session lifecycle without changing
default clients.

[Structural log reading](2026-11-14-structural-log-reading.md) preserves historical partitions through a shared validated reader.

[Additive session metadata](2026-11-14-additive-session-metadata.md) records the bounded sidecar cleanup and deferred destructive compatibility boundaries.

| Proposed   | Status     | Implementation | Decision                                                                                        |
| ---------- | ---------- | -------------- | ----------------------------------------------------------------------------------------------- |
| 2026-11-15 | accepted | completed | [Job priority and bounded aging](2026-11-15-job-priority.md) |
| 2026-11-14 | accepted | completed | [Durable timer inbox](2026-11-14-durable-timer-inbox.md) |
| 2026-11-11 | accepted | partial | [Selectable Session Compaction](2026-11-11-selectable-session-compaction.md) |
| 2026-10-23 | accepted | completed | [Automatic Project Knowledge](2026-10-23-automatic-project-knowledge.md) |
| 2026-10-15 | accepted | completed | [Project and Session Display Names](2026-10-15-session-display-names.md) |
| 2026-10-14 | accepted | completed | [Bundled GUI Local Scheduling](2026-10-14-bundled-gui-local-scheduling.md) |
| 2026-10-04 | accepted | completed | [Windows Storage Acknowledgement](2026-10-04-windows-storage-acknowledgement.md) |
| 2026-10-02 | accepted | completed | [Run-bound Public Operation Executor](2026-10-02-public-operation-executor.md) |
| 2026-09-29 | accepted | completed | [Source-derived Tool Observations in Budgeted Context](2026-09-29-source-derived-tool-observations.md) |
| 2026-09-26 | accepted   | completed      | [Prometheus Operational Metrics](2026-09-26-prometheus-operational-metrics.md)                  |
| 2026-09-25 | accepted | completed | [Long-Turn Context Recovery](2026-09-25-long-turn-context-recovery.md) |
| 2026-09-25 | accepted   | completed      | [Model Context Capacity Discovery](2026-09-25-model-context-capacity.md) |
| 2026-09-25 | accepted   | completed      | [Unlimited Run Budgets](2026-09-25-unlimited-run-budgets.md) |
| 2026-09-25 | accepted   | completed      | [Coding Budgets and Explicit Continuation](2026-09-25-coding-budgets-and-continuation.md)       |
| 2026-09-24 | accepted   | completed      | [Local Agent Plugins Client](2026-09-24-agent-plugins-client.md)                                |
| 2026-09-24 | accepted   | completed      | [Offline Storage Reset](2026-09-24-offline-storage-reset.md)                                    |
| 2026-09-22 | accepted   | not-started    | [Project Catalog and Session Membership](2026-09-22-project-catalog-and-session-membership.md)  |
| 2026-09-22 | accepted   | not-started    | [Project Memory and Run Context](2026-09-22-project-memory-context.md)                          |
| 2026-09-14 | accepted   | partial        | [Verified Context for Interrupted Tool Groups](2026-09-14-verified-interrupted-tool-context.md) |
| 2026-09-13 | accepted   | partial        | [Application-owned Workflow Selection](2026-09-13-application-owned-workflow-selection.md)      |
| 2026-09-12 | accepted   | partial        | [Evidence-based Workflow Evaluation](2026-09-12-evidence-based-workflow-evaluation.md)          |
| 2026-09-12 | accepted   | partial        | [Managed Processor Graph](2026-09-12-managed-processor-graph.md)                                |
| 2026-09-09 | accepted   | partial        | [Run-scoped Skill Selection](2026-09-09-run-scoped-skill-selection.md)                          |
| 2026-09-08 | accepted   | partial        | [Budgeted Session Compaction](2026-09-08-budgeted-session-compaction.md)                        |
| 2026-08-22 | accepted   | completed      | [GUI Application Architecture](2026-08-22-gui-application.md)                                   |
| 2026-08-22 | accepted   | completed      | [Session Persistence Design](2026-08-22-session-persistence.md)                                 |
| 2026-08-23 | accepted   | completed      | [Model Response and Tool Integration](2026-08-23-model-response-tool-integration.md)            |
| 2026-08-23 | accepted   | completed      | [Session History and Model Context Assembly](2026-08-23-session-context-assembly.md)            |
| 2026-08-23 | accepted   | completed      | [Session Resume Behavior and CLI Design](2026-08-23-session-resume-cli.md)                      |
| 2026-08-23 | superseded | completed      | [Vibe Coding Tool Architecture](2026-08-23-vibe-coding-tools.md)                                |
| 2026-08-25 | accepted   | completed      | [Session-scoped Logging Architecture](2026-08-25-session-scoped-logging.md)                     |
| 2026-08-25 | accepted   | completed      | [Session Records versus Runtime Logs](2026-08-25-session-versus-runtime-log-content.md)         |
| 2026-08-25 | accepted   | completed      | [User-Accessible Session Information](2026-08-25-session-information-access.md)                 |
| 2026-09-07 | accepted   | partial        | [Managed Run Lifecycle](2026-09-07-managed-run-lifecycle.md)                                    |
| 2026-09-07 | accepted   | partial        | [Prepared Operation Authorization](2026-09-07-prepared-operation-authorization.md)              |
| 2026-09-07 | accepted   | partial        | [Required Execution Journal](2026-09-07-required-execution-journal.md)                          |
| 2026-09-08 | accepted   | partial        | [Session Writer Recovery Guard](2026-09-08-session-writer-recovery-guard.md)                    |
| 2026-09-08 | accepted   | partial        | [Session Storage Registration Guard](2026-09-08-session-storage-registration-guard.md)          |

The Vibe Coding Tool Architecture supersession is partial: the 2026-09-07
authorization decision replaces permission-free defaults and managed admission/
validation/adapter conditions, while retaining its registry and tool/provider
primitives. The three 2026-09-07 decisions remain accepted / partial. Common execution is
implemented. Follow-up verification originally found a two-writer stale recovery
race. [Session Writer Recovery Guard](2026-09-08-session-writer-recovery-guard.md)
was accepted on 2026-09-08 and now has a partial implementation: the updated
race probe and 390 tests passed on macOS and Linux, including the corrected
legacy log cursor fixture. Additional local cases pass in the macOS 396-test
suite and Linux 24-case recovery suite. Its evidence record retains the prior failures and
lists remaining platform, fault-matrix, deployment and product checks. The
three parent decisions remain accepted / partial, with their reasons and history
retained. No parent ADR is superseded by this recovery refinement.

The [resumed confirmation](2026-09-08-session-writer-recovery-guard.md#resumed-platform-and-ui-confirmation--2026-09-08)
adds actual-filesystem case tests, macOS 397 tests, a clean native Linux build
with 396 tests, the later Linux 25-case recovery suite, and updated real Ink/browser
fault verification. Required platform, deployment and representative product checks
still prevent completion; no accepted decision or product limit changed.

The [additional verification](2026-09-08-session-writer-recovery-guard.md#additional-node-matrix-and-registration-interruption-finding--2026-09-08)
identified the earlier registration interruption defect. The separately reviewed
[registration ADR](2026-09-08-session-storage-registration-guard.md) was accepted
through the author's delegated decision and now records its implementation.
It specifies v2 migration, persistent guards, existing-file resync and the
separation of logical readiness from API acknowledgement. Original research,
review, acceptance rationale and the four parent histories remain available.

[Registration implementation evidence](2026-09-08-session-storage-registration-guard.md#implementation-evidence--2026-09-08)
records Unix native build/411 tests, 3,958 subprocess fault cases per environment,
and cross-filesystem diagnosis. All five records remain accepted / partial;
Windows, operational/physical-failure and representative application trials are
explicitly deferred, not verified. The deferrals do not block current Unix work
or book production. [Bounded managed Everything schema verification](2026-09-07-prepared-operation-authorization.md#bounded-managed-mcp-schema-verification--2026-09-08)
now records the requested compatibility scope and Unix integration results.
Book/application production can proceed; broader MCP functionality is not inferred.

[Budgeted Session compaction](2026-09-08-budgeted-session-compaction.md) was accepted on 2026-09-09 through delegated review and is now partial. Its implementation record links the frozen-request, managed-summary and transcript-v2 implementation, both Unix suites (474 passing each), and open backup/quality/platform confirmation. It does not adopt the future compaction
phases of the historical linear-assembly ADR or change any accepted/partial
record. Model profiles, transcript v2 migration and whole-turn protection are included
in the acceptance; the review clarifies migration-aware recovery and frozen requests.

## Background

This convention adapts Michael Nygard's lightweight status, context, decision,
and consequences format with MADR's decision drivers, considered options, and
confirmation. Repository-local records also give coding agents durable,
versioned context that is unavailable when decisions remain only in chats or in
people's memory.

- [Documenting Architecture Decisions](https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions)
- [Markdown Architectural Decision Records](https://adr.github.io/madr/)
- [OpenAI: Harness engineering in an agent-first world](https://openai.com/index/harness-engineering/)

The registration guard decision was accepted on 2026-09-08 under the author's
continuous-work request. Its acceptance section defines logical completion and
records Linux/macOS priority and explicitly deferred environment/application/SLO
trials. Earlier proposed/review summaries above describe their historical state.
The four earlier records remain accepted / partial, and the new implementation
starts only after the acceptance commit.

The [Skill proposal review](2026-09-09-run-scoped-skill-selection.md#review-findings-and-author-decision--2026-09-12) clarifies ordered request replay, dedicated
summary input, exact snapshot validation and interrupted preparation. The review
left it proposed / not-started; baseline verification did not approve or implement it.

[Run-scoped Skill Selection](2026-09-09-run-scoped-skill-selection.md#author-acceptance--2026-09-12)
was explicitly accepted by the author on 2026-09-12, including the review and
revision-1 4 MiB record ceiling. At acceptance it was not-started with no
implementation hashes or completion date. The subsequent
[implementation evidence](2026-09-09-run-scoped-skill-selection.md#implementation-evidence--2026-09-12)
records the first source commit, 515 passing tests on three Unix/Node environments
and isolated live UI checks. A later conformance commit records 517 passing tests
on macOS and keeps its Linux rerun deferred. It is accepted / partial, without a
completion date.
The six prior partial decisions, deferred trials and pending backup-deletion
authorization are unchanged.

[Managed Processor Graph](2026-09-12-managed-processor-graph.md#author-acceptance--2026-09-12) was explicitly accepted on 2026-09-12, including the review corrections, one Run/turn, input protection and reader migration costs. It was not-started at acceptance. The subsequent [implementation evidence](2026-09-12-managed-processor-graph.md#implementation-evidence--2026-09-12) records the shared Graph runtime and Unix verification as accepted / partial, with a null completion date and full implementation hashes. It extends the shared lifecycle/journal without superseding the seven earlier accepted/partial decisions.

The [Graph proposal review](2026-09-12-managed-processor-graph.md#proposal-review--2026-09-12) corrects value/finalizer assumptions and makes staged catalog validation, replay binding, transcript synchronization and failure-prefix decoding explicit. That review left the ADR proposed / not-started; the subsequent author acceptance is recorded above. The seven accepted/partial ADRs and deferred trials are unchanged.

[Evidence-based Workflow Evaluation](2026-09-12-evidence-based-workflow-evaluation.md) defines the accepted bounded read-only core contract for supplied evidence and comparison, with trial execution, independent grading and export storage owned by applications. Missing measurements and planned-slot denominators remain explicit. At proposal it was proposed / not-started; the author acceptance below and subsequent implementation evidence record accepted / partial. It supersedes none of the eight accepted/partial records and does not authorize candidate selection.

The [evaluation proposal review](2026-09-12-evidence-based-workflow-evaluation.md#proposal-review--2026-09-13) adds minimum evidence/trust requirements, per-variant accounting, one Run per slot, independent immutable grading artifacts and a bounded JSON-text boundary. That review left author judgment pending; the subsequent explicit acceptance below preserves the eight accepted/partial decisions.

[Evaluation acceptance](2026-09-12-evidence-based-workflow-evaluation.md#author-acceptance--2026-09-13) records the author's 2026-09-13 decision including the review corrections, host trust, fixed denominators, JSON-text boundary and missing-resource costs. At acceptance it was not-started; the subsequent [implementation evidence](2026-09-12-evidence-based-workflow-evaluation.md#implementation-evidence--2026-09-13) records accepted / partial, the full implementation commit and Unix validation. The completion date remains null because deferred confirmation is open. The eight earlier partial records, author-deferred trials and unanswered backup-deletion request are unchanged.

The [candidate-selection proposal review](../adr/2026-09-13-application-owned-workflow-selection.md#proposal-review--2026-09-13) clarifies one-use dispatch ownership, exact submitted-input encoding, scoped authority/availability transactions and read-only journal binding verification. Actual catalog checks follow managed MCP startup, so startup effects remain observable. The proposal stays proposed / not-started; the nine accepted/partial ADRs are unchanged.

The author [accepted the reviewed candidate-selection contract](2026-09-13-application-owned-workflow-selection.md#author-acceptance---2026-09-13) on 2026-09-13. Its status is accepted / not-started, with null implementation completion and no implementation commits. Earlier proposed/review descriptions are historical. Host-provided persistent storage and captured-request retention costs are accepted; the nine partial ADRs, deferred trials, prior maintenance-test timeout and unanswered backup deletion remain unchanged.

The [candidate-selection implementation evidence](2026-09-13-application-owned-workflow-selection.md#implementation-evidence--2026-09-13) records commit `0756433a1e0faa1ce1700f1bf67b0a4b333ec1ea`, 29 targeted tests and 651 full-suite passes on both macOS and Linux. Its status is accepted / partial with null completion. A concrete persistent host, product-specific surfaces and deferred deployment trials remain unqualified; the standard backend is not supplied. The prior maintenance timeout cause and nine earlier partial ADRs remain unchanged.

[Verified interrupted-tool context](2026-09-14-verified-interrupted-tool-context.md) proposes an opt-in nondispatch proof, immutable raw transcript, separate projection provenance and v3 migration. It is proposed / not-started and would refine the older compaction admission rule only after acceptance. The ten accepted/partial decisions, application admission stop and deferred work are unchanged.

The [interrupted-context proposal review](2026-09-14-verified-interrupted-tool-context.md#proposal-review--2026-09-14) clarifies intent evidence, policy/synchronous-entry refusal, early history preflight, explicit v3 compatibility and byte-preserving v2 migration. The proposal remains proposed / not-started; the ten accepted/partial ADRs and book application admission stop are unchanged.

The author [accepted verified interrupted-tool context](2026-09-14-verified-interrupted-tool-context.md#author-acceptance--2026-09-14) on 2026-09-14, including the review corrections, evidence/compatibility costs and separate v2-to-v3 migration. It is accepted / not-started, with no completion date or implementation commits. The earlier proposed/review states are historical. Its limited supersession is linked from budgeted compaction, whose accepted / partial state and original rationale remain intact. The other nine partial records, book admission stop and deferred work are unchanged.

The [interrupted-context implementation evidence](2026-09-14-verified-interrupted-tool-context.md#implementation-evidence--2026-09-14) records commit `b2489fa512010d5c90555f8b32e96cbbc77bf7e8`, explicit policy/v3 migration and 693 passing tests on each of macOS and Linux. The decision is now accepted / partial; the adoption-only states above are historical. Remaining fault/integration/limit trials and author-deferred environments keep completion unset. The ten other partial records, backup-retention condition and book application admission stop remain unchanged.

The [additional interrupted-context verification](2026-09-14-verified-interrupted-tool-context.md) records `fc0d72a36f23db45d9003794dce58c33db63861a`, replacement detection through acknowledgement, retained failed closes, process-death and v3 entry/limit checks, and 780 passing tests on each Unix environment. This corrects local implementation gaps without re-adopting the decision. It remains accepted / partial with the ten earlier partial records, author-deferred trials, pending backups and chapter-19 admission stop preserved.

[Graph-aware offline migration verification](2026-09-14-verified-interrupted-tool-context.md#graph-aware-offline-migration-verification--2026-09-15)
records the local correction for old Graph journal v2 maintenance, preserving
per-Run v1/v2 coexistence, original outcomes, transcript positions and backups.
Both Unix suites pass 814 tests; intermediate failures and the unresolved prior
maintenance timeout are retained. The eleven decisions remain accepted / partial.

The accepted [descriptive Skill metadata decision](2026-09-21-skill-descriptive-metadata.md)
extends catalog metadata with license and compatibility, preserving old
projections and operation permissions. Implementation completed on 2026-09-21
in c17fc5a3170f6a5dbe800da6522e38870b513e1a with 832 passing tests.

[Single-owner durable scheduled work](2026-10-03-durable-scheduled-work.md) adds the approved minimal desktop scheduling primitive. Its local fixed-interval policy does not provide calendar recurrence or exactly-once external execution.

[Optional Apple Foundation Models adapter](2026-10-03-apple-foundation-models.md) proposes a bounded local Swift process bridge. The draft remains proposed; native text inference was verified on the M4 after user-managed Xcode license acceptance.

[Core lifecycle](2026-10-14-core-lifecycle.md) records the locally authorized empty-project deletion and persistent session archive contract.

[Scoped host initialization](2026-10-17-scoped-initialization.md) records the
2026-10-17 author-approved settings, saved-data and all scopes shared by CLI and
embedded GUI, with explicit settings selection and offline permanent deletion.

[Conversation model selection](2026-10-28-conversation-model-selection.md) records the requested persisted next-turn model and independent GUI-default contract.

[Runtime model capabilities](2026-11-19-runtime-model-capabilities.md) records the
optional three-state contract and permissive unknown tool-information policy.

[Opt-in Project memory search](2026-11-19-project-memory-search-tool.md) records
the explicitly requested Core-only search contract and independent evaluation.

[Native Apple Project memory bridge](2026-11-19-apple-project-memory-bridge.md)
records the explicitly selected fixed-tool IPC route.

[Host-permitted Session search](2026-11-20-session-memory-search.md) records the
run-local automatic tool attachment and live binding boundary.

[Registered-pair live Project search](2026-11-20-registered-pair-project-search.md)
records the trusted same-process resolver and the limits of the search-only change.

[Shared host credential contract](2026-11-30-host-credential-contract.md) records the portable storage contract without a bundled native backend.
