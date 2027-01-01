import { getDictionary, hasLocale } from '../../../../dictionaries'
import { notFound, redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { Button } from '@/components/ui/button'
import { Plus, ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { ContactsTable } from './contacts-table'
import { isAdmin } from '@/lib/roles'
import { fetchAll } from '@/lib/supabase/fetch-all'
import type { Contact } from '@/types/database'

export default async function ContactsPage({ params }: {
  params: Promise<{ lang: string }>
}) {
  const { lang } = await params

  if (!hasLocale(lang)) notFound()

  const dict = await getDictionary(lang)
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect(`/${lang}/login`)
  }

  // Make sure the user is an admin
  if (!isAdmin(user)) {
    redirect(`/${lang}/dashboard/client`)
  }

  // Fetch all contacts, page by page: a plain select stops at 1,000 rows (fetchAll).
  const contacts = await fetchAll<Contact>((from, to) =>
    supabase
      .from('contacts')
      .select('*')
      .order('created_at', { ascending: false })
      .order('id')
      .range(from, to),
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Button variant="ghost" size="icon" asChild>
              <Link href={`/${lang}/dashboard/admin/crm`}>
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </Button>
            <h1 className="text-3xl font-bold">
              {lang === 'en' ? 'Contacts' : 'Contactos'}
            </h1>
          </div>
          <p className="text-muted-foreground ml-12">
            {lang === 'en'
              ? 'Manage all your contacts, leads, and customers'
              : 'Gestiona todos tus contactos, leads y clientes'}
          </p>
        </div>
        <Button asChild>
          <Link href={`/${lang}/dashboard/admin/crm/contacts/new`}>
            <Plus className="mr-1.5 size-4" />
            {lang === 'en' ? 'New Contact' : 'Nuevo Contacto'}
          </Link>
        </Button>
      </div>
      <ContactsTable contacts={contacts} dict={dict} lang={lang} />
    </div>
  )
}
