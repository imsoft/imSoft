import { resourceMatches, resourceUrl } from '@/lib/ai-connector/oauth'
import { exchangeCode, refreshTokens } from '@/lib/ai-connector/store'
import { serviceClient, SITE_URL } from '@/lib/quotes/server'

const headers = { 'Cache-Control': 'no-store', Pragma: 'no-cache' }
const fail = (error: string, status = 400) => Response.json({ error }, { status, headers })

/** Gives the assistant its tokens, in exchange for the client's approval or a previous token. */
export async function POST(req: Request) {
  const form = await req.formData().catch(() => null)
  if (!form) return fail('invalid_request')
  const field = (k: string) => { const v = form.get(k); return typeof v === 'string' ? v : '' }
  if (!resourceMatches(field('resource'), resourceUrl(SITE_URL))) return fail('invalid_target')
  const clientId = field('client_id'), grant = field('grant_type')
  try {
    if (grant === 'authorization_code') {
      const p = { code: field('code'), clientId, redirectUri: field('redirect_uri'), verifier: field('code_verifier') }
      if (Object.values(p).some((v) => !v)) return fail('invalid_request')
      const tokens = await exchangeCode(serviceClient(), p)
      return tokens ? Response.json(tokens, { headers }) : fail('invalid_grant')
    }
    if (grant === 'refresh_token') {
      const p = { refreshToken: field('refresh_token'), clientId }
      if (Object.values(p).some((v) => !v)) return fail('invalid_request')
      const tokens = await refreshTokens(serviceClient(), p)
      return tokens ? Response.json(tokens, { headers }) : fail('invalid_grant')
    }
    return fail('unsupported_grant_type')
  } catch (e) {
    console.error('[oauth/token]', e)
    return fail('server_error', 500)
  }
}
