# Host credential storage

Orbit exports the asynchronous `CredentialStore` contract: `get` returns a string or
`undefined` for an absent entry, `set` replaces an entry, and `delete` is idempotent.
Failures have a sanitized `CredentialStoreError.code`: `invalid-input`, `locked`,
`denied`, or `unavailable`. No store is instantiated implicitly. This is a host
API, not a model tool, renderer API, OAuth client, or provider policy.

## macOS adapter

Build the supplied source for your application packaging pipeline:

```sh
swiftc -framework Security -framework LocalAuthentication \
  native/apple-credential-store/main.swift -o orbit-keychain-helper
```

Package and sign the helper as a trusted application resource with the application's
intended Data Protection Keychain access, following
[Apple TN3137](https://developer.apple.com/documentation/technotes/tn3137-on-mac-keychains).
An ad hoc development build is not production access qualification. Before shipping,
validate the exact signed package in a dedicated macOS user profile. Use a stable
signing identity and do not share a keychain access group across unrelated apps.
The helper path must come from trusted installation configuration, never a workspace,
CLI argument supplied by a model, renderer request, or downloaded executable.

```ts
import {createMacKeychainCredentialStore} from '@cybergarage/orbit'

const store = createMacKeychainCredentialStore({
  appId: 'org.example.desktop',
  profileId: 'local-profile-id',
  helperPath: trustedPackagedHelperPath,
})
```

The helper uses non-synchronizing device-only items, requires a user login context,
and does not prompt to unlock. Missing, denied, locked, and unavailable are not
equivalent. The adapter invokes the helper without a shell and uses private
stdin/stdout pipes; do not run it interactively with real secrets or retain its
output in logs. App/profile/key strings are identifiers, not secrets. Profile
namespacing prevents accidental collisions, not access by mutually untrusted code
running with the host's privileges. The host controls scope before looking up or
using a secret and keeps raw tokens out of models, connector CLIs and renderers.

Windows and Linux adapters are not implemented. A host that cannot use an
approved provider should report unavailability and not fall back to plaintext.
