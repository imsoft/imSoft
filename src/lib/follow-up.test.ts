import { describe, expect, it } from 'vitest'
import { FOLLOW_UP_MARKERS, followUpDate, followUpText, stepOf } from './follow-up'
import { isClosed, markSaidNo, resolveFollowUp, scheduleFollowUp } from './follow-up-server'

describe('followUpDate', () => {
  it('skips weekends and holidays', () => {
    expect(followUpDate('2026-12-16', 2)).toBe('2026-12-18')
    expect(followUpDate('2026-12-18', 1)).toBe('2026-12-21')
    expect(followUpDate('2026-12-17', 7)).toBe('2026-12-28') // 24 and 25, then the weekend
    expect(followUpDate('2026-12-30', 1)).toBe('2027-01-04')
  })
})

it('reads the step from the marker and ignores other activities', () => {
  expect(stepOf(FOLLOW_UP_MARKERS[2])).toBe(2)
  expect(stepOf('Enviar info por WhatsApp')).toBeNull()
})

/** Fake Supabase that records writes; `rows` is what each table returns on maybeSingle. */
function fakeDb(rows: Record<string, unknown>, closed: unknown[] = [{ id: 'f1' }]) {
  const writes: Array<{ table: string; op: string; values: Record<string, unknown> }> = []
  const from = (table: string) => {
    const q: Record<string, unknown> = {}
    const chain = () => q
    Object.assign(q, {
      select: chain, eq: chain, in: chain,
      maybeSingle: async () => ({ data: rows[table] ?? null }),
      update: (values: Record<string, unknown>) => { writes.push({ table, op: 'update', values }); return q },
      insert: async (values: Record<string, unknown>) => { writes.push({ table, op: 'insert', values }); return { error: null } },
      then: (ok: (v: unknown) => void) => ok({ data: closed, error: null }),
    })
    return q
  }
  return { db: { from } as never, writes }
}
const pending = (step: 1 | 2) => ({ id: 'f1', contact_id: 'c1', description: followUpText(step), next_action: FOLLOW_UP_MARKERS[step], status: 'scheduled' })
const open = { status: 'qualification', tags: [] }

describe('resolveFollowUp', () => {
  it('sending the first one schedules the second', async () => {
    const { db, writes } = fakeDb({ activities: pending(1), contacts: open })
    const r = await resolveFollowUp(db, 'u1', 'f1', 'sent', { channel: 'whatsapp' })
    expect((r as { next: string }).next).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    expect(writes[0].values).toMatchObject({ status: 'completed', subject: 'Seguimiento 1 de 2 enviado por WhatsApp' })
    expect(writes.filter((w) => w.op === 'insert').map((w) => w.values.next_action)).toEqual([FOLLOW_UP_MARKERS[2]])
  })
  it('after the second there is nothing else', async () => {
    const { db, writes } = fakeDb({ activities: pending(2), contacts: open })
    expect(await resolveFollowUp(db, 'u1', 'f1', 'sent')).toEqual({ ok: true, next: null })
    expect(writes.some((w) => w.op === 'insert')).toBe(false)
  })
  it('a second click on the same follow-up does not schedule another', async () => {
    const { db, writes } = fakeDb({ activities: pending(1), contacts: open }, [])
    await expect(resolveFollowUp(db, 'u1', 'f1', 'sent')).rejects.toThrow('ya no está pendiente')
    expect(writes.some((w) => w.op === 'insert')).toBe(false)
  })
})

describe('whoever said no', () => {
  it('is closed and tagged', async () => {
    const { db, writes } = fakeDb({ contacts: { status: 'qualification', tags: ['offer-web-b'] } })
    await markSaidNo(db, 'u1', 'c1')
    expect(writes.find((w) => w.table === 'contacts')!.values).toMatchObject({ status: 'closed_lost', tags: ['offer-web-b', 'said-no'] })
  })
  it('cannot get a follow-up scheduled', async () => {
    const { db, writes } = fakeDb({ contacts: { status: 'qualification', tags: ['said-no'] } })
    await expect(scheduleFollowUp(db, 'u1', 'c1', { date: '2026-12-18' })).rejects.toThrow('ya dijo que no')
    expect(writes).toEqual([])
    expect(isClosed({ status: 'closed_lost', tags: null })).toBe(true)
  })
})
