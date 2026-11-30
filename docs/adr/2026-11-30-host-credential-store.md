---
status: accepted
proposed-date: 2026-11-30
decision-date: 2026-11-30
implementation-status: partial
implementation-completed-date: null
implementation-commits: [593982936ddb51c6b7be539d376c9b93983b3623]
superseded-by: []
---
# Shared host credential storage

## Purpose

Allow Nest, Orbit App, and other hosts to reuse a credential store without sharing credentials or taking on a connector dependency.

## Decision

Define a host-only async store in Orbit, with an explicitly selected macOS adapter backed by a host-packaged native helper. Use macOS Data Protection Keychain, application/profile namespaces, and non-synchronizing entries. If unavailable, fail closed. OAuth, UI, per-run grants and provider revocation are host responsibilities.

## Consequences

Products reuse the same adapter; they still own helper packaging, signing, and release qualification. Headless/locked environments can be unavailable. Windows and Linux are not supported in this increment. The contract does not grant a model, tool, or renderer access to a secret.

## Context and Problem Statement

Nest's Gmail pilot (cybergarage/orbit-nest#35) needs local refresh-token storage. Core currently has no shared host credential store; its optional native Apple bridge already keeps native source independent of the TypeScript runtime.

## Decision Drivers

Use OS encryption and access controls; avoid a plaintext fallback, dynamic shell calls, global state, and connector-specific imports. Keep credential values out of process arguments, environment variables and logs.

## External Implementation Research

[Apple TN3137](https://developer.apple.com/documentation/technotes/tn3137-on-mac-keychains) documents SecItem, user-login context and signature-derived access groups. [Electron safeStorage](https://www.electronjs.org/docs/latest/api/safe-storage/) stores encrypted blobs rather than whole items, is Electron-specific, and has platform-dependent fallback behavior. Codex and Pi agent persistence do not determine an app's OS keychain semantics; this ADR concerns host secret storage, not agent or Session persistence.

## Considered Options

Per-app implementations duplicate OS-specific behavior. An Electron-only wrapper limits consumer reuse. A caller-supplied vault stays possible through the interface, but does not provide the shared macOS implementation required by the first host.

## Implementation and Confirmation

The first implementation includes the contract, native helper, packaging source, and synthetic process-bridge tests. On M6 the native helper compiled and rejected invalid input before Keychain access. Signed-app entitlements, actual Keychain round trips, runtime lock behavior, and access-group isolation remain unqualified; validate them with a dedicated test profile before enabling a real connection.

## Follow-up Work

Nest OAuth integration and signed packaging; optional Windows Credential Manager and Linux Secret Service adapters.

## References

- [Orbit #71](https://github.com/cybergarage/orbit/issues/71)
- [Nest #35](https://github.com/cybergarage/orbit-nest/issues/35)
