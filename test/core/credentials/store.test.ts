// Copyright (c) 2026 The Orbit Authors
// SPDX-License-Identifier: Apache-2.0

import {expect} from 'chai'

import type {CredentialStore, CredentialStoreErrorCode} from '../../../src/index.js'

import {CredentialStoreError} from '../../../src/index.js'

describe('CredentialStore public contract', () => {
  it('permits a caller-owned store without selecting or opening an OS backend', async () => {
    const values = new Map<string, string>()
    const store: CredentialStore = {
      async delete(key) {
        values.delete(key)
      },
      async get(key) {
        return values.get(key)
      },
      async set(key, value) {
        values.set(key, value)
      },
    }

    expect(await store.get('fixture')).to.be.undefined
    await store.set('fixture', 'synthetic')
    expect(await store.get('fixture')).to.equal('synthetic')
    await store.delete('fixture')
    await store.delete('fixture')
    expect(await store.get('fixture')).to.be.undefined
  })

  it('reports typed errors without leaking provider diagnostics', () => {
    const codes: CredentialStoreErrorCode[] = ['invalid-input', 'locked', 'denied', 'unavailable']
    for (const code of codes) {
      const error = new CredentialStoreError(code)
      expect(error.code).to.equal(code)
      expect(error.message).to.equal(`Credential store: ${code}`)
      expect(error).not.to.have.property('cause')
    }
  })
})
