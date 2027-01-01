import { registeredClientId, validRedirects } from '@/lib/ai-connector/oauth'
import { connectorSecret } from '@/lib/ai-connector/store'

/** Registers an assistant (RFC 7591). Only addresses of known assistants; nothing is stored. */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { redirect_uris?: unknown } | null
  const redirects = validRedirects(body?.redirect_uris)
  if (!redirects) return Response.json({ error: 'invalid_redirect_uri' }, { status: 400 })
  return Response.json({
    client_id: registeredClientId(redirects, connectorSecret()),
    client_id_issued_at: Math.floor(Date.now() / 1000),
    redirect_uris: redirects,
    grant_types: ['authorization_code', 'refresh_token'],
    response_types: ['code'],
    token_endpoint_auth_method: 'none',
  }, { status: 201, headers: { 'Cache-Control': 'no-store' } })
}
