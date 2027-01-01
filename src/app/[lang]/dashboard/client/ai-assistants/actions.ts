'use server'

import { revalidatePath } from 'next/cache'
import { revokeConnection } from '@/lib/ai-connector/store'
import { serviceClient } from '@/lib/quotes/server'
import { createClient } from '@/lib/supabase/server'

export async function removeConnection(lang: 'es' | 'en', id: string) {
  const { data: { user } } = await (await createClient()).auth.getUser()
  if (!user) return
  await revokeConnection(serviceClient(), user.id, id)
  revalidatePath(`/${lang}/dashboard/client/ai-assistants`)
}
