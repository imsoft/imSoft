import { createHash } from 'node:crypto'
import { beforeEach, describe, expect, it, vi } from 'vitest'

/**
 * The whole path an assistant follows, through the real routes: register, get the client's
 * permission, exchange the code, ask, renew and lose access. The database is in memory.
 */
type Row = Record<string, unknown>
const state = vi.hoisted(() => ({ tables: {} as Record<string, Row[]> }))

function from(table: string) {
  const filters: ((r: Row) => boolean)[] = []
  let write: ((rows: Row[]) => Row[]) | null = null
  const like = (v: unknown, p: string) => new RegExp(`^${p.replace(/\\(.)|[.*+?^${}()|[\]]|%|_/g, (m, esc) => (esc ? `\\${esc === '_' ? 'x5f' : esc}` : m === '%' ? '.*' : m === '_' ? '.' : `\\${m}`))}$`, 'i').test(String(v ?? ''))
  const all = () => (state.tables[table] ??= [])
  const run = () => { const hit = all().filter((r) => filters.every((f) => f(r))); return write ? write(hit) : hit }
  const add = (f: (r: Row) => boolean) => { filters.push(f); return q }
  const cmp = (v: unknown, w: unknown) => (v == null ? NaN : String(v).localeCompare(String(w)))
  const q = {
    select: () => q, order: () => q, limit: () => q,
    insert: (r: Row) => { all().push({ id: crypto.randomUUID(), revoked_at: null, connected_at: null, ...r }); return Promise.resolve({ data: null, error: null }) },
    update: (c: Row) => { write = (rows) => rows.map((r) => Object.assign(r, c)); return q },
    delete: () => { write = (rows) => { state.tables[table] = all().filter((r) => !rows.includes(r)); return rows }; return q },
    eq: (k: string, v: unknown) => add((r) => r[k] === v),
    in: (k: string, v: unknown[]) => add((r) => v.includes(r[k])),
    is: (k: string, v: unknown) => add((r) => (r[k] ?? null) === v),
    not: (k: string) => add((r) => r[k] != null),
    lt: (k: string, v: unknown) => add((r) => cmp(r[k], v) < 0),
    gt: (k: string, v: unknown) => add((r) => cmp(r[k], v) > 0),
    ilike: (k: string, v: string) => add((r) => like(r[k], v)),
    or: (s: string) => add((r) => s.split(/,(?=\w+\.)/).some((c) => { const m = /^(\w+)\.(ilike|in)\.(.*)$/.exec(c)!; return m[2] === 'in' ? m[3].slice(1, -1).split(',').includes(String(r[m[1]])) : like(r[m[1]], m[3]) })),
    maybeSingle: async () => ({ data: run()[0] ?? null, error: null }),
    single: async () => ({ data: run()[0] ?? null, error: null }),
    then: (ok: (v: unknown) => unknown) => Promise.resolve({ data: run(), error: null }).then(ok),
  }
  return q
}
const users: Record<string, Row> = { ana: { id: 'ana', email: 'a_na@x.com' }, luis: { id: 'luis', email: 'luis@x.com' } }
const db = { from, auth: { admin: { getUserById: async (id: string) => ({ data: { user: users[id] ?? null }, error: null }) } } }
vi.mock('@/lib/quotes/server', () => ({ serviceClient: () => db, SITE_URL: 'https://www.imsoft.io' }))
vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'test-secret')

const { POST: register } = await import('@/app/api/oauth/register/route')
const { POST: token } = await import('@/app/api/oauth/token/route')
const { POST: revoke } = await import('@/app/api/oauth/revoke/route')
const { POST: mcp } = await import('@/app/api/mcp/route')
const { activeConnections, approve, checkAccessRequest, revokeConnection } = await import('./store')

const SITE = 'https://www.imsoft.io', REDIRECT = 'https://claude.ai/api/mcp/auth_callback', VERIFIER = 'v'.repeat(50)
const PROJECT = '11111111-1111-4111-8111-111111111111', OTHER = '22222222-2222-4222-8222-222222222222'
const store = db as never
const post = (h: (r: Request) => Promise<Response>, f: Record<string, string>) => h(new Request(SITE, { method: 'POST', body: new URLSearchParams(f) }))

async function permission(userId = 'ana') {
  const { client_id } = await (await register(new Request(SITE, { method: 'POST', body: JSON.stringify({ redirect_uris: [REDIRECT], client_name: 'Claude' }) }))).json()
  const check = await checkAccessRequest({ client_id, redirect_uri: REDIRECT, response_type: 'code', state: 's', code_challenge: createHash('sha256').update(VERIFIER).digest('base64url'), code_challenge_method: 'S256', resource: `${SITE}/api/mcp` }, SITE)
  if (!check.ok) throw new Error(check.error)
  return { client_id, code: await approve(store, userId, check.request) }
}
const exchange = (p: { client_id: string; code: string }, extra = {}) => post(token, { grant_type: 'authorization_code', ...p, redirect_uri: REDIRECT, code_verifier: VERIFIER, resource: `${SITE}/api/mcp`, ...extra })
async function connect(userId?: string) {
  const p = await permission(userId)
  return { client_id: p.client_id, ...(await (await exchange(p)).json()) } as { client_id: string; access_token: string; refresh_token: string }
}
const rpc = (access: string | null, method: string, params: Row = {}) => mcp(new Request(`${SITE}/api/mcp`, {
  method: 'POST', body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
  headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream', 'mcp-protocol-version': '2025-06-18', ...(access ? { authorization: `Bearer ${access}` } : {}) },
}))
async function result(res: Response) {
  const text = await res.text()
  return JSON.parse(text.startsWith('{') ? text : text.split('\n').find((l) => l.startsWith('data: {'))!.slice(6)).result
}
const call = async (access: string, name: string, args: Row = {}) => result(await rpc(access, 'tools/call', { name, arguments: args }))
const read = async (access: string, name: string, args: Row = {}) => JSON.parse((await call(access, name, args)).content[0].text)

beforeEach(() => {
  const quote = (o: Row) => ({ status: 'accepted', lang: 'es', items: [{ name: 'App', quantity: 1, price: 1000 }], features: ['Catálogo'], currency: 'MXN', apply_iva: true, discount: null, payment: { milestones: [{ label: 'Anticipo', pct: 100 }], card_installments: false }, terms: { warranty_days: 30, support: 's', ownership: 'o', scope_changes: 'c', daily_penalty: 0, deadline: '2027-01-10', delivery_weeks: 4 }, valid_until: '2027-01-01', created_at: '2026-12-01', client_ip: '1.1.1.1', ...o })
  state.tables = {
    companies: [{ id: 'ca', name: 'Ana SA', user_id: 'ana' }, { id: 'cl', name: 'Luis SA', user_id: 'luis' }],
    projects: [{ id: PROJECT, company_id: 'ca', title_es: 'Tienda de Ana', total_price: 100, end_date: '2027-01-10' }, { id: OTHER, company_id: 'cl', title_es: 'SECRETO de Luis' }],
    project_tasks: [{ project_id: PROJECT, title: 'Diseño', completed: true }, { project_id: OTHER, title: 'SECRETO tarea' }],
    project_payments: [{ project_id: PROJECT, amount: 40, status: 'completed' }, { project_id: OTHER, amount: 9, notes: 'SECRETO pago', status: 'pending' }],
    quotes: [quote({ id: 'qa', number: 'COT-1', title: 'Tienda', token: 'TOKENPRIVADO', client_email: 'a_na@x.com' }), quote({ id: 'ql', number: 'COT-2', title: 'SECRETO', token: 'z', company_id: 'cl' }), quote({ id: 'qx', number: 'COT-3', title: 'SECRETO', token: 'y', client_email: 'abna@x.com' })],
    contracts: [],
    contact_messages: [{ id: 'm1', email: 'A_na@x.com', message: 'Hola', status: 'read' }, { id: 'm2', email: 'abna@x.com', message: 'SECRETO mensaje' }],
    feedbacks: [{ id: 'f', user_id: 'luis', title: 'SECRETO' }],
    ai_connections: [],
  }
})

describe('permission', () => {
  it('rejects a registration that would send the code somewhere else', async () => {
    expect((await register(new Request(SITE, { method: 'POST', body: JSON.stringify({ redirect_uris: ['https://evil.com/cb'] }) }))).status).toBe(400)
    expect(await checkAccessRequest({ client_id: 'x', redirect_uri: 'https://evil.com/cb', response_type: 'code' }, SITE)).toMatchObject({ ok: false, redirectUri: null })
  })

  it('needs the proof key', async () => {
    const { client_id } = await permission()
    expect(await checkAccessRequest({ client_id, redirect_uri: REDIRECT, response_type: 'code' }, SITE)).toMatchObject({ ok: false, error: 'invalid_request' })
  })

  it('exchanges a code once, and only with its verifier', async () => {
    const p = await permission()
    expect((await exchange(p)).status).toBe(200)
    expect(await (await exchange(p)).json()).toEqual({ error: 'invalid_grant' })
    expect((await exchange(await permission(), { code_verifier: 'w'.repeat(50) })).status).toBe(400)
  })

  it('does not accept an expired code', async () => {
    const p = await permission()
    state.tables.ai_connections[0].code_expires_at = '2020-01-01T00:00:00.000Z'
    expect((await exchange(p)).status).toBe(400)
  })

  it('stores no code or token in the clear', async () => {
    const t = await connect()
    const saved = JSON.stringify(state.tables.ai_connections)
    expect(saved).not.toContain(t.access_token)
    expect(saved).not.toContain(t.refresh_token)
  })
})

describe('reading', () => {
  it('asks for permission when there is no valid token', async () => {
    for (const t of [null, 'x'.repeat(43)]) {
      const res = await rpc(t, 'tools/list')
      expect(res.status).toBe(401)
      expect(res.headers.get('www-authenticate')).toContain(`resource_metadata="${SITE}/.well-known/oauth-protected-resource/api/mcp"`)
    }
  })

  it('offers only tools that read', async () => {
    const { tools } = await result(await rpc((await connect()).access_token, 'tools/list'))
    expect(tools.map((t: Row) => t.name)).toEqual(['get_overview', 'get_project', 'list_documents', 'get_document', 'list_messages'])
    for (const t of tools) expect(t.annotations).toMatchObject({ readOnlyHint: true, destructiveHint: false })
  })

  it('answers about the client own projects, documents and messages', async () => {
    const { access_token: t } = await connect()
    expect((await read(t, 'get_overview')).projects).toMatchObject([{ name: 'Tienda de Ana', paid: 40, remaining: 60 }])
    expect(await read(t, 'get_project', { project_id: PROJECT })).toMatchObject({ tasks: [{ title: 'Diseño', done: true }] })
    expect(await read(t, 'get_document', { number: 'cot-1' })).toMatchObject({ includes: ['Catálogo'], warranty_days: 30 })
    expect((await read(t, 'list_messages')).messages).toMatchObject([{ text: 'Hola' }])
  })

  it('never shows another client data nor the links that sign documents', async () => {
    const { access_token: t } = await connect()
    const everything = JSON.stringify(await Promise.all([call(t, 'get_overview'), call(t, 'get_project', { project_id: PROJECT }), call(t, 'list_documents'), call(t, 'get_document', { number: 'COT-1' }), call(t, 'list_messages')]))
    expect(everything).not.toMatch(/SECRETO|TOKENPRIVADO|1\.1\.1\.1/)
    expect(await call(t, 'get_project', { project_id: OTHER })).toMatchObject({ isError: true })
    expect(await call(t, 'get_document', { number: 'COT-2' })).toMatchObject({ isError: true })
  })
})

describe('renewing and losing access', () => {
  const renew = (t: { client_id: string; refresh_token: string }) => post(token, { grant_type: 'refresh_token', client_id: t.client_id, refresh_token: t.refresh_token })

  it('renews once per token, and the old access stops working', async () => {
    const t = await connect()
    const fresh = await (await renew(t)).json()
    expect((await rpc(fresh.access_token, 'tools/list')).status).toBe(200)
    expect((await rpc(t.access_token, 'tools/list')).status).toBe(401)
  })

  it('closes the connection when an old refresh token shows up again later', async () => {
    const t = await connect()
    const fresh = await (await renew(t)).json()
    expect((await renew(t)).status).toBe(400)
    expect((await rpc(fresh.access_token, 'tools/list')).status).toBe(200)
    state.tables.ai_connections[0].refreshed_at = '2020-01-01T00:00:00.000Z'
    expect((await renew(t)).status).toBe(400)
    expect((await rpc(fresh.access_token, 'tools/list')).status).toBe(401)
  })

  it('stops at once when the client removes it, and nobody else can remove it', async () => {
    const t = await connect()
    const [c] = await activeConnections(store, 'ana')
    await revokeConnection(store, 'luis', c.id)
    expect((await rpc(t.access_token, 'tools/list')).status).toBe(200)
    await revokeConnection(store, 'ana', c.id)
    expect((await rpc(t.access_token, 'tools/list')).status).toBe(401)
    expect((await renew(t)).status).toBe(400)
    expect(await activeConnections(store, 'ana')).toEqual([])
  })

  it('stops when the assistant disconnects', async () => {
    const t = await connect()
    expect((await post(revoke, { token: t.refresh_token })).status).toBe(200)
    expect((await rpc(t.access_token, 'tools/list')).status).toBe(401)
  })
})
