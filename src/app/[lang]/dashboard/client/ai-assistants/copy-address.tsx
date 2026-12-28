'use client'

import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'

export function CopyAddress({ address, isEs }: { address: string; isEs: boolean }) {
  const [copied, setCopied] = useState(false)
  async function copy() {
    try {
      await navigator.clipboard.writeText(address)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error(isEs ? 'No se pudo copiar. Selecciona la dirección y cópiala.' : "Couldn't copy. Select the address and copy it.")
    }
  }
  return (
    <div className="flex flex-wrap items-center gap-2">
      <code className="min-w-0 flex-1 rounded-md bg-muted px-3 py-2 text-sm break-all">{address}</code>
      <Button type="button" variant="outline" onClick={copy}>
        {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
        {copied ? (isEs ? 'Copiada' : 'Copied') : (isEs ? 'Copiar' : 'Copy')}
      </Button>
    </div>
  )
}
