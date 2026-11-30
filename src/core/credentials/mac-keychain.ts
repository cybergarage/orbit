// Copyright (c) 2026 The Orbit Authors
// SPDX-License-Identifier: Apache-2.0

import {execFile} from 'node:child_process'
import {isAbsolute} from 'node:path'

import type {CredentialStore} from './store.js'

import {CredentialStoreError} from './store.js'

export interface MacKeychainCredentialStoreOptions {
  /** Stable identifier for the consuming application. */
  appId: string
  /** Absolute path to a trusted, host-packaged and signed executable. */
  helperPath: string
  /** Stable opaque identifier for the app profile, not a user's email address. */
  profileId: string
}

type Request = {key: string; op: 'delete' | 'get' | 'set'; value?: string}
type Reply = {status?: unknown; value?: unknown}

function isIdentifier(value: string): boolean {
  return typeof value === 'string' && value.length > 0 && value.length <= 128 && !/[^a-zA-Z0-9._-]/.test(value)
}

const byteLimit = 16 * 1024

function decodeReply(stdout: string, op: Request['op']): string | undefined {
  const unavailable = new CredentialStoreError('unavailable')
  let reply: Reply
  try {
    reply = JSON.parse(stdout) as Reply
  } catch {
    throw unavailable
  }

  if (!reply || typeof reply !== 'object' || Array.isArray(reply)) throw unavailable
  if (reply.status === 'locked' || reply.status === 'denied' || reply.status === 'invalid-input') {
    throw new CredentialStoreError(reply.status)
  }

  const hasValue = Object.hasOwn(reply, 'value')
  if (op === 'get' && reply.status === 'not-found' && !hasValue) return
  if (reply.status !== 'ok') throw unavailable
  if (op !== 'get' && !hasValue) return
  if (op === 'get' && typeof reply.value === 'string') {
    const bytes = Buffer.byteLength(reply.value)
    if (bytes > 0 && bytes <= byteLimit) return reply.value
  }

  throw unavailable
}

/** Host configuration only. Never construct this adapter from model or workspace input. */
export function createMacKeychainCredentialStore(options: MacKeychainCredentialStoreOptions): CredentialStore {
  const {appId, helperPath, profileId} = options
  if (!isAbsolute(helperPath) || !isIdentifier(appId) || !isIdentifier(profileId)) {
    throw new CredentialStoreError('invalid-input')
  }

  const run = (request: Request): Promise<string | undefined> => {
    if (
      !isIdentifier(request.key) ||
      (request.op === 'set' &&
        (typeof request.value !== 'string' ||
          Buffer.byteLength(request.value) < 1 ||
          Buffer.byteLength(request.value) > byteLimit))
    ) {
      return Promise.reject(new CredentialStoreError('invalid-input'))
    }

    if (process.platform !== 'darwin') return Promise.reject(new CredentialStoreError('unavailable'))
    return new Promise((resolve, reject) => {
      const fail = () => reject(new CredentialStoreError('unavailable'))
      try {
        const child = execFile(
          helperPath,
          [],
          {encoding: 'utf8', env: {}, killSignal: 'SIGKILL', maxBuffer: 128 * 1024, timeout: 5000},
          (error, stdout) => {
            if (error) return fail()
            try {
              resolve(decodeReply(stdout, request.op))
            } catch (error_) {
              if (error_ instanceof CredentialStoreError) reject(error_)
              else fail()
            }
          },
        )
        if (!child.stdin) {
          fail()
          return
        }

        child.stdin.on('error', fail)
        child.stdin.end(JSON.stringify({appId, profileId, ...request}))
      } catch {
        fail()
      }
    })
  }

  return {
    async delete(key) {
      await run({key, op: 'delete'})
    },
    get: (key) => run({key, op: 'get'}),
    async set(key, value) {
      await run({key, op: 'set', value})
    },
  }
}
