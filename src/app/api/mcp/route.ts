import { createMcpHandler } from '@modelcontextprotocol/server'
import { SCOPE } from '@/lib/ai-connector/oauth'
import { buildServer } from '@/lib/ai-connector/server'
import { userFromAccessToken } from '@/lib/ai-connector/store'
import { serviceClient, SITE_URL } from '@/lib/quotes/server'

/** Where a client's AI assistant reads their imSoft information (MCP, read-only). */
async function handle(req: Request): Promise<Response> {
  const db = serviceClient()
  let user
  try {
    user = await userFromAccessToken(db, req.headers.get('authorization'))
  } catch (e) {
    // Not a 401: the assistant would throw away a permission that is still good.
    console.error('[mcp] session', e)
    return Response.json({ error: 'temporarily_unavailable' }, { status: 503 })
  }
  if (!user) {
    const sentToken = req.headers.has('authorization') ? 'error="invalid_token", ' : ''
    return Response.json({ error: 'invalid_token' }, {
      status: 401,
      headers: { 'WWW-Authenticate': `Bearer ${sentToken}resource_metadata="${SITE_URL}/.well-known/oauth-protected-resource/api/mcp", scope="${SCOPE}"` },
    })
  }
  const client = user
  const res = await createMcpHandler(() => buildServer(db, client, SITE_URL)).fetch(req)
  res.headers.set('Cache-Control', 'no-store')
  return res
}

export { handle as GET, handle as POST, handle as DELETE }
