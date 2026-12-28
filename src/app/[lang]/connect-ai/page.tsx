import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import { Check, X } from 'lucide-react'
import { BrandLogo } from '@/components/brand/logo'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { answerUrl } from '@/lib/ai-connector/oauth'
import { checkAccessRequest } from '@/lib/ai-connector/store'
import { SITE_URL } from '@/lib/quotes/server'
import { createClient } from '@/lib/supabase/server'
import { hasLocale } from '../dictionaries'
import { answerAccessRequest } from './actions'

export const metadata: Metadata = { title: 'Conectar tu IA — imSoft', robots: { index: false, follow: false }, referrer: 'no-referrer' }

/** Where the client allows (or not) an AI assistant to read their panel. */
export default async function ConnectAiPage({ params, searchParams }: {
  params: Promise<{ lang: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  const isEs = lang === 'es'
  const search = await searchParams
  const check = await checkAccessRequest(search, SITE_URL)

  if (!check.ok) {
    if (check.redirectUri) redirect(answerUrl(check.redirectUri, SITE_URL, { error: check.error, state: check.state }))
    return (
      <main className="flex min-h-svh items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>{isEs ? 'No pudimos abrir esta conexión' : "We couldn't open this connection"}</CardTitle>
            <CardDescription>
              {isEs
                ? 'El enlace está incompleto o viene de una app que imSoft no reconoce. No se compartió nada. Vuelve a tu asistente e intenta conectarlo otra vez.'
                : "The link is incomplete or comes from an app imSoft doesn't recognize. Nothing was shared. Go back to your assistant and try connecting again."}
            </CardDescription>
          </CardHeader>
        </Card>
      </main>
    )
  }

  const query = new URLSearchParams(Object.entries(search).filter((e): e is [string, string] => typeof e[1] === 'string')).toString()
  const { data: { user } } = await (await createClient()).auth.getUser()
  if (!user) redirect(`/${lang}/login?next=${encodeURIComponent(`/${lang}/connect-ai?${query}`)}`)

  const { assistant } = check.request
  const can = isEs
    ? ['Ver tus proyectos, su avance y fechas de entrega', 'Ver tus pagos hechos y pendientes', 'Leer tus cotizaciones, contratos y mensajes con imSoft']
    : ['See your projects, their progress and delivery dates', 'See your payments, made and pending', 'Read your quotes, contracts and messages with imSoft']
  const cannot = isEs
    ? ['Cambiar, firmar o pagar algo', 'Ver tu contraseña o datos de otros clientes']
    : ['Change, sign or pay anything', "See your password or other clients' data"]

  return (
    <main className="flex min-h-svh items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <BrandLogo variant="symbol" className="mb-2 size-10" />
          <CardTitle className="text-xl">{isEs ? `¿Permitir que ${assistant} lea tu panel de imSoft?` : `Allow ${assistant} to read your imSoft panel?`}</CardTitle>
          <CardDescription>{isEs ? 'Entraste como' : 'Signed in as'} <span className="font-medium break-all text-foreground">{user.email}</span></CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          <div className="space-y-2">
            <p className="font-medium">{isEs ? 'Podrá:' : 'It will be able to:'}</p>
            <ul className="space-y-2">{can.map((t) => <li key={t} className="flex gap-2"><Check aria-hidden className="mt-0.5 size-4 shrink-0 text-primary" />{t}</li>)}</ul>
          </div>
          <div className="space-y-2">
            <p className="font-medium">{isEs ? 'No podrá:' : "It won't be able to:"}</p>
            <ul className="space-y-2">{cannot.map((t) => <li key={t} className="flex gap-2"><X aria-hidden className="mt-0.5 size-4 shrink-0 text-muted-foreground" />{t}</li>)}</ul>
          </div>
          <p className="text-muted-foreground">
            {isEs
              ? `Lo que ${assistant} lea se maneja con sus propias reglas de privacidad. Puedes quitar el permiso cuando quieras en tu panel, en «Conectar mi IA». Permítelo solo si tú empezaste esta conexión.`
              : `Whatever ${assistant} reads is handled under its own privacy rules. You can remove access any time in your panel, under "Connect my AI". Only allow it if you started this connection.`}
          </p>
        </CardContent>
        <CardFooter>
          <form action={answerAccessRequest.bind(null, lang, query)} className="flex w-full gap-2">
            <Button type="submit" name="answer" value="deny" variant="outline" className="flex-1">{isEs ? 'Cancelar' : 'Cancel'}</Button>
            <Button type="submit" name="answer" value="allow" className="flex-1">{isEs ? 'Permitir' : 'Allow'}</Button>
          </form>
        </CardFooter>
      </Card>
    </main>
  )
}
