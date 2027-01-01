'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { StatusPage } from '@/components/brand/status-page'

const TEXT = {
  es: {
    title: 'Algo falló de nuestro lado',
    message: 'Vuelve a intentarlo. Si sigue igual, escríbenos por WhatsApp y lo revisamos.',
    retry: 'Intentar de nuevo',
    whatsapp: 'Escribir por WhatsApp',
    text: 'Hola imSoft, una página de su sitio me marcó error.',
  },
  en: {
    title: 'Something failed on our side',
    message: 'Please try again. If it keeps happening, message us on WhatsApp and we’ll look into it.',
    retry: 'Try again',
    whatsapp: 'Message us on WhatsApp',
    text: 'Hi imSoft, a page on your site showed me an error.',
  },
}

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const t = TEXT[usePathname()?.split('/')[1] === 'en' ? 'en' : 'es']

  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <StatusPage title={t.title} message={t.message}>
      <Button size="lg" onClick={reset}>{t.retry}</Button>
      <Button asChild size="lg" variant="outline">
        <a href={`https://wa.me/523325365558?text=${encodeURIComponent(t.text)}`} target="_blank" rel="noopener noreferrer">{t.whatsapp}</a>
      </Button>
    </StatusPage>
  )
}
