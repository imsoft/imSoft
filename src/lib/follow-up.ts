/**
 * Follow-ups for prospects who got an example or a price and went quiet. Pure logic:
 * dates and default texts. The I/O lives in src/lib/follow-up-server.ts.
 *
 * Each pending follow-up is a row in `activities` (type `task`, status `scheduled`) whose
 * `next_action` holds the marker below and whose `description` is the message to send.
 */

export type FollowUpStep = 1 | 2

/** Value of `activities.next_action` that tells follow-ups apart from other scheduled activities. */
export const FOLLOW_UP_MARKERS: Record<FollowUpStep, string> = { 1: 'prospect-follow-up-1', 2: 'prospect-follow-up-2' }

/** Contact tag: they said no (or "not now"). Nobody writes to them again. */
export const SAID_NO_TAG = 'said-no'

/** Days until the second and last follow-up, counted from the first. */
export const DAYS_TO_SECOND = 7

/** Days nobody should get a sales message (MM-DD), besides weekends. */
const HOLIDAYS = new Set(['01-01', '05-01', '09-16', '12-12', '12-24', '12-25', '12-31'])

export function stepOf(marker: string | null | undefined): FollowUpStep | null {
  if (marker === FOLLOW_UP_MARKERS[1]) return 1
  if (marker === FOLLOW_UP_MARKERS[2]) return 2
  return null
}

/** `date` (YYYY-MM-DD) plus `days`, moved forward to the next working day. */
export function followUpDate(date: string, days: number): string {
  const d = new Date(`${date}T12:00:00Z`)
  d.setUTCDate(d.getUTCDate() + days)
  while (d.getUTCDay() === 0 || d.getUTCDay() === 6 || HOLIDAYS.has(d.toISOString().slice(5, 10))) d.setUTCDate(d.getUTCDate() + 1)
  return d.toISOString().slice(0, 10)
}

export function followUpText(step: FollowUpStep): string {
  return step === 1
    ? 'Hola, buen día. ¿Pudo ver el ejemplo de la página? Si quiere le ajusto algo, o lo platicamos en 5 minutos por aquí.'
    : 'Hola, buen día. ¿Le sigue interesando la página? Si quiere avanzar, me dice y empezamos. Si por ahora no es el momento, no hay problema; aquí quedo a la orden.'
}

export interface FollowUpRow {
  id: string
  contactId: string
  company: string
  step: FollowUpStep
  /** YYYY-MM-DD in Guadalajara. */
  date: string
  text: string
  contact: { social_links: import('@/types/database').SocialLink[] | null; instagram_url: string | null; phone: string | null }
}

export const FOLLOW_UP_ACTIONS = ['sent', 'replied', 'said-no', 'postpone'] as const
export type FollowUpAction = (typeof FOLLOW_UP_ACTIONS)[number]
