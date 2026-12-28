import { getDictionary, hasLocale } from '../dictionaries';
import { notFound, redirect } from 'next/navigation';
import { panelFor } from '@/lib/panel-destination';
import { HeroHeader } from "@/components/blocks/hero-section";
import { FooterSection } from "@/components/blocks/footer-section";
import LoginForm from './login-form';
import { Logo } from "@/components/blocks/hero-section";
import { createClient } from '@/lib/supabase/server';
import type { Metadata } from 'next';
import { roleOf } from '@/lib/roles'
import { safeReturnPath } from '@/lib/ai-connector/oauth'

export const metadata: Metadata = {
  title: 'Iniciar sesión — imSoft',
  robots: { index: false, follow: false },
};

export default async function LoginPage({ params, searchParams }: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const { lang } = await params;

  if (!hasLocale(lang)) notFound();

  const dict = await getDictionary(lang);
  const supabase = await createClient();

  // With an open session the form isn't shown: it looked like the session had been
  // closed when the user had just come in through /login (bookmark or link).
  const { data: { user } } = await supabase.auth.getUser();
  const returnTo = safeReturnPath((await searchParams).next);
  if (user && returnTo) redirect(returnTo);
  if (user) redirect(panelFor(roleOf(user), lang));
  
  // Fetch contact info
  const { data: contactData } = await supabase
    .from('contact')
    .select('*')
    .limit(1)
    .maybeSingle();

  return (
    <div>
      <HeroHeader dict={dict} lang={lang} />
      <main className="pt-24">
        <div className="flex min-h-full flex-col justify-center px-6 py-12 lg:px-8">
          <div className="sm:mx-auto sm:w-full sm:max-w-sm">
            <div className="mx-auto flex justify-center">
              <Logo />
            </div>
            <h2 className="mt-10 text-center text-2xl font-bold tracking-tight text-foreground">
              {dict.auth.login.title}
            </h2>
          </div>

          <div className="mt-10 sm:mx-auto sm:w-full sm:max-w-sm">
            <LoginForm dict={dict} lang={lang} returnTo={returnTo} />
          </div>
        </div>
      </main>
      <FooterSection dict={dict} lang={lang} contactData={contactData || undefined} />
    </div>
  );
}

