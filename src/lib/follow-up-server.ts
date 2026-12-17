/** Follow-up list of the CRM: reading, scheduling and closing. Server only. */
import type { SupabaseClient } from '@supabase/supabase-js'
import { CHANNEL_LABEL, type Channel } from '@/lib/social-message'
import { DAYS_TO_SECOND, FOLLOW_UP_MARKERS, SAID_NO_TAG, followUpDate, followUpText, stepOf, type FollowUpAction, type FollowUpRow, type FollowUpStep } from '@/lib/follow-up'

const MARKERS = Object.values(FOLLOW_UP_MARKERS)

export function localDate(d = new Date()): string {
  return d.toLocaleDateString('en-CA', { timeZone: 'America/Mexico_City' })
}

const atNine = (date: string) => new Date(`${date}T09:00:00-06:00`).toISOString()

interface ContactState { status: string | null; tags: string[] | null }

/** Lost, won or said no: they get no more follow-ups. */
export function isClosed(c: ContactState): boolean {
  return c.status === 'closed_lost' || c.status === 'closed_won' || (c.tags ?? []).includes(SAID_NO_TAG)
}

/** Pending follow-ups by date, leaving out contacts closed since they were scheduled. */
export async function pendingFollowUps(db: SupabaseClient): Promise<FollowUpRow[]> {
  const { data, error } = await db
    .from('activities')
    .select('id, contact_id, description, scheduled_at, next_action, contacts(id, first_name, last_name, company, phone, instagram_url, social_links, status, tags)')
    .eq('status', 'scheduled')
    .in('next_action', MARKERS)
    .order('scheduled_at', { ascending: true })
    .limit(300)
  if (error) throw new Error(error.message)
  return (data ?? []).flatMap((a) => {
    const c = a.contacts as unknown as (ContactState & { id: string; first_name: string | null; last_name: string | null; company: string | null } & FollowUpRow['contact']) | null
    const step = stepOf(a.next_action as string)
    if (!c || !step || !a.scheduled_at || isClosed(c)) return []
    return [{
      id: a.id as string,
      contactId: c.id,
      company: c.company || [c.first_name, c.last_name].filter(Boolean).join(' ') || '—',
      step,
      date: localDate(new Date(a.scheduled_at as string)),
      text: (a.description as string) ?? '',
      contact: { social_links: c.social_links, instagram_url: c.instagram_url, phone: c.phone },
    }]
  })
}

async function cancelPending(db: SupabaseClient, contactId: string) {
  const { error } = await db.from('activities').update({ status: 'cancelled', updated_at: new Date().toISOString() }).eq('contact_id', contactId).eq('status', 'scheduled').in('next_action', MARKERS)
  if (error) throw new Error(error.message)
}

/** Schedules a follow-up, replacing any pending one for the same contact. Refuses closed contacts. */
export async function scheduleFollowUp(db: SupabaseClient, userId: string, contactId: string, opts: { date: string; step?: FollowUpStep; text?: string }) {
  const { data: c } = await db.from('contacts').select('status, tags').eq('id', contactId).maybeSingle()
  if (!c) throw new Error('Contacto no encontrado')
  if (isClosed(c as ContactState)) throw new Error('Este contacto ya dijo que no o está cerrado; no se le programan seguimientos.')
  await cancelPending(db, contactId)
  const step = opts.step ?? 1
  const { error } = await db.from('activities').insert({
    contact_id: contactId, activity_type: 'task', subject: `Seguimiento ${step} de 2`, description: opts.text?.trim() || followUpText(step),
    status: 'scheduled', scheduled_at: atNine(opts.date), next_action: FOLLOW_UP_MARKERS[step], created_by: userId,
  })
  if (error) throw new Error(error.message)
  return { date: opts.date, step }
}

/** They said no: pending follow-ups are cancelled and the contact is closed for good. */
export async function markSaidNo(db: SupabaseClient, userId: string, contactId: string, reason = 'Dijo que no. No se le vuelve a escribir.') {
  const { data: c } = await db.from('contacts').select('status, tags').eq('id', contactId).maybeSingle()
  if (!c) throw new Error('Contacto no encontrado')
  const now = new Date().toISOString()
  await cancelPending(db, contactId)
  const { error } = await db.from('contacts').update({ status: 'closed_lost', tags: [...new Set([...((c.tags as string[] | null) ?? []), SAID_NO_TAG])], updated_at: now }).eq('id', contactId)
  if (error) throw new Error(error.message)
  // Unsent emails would be written to them too.
  await db.from('outreach_emails').update({ status: 'skipped', updated_at: now }).eq('contact_id', contactId).eq('status', 'draft')
  await db.from('outreach_emails').update({ status: 'closed', updated_at: now }).eq('contact_id', contactId).eq('status', 'sent')
  await db.from('activities').insert({ contact_id: contactId, activity_type: 'note', subject: 'No le interesa: cerrado', description: reason, status: 'completed', completed_at: now, created_by: userId })
  return { ok: true }
}

/** What happened with a pending follow-up. Sending the first one schedules the second, a week later. */
export async function resolveFollowUp(db: SupabaseClient, userId: string, id: string, action: FollowUpAction, opts: { text?: string; channel?: Channel; days?: number } = {}) {
  const { data: a } = await db.from('activities').select('id, contact_id, description, next_action, status').eq('id', id).maybeSingle()
  const step = stepOf(a?.next_action as string | undefined)
  if (!a || !step || a.status !== 'scheduled') throw new Error('Ese seguimiento ya no está pendiente.')
  const contactId = a.contact_id as string
  const now = new Date().toISOString()
  const today = localDate()

  if (action === 'said-no') return markSaidNo(db, userId, contactId)
  if (action === 'postpone') {
    const date = followUpDate(today, opts.days ?? 1)
    const { error } = await db.from('activities').update({ scheduled_at: atNine(date), updated_at: now }).eq('id', id).eq('status', 'scheduled')
    if (error) throw new Error(error.message)
    return { ok: true, next: date }
  }
  if (action === 'replied') {
    await cancelPending(db, contactId)
    const { error } = await db.from('activities').insert({ contact_id: contactId, activity_type: 'note', subject: 'Contestó: se detienen los seguimientos', description: 'Contestó antes del siguiente seguimiento.', status: 'completed', completed_at: now, created_by: userId })
    if (error) throw new Error(error.message)
    return { ok: true, next: null }
  }

  // `.select()` tells whether this call closed it: two quick clicks must not schedule two.
  const { data: closed, error } = await db.from('activities').update({
    status: 'completed', completed_at: now, updated_at: now, description: opts.text?.trim() || a.description,
    subject: `Seguimiento ${step} de 2 enviado${opts.channel ? ` por ${CHANNEL_LABEL[opts.channel]}` : ''}`,
  }).eq('id', id).eq('status', 'scheduled').select('id')
  if (error) throw new Error(error.message)
  if (!closed?.length) throw new Error('Ese seguimiento ya no está pendiente.')
  if (step === 2) return { ok: true, next: null }
  const next = await scheduleFollowUp(db, userId, contactId, { date: followUpDate(today, DAYS_TO_SECOND), step: 2 })
  return { ok: true, next: next.date }
}
