'use client'

import './[lang]/globals.css'
import { useEffect } from 'react'
import { StatusPage } from '@/components/brand/status-page'

/**
 * Last resort: the layout itself failed, so this page brings its own <html>. It cannot rely
 * on the theme, the fonts or the language, hence the plain button and the two languages.
 */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <html lang="es-MX">
      <body className="font-sans antialiased">
        <title>Algo falló | imSoft</title>
        <StatusPage title="Algo falló de nuestro lado" message="Vuelve a intentarlo en un momento. / Something failed on our side, please try again.">
          <button type="button" onClick={reset} className="rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground">
            Intentar de nuevo
          </button>
        </StatusPage>
      </body>
    </html>
  )
}
