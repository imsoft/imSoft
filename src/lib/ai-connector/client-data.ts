import type { SupabaseClient, User } from '@supabase/supabase-js'
import { BUSINESS } from '@/config/business'
import { clientContracts, clientQuotes } from '@/lib/mobile-app/client-documents'
import { commentForApp, messageForApp } from '@/lib/mobile-app/messages'
import { chosenOptionText, deliveryTerm, paymentTermsText, type QuoteLike } from '@/lib/quotes'
import type { Project, ProjectPayment, ProjectTask } from '@/types/database'

/**
 * What an AI assistant can read on behalf of a client: the same information their panel
 * shows, never more. Every query starts from the signed-in client, because the service role
 * skips the database rules.
 *
 * The public links of quotes and contracts are left out on purpose: whoever has one can
 * accept or sign the document. The assistant gets the panel address instead.
 */
type Client = Pick<User, 'id' | 'email'>

const PROJECT_COLUMNS = 'id, title_es, title, description_es, description, status, project_type, start_date, end_date, total_price, currency, project_url, updated_at'
const TASK_COLUMNS = 'id, project_id, title, description, completed, completed_at, priority, category, order_index, updated_at'
const PAYMENT_COLUMNS = 'id, project_id, amount, currency, payment_method, payment_date, notes, status'

const DAY = 86_400_000
export function todayInMexico(now = new Date()): string {
  return now.toLocaleDateString('en-CA', { timeZone: 'America/Mexico_City' })
}
export function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(`${to.slice(0, 10)}T00:00:00Z`) - Date.parse(`${from.slice(0, 10)}T00:00:00Z`)) / DAY)
}

const day = (iso: string | null | undefined) => iso?.slice(0, 10) || null
const cents = (n: number) => Math.round(n * 100) / 100
const sum = (rows: { amount: number }[]) => cents(rows.reduce((s, r) => s + Number(r.amount), 0))

export function shapePayment(p: ProjectPayment, projectCurrency: string, today: string) {
  const date = day(p.payment_date)
  return {
    amount: Number(p.amount),
    currency: p.currency || projectCurrency,
    status: p.status,
    /** Paid: when it was paid. Pending: when it's due. */
    date,
    days_until_due: p.status === 'pending' && date ? daysBetween(today, date) : null,
    method: p.payment_method ?? null,
    concept: p.notes?.trim() || null,
  }
}

/** Progress, dates and money of one project. */
export function shapeProject(p: Project, tasks: ProjectTask[], payments: ProjectPayment[], today: string) {
  const currency = p.currency || 'MXN'
  const done = tasks.filter((t) => t.completed).length
  const same = payments.filter((x) => (x.currency || currency) === currency)
  const paid = sum(same.filter((x) => x.status === 'completed'))
  const total = p.total_price == null ? null : Number(p.total_price)
  const pending = payments.filter((x) => x.status === 'pending').sort((a, b) => (a.payment_date || '9999').localeCompare(b.payment_date || '9999'))
  const end = day(p.end_date)
  const updates = [p.updated_at, ...tasks.map((t) => t.updated_at)].filter((d): d is string => !!d).sort()
  return {
    id: p.id,
    name: p.title_es || p.title || 'Proyecto',
    status: p.status ?? null,
    start_date: day(p.start_date),
    delivery_date: end,
    /** Negative when the recorded date already passed. */
    days_until_delivery: end && p.status !== 'completed' && p.status !== 'cancelled' ? daysBetween(today, end) : null,
    tasks_done: done,
    tasks_total: tasks.length,
    progress_percent: tasks.length ? Math.round((done / tasks.length) * 100) : null,
    total_price: total,
    paid,
    remaining: total == null ? null : cents(Math.max(0, total - paid)),
    currency,
    next_payment: pending[0] ? shapePayment(pending[0], currency, today) : null,
    /** Last time imSoft recorded something here: tells how fresh the answer is. */
    last_updated: day(updates.at(-1)),
  }
}

export function shapeTask(t: ProjectTask) {
  return { title: t.title, description: t.description || null, done: !!t.completed, done_on: t.completed ? day(t.completed_at) : null, priority: t.priority ?? null, category: t.category ?? null }
}

export function plainText(html: string): string {
  return html
    .replace(/<(style|script)[\s\S]*?<\/\1>/gi, '')
    .replace(/<li[^>]*>/gi, '- ')
    .replace(/<br\s*\/?>|<\/(p|div|h[1-6]|li|tr|table|section)>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&')
    .replace(/[ \t]+/g, ' ').replace(/ ?\n ?/g, '\n').replace(/\n{3,}/g, '\n\n').trim()
}

function rows<T>(r: { data: unknown; error: { message: string } | null }): T[] {
  if (r.error) throw new Error(r.error.message)
  return (r.data ?? []) as T[]
}

async function ownProjects(db: SupabaseClient, client: Client) {
  const companies = rows<{ id: string; name: string | null }>(await db.from('companies').select('id, name').eq('user_id', client.id))
  if (!companies.length) return { companies, projects: [], tasks: [], payments: [] }
  const projects = rows<Project>(await db.from('projects').select(PROJECT_COLUMNS).in('company_id', companies.map((c) => c.id)).order('created_at', { ascending: false }))
  const ids = projects.map((p) => p.id)
  if (!ids.length) return { companies, projects, tasks: [], payments: [] }
  const [tasks, payments] = await Promise.all([
    db.from('project_tasks').select(TASK_COLUMNS).in('project_id', ids).order('order_index', { ascending: true }),
    db.from('project_payments').select(PAYMENT_COLUMNS).in('project_id', ids).order('payment_date', { ascending: true }),
  ])
  return { companies, projects, tasks: rows<ProjectTask>(tasks), payments: rows<ProjectPayment>(payments) }
}

async function ownDocuments(db: SupabaseClient, client: Client, site: string) {
  const [quotes, contracts] = await Promise.all([clientQuotes(db, client, site), clientContracts(db, client, site)])
  return {
    quotes: quotes.map((q) => ({ number: q.number, title: q.title, status: q.status, total: q.total, currency: q.currency, vat_included: q.vatIncluded, payment_option: q.paymentOption, valid_until: q.validUntil })),
    contracts: contracts.map((c) => ({ number: c.number, title: c.title, quote_number: c.quoteNumber, status: c.status, signed_on: c.signedOn, signed_by: c.signedBy })),
    ids: { quotes, contracts },
  }
}

export async function overview(db: SupabaseClient, client: Client, site: string) {
  const today = todayInMexico()
  const [own, docs] = await Promise.all([ownProjects(db, client), ownDocuments(db, client, site)])
  return {
    today,
    companies: own.companies.map((c) => c.name),
    projects: own.projects.map((p) => shapeProject(p, own.tasks.filter((t) => t.project_id === p.id), own.payments.filter((x) => x.project_id === p.id), today)),
    quotes_waiting_for_answer: docs.quotes.filter((q) => q.status === 'sent'),
    contracts_waiting_for_signature: docs.contracts.filter((c) => c.status === 'sent'),
    panel_url: `${site}/es/dashboard/client`,
    imsoft_contact: { email: BUSINESS.email, billing: BUSINESS.contactEmails.billing, support: BUSINESS.contactEmails.support, phone_and_whatsapp: BUSINESS.telephone },
  }
}

export async function projectDetail(db: SupabaseClient, client: Client, id: string) {
  const today = todayInMexico()
  const own = await ownProjects(db, client)
  const p = own.projects.find((x) => x.id === id)
  if (!p) return null
  const tasks = own.tasks.filter((t) => t.project_id === id), payments = own.payments.filter((x) => x.project_id === id)
  return {
    today,
    ...shapeProject(p, tasks, payments, today),
    description: p.description_es || p.description || null,
    type: p.project_type ?? null,
    website: p.project_url || null,
    tasks: tasks.map(shapeTask),
    payments: payments.map((x) => shapePayment(x, p.currency || 'MXN', today)),
  }
}

export async function documents(db: SupabaseClient, client: Client, site: string) {
  const { quotes, contracts } = await ownDocuments(db, client, site)
  return { quotes, contracts, open_and_sign_at: `${site}/es/dashboard/client/documents` }
}

type QuoteDetailRow = QuoteLike & { created_at: string | null }

export function shapeQuote(q: QuoteDetailRow) {
  return {
    description: q.intro || null,
    includes: q.features?.length ? q.features : q.items.map((i) => [i.name, i.description].filter(Boolean).join(': ')),
    delivery: deliveryTerm(q).text,
    payment_terms: paymentTermsText(q),
    chosen_payment_option: q.status === 'accepted' ? chosenOptionText(q) : null,
    warranty_days: q.terms.warranty_days,
    support: q.terms.support,
    ownership: q.terms.ownership,
    scope_changes: q.terms.scope_changes,
    notes: q.notes || null,
  }
}

/** Full detail of a quote or contract, looked up only among the client's own. */
export async function documentDetail(db: SupabaseClient, client: Client, site: string, number: string) {
  const { quotes, contracts, ids } = await ownDocuments(db, client, site)
  const wanted = number.trim().toUpperCase()
  const quote = ids.quotes.findIndex((q) => q.number.toUpperCase() === wanted)
  if (quote >= 0) {
    const { data, error } = await db.from('quotes').select('number, status, lang, title, intro, items, features, currency, apply_iva, discount, payment, terms, notes, valid_until, accepted_payment_option, created_at').eq('id', ids.quotes[quote].id).single()
    if (error) throw new Error(error.message)
    return { kind: 'quote' as const, ...quotes[quote], ...shapeQuote(data as unknown as QuoteDetailRow) }
  }
  const contract = ids.contracts.findIndex((c) => c.number.toUpperCase() === wanted)
  if (contract < 0) return null
  const { data, error } = await db.from('contracts').select('body_html').eq('id', ids.contracts[contract].id).single()
  if (error) throw new Error(error.message)
  return { kind: 'contract' as const, ...contracts[contract], text: plainText(data.body_html ?? '') }
}

export async function conversations(db: SupabaseClient, client: Client) {
  // The address goes into a LIKE pattern: its "_" and "%" must not match someone else's.
  const email = client.email?.replace(/[\\%_]/g, '\\$&')
  const [messages, comments] = await Promise.all([
    email ? db.from('contact_messages').select('id, message, status, created_at').ilike('email', email).order('created_at', { ascending: false }).limit(50) : { data: [], error: null },
    db.from('feedbacks').select('id, title, description, status, admin_notes, created_at').eq('user_id', client.id).order('created_at', { ascending: false }).limit(50),
  ])
  return {
    messages: rows<Parameters<typeof messageForApp>[0]>(messages).map(messageForApp).map((m) => ({ text: m.text, status: m.status, date: day(m.date) })),
    comments: rows<Parameters<typeof commentForApp>[0]>(comments).map(commentForApp).map((c) => ({ title: c.title, description: c.description, status: c.status, imsoft_reply: c.reply, date: day(c.date) })),
  }
}
