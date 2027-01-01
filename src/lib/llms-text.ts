/**
 * Text of /llms.txt, the summary of imSoft for AI assistants.
 *
 * Prices, discounts, contact data and links come from the same config the site publishes.
 * They used to be typed by hand and ended up contradicting each other ($800 and $809 USD for
 * the same website), which is the worst thing to hand to a model that quotes them.
 */
import { BUSINESS } from '@/config/business'
import { CITY_SERVICE_CITIES, CITY_SERVICE_CITY_LABELS, cityServiceHref, cityServicePages, cityServiceTitle } from '@/config/city-services'
import { LANDING_CITIES, LANDING_INDUSTRIES, landingHref, landingLinkText } from '@/config/landing-pages-index'
import { SERVICE_PRICE_GUIDE } from '@/config/price-guides'
import { PRICE_FLOORS, TRANSFER_DISCOUNT_PCT, usdPrice } from '@/config/pricing'
import { INSTALLMENT_TERMS, INSTALLMENTS_MIN_MXN } from '@/lib/installments'
import { MAIN_SERVICES } from '@/lib/main-services'
import { BASIC_PAGE_OFFER } from '@/lib/site-assistant'

const pesos = (n: number) => `$${n.toLocaleString('en-US')} MXN`

/** "$18,999 MXN (VAT included) / $809 USD": the peso price carries VAT, the dollar one doesn't. */
function price(p: { mxn: number; netMxn: number }): string {
  return `${pesos(p.mxn)} (VAT included) / $${usdPrice(p.netMxn).toLocaleString('en-US')} USD`
}

export interface LlmsTextOptions {
  site: string
  /** Markdown list items of the portfolio and the blog, read from the database. */
  portfolioSection: string
  blogSection: string
}

export function llmsText({ site, portfolioSection, blogSection }: LlmsTextOptions): string {
  const services = MAIN_SERVICES.map(
    (s) => `- [${s.title.es} / ${s.title.en}](${site}/es/services/${s.slug}): ${s.deliverables.en.join('. ')}. From ${price(PRICE_FLOORS[s.price])}.`,
  ).join('\n')
  const cityPages = cityServicePages()
    .map(({ city, slug }) => `- [${cityServiceTitle(city, slug)}](${site}${cityServiceHref('es', city, slug)})`)
    .join('\n')
  const industryPages = LANDING_CITIES.flatMap((city) =>
    LANDING_INDUSTRIES.map((industry) => `- [${landingLinkText('es', city, industry)}](${site}${landingHref('es', city, industry)})`),
  ).join('\n')
  const guides = Object.values(SERVICE_PRICE_GUIDE).map((g) => `- [${g.name}](${site}${g.href})`).join('\n')
  const cities = CITY_SERVICE_CITIES.map((c) => CITY_SERVICE_CITY_LABELS[c]).join(', ')

  return `# imSoft

> imSoft es un estudio de desarrollo de software en Guadalajara, México. Hace páginas web, tiendas en línea, software a la medida, aplicaciones móviles y plataformas SaaS para empresas, a precio fijo: el código es 100% del cliente y el primer mes de soporte está incluido.

imSoft (also written as imsoft) is a software development studio based in Guadalajara, Jalisco, Mexico, operating since 2019. It builds websites, online stores, custom software, mobile apps and SaaS platforms for businesses, and also offers digital marketing.

## What sets imSoft apart

- Fixed price from the proposal, delivered within 24 hours. No hourly billing, no surprise charges.
- The client owns 100% of the code. No licenses, no lock-in.
- Visible progress from the first week.
- First month of support included after delivery.

## Core services

${services}
- [Todos los servicios / All services](${site}/es/services)

## Pricing

Starting prices. Peso prices include Mexican VAT; dollar prices are for clients abroad, without it.

- One-page website for a business that has none: ${price(BASIC_PAGE_OFFER)}, ready in ${BASIC_PAGE_OFFER.days} days
- Landing page (Emprendedor plan): from ${price(PRICE_FLOORS.landing)}
- Website with several sections: from ${price(PRICE_FLOORS['web-pages'])}
- Online store: from ${price(PRICE_FLOORS['tiendas-en-linea'])}
- Custom software: from ${price(PRICE_FLOORS['software-a-medida'])}
- MVP / digital product: from ${price(PRICE_FLOORS['desarrollo-de-mvp'])}
- Mobile app: from ${price(PRICE_FLOORS['aplicaciones-moviles'])}
- Full platform / SaaS: from ${price(PRICE_FLOORS['plataforma-completa'])}
- ${TRANSFER_DISCOUNT_PCT}% off when paying by bank transfer. Interest-free installments (${INSTALLMENT_TERMS.join(', ')} months) with participating Mexican credit cards on projects from ${pesos(INSTALLMENTS_MIN_MXN)}.

### Price guides (Spanish)

${guides}

## Frequently asked questions

**¿Cuánto cuesta una página web con imSoft? / How much does a website cost with imSoft?**
A one-page website for a business that has none costs ${price(BASIC_PAGE_OFFER)}. A website with several sections starts at ${price(PRICE_FLOORS['web-pages'])}, with domain, hosting, SSL, responsive design and technical SEO included. The price is fixed.

**¿Cuánto cuesta un software a la medida? / How much does custom software cost?**
A first system for a business operation starts at ${price(PRICE_FLOORS['software-a-medida'])}. A full platform with several modules starts at ${price(PRICE_FLOORS['plataforma-completa'])}.

**¿Cuánto tiempo tarda un proyecto? / How long does a project take?**
One-page website for a business that has none: ${BASIC_PAGE_OFFER.days} days. Landing page: 1 week. Website with several sections: 2 to 3 weeks. MVP or first system: 6 to 8 weeks. Full platforms are built in stages over several months. The delivery date is set in the proposal.

**¿El código es mío? / Do I own the code?**
Yes. 100% of the code belongs to the client, with no licenses.

**¿Incluye soporte? / Is support included?**
Yes. The first month after delivery is included, and there are optional monthly maintenance plans after that.

**¿Hacen aplicaciones móviles? / Do you build mobile apps?**
Yes. iOS and Android apps with the client's own brand, published in the stores.

**¿Trabajan fuera de Guadalajara? / Do you work outside Guadalajara?**
Yes. imSoft works remotely with clients across Mexico and abroad, in Spanish and English.

## Service area

Guadalajara metropolitan area (Guadalajara, Zapopan, Tlaquepaque, Tonalá, Tlajomulco) and, remotely, the rest of Mexico and clients abroad. Pages by city: ${cities}.

${cityPages}

### By industry

${industryPages}

## Technology

Next.js, React and TypeScript for web; React Native for mobile apps; PostgreSQL (Supabase) for databases and users; Stripe for payments; Vercel for hosting.

## About

- [Nosotros / About](${site}/es/about): Who we are and how we work.
${portfolioSection}
${blogSection}
## Contact

- Website: ${site} (Spanish: ${site}/es, English: ${site}/en)
- WhatsApp and phone: ${BUSINESS.telephone}
- Email: ${BUSINESS.email}
- Form: ${site}/es/contact (the first call is free, with no commitment)
- Location: Guadalajara, Jalisco, Mexico
- Profiles: ${BUSINESS.sameAs.join(', ')}
`
}
