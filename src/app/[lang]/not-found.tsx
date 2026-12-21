'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { BrandLogo } from '@/components/brand/logo'
import { StatusPage } from '@/components/brand/status-page'

const TEXT = {
  es: {
    title: 'Esta página no existe',
    message: 'Puede que la hayamos movido o que la dirección tenga un error. Desde aquí puedes seguir.',
    home: 'Ir al inicio',
    services: 'Ver servicios',
  },
  en: {
    title: 'This page doesn’t exist',
    message: 'We may have moved it, or the address has a typo. You can carry on from here.',
    home: 'Go to the home page',
    services: 'See services',
  },
}

export default function NotFound() {
  const lang = usePathname()?.split('/')[1] === 'en' ? 'en' : 'es'
  const t = TEXT[lang]

  return (
    <StatusPage
      title={t.title}
      message={t.message}
      code={
        // The seed of the logo stands in for the zero.
        <p className="flex items-center gap-3 font-heading text-8xl font-extrabold leading-none text-primary md:text-9xl dark:text-white" role="img" aria-label="404">
          <span aria-hidden>4</span>
          <BrandLogo variant="symbol" className="h-20 md:h-28" title="" />
          <span aria-hidden>4</span>
        </p>
      }
    >
      <Button asChild size="lg"><Link href={`/${lang}`}>{t.home}</Link></Button>
      <Button asChild size="lg" variant="outline"><Link href={`/${lang}/services`}>{t.services}</Link></Button>
    </StatusPage>
  )
}
