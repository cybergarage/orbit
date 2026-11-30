# Host credential store contract

Orbit provides a host-only `CredentialStore` interface for an embedding application
to implement or inject. No OS backend or default implementation is provided.

- `get(key)`: returns a secret or `undefined` for a confirmed missing entry.
- `set(key, value)`: creates or replaces the entry.
- `delete(key)`: removes the entry; an already-missing entry is successful.
- `CredentialStoreError.code`: `invalid-input`, `locked`, `denied`, or `unavailable`.
  Implementations must not wrap raw credential errors containing private data.

Keep the interface in the trusted host. Use app/profile scope, grant checks,
and an OS-backed implementation before storing production data. Do not pass
credentials through models, tool results, CLI arguments or environment,
renderers, or plaintext files. A failed or locked backend is not a missing
credential and must not silently fall back to plaintext.
