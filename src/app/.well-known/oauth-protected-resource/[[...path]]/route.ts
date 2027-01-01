import { protectedResourceMetadata } from '@/lib/ai-connector/oauth'
import { SITE_URL } from '@/lib/quotes/server'

/** Answers both at the root and at /api/mcp: assistants look in either place. */
export async function GET(_req: Request, { params }: { params: Promise<{ path?: string[] }> }) {
  const path = (await params).path?.join('/')
  if (path && path !== 'api/mcp') return Response.json({ error: 'not_found' }, { status: 404 })
  return Response.json(protectedResourceMetadata(SITE_URL))
}
