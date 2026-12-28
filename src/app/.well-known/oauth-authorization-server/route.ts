import { authorizationServerMetadata } from '@/lib/ai-connector/oauth'
import { SITE_URL } from '@/lib/quotes/server'

export function GET() {
  return Response.json(authorizationServerMetadata(SITE_URL))
}
