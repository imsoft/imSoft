'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Boxes, Check, Code2, Globe, Rocket, Sprout, Star } from 'lucide-react'
import type { Dictionary } from '@/app/[lang]/dictionaries'
import { ScrollReveal } from "@/components/animations/scroll-reveal"
import { INSTALLMENT_TERMS, INSTALLMENTS_SAMPLE_TERM, amountFromPrice, installmentsLabel } from '@/lib/installments'
import { startingPriceLabel } from '@/config/pricing'

interface PricingSectionProps {
  dict: Dictionary
  lang: string
}

export function PricingSection({ dict, lang }: PricingSectionProps) {
  const isEs = lang === 'es'
  const [term, setTerm] = useState<number>(INSTALLMENTS_SAMPLE_TERM)

  const tiers = [
    {
      icon: Sprout,
      name: isEs ? 'Emprendedor' : 'Starter',
      slug: 'web-pages',
      price: startingPriceLabel('landing', lang),
      description: isEs
        ? 'Para emprendedores que dan su primer paso digital sin complicaciones.'
        : 'For entrepreneurs taking their first digital step without the hassle.',
      features: isEs
        ? ['Landing page de una página', 'Diseño personalizado con plantilla', 'Formulario de contacto', 'Entrega en 1 semana']
        : ['Single-page landing page', 'Custom template design', 'Contact form', 'Delivery in 1 week'],
      highlight: false,
    },
    {
      icon: Globe,
      name: isEs ? 'Páginas Web' : 'Web Pages',
      slug: 'web-pages',
      price: startingPriceLabel('web-pages', lang),
      description: isEs
        ? 'Ideal para negocios que necesitan presencia digital profesional rápida.'
        : 'Ideal for businesses that need fast professional digital presence.',
      features: isEs
        ? ['Diseño responsive y moderno', 'SEO técnico incluido', 'Dominio, hosting y SSL', 'Entrega en 2–3 semanas']
        : ['Responsive modern design', 'Technical SEO included', 'Domain, hosting & SSL', 'Delivery in 2–3 weeks'],
      highlight: false,
    },
    {
      icon: Code2,
      name: isEs ? 'Software a la Medida' : 'Custom Software',
      slug: 'software-a-medida',
      price: startingPriceLabel('software-a-medida', lang),
      description: isEs
        ? 'Para sacar tu operación de Excel y WhatsApp: un sistema hecho para cómo trabajas.'
        : 'To get your operation out of spreadsheets and WhatsApp: a system built around how you work.',
      features: isEs
        ? ['Usuarios y roles para tu equipo', 'Portal donde tus clientes consultan su estatus', 'Código 100% tuyo, sin licencias', 'Soporte primer mes incluido']
        : ['Users and roles for your team', 'Portal where clients check their status', '100% your code, no licenses', 'First month support included'],
      highlight: true,
    },
    {
      icon: Rocket,
      name: isEs ? 'Producto Digital / MVP' : 'Digital Product / MVP',
      slug: 'desarrollo-de-mvp',
      price: startingPriceLabel('desarrollo-de-mvp', lang),
      description: isEs
        ? 'Para lanzar tu producto al mercado rápido y validar con usuarios reales.'
        : 'To launch your product to market fast and validate with real users.',
      features: isEs
        ? ['Producto funcional en 6–8 semanas', 'Registro, pagos y admin incluidos', 'Arquitectura que escala sin reescribir', 'Soporte primer mes incluido']
        : ['Functional product in 6–8 weeks', 'Sign-up, payments & admin included', 'Architecture that scales without rewriting', 'First month support included'],
      highlight: false,
    },
    {
      icon: Boxes,
      name: isEs ? 'Plataforma Completa' : 'Full Platform',
      slug: 'software-a-medida',
      price: startingPriceLabel('plataforma-completa', lang),
      description: isEs
        ? 'SaaS y sistemas empresariales con varios roles y módulos, como JTP Logistics o Aduvanta.'
        : 'SaaS and enterprise systems with multiple roles and modules, like JTP Logistics or Aduvanta.',
      features: isEs
        ? ['Arquitectura a tu medida', 'IA integrada donde aplique', 'Varios paneles según el rol', 'Roadmap por etapas']
        : ['Architecture tailored to you', 'AI integrated where applicable', 'Role-based dashboards', 'Staged roadmap'],
      highlight: false,
    },
  ]

  return (
    <section className="py-16 md:py-24 bg-primary text-primary-foreground">
      <div className="mx-auto max-w-7xl px-6">
        <ScrollReveal className="text-center mb-14" direction="up">
          <h2 className="text-3xl md:text-5xl font-bold mb-4 text-primary-foreground">
            {isEs ? 'Referencia de precios' : 'Pricing reference'}
          </h2>
          <p className="text-primary-foreground/75 text-lg max-w-2xl mx-auto">
            {isEs
              ? 'Precios orientativos según el tipo de proyecto. Cada propuesta tiene precio fijo — sin cobros sorpresa al final.'
              : 'Indicative prices by project type. Every proposal has a fixed price — no surprise charges at the end.'}
          </p>
          {isEs && (
            <div className="mt-6 inline-flex flex-wrap items-center justify-center gap-2 rounded-full bg-primary-foreground/10 px-3 py-2 text-sm">
              <span className="px-1 font-medium">Paga a meses sin intereses con tarjeta de crédito:</span>
              <div role="group" aria-label="Plazo de meses sin intereses" className="flex gap-1">
                {INSTALLMENT_TERMS.map((months) => (
                  <button
                    key={months}
                    type="button"
                    aria-pressed={term === months}
                    onClick={() => setTerm(months)}
                    className={`rounded-full px-3 py-1 font-semibold transition-colors ${
                      term === months ? 'bg-primary-foreground text-primary' : 'text-primary-foreground/80 hover:bg-primary-foreground/15'
                    }`}
                  >
                    {months} MSI
                  </button>
                ))}
              </div>
            </div>
          )}
        </ScrollReveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {tiers.map((tier, i) => (
            <ScrollReveal key={tier.name} direction="up" delay={i * 0.08}>
              <div
                className={`group relative rounded-2xl border p-8 flex flex-col gap-6 h-full transition-all duration-300 ease-out cursor-pointer ${
                  tier.highlight
                    ? 'border-transparent bg-background shadow-2xl shadow-black/20 hover:shadow-3xl hover:-translate-y-2 hover:shadow-primary/25'
                    : 'border-white/80 bg-primary-foreground/10 hover:bg-primary-foreground/20 hover:border-white hover:-translate-y-2 hover:shadow-2xl hover:shadow-black/25'
                }`}
              >
                {tier.highlight && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                    <span className="inline-flex items-center gap-1.5 whitespace-nowrap bg-primary text-primary-foreground text-xs font-bold px-4 py-1.5 rounded-full shadow-lg border border-white/80">
                      <Star className="size-3 fill-current" aria-hidden />
                      {isEs ? 'Más popular' : 'Most popular'}
                    </span>
                  </div>
                )}

                <div>
                  <div className={`mb-4 flex size-12 items-center justify-center rounded-xl ${tier.highlight ? 'bg-primary/10 text-primary' : 'bg-primary-foreground/15 text-primary-foreground'}`}>
                    <tier.icon className="size-6" aria-hidden />
                  </div>
                  <h3 className={`text-xl font-bold mb-1 ${tier.highlight ? 'text-foreground' : 'text-primary-foreground'}`}>
                    {tier.name}
                  </h3>
                  <p className={`text-sm leading-relaxed ${tier.highlight ? 'text-muted-foreground' : 'text-primary-foreground/75'}`}>
                    {tier.description}
                  </p>
                </div>

                <div>
                  <div className={`text-3xl font-black transition-colors duration-300 ${tier.highlight ? 'text-primary' : 'text-primary-foreground'}`}>
                    {tier.price}
                  </div>
                  {(() => {
                    // Pesos only: interest-free installments are for Mexican cards. Not advertised below the minimum.
                    const amount = isEs ? amountFromPrice(tier.price) : null;
                    const installments = amount !== null ? installmentsLabel(amount, term) : null;
                    return installments ? (
                      <p className={`mt-1 text-sm font-medium ${tier.highlight ? 'text-muted-foreground' : 'text-primary-foreground/80'}`}>{installments}</p>
                    ) : null;
                  })()}
                </div>

                <ul className="space-y-2.5">
                  {tier.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <Check className={`h-4 w-4 mt-0.5 shrink-0 transition-transform duration-300 group-hover:scale-110 ${tier.highlight ? 'text-primary' : 'text-primary-foreground'}`} />
                      <span className={`text-sm ${tier.highlight ? 'text-muted-foreground' : 'text-primary-foreground/85'}`}>
                        {feature}
                      </span>
                    </li>
                  ))}
                </ul>

                <Link
                  href={`/${lang}/services/${tier.slug}`}
                  className={`mt-auto inline-flex items-center justify-center rounded-xl px-6 py-3 text-sm font-semibold transition-all duration-300 group-hover:scale-[1.04] ${
                    tier.highlight
                      ? 'bg-primary text-primary-foreground hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/40'
                      : 'bg-background text-foreground hover:bg-muted hover:shadow-md'
                  }`}
                >
                  {isEs ? 'Saber más' : 'Learn more'}
                </Link>
              </div>
            </ScrollReveal>
          ))}
        </div>

        <ScrollReveal className="mt-12 flex flex-col items-center gap-4" direction="up" delay={0.2}>
          <a
            href={`https://wa.me/523325365558?text=${encodeURIComponent(
              isEs
                ? 'Hola imSoft, me interesa cotizar un proyecto. Me gustaría agendar la llamada gratuita de diagnóstico.'
                : "Hi imSoft, I'm interested in getting a project quote. I'd like to schedule the free diagnostic call."
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center justify-center gap-2 rounded-xl bg-background px-7 py-3.5 text-base font-semibold text-foreground transition-all duration-300 hover:bg-muted hover:shadow-xl hover:shadow-black/20 hover:-translate-y-0.5"
          >
            <span className="text-nowrap">
              {isEs ? 'Cotiza tu proyecto gratis' : 'Get a free quote'}
            </span>
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </a>
          {isEs && (
            <nav aria-label="Guías de precios" className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm">
              <Link href="/es/blog/cuanto-cuesta-una-pagina-web-en-mexico" className="underline underline-offset-4 text-primary-foreground/90 hover:text-primary-foreground">¿Cuánto cuesta una página web?</Link>
              <Link href="/es/blog/cuanto-cuesta-desarrollar-una-app-en-mexico" className="underline underline-offset-4 text-primary-foreground/90 hover:text-primary-foreground">¿Cuánto cuesta hacer una app?</Link>
              <Link href="/es/cuanto-cuesta/tienda-en-linea" className="underline underline-offset-4 text-primary-foreground/90 hover:text-primary-foreground">¿Cuánto cuesta una tienda en línea?</Link>
              <Link href="/es/cuanto-cuesta/software-a-la-medida" className="underline underline-offset-4 text-primary-foreground/90 hover:text-primary-foreground">¿Cuánto cuesta un software a la medida?</Link>
            </nav>
          )}
          <p className="text-center text-sm text-primary-foreground/60 max-w-2xl">
            {isEs
              ? '* Precios en pesos con IVA incluido. Son referencias orientativas. Cada proyecto recibe una propuesta con precio fijo en 24 horas. Pagando por transferencia, 5 % de descuento; con tarjeta, hasta 12 meses sin intereses con bancos participantes.'
              : '* Prices in USD, before taxes. They are indicative references. Every project receives a fixed-price proposal within 24 hours. 5 % off when paying by bank transfer; Mexican credit cards can pay in up to 12 interest-free installments.'}
          </p>
        </ScrollReveal>
      </div>
    </section>
  )
}
