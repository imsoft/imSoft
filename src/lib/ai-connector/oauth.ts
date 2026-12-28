/**
 * OAuth 2.1 rules for the AI connector: which assistants can ask for access and how each
 * request is validated. Pure logic, no I/O.
 *
 * Why our own tokens instead of the Supabase session: a Supabase token can write and even
 * delete the account through the app API. These only open /api/mcp, which is read-only.
 */
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto'

export const SCOPE = 'client:read'
export const CODE_SECONDS = 5 * 60
export const ACCESS_SECONDS = 60 * 60
export const REFRESH_SECONDS = 90 * 24 * 60 * 60

/**
 * Where a code may be sent. Registration is open to anyone, so this list is what stops a
 * stranger from registering as "Claude" and receiving a client's code on their own site.
 */
const ASSISTANT_HOSTS: Record<string, { name: string; path: RegExp }> = {
  'claude.ai': { name: 'Claude', path: /^\/api\/mcp\/auth_callback$/ },
  'claude.com': { name: 'Claude', path: /^\/api\/mcp\/auth_callback$/ },
  'chatgpt.com': { name: 'ChatGPT', path: /^\/(connector_platform_oauth_redirect|connector\/oauth\/[\w-]+)$/ },
}

/** Client ids that are the URL of a metadata document, only from the assistants' own sites. */
const METADATA_HOSTS = ['claude.ai', 'claude.com', 'chatgpt.com']

function parse(url: string): URL | null {
  try {
    const u = new URL(url)
    return u.username || u.password || u.hash ? null : u
  } catch {
    return null
  }
}

function isLoopback(u: URL): boolean {
  return u.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(u.hostname)
}

/** Name of the assistant that owns the redirect address; null when it isn't allowed. */
export function assistantFor(redirectUri: string): string | null {
  const u = parse(redirectUri)
  if (!u) return null
  if (isLoopback(u)) return 'App en esta computadora'
  const host = u.protocol === 'https:' && !u.port ? ASSISTANT_HOSTS[u.hostname] : undefined
  return host?.path.test(u.pathname) ? host.name : null
}

export function isMetadataClientId(clientId: string): boolean {
  const u = parse(clientId)
  return !!u && u.protocol === 'https:' && !u.port && u.pathname.length > 1 && METADATA_HOSTS.includes(u.hostname)
}

/** Exact match, except the port of a local app, which changes on every run (RFC 8252). */
export function redirectMatches(registered: string[], requested: string): boolean {
  if (registered.includes(requested)) return true
  const r = parse(requested)
  if (!r || !isLoopback(r)) return false
  return registered.some((uri) => {
    const u = parse(uri)
    return !!u && isLoopback(u) && u.hostname === r.hostname && u.pathname === r.pathname && u.search === r.search
  })
}

export function validRedirects(v: unknown): string[] | null {
  if (!Array.isArray(v) || v.length < 1 || v.length > 5) return null
  return v.every((u): u is string => typeof u === 'string' && u.length <= 300 && assistantFor(u) !== null) ? v : null
}

const sign = (body: string, secret: string) => createHmac('sha256', secret).update(`ai-connector-client:${body}`).digest('base64url')

/** The client id carries its own signed registration, so open registration stores nothing. */
export function registeredClientId(redirects: string[], secret: string): string {
  const body = Buffer.from(JSON.stringify(redirects)).toString('base64url')
  return `${body}.${sign(body, secret)}`
}

export function redirectsOfClientId(clientId: string, secret: string): string[] | null {
  const [body, mac, extra] = clientId.split('.')
  if (!body || !mac || extra !== undefined || !sameText(mac, sign(body, secret))) return null
  try {
    return validRedirects(JSON.parse(Buffer.from(body, 'base64url').toString('utf8')))
  } catch {
    return null
  }
}

function sameText(a: string, b: string): boolean {
  const x = Buffer.from(a), y = Buffer.from(b)
  return x.length === y.length && timingSafeEqual(x, y)
}

export const newSecret = () => randomBytes(32).toString('base64url')
export const hashSecret = (s: string) => createHash('sha256').update(s).digest('hex')

export function isChallenge(v: unknown): v is string {
  return typeof v === 'string' && /^[\w-]{43}$/.test(v)
}

export function verifierMatches(verifier: string, challenge: string): boolean {
  return /^[\w.~-]{43,128}$/.test(verifier) && sameText(createHash('sha256').update(verifier).digest('base64url'), challenge)
}

/** Missing is accepted: these tokens only open one resource. */
export function resourceMatches(resource: string | null | undefined, expected: string): boolean {
  return !resource || resource.replace(/\/$/, '') === expected
}

/** Address the assistant gets the answer on. `iss` tells it who is answering (RFC 9207). */
export function answerUrl(redirectUri: string, issuer: string, params: Record<string, string | null | undefined>): string {
  const u = new URL(redirectUri)
  for (const [k, v] of Object.entries({ ...params, iss: issuer })) if (v) u.searchParams.set(k, v)
  return u.toString()
}

/** Only the consent page can be a destination after signing in: never an open redirect. */
export function safeReturnPath(v: unknown): string | null {
  return typeof v === 'string' && v.length <= 3000 && /^\/(es|en)\/connect-ai\?[^\\\s]*$/.test(v) ? v : null
}

export const RETURN_COOKIE = 'after_login'

export function authorizationServerMetadata(site: string) {
  return {
    issuer: site,
    authorization_endpoint: `${site}/es/connect-ai`,
    token_endpoint: `${site}/api/oauth/token`,
    registration_endpoint: `${site}/api/oauth/register`,
    revocation_endpoint: `${site}/api/oauth/revoke`,
    response_types_supported: ['code'],
    grant_types_supported: ['authorization_code', 'refresh_token'],
    code_challenge_methods_supported: ['S256'],
    token_endpoint_auth_methods_supported: ['none'],
    revocation_endpoint_auth_methods_supported: ['none'],
    client_id_metadata_document_supported: true,
    authorization_response_iss_parameter_supported: true,
    scopes_supported: [SCOPE],
  }
}

export const resourceUrl = (site: string) => `${site}/api/mcp`

export function protectedResourceMetadata(site: string) {
  return { resource: resourceUrl(site), authorization_servers: [site], scopes_supported: [SCOPE], bearer_methods_supported: ['header'], resource_name: 'imSoft' }
}
