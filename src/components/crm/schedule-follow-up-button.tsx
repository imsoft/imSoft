'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { Clock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'

/** Puts the contact on the follow-up list; used right after sending an example or a price. */
export function ScheduleFollowUpButton({ contactId, lang }: { contactId: string; lang: string }) {
  const es = lang !== 'en'
  const router = useRouter()
  const [busy, setBusy] = useState(false)

  async function schedule(days: number) {
    setBusy(true)
    try {
      const r = await fetch('/api/crm/follow-ups', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contactId, days }) })
      const j = await r.json().catch(() => ({}))
      if (!r.ok) throw new Error(j.error || r.statusText)
      toast.success(es ? `Seguimiento programado para el ${j.date}` : `Follow-up scheduled for ${j.date}`)
      router.refresh()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : String(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild><Button variant="outline" disabled={busy}><Clock className="mr-2 h-4 w-4" />{es ? 'Programar seguimiento' : 'Schedule follow-up'}</Button></DropdownMenuTrigger>
      <DropdownMenuContent>
        {([[1, 'Mañana', 'Tomorrow'], [2, 'En 2 días', 'In 2 days'], [7, 'En una semana', 'In a week'], [30, 'En un mes', 'In a month']] as const).map(([days, labelEs, labelEn]) => (
          <DropdownMenuItem key={days} onSelect={() => schedule(days)}>{es ? labelEs : labelEn}</DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
