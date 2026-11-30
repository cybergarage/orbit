---
status: accepted
proposed-date: 2026-11-30
decision-date: 2026-11-30
implementation-status: completed
implementation-completed-date: 2026-11-30
implementation-commits: [cb7e26e4d4a0166c9d686974408f4b71201cae72]
superseded-by: []
---
# Shared host credential contract

## Purpose

Let Nest and other Orbit hosts develop and test credential-backed connectors against a common contract before any native secret store is enabled.

## Decision

Export a host-only asynchronous `CredentialStore` contract and sanitized error categories. No default backend, plaintext fallback, native executable, model tool, or credential UI is provided.

## Consequences

Hosts can inject test stores and implement OAuth plumbing independently. Production credentials still cannot be used through this feature until a separately qualified adapter is available. The application remains responsible for per-connection and per-run authorization.

## Context and Problem Statement

The draft in #72 combined the contract with a native sidecar. An adapter must not create an unauthenticated local interface to the OS keychain: signing the executable authenticates it to Keychain, not the caller of that executable.

## Decision Drivers

Preserve the portable contract without committing an unqualified secret-access path. Keep OAuth, account consent, host authority, and model inputs separate.

## External Implementation Research

[Apple TN3137](https://developer.apple.com/documentation/technotes/tn3137-on-mac-keychains) describes host signature and entitlement boundaries. [NSXPCConnection code-signing requirements](https://developer.apple.com/documentation/foundation/nsxpcconnection/setcodesigningrequirement(_:)) provide an option if a native service is necessary. Electron's [safeStorage](https://www.electronjs.org/docs/latest/api/safe-storage/) is app-framework-specific and is not a Core default. This decision concerns host secret storage rather than Codex/Pi conversation or agent persistence.

## Considered Options

Shipping the unqualified sidecar is rejected. Reimplementing the contract separately per app would create incompatible failure and lifecycle semantics. The native backend is deferred, with an in-process binding and an authenticated service as distinct options.

## Implementation and Confirmation

On M6 the TypeScript build, header/lint checks and both focused public-contract tests passed. No native store was accessed.

## Follow-up Work

Qualify a reusable native adapter from an isolated signed app and prove that a non-authorized process and renderer cannot retrieve the synthetic item. Test locked/unlocked, profile isolation, replacement, removal and absence. Unattended reads require an explicit, reviewed policy; no native OAuth token storage is available yet.

## References

- [Orbit Core issue #71](https://github.com/cybergarage/orbit/issues/71)
- [Nest Gmail issue #35](https://github.com/cybergarage/orbit-nest/issues/35)
