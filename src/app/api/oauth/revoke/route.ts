import { revokeByToken } from '@/lib/ai-connector/store'
import { serviceClient } from '@/lib/quotes/server'

/** The assistant gives up its access (RFC 7009): always 200, whether or not the token existed. */
export async function POST(req: Request) {
  const token = (await req.formData().catch(() => null))?.get('token')
  if (typeof token !== 'string' || !token) return Response.json({ error: 'invalid_request' }, { status: 400 })
  try {
    await revokeByToken(serviceClient(), token)
    return new Response(null, { status: 200 })
  } catch (e) {
    console.error('[oauth/revoke]', e)
    return Response.json({ error: 'server_error' }, { status: 503 })
  }
}
