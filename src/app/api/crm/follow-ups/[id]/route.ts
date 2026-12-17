import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin, serviceClient } from '@/lib/quotes/server'
import { FOLLOW_UP_ACTIONS } from '@/lib/follow-up'
import { resolveFollowUp } from '@/lib/follow-up-server'
import { CHANNELS } from '@/lib/social-message'

/** Resolves a pending follow-up. Body: { action, text?, channel?, days? }. */
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAdmin()
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status })
  const { id } = await params
  const body = await req.json().catch(() => ({}))
  const days = body.days === undefined ? undefined : Number(body.days)
  if (!FOLLOW_UP_ACTIONS.includes(body.action) || (days !== undefined && (!Number.isInteger(days) || days < 1 || days > 120))) return NextResponse.json({ error: 'Acción o días no válidos' }, { status: 400 })
  try {
    return NextResponse.json(await resolveFollowUp(serviceClient(), auth.userId, id, body.action, {
      text: typeof body.text === 'string' ? body.text : undefined,
      channel: CHANNELS.includes(body.channel) ? body.channel : undefined,
      days,
    }))
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Error' }, { status: 400 })
  }
}
