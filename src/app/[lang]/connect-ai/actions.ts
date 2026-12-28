'use server'

import { redirect } from 'next/navigation'
import { answerUrl } from '@/lib/ai-connector/oauth'
import { approve, checkAccessRequest } from '@/lib/ai-connector/store'
import { serviceClient, SITE_URL } from '@/lib/quotes/server'
import { createClient } from '@/lib/supabase/server'

/** The client's answer. The request is checked again: the form could have been altered. */
export async function answerAccessRequest(lang: 'es' | 'en', query: string, form: FormData) {
  const check = await checkAccessRequest(Object.fromEntries(new URLSearchParams(query)), SITE_URL)
  if (!check.ok) redirect(`/${lang}/connect-ai?${query}`)
  const { redirectUri, state } = check.request
  if (form.get('answer') !== 'allow') redirect(answerUrl(redirectUri, SITE_URL, { error: 'access_denied', state }))
  const { data: { user } } = await (await createClient()).auth.getUser()
  if (!user) redirect(`/${lang}/connect-ai?${query}`)
  let destination: string
  try {
    destination = answerUrl(redirectUri, SITE_URL, { code: await approve(serviceClient(), user.id, check.request), state })
  } catch (e) {
    console.error('[connect-ai]', e)
    destination = answerUrl(redirectUri, SITE_URL, { error: 'server_error', state })
  }
  redirect(destination)
}
