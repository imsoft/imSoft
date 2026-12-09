/**
 * Usage record of the site assistant: one row per message a visitor sends. It does two jobs.
 *
 * Limits. The in-memory limiter of the route only sees one server instance, so it stops a
 * visitor hammering the chat but not many addresses at once. These counts live in the
 * database, so they hold across instances, and the daily total is what bounds the bill
 * whatever the number of addresses.
 *
 * Measurement. A conversation is the set of rows that share `conversation_id`; it converted
 * if any of them has `lead_saved`. That is the number to compare with the site before the
 * chat. The text of the conversation is not stored, only that it happened.
 *
 * Table and view: supabase/migrations/20261208_assistant_requests.sql; the `source` column,
 * supabase/migrations/20261209_assistant_requests_source.sql.
 */
import { createHmac, randomUUID } from 'node:crypto'
import type { SupabaseClient } from '@supabase/supabase-js'
import type { AssistantLang, AssistantSource } from '@/lib/site-assistant-text'

export const USAGE_TABLE = 'assistant_requests'

/** Messages one address may send in ten minutes and in a day, and all addresses together in a day. */
export const USAGE_LIMITS = { perAddressShort: 30, perAddressDay: 120, everyoneDay: 2000 } as const

const SHORT_WINDOW_MS = 10 * 60 * 1000
const DAY_MS = 24 * 60 * 60 * 1000
/** How long a row is kept; the privacy notice states the same period. */
export const USAGE_RETENTION_DAYS = 365

export interface UsageCounts {
  addressShort: number
  addressDay: number
  everyoneDay: number
}

export type UsageVerdict = 'ok' | 'address' | 'everyone'

/** Whether one more message fits: 'address' when this visitor is over, 'everyone' when the day's total is spent. */
export function usageVerdict(counts: UsageCounts): UsageVerdict {
  if (counts.everyoneDay >= USAGE_LIMITS.everyoneDay) return 'everyone'
  if (counts.addressShort >= USAGE_LIMITS.perAddressShort || counts.addressDay >= USAGE_LIMITS.perAddressDay) return 'address'
  return 'ok'
}

/**
 * The visitor's address as a keyed hash: enough to count their messages, useless to anyone
 * who reads the table without the key.
 */
export function addressHash(ip: string, key: string): string {
  return createHmac('sha256', key).update(ip).digest('hex').slice(0, 32)
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

/** The conversation id the browser sent, or a new one if it sent none or something else. */
export function conversationId(value: unknown): string {
  return typeof value === 'string' && UUID.test(value) ? value.toLowerCase() : randomUUID()
}

/** Counts of the last ten minutes and the last day, or null if the table can't be read. */
export async function readUsage(db: SupabaseClient, hash: string, now: number = Date.now()): Promise<UsageCounts | null> {
  const shortAgo = new Date(now - SHORT_WINDOW_MS).toISOString()
  const dayAgo = new Date(now - DAY_MS).toISOString()
  const count = (since: string, ofAddress: boolean) => {
    const q = db.from(USAGE_TABLE).select('id', { count: 'exact', head: true }).gte('created_at', since)
    return ofAddress ? q.eq('ip_hash', hash) : q
  }
  const [short, day, everyone] = await Promise.all([count(shortAgo, true), count(dayAgo, true), count(dayAgo, false)])
  if (short.error || day.error || everyone.error) return null
  return { addressShort: short.count ?? 0, addressDay: day.count ?? 0, everyoneDay: everyone.count ?? 0 }
}

export interface UsageRow {
  hash: string
  conversation: string
  lang: AssistantLang
  /** Which message of the visitor this is within the conversation, from 1. */
  userTurn: number
  /** Where the conversation happens; the site when omitted. */
  source?: AssistantSource
}

/**
 * The row as the table takes it. `source` is only sent for the app: the column defaults to
 * 'web', so the site keeps recording even before the column exists.
 */
export function usageInsert(row: UsageRow, withSource = true): Record<string, string | number> {
  const base = { ip_hash: row.hash, conversation_id: row.conversation, lang: row.lang, user_turn: row.userTurn }
  return withSource && row.source === 'app' ? { ...base, source: 'app' } : base
}

/** Records the message and returns the row id, or null if it could not be written. */
export async function recordUsage(db: SupabaseClient, row: UsageRow): Promise<number | null> {
  const insert = (withSource: boolean) => db.from(USAGE_TABLE).insert(usageInsert(row, withSource)).select('id').single()
  let { data, error } = await insert(true)
  // Without the `source` column yet, the message still has to count toward the limits.
  if (error && row.source === 'app') ({ data, error } = await insert(false))
  if (error) return null
  // Now and then, drop what is older than the retention period.
  if (Math.random() < 0.01) {
    const limit = new Date(Date.now() - USAGE_RETENTION_DAYS * DAY_MS).toISOString()
    void db.from(USAGE_TABLE).delete().lt('created_at', limit).then(() => undefined)
  }
  return (data as { id: number }).id
}

/** Marks the message in which the visitor left their contact details. */
export async function markLeadSaved(db: SupabaseClient, id: number): Promise<void> {
  await db.from(USAGE_TABLE).update({ lead_saved: true }).eq('id', id)
}
