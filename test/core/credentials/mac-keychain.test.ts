// Copyright (c) 2026 The Orbit Authors
// SPDX-License-Identifier: Apache-2.0

import {expect} from 'chai'
import {mkdtemp, rm, writeFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'

import {createMacKeychainCredentialStore, CredentialStoreError} from '../../../src/index.js'

const secret = 'synthetic-token-日本語'

async function rejectAs(run: Promise<unknown>, code: string): Promise<void> {
  try {
    await run
  } catch (error) {
    expect(error).to.be.instanceOf(CredentialStoreError)
    expect(error).to.have.property('code', code)
    expect(String(error)).not.to.include(secret)
    expect(error).not.to.have.property('cause')
    return
  }

  throw new Error('Expected the credential operation to reject')
}

describe('macOS credential store host bridge', () => {
  it('validates trusted configuration and input before launching the helper', async () => {
    expect(() =>
      createMacKeychainCredentialStore({appId: 'app', helperPath: 'relative', profileId: 'profile'}),
    ).to.throw(CredentialStoreError)
    const store = createMacKeychainCredentialStore({
      appId: 'app',
      helperPath: join(tmpdir(), 'nonexistent-orbit-keychain-helper'),
      profileId: 'profile',
    })
    await rejectAs(store.get('invalid:key'), 'invalid-input')
    await rejectAs(store.set('key', ''), 'invalid-input')
    await rejectAs(store.set('key', 'あ'.repeat(6000)), 'invalid-input')
    await rejectAs(store.get('key'), 'unavailable')
  })

  it('uses bounded pipes, scopes requests, and sanitizes failures without touching a keychain', async function () {
    if (process.platform !== 'darwin') this.skip()
    const temp = await mkdtemp(join(tmpdir(), 'orbit-keychain-mock-'))
    try {
      const helperPath = join(temp, 'fixture-helper')
      await writeFile(
        helperPath,
        `#!${process.execPath}
const fs = require('node:fs')
const q = JSON.parse(fs.readFileSync(0, 'utf8'))
if (process.argv.length !== 2 || Object.values(process.env).includes(q.value) ||
    q.appId !== 'org.example.nest' || q.profileId !== 'synthetic') process.exit(2)
if (q.key === 'failure') {
  process.stderr.write(q.value || '')
  process.exit(4)
}
if (q.key === 'malformed') return process.stdout.write('not JSON')
const status = q.key === 'missing' ? 'not-found' : q.key === 'locked' ? 'locked' :
               q.key === 'denied' ? 'denied' : 'ok'
if (q.op === 'set' && q.value !== ${JSON.stringify(secret)}) process.exit(3)
const result = status === 'ok' && q.op === 'get' ? {status, value: ${JSON.stringify(secret)}} : {status}
process.stdout.write(JSON.stringify(result))
`,
        {mode: 0o700},
      )
      const store = createMacKeychainCredentialStore({appId: 'org.example.nest', helperPath, profileId: 'synthetic'})
      await store.set('key', secret)
      expect(await store.get('key')).to.equal(secret)
      await store.delete('key')
      expect(await store.get('missing')).to.equal(undefined)
      await rejectAs(store.get('locked'), 'locked')
      await rejectAs(store.get('denied'), 'denied')
      await rejectAs(store.get('malformed'), 'unavailable')
      await rejectAs(store.set('failure', secret), 'unavailable')
    } finally {
      await rm(temp, {force: true, recursive: true})
    }
  })
})
