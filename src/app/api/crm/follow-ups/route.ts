import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin, serviceClient } from '@/lib/quotes/server'
import { followUpDate } from '@/lib/follow-up'
import { localDate, scheduleFollowUp } from '@/lib/follow-up-server'

/** Schedules the first follow-up of a contact. Body: { contactId, days, text? }. */
export async function POST(req: NextRequest) {
  const auth = await requireAdmin()
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status })
  const body = await req.json().catch(() => ({}))
  const days = Number(body.days)
  if (typeof body.contactId !== 'string' || !Number.isInteger(days) || days < 0 || days > 120) return NextResponse.json({ error: 'Faltan contactId o días (0 a 120)' }, { status: 400 })
  try {
    return NextResponse.json(await scheduleFollowUp(serviceClient(), auth.userId, body.contactId, { date: followUpDate(localDate(), days), text: typeof body.text === 'string' ? body.text : undefined }))
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Error' }, { status: 400 })
  }
}
