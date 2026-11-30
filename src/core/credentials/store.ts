// Copyright (c) 2026 The Orbit Authors
// SPDX-License-Identifier: Apache-2.0

export interface CredentialStore {
  delete(key: string): Promise<void>
  get(key: string): Promise<string | undefined>
  set(key: string, value: string): Promise<void>
}

export type CredentialStoreErrorCode = 'denied' | 'invalid-input' | 'locked' | 'unavailable'

export class CredentialStoreError extends Error {
  constructor(public readonly code: CredentialStoreErrorCode) {
    super(`Credential store: ${code}`)
    this.name = 'CredentialStoreError'
  }
}
