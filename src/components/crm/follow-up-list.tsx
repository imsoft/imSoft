'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { Check, Clock, Copy, ExternalLink, MessageCircle, MessageSquareReply, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { CHANNEL_LABEL, channelsOf } from '@/lib/social-message'
import type { FollowUpAction, FollowUpRow } from '@/lib/follow-up'

const longDate = (date: string, es: boolean) => new Date(`${date}T12:00:00Z`).toLocaleDateString(es ? 'es-MX' : 'en-US', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' })

/** Who is due a follow-up today, with the message ready to copy, and what comes next. */
export function FollowUpList({ lang, rows, today }: { lang: string; rows: FollowUpRow[]; today: string }) {
  const es = lang !== 'en'
  const due = rows.filter((r) => r.date <= today)
  const upcoming = rows.filter((r) => r.date > today)

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex flex-wrap items-baseline justify-between gap-2 text-base">
          <span>{es ? 'Seguimientos de hoy' : "Today's follow-ups"}</span>
          <span className="text-sm font-normal text-muted-foreground tabular-nums">{es ? `${due.length} para hoy · ${upcoming.length} próximos` : `${due.length} due · ${upcoming.length} upcoming`}</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {due.length === 0 ? (
          <p className="text-sm text-muted-foreground">{es ? 'Hoy no le toca seguimiento a nadie.' : 'Nobody is due a follow-up today.'}</p>
        ) : (
          <ul className="divide-y">{due.map((r) => <FollowUpItem key={r.id} row={r} lang={lang} today={today} />)}</ul>
        )}
        {upcoming.length > 0 && (
          <details className="text-sm">
            <summary className="cursor-pointer text-muted-foreground">{es ? 'Ver próximos' : 'Show upcoming'}</summary>
            <ul className="mt-2 space-y-1">
              {upcoming.map((r) => (
                <li key={r.id} className="flex justify-between gap-3">
                  <Link href={`/${lang}/dashboard/admin/crm/contacts/${r.contactId}`} className="truncate hover:underline">{r.company}</Link>
                  <span className="shrink-0 text-muted-foreground">{longDate(r.date, es)}</span>
                </li>
              ))}
            </ul>
          </details>
        )}
      </CardContent>
    </Card>
  )
}

function FollowUpItem({ row, lang, today }: { row: FollowUpRow; lang: string; today: string }) {
  const es = lang !== 'en'
  const router = useRouter()
  const [text, setText] = useState(row.text)
  const [busy, setBusy] = useState(false)
  // The first one is where the conversation is: WhatsApp when there is a phone, otherwise Instagram.
  const channel = channelsOf(row.contact, text).find((c) => c.url)

  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      toast.success(es ? 'Mensaje copiado' : 'Message copied')
    } catch {
      toast.error(es ? 'No se pudo copiar' : 'Could not copy')
    }
  }

  async function resolve(action: FollowUpAction, days?: number) {
    setBusy(true)
    try {
      const r = await fetch(`/api/crm/follow-ups/${row.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action, days, ...(action === 'sent' ? { text, channel: channel?.channel } : {}) }) })
      const j = await r.json().catch(() => ({}))
      if (!r.ok) throw new Error(j.error || r.statusText)
      const done = {
        sent: j.next ? (es ? `Registrado. El segundo seguimiento queda para el ${longDate(j.next, true)}.` : `Logged. Second follow-up on ${longDate(j.next, false)}.`) : es ? 'Registrado. Era el último seguimiento.' : 'Logged. That was the last follow-up.',
        replied: es ? 'Anotado: se detienen los seguimientos.' : 'Noted: follow-ups stopped.',
        'said-no': es ? 'Cerrado. Ya no se le escribe.' : 'Closed. No more messages.',
        postpone: es ? `Pospuesto al ${longDate(j.next ?? today, true)}.` : `Postponed to ${longDate(j.next ?? today, false)}.`,
      }
      toast.success(done[action])
      router.refresh()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : String(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <li className="space-y-2 py-4 first:pt-0">
      <div className="flex flex-wrap items-center gap-2">
        <Link href={`/${lang}/dashboard/admin/crm/contacts/${row.contactId}`} className="font-medium hover:underline">{row.company}</Link>
        <Badge variant="outline">{es ? `${row.step} de 2` : `${row.step} of 2`}</Badge>
        {row.date < today && <Badge variant="outline" className="border-amber-500/50 text-amber-700 dark:text-amber-400">{es ? `Tocaba el ${longDate(row.date, true)}` : `Was due ${longDate(row.date, false)}`}</Badge>}
      </div>
      <textarea aria-label={es ? `Mensaje para ${row.company}` : `Message for ${row.company}`} value={text} onChange={(e) => setText(e.target.value)} rows={3} className="w-full rounded-md border bg-background p-3 text-sm leading-relaxed" />
      <div className="flex flex-wrap gap-2">
        <Button size="sm" onClick={copy} disabled={!text.trim()}><Copy className="mr-1.5 h-3.5 w-3.5" />{es ? 'Copiar' : 'Copy'}</Button>
        {channel?.url && (
          <Button size="sm" variant="outline" asChild>
            <a href={channel.url} target="_blank" rel="noopener noreferrer">
              {channel.channel === 'whatsapp' ? <MessageCircle className="mr-1.5 h-3.5 w-3.5" /> : <ExternalLink className="mr-1.5 h-3.5 w-3.5" />}
              {es ? 'Abrir' : 'Open'} {CHANNEL_LABEL[channel.channel]}
            </a>
          </Button>
        )}
        <Button size="sm" variant="outline" onClick={() => resolve('sent')} disabled={busy || !text.trim()}><Check className="mr-1.5 h-3.5 w-3.5" />{es ? 'Ya lo envié' : 'Already sent'}</Button>
        <Button size="sm" variant="outline" onClick={() => resolve('replied')} disabled={busy}><MessageSquareReply className="mr-1.5 h-3.5 w-3.5" />{es ? 'Ya contestó' : 'Replied'}</Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild><Button size="sm" variant="ghost" disabled={busy}><Clock className="mr-1.5 h-3.5 w-3.5" />{es ? 'Posponer' : 'Postpone'}</Button></DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onSelect={() => resolve('postpone', 1)}>{es ? 'Al siguiente día hábil' : 'Next working day'}</DropdownMenuItem>
            <DropdownMenuItem onSelect={() => resolve('postpone', 7)}>{es ? 'Una semana' : 'One week'}</DropdownMenuItem>
            <DropdownMenuItem onSelect={() => resolve('postpone', 30)}>{es ? 'Un mes' : 'One month'}</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <Button size="sm" variant="ghost" onClick={() => resolve('said-no')} disabled={busy}><X className="mr-1.5 h-3.5 w-3.5" />{es ? 'Dijo que no' : 'Said no'}</Button>
      </div>
    </li>
  )
}
