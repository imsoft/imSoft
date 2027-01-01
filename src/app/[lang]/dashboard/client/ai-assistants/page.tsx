import { notFound, redirect } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { resourceUrl } from '@/lib/ai-connector/oauth'
import { activeConnections } from '@/lib/ai-connector/store'
import { serviceClient, SITE_URL } from '@/lib/quotes/server'
import { createClient } from '@/lib/supabase/server'
import { hasLocale } from '../../../dictionaries'
import { removeConnection } from './actions'
import { CopyAddress } from './copy-address'

/** How the client connects their own AI assistant, and which ones have access. */
export default async function AiAssistantsPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  const { data: { user } } = await (await createClient()).auth.getUser()
  if (!user) redirect(`/${lang}/login`)
  const isEs = lang === 'es'
  const connections = await activeConnections(serviceClient(), user.id).catch((e) => { console.error('[client/ai-assistants]', e); return null })
  const date = (iso: string) => new Date(iso).toLocaleDateString(isEs ? 'es-MX' : 'en-US', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'America/Mexico_City' })

  const steps = isEs
    ? ['Copia esta dirección:', 'En Claude o ChatGPT, abre la configuración, busca los conectores y agrega uno nuevo con esa dirección. Ponle de nombre «imSoft».', 'Inicia sesión con tu cuenta de imSoft y toca «Permitir».']
    : ['Copy this address:', 'In Claude or ChatGPT, open settings, find connectors and add a new one with that address. Name it "imSoft".', 'Sign in with your imSoft account and tap "Allow".']
  const examples = isEs
    ? ['¿Cómo va mi proyecto?', '¿Qué falta para la entrega?', '¿Cuánto he pagado y cuánto me queda?', '¿Cuándo es mi siguiente pago?', '¿Qué incluye mi cotización?', '¿Cuánto dura la garantía?']
    : ["How is my project going?", "What's left before delivery?", 'How much have I paid and how much is left?', 'When is my next payment?', 'What does my quote include?', 'How long is the warranty?']

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold">{isEs ? 'Conectar mi IA' : 'Connect my AI'}</h1>
        <p className="text-muted-foreground">{isEs ? 'Pregúntale a tu asistente por tus proyectos con imSoft, con tus propias palabras.' : 'Ask your assistant about your imSoft projects, in your own words.'}</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{isEs ? 'Cómo conectarla' : 'How to connect it'}</CardTitle>
          <CardDescription>{isEs ? 'Se hace una sola vez. Tu asistente solo podrá leer; no puede cambiar, firmar ni pagar nada.' : "You only do this once. Your assistant can only read; it can't change, sign or pay anything."}</CardDescription>
        </CardHeader>
        <CardContent>
          <ol className="list-decimal space-y-4 pl-5 text-sm">
            <li className="space-y-2"><p>{steps[0]}</p><CopyAddress address={resourceUrl(SITE_URL)} isEs={isEs} /></li>
            <li>{steps[1]}</li>
            <li>{steps[2]}</li>
          </ol>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{isEs ? 'Qué puedes preguntar' : 'What you can ask'}</CardTitle>
          <CardDescription>{isEs ? 'Lo que quieras sobre tus proyectos, pagos y documentos. Por ejemplo:' : 'Anything about your projects, payments and documents. For example:'}</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="grid list-disc gap-2 pl-5 text-sm sm:grid-cols-2">{examples.map((e) => <li key={e}>{e}</li>)}</ul>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>{isEs ? 'Asistentes con acceso' : 'Assistants with access'}</CardTitle></CardHeader>
        <CardContent>
          {connections === null ? (
            <p className="text-sm text-muted-foreground">{isEs ? 'No pudimos cargar tus conexiones. Intenta de nuevo en unos minutos.' : "We couldn't load your connections. Try again in a few minutes."}</p>
          ) : connections.length === 0 ? (
            <p className="text-sm text-muted-foreground">{isEs ? 'Todavía no has conectado ninguno.' : "You haven't connected any yet."}</p>
          ) : (
            <ul className="divide-y">
              {connections.map((c) => (
                <li key={c.id} className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0">
                  <div>
                    <p className="font-medium">{c.client_name}</p>
                    <p className="text-sm text-muted-foreground">
                      {isEs ? 'Conectado el' : 'Connected on'} {date(c.connected_at)}{c.last_used_at ? ` · ${isEs ? 'último uso' : 'last used'} ${date(c.last_used_at)}` : ''}
                    </p>
                  </div>
                  <form action={removeConnection.bind(null, lang, c.id)}>
                    <Button type="submit" variant="outline" size="sm" aria-label={isEs ? `Quitar acceso a ${c.client_name}` : `Remove access for ${c.client_name}`}>{isEs ? 'Quitar acceso' : 'Remove access'}</Button>
                  </form>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
