import Link from 'next/link'
import { ArrowRight, Check } from 'lucide-react'
import Image from '@/components/ui/image'
import { ServiceIcon } from '@/components/ui/service-icon'
import { Button } from '@/components/ui/button'
import { ScrollReveal } from '@/components/animations/scroll-reveal'
import { MAIN_SERVICES, showcaseCase, startingPriceOf, marketingServices, secondaryServices } from '@/lib/main-services'
import type { Service } from '@/types/database'

interface HomeServicesProps {
  lang: string
  services: Service[]
  portfolio: Array<{ slug?: string | null; image_url?: string | null }>
  title: string
  subtitle: string
}

const WHATSAPP = '523325365558'

const APP_SCREENS = [
  { src: '/brand/app-avance.webp', es: 'App de imSoft: avance de un proyecto de demostración', en: 'imSoft app: progress of a demo project' },
  { src: '/brand/app-asistente.webp', es: 'App de imSoft: asistente', en: 'imSoft app: assistant' },
]

/**
 * Services on the home page: five main ones with problem, deliverables, price and a real
 * portfolio case, and the rest in a compact list. The /services page still uses the full
 * grid (ServicesSection).
 */
export function HomeServices({ lang, services, portfolio, title, subtitle }: HomeServicesProps) {
  const es = lang !== 'en'
  const l = es ? 'es' : 'en'
  const secondary = secondaryServices(services, lang)
  const marketing = marketingServices(services, lang)
  const whatsapp = (serviceName: string) =>
    `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(es
      ? `Hola imSoft, me interesa ${serviceName.toLowerCase()} para mi negocio. ¿Podemos agendar la llamada gratuita?`
      : `Hi imSoft, I'm interested in ${serviceName.toLowerCase()} for my business. Can we schedule the free call?`)}`

  return (
    <section id="services" className="py-16 md:py-24 bg-primary text-primary-foreground">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <ScrollReveal className="text-center mb-12" direction="up">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">{title}</h2>
          <p className="text-lg text-primary-foreground/75 max-w-2xl mx-auto">{subtitle}</p>
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {MAIN_SERVICES.map((s, i) => {
            const showcase = showcaseCase(s, portfolio)
            const serviceTitle = s.title[l]
            return (
              <ScrollReveal key={s.slug} direction="up" delay={i * 0.08} className="h-full">
                <article className="flex h-full flex-col overflow-hidden rounded-2xl bg-background text-foreground shadow-lg">
                  {showcase ? (
                    <Link href={`/${lang}/portfolio/${showcase.slug}`} className="relative block aspect-[16/10] overflow-hidden bg-muted" aria-label={`${es ? 'Caso' : 'Case'}: ${showcase.name}`}>
                      <Image src={showcase.image} alt={`${showcase.name} · ${serviceTitle}`} fill sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover object-top transition-transform duration-500 hover:scale-105" />
                      <span className="absolute bottom-3 left-3 rounded-full bg-background/90 px-3 py-1 text-xs font-semibold text-foreground">
                        {es ? 'Caso real' : 'Real case'}: {showcase.name}
                      </span>
                    </Link>
                  ) : (
                    <div className="relative flex aspect-[16/10] items-start justify-center gap-5 overflow-hidden bg-secondary px-6 pt-6">
                      {/* Our own client app, with demo data: the only app here that needs no client permission. */}
                      {APP_SCREENS.map((screen, n) => (
                        <div key={screen.src} className={`relative aspect-[1280/2856] w-[36%] shrink-0 overflow-hidden rounded-[1.1rem] border-4 border-[#07142E] bg-white shadow-xl ${n === 1 ? 'mt-8' : ''}`}>
                          <Image src={screen.src} alt={es ? screen.es : screen.en} fill sizes="160px" className="object-cover object-top" />
                        </div>
                      ))}
                      <span className="absolute bottom-3 left-3 rounded-full bg-background/90 px-3 py-1 text-xs font-semibold text-foreground">
                        {es ? 'Nuestra app: imSoft Clientes' : 'Our own app: imSoft Clientes'}
                      </span>
                    </div>
                  )}
                  <div className="flex flex-1 flex-col gap-4 p-6">
                    <div>
                      <h3 className="text-xl font-bold">{serviceTitle}</h3>
                      <p className="mt-1 text-sm text-muted-foreground">{s.problem[l]}</p>
                    </div>
                    <ul className="space-y-2 text-sm">
                      {s.deliverables[l].map((e) => (
                        <li key={e} className="flex items-start gap-2">
                          <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                          <span>{e}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t pt-4">
                      <p className="text-sm font-semibold">
                        {startingPriceOf(s, lang)}
                      </p>
                      <Link href={`/${lang}/services/${s.slug}`} className="text-sm font-medium text-primary hover:underline">
                        {es ? 'Ver detalles' : 'See details'}
                      </Link>
                    </div>
                    <Button asChild className="w-full rounded-xl">
                      <a href={whatsapp(serviceTitle)} target="_blank" rel="noopener noreferrer">
                        {es ? 'Agenda una llamada gratis' : 'Book a free call'} <ArrowRight className="ml-1 size-4" aria-hidden />
                      </a>
                    </Button>
                  </div>
                </article>
              </ScrollReveal>
            )
          })}

          <ScrollReveal direction="up" delay={0.4} className="h-full">
            <div className="flex h-full flex-col justify-center rounded-2xl bg-background p-6 text-foreground shadow-lg">
              <h3 className="text-xl font-bold">{es ? 'También hacemos' : 'We also do'}</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {es ? 'Casi siempre como parte de un proyecto de los de arriba.' : 'Usually as part of one of the projects above.'}
              </p>
              <ul className="mt-4 flex flex-wrap gap-2">
                {secondary.map((s) => (
                  <li key={s.slug}>
                    <Link href={`/${lang}/services/${s.slug}`} className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/5 px-3 py-1 text-sm text-foreground transition-colors hover:bg-primary hover:text-primary-foreground">
                      <ServiceIcon slug={s.slug} className="size-3.5 shrink-0" />{s.title}
                    </Link>
                  </li>
                ))}
              </ul>
              {marketing.length > 0 && (
                <p className="mt-5 text-sm text-muted-foreground">
                  {es ? 'Y marketing digital: ' : 'And digital marketing: '}
                  {marketing.map((m, i) => (
                    <span key={m.slug}>
                      {i > 0 && ', '}
                      <Link href={`/${lang}/services/${m.slug}`} className="underline-offset-2 hover:underline">{m.title.toLowerCase()}</Link>
                    </span>
                  ))}.
                </p>
              )}
              <Link href={`/${lang}/services`} className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline">
                {es ? 'Ver todos los servicios' : 'See all services'} <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  )
}
