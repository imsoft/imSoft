import type { SupabaseClient, User } from '@supabase/supabase-js'
import {
  ACCESS_SECONDS, CODE_SECONDS, REFRESH_SECONDS, SCOPE,
  assistantFor, hashSecret, isChallenge, isMetadataClientId, newSecret, redirectMatches, redirectsOfClientId, resourceMatches, resourceUrl, validRedirects, verifierMatches,
} from './oauth'

/** Permissions clients give to their AI assistants (table ai_connections). */

/** Secret that signs client ids. The service key already lives only on the server. */
export function connectorSecret(): string {
  const s = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!s) throw new Error('SUPABASE_SERVICE_ROLE_KEY is missing')
  return s
}

const after = (seconds: number, now: Date) => new Date(now.getTime() + seconds * 1000).toISOString()

/** Redirect addresses of a client id: signed by us, or published by the assistant itself. */
async function redirectsOf(clientId: string): Promise<string[] | null> {
  if (!isMetadataClientId(clientId)) return redirectsOfClientId(clientId, connectorSecret())
  try {
    const res = await fetch(clientId, { redirect: 'error', signal: AbortSignal.timeout(5000), headers: { accept: 'application/json' }, next: { revalidate: 3600 } })
    if (!res.ok) return null
    const text = await res.text()
    if (text.length > 20_000) return null
    const doc = JSON.parse(text) as { client_id?: unknown; redirect_uris?: unknown }
    if (doc.client_id !== clientId || !Array.isArray(doc.redirect_uris)) return null
    // The document can list addresses we don't allow: keep the ones we do.
    return validRedirects(doc.redirect_uris.filter((u) => typeof u === 'string' && assistantFor(u)).slice(0, 5))
  } catch (e) {
    console.error('[ai-connector] client metadata', e)
    return null
  }
}

export interface AccessRequest {
  clientId: string
  redirectUri: string
  assistant: string
  challenge: string
  state: string | null
}
export type AccessCheck =
  | { ok: true; request: AccessRequest }
  /** `redirectUri` only when it's trusted: otherwise the error is shown here, never sent out. */
  | { ok: false; error: string; redirectUri: string | null; state: string | null }

export async function checkAccessRequest(p: Record<string, string | string[] | undefined>, site: string): Promise<AccessCheck> {
  const one = (k: string) => (typeof p[k] === 'string' ? (p[k] as string) : '')
  const clientId = one('client_id'), redirectUri = one('redirect_uri'), state = one('state') || null
  const assistant = assistantFor(redirectUri)
  const registered = clientId && assistant ? await redirectsOf(clientId) : null
  if (!assistant || !registered || !redirectMatches(registered, redirectUri)) return { ok: false, error: 'invalid_client', redirectUri: null, state }
  const fail = (error: string): AccessCheck => ({ ok: false, error, redirectUri, state })
  if (one('response_type') !== 'code') return fail('unsupported_response_type')
  if (!isChallenge(p.code_challenge) || one('code_challenge_method') !== 'S256') return fail('invalid_request')
  if (!resourceMatches(one('resource'), resourceUrl(site))) return fail('invalid_target')
  if (one('scope') && !one('scope').split(' ').includes(SCOPE)) return fail('invalid_scope')
  return { ok: true, request: { clientId, redirectUri, assistant, challenge: p.code_challenge, state } }
}

/** Records the client's approval and returns the single-use code for the assistant. */
export async function approve(db: SupabaseClient, userId: string, r: AccessRequest, now = new Date()): Promise<string> {
  const code = newSecret()
  // Approvals that were never finished.
  await db.from('ai_connections').delete().eq('user_id', userId).is('connected_at', null).lt('code_expires_at', now.toISOString())
  const { error } = await db.from('ai_connections').insert({
    user_id: userId, client_id: r.clientId, client_name: r.assistant, redirect_uri: r.redirectUri,
    code_hash: hashSecret(code), code_challenge: r.challenge, code_expires_at: after(CODE_SECONDS, now),
  })
  if (error) throw new Error(error.message)
  return code
}

export interface Tokens {
  access_token: string
  token_type: 'Bearer'
  expires_in: number
  refresh_token: string
  scope: string
}

function issue(now: Date) {
  const access = newSecret(), refresh = newSecret()
  const tokens: Tokens = { access_token: access, token_type: 'Bearer', expires_in: ACCESS_SECONDS, refresh_token: refresh, scope: SCOPE }
  const columns = { access_hash: hashSecret(access), access_expires_at: after(ACCESS_SECONDS, now), refresh_hash: hashSecret(refresh), refresh_expires_at: after(REFRESH_SECONDS, now), refreshed_at: now.toISOString() }
  return { tokens, columns }
}

/** Exchanges the code. Null when it isn't valid (invalid_grant). */
export async function exchangeCode(db: SupabaseClient, p: { code: string; clientId: string; redirectUri: string; verifier: string }, now = new Date()): Promise<Tokens | null> {
  const hash = hashSecret(p.code)
  // Clearing the code and reading the row in one step makes it single-use even with two requests at once.
  const { data: row, error } = await db.from('ai_connections').update({ code_hash: null }).eq('code_hash', hash).is('revoked_at', null)
    .select('id, client_id, redirect_uri, code_challenge, code_expires_at').maybeSingle()
  if (error) throw new Error(error.message)
  if (!row || row.client_id !== p.clientId || row.redirect_uri !== p.redirectUri || new Date(row.code_expires_at) <= now || !verifierMatches(p.verifier, row.code_challenge)) return null
  const { tokens, columns } = issue(now)
  const { error: saveError } = await db.from('ai_connections').update({ ...columns, connected_at: now.toISOString() }).eq('id', row.id)
  if (saveError) throw new Error(saveError.message)
  return tokens
}

/** Seconds in which repeating a refresh is a lost answer or a race, not a stolen token. */
const REUSE_GRACE_SECONDS = 60

/** New tokens for old ones; each refresh token works once. */
export async function refreshTokens(db: SupabaseClient, p: { refreshToken: string; clientId: string }, now = new Date()): Promise<Tokens | null> {
  const hash = hashSecret(p.refreshToken)
  const { tokens, columns } = issue(now)
  const { data: row, error } = await db.from('ai_connections').update({ ...columns, previous_refresh_hash: hash })
    .eq('refresh_hash', hash).eq('client_id', p.clientId).is('revoked_at', null).gt('refresh_expires_at', now.toISOString()).select('id').maybeSingle()
  if (error) throw new Error(error.message)
  if (row) return tokens
  await db.from('ai_connections').update({ revoked_at: now.toISOString() })
    .eq('previous_refresh_hash', hash).is('revoked_at', null).lt('refreshed_at', after(-REUSE_GRACE_SECONDS, now))
  return null
}

export async function revokeByToken(db: SupabaseClient, token: string, now = new Date()): Promise<void> {
  const hash = hashSecret(token)
  for (const column of ['refresh_hash', 'access_hash']) {
    const { error } = await db.from('ai_connections').update({ revoked_at: now.toISOString() }).eq(column, hash).is('revoked_at', null)
    if (error) throw new Error(error.message)
  }
}

export async function revokeConnection(db: SupabaseClient, userId: string, id: string, now = new Date()): Promise<void> {
  const { error } = await db.from('ai_connections').update({ revoked_at: now.toISOString() }).eq('id', id).eq('user_id', userId)
  if (error) throw new Error(error.message)
}

export interface Connection {
  id: string
  client_name: string
  connected_at: string
  last_used_at: string | null
}

export async function activeConnections(db: SupabaseClient, userId: string, now = new Date()): Promise<Connection[]> {
  const { data, error } = await db.from('ai_connections').select('id, client_name, connected_at, last_used_at')
    .eq('user_id', userId).is('revoked_at', null).not('connected_at', 'is', null).gt('refresh_expires_at', now.toISOString()).order('connected_at', { ascending: false })
  if (error) throw new Error(error.message)
  return data as Connection[]
}

/** The client behind an access token; null when it expired, was revoked or never existed. */
export async function userFromAccessToken(db: SupabaseClient, header: string | null, now = new Date()): Promise<User | null> {
  const token = /^Bearer ([\w-]{43})$/i.exec(header ?? '')?.[1]
  if (!token) return null
  const { data: row, error } = await db.from('ai_connections').update({ last_used_at: now.toISOString() })
    .eq('access_hash', hashSecret(token)).is('revoked_at', null).gt('access_expires_at', now.toISOString()).select('user_id').maybeSingle()
  if (error) throw new Error(error.message)
  if (!row) return null
  const { data, error: userError } = await db.auth.admin.getUserById(row.user_id)
  if (userError || !data.user) return null
  const banned = (data.user as User & { banned_until?: string }).banned_until
  return banned && new Date(banned) > now ? null : data.user
}
