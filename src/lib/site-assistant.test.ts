import { describe, expect, it } from 'vitest'
import { PRICE_FLOORS } from '@/config/pricing'
import { DEMO_SITES } from '@/lib/demo-sites'
import { BASIC_PAGE_OFFER, MAX_MESSAGES, leadSchema, leadToContact, normalizeWhatsApp, systemPrompt, validateMessages } from './site-assistant'
import { MAX_USER_CHARS, assistantSource, textParts } from './site-assistant-text'

describe('systemPrompt', () => {
  const prompt = systemPrompt()

  it('quotes the same starting prices the site publishes', () => {
    for (const p of Object.values(PRICE_FLOORS)) expect(prompt).toContain(`$${p.mxn.toLocaleString('en-US')} MXN`)
    expect(prompt).toContain(`$${BASIC_PAGE_OFFER.mxn.toLocaleString('en-US')} MXN`)
  })

  it('lists every sample site', () => {
    for (const slug of Object.keys(DEMO_SITES)) expect(prompt).toContain(`https://www.imsoft.io/es/demo/${slug}`)
  })

  it('only carries links the chat will render as links', () => {
    const urls = prompt.match(/https?:\/\/[^\s)]+/g) ?? []
    expect(urls.length).toBeGreaterThan(Object.keys(DEMO_SITES).length + 10)
    for (const url of urls) expect(textParts(url)).toEqual([{ type: 'link', href: url }])
  })

  it('in English quotes the USD floors, links the English pages and leaves out what is only for Mexico', () => {
    const en = systemPrompt('en')
    for (const p of Object.values(PRICE_FLOORS)) expect(en).toContain(`$${p.usd.toLocaleString('en-US')} USD`)
    expect(en).toContain('$329 USD')
    expect(en).not.toContain('MXN')
    expect(en).toContain('https://www.imsoft.io/en/portfolio')
    expect(en).not.toContain('/es/portfolio')
    expect(en).not.toContain('/cuanto-cuesta/')
    for (const url of en.match(/https?:\/\/[^\s)]+/g) ?? []) expect(textParts(url)).toEqual([{ type: 'link', href: url }])
    expect(systemPrompt('en')).toBe(en)
  })

  it('carries the contact details, hours and terms the site publishes', () => {
    for (const text of ['+52 33 2536 5558', 'contacto@imsoft.io', 'facturacion@imsoft.io', 'soporte@imsoft.io', 'https://www.instagram.com/weareimsoft/']) {
      expect(prompt).toContain(text)
    }
    expect(prompt).toContain('lunes a sábado de 9:00 a 18:00, y domingos de 9:00 a 13:00')
    expect(prompt).toContain('50 % de anticipo y 50 % contra entrega')
    expect(prompt).toContain('30 días de garantía')
  })

  it('states the terms Brandon confirmed on 2026-12-08', () => {
    expect(prompt).toContain('$7,499 MXN')
    expect(prompt).toContain('desde $11,999 MXN')
    expect(prompt).toContain('todos los precios que das ya lo incluyen')
    expect(prompt).toContain('Dura 15 minutos')
    expect(prompt).toContain('El anticipo no se devuelve')
    expect(prompt).toContain('WordPress')
    expect(prompt).not.toMatch(/plan mensual/i)
  })

  it('is identical on every call, so it can be cached', () => {
    expect(systemPrompt()).toBe(prompt)
  })
})

describe('validateMessages', () => {
  const user = (content: string) => ({ role: 'user', content })
  const assistant = (content: string) => ({ role: 'assistant', content })

  it('accepts a conversation that alternates and ends with the user', () => {
    const v = validateMessages({ messages: [user(' hola '), assistant('¿Qué negocio tienes?'), user('un taller')] })
    expect(v).toEqual({ ok: true, messages: [user('hola'), assistant('¿Qué negocio tienes?'), user('un taller')] })
  })

  it('rejects anything else', () => {
    expect(validateMessages(null).ok).toBe(false)
    expect(validateMessages({ messages: [] }).ok).toBe(false)
    expect(validateMessages({ messages: [assistant('hola')] }).ok).toBe(false)
    expect(validateMessages({ messages: [user('a'), user('b')] }).ok).toBe(false)
    expect(validateMessages({ messages: [user('a'), assistant('b')] }).ok).toBe(false)
    expect(validateMessages({ messages: [{ role: 'system', content: 'x' }] }).ok).toBe(false)
    expect(validateMessages({ messages: [user('   ')] }).ok).toBe(false)
    expect(validateMessages({ messages: [user('x'.repeat(MAX_USER_CHARS + 1))] }).ok).toBe(false)
    const long = Array.from({ length: MAX_MESSAGES + 1 }, (_, i) => (i % 2 === 0 ? user('a') : assistant('b')))
    expect(validateMessages({ messages: long }).ok).toBe(false)
  })
})

describe('normalizeWhatsApp', () => {
  it('adds the Mexican country code to ten digits', () => {
    expect(normalizeWhatsApp('33 2536 5558')).toBe('+523325365558')
    expect(normalizeWhatsApp('+52 1 33 2536 5558')).toBe('+523325365558')
    expect(normalizeWhatsApp('1 (213) 555-0100')).toBe('+12135550100')
  })

  it('rejects numbers that are too short or too long', () => {
    expect(normalizeWhatsApp('2536 5558')).toBeNull()
    expect(normalizeWhatsApp('12345678901234')).toBeNull()
  })
})

describe('leadToContact', () => {
  const lead = leadSchema.parse({ name: 'Ana López Ruiz', whatsapp: '3325365558', business: 'Taller López', need: 'Página de $7,499' })

  it('builds a CRM lead tagged as coming from the assistant', () => {
    expect(leadToContact(lead)).toMatchObject({
      first_name: 'Ana',
      last_name: 'López Ruiz',
      company: 'Taller López',
      phone: '+523325365558',
      contact_type: 'lead',
      status: 'no_contact',
      source: 'Sitio web - asistente',
      tags: ['site-assistant'],
      notes: 'Asistente del sitio: Página de $7,499',
    })
  })

  it('returns null when the number is not usable', () => {
    expect(leadToContact({ ...lead, whatsapp: '12345678901234' })).toBeNull()
  })
})

describe('textParts', () => {
  it('turns imSoft URLs into links and leaves the trailing period out', () => {
    expect(textParts('Mira este ejemplo: https://www.imsoft.io/es/demo/taller-mecanico. ¿Qué te parece?')).toEqual([
      { type: 'text', text: 'Mira este ejemplo: ' },
      { type: 'link', href: 'https://www.imsoft.io/es/demo/taller-mecanico' },
      { type: 'text', text: '. ¿Qué te parece?' },
    ])
  })

  it('does not link pages of the site outside the sections the assistant may send', () => {
    for (const url of ['https://www.imsoft.io/es/descuentos', 'https://www.imsoft.io/crm', 'http://www.imsoft.io/es/blog']) {
      expect(textParts(url)).toEqual([{ type: 'text', text: url }])
    }
  })

  it("links imSoft's social profiles and no other profile on those networks", () => {
    expect(textParts('https://www.instagram.com/weareimsoft/')).toEqual([{ type: 'link', href: 'https://www.instagram.com/weareimsoft/' }])
    expect(textParts('https://www.instagram.com/otro')).toEqual([{ type: 'text', text: 'https://www.instagram.com/otro' }])
  })

  it('does not link other sites', () => {
    expect(textParts('Visita https://example.com/x ahora')).toEqual([{ type: 'text', text: 'Visita https://example.com/x ahora' }])
  })
})

describe('the assistant inside the clients app', () => {
  it('adds the app section to the same guide, and only for the app', () => {
    const site = systemPrompt('es')
    const app = systemPrompt('es', 'app')
    expect(app.startsWith(site)).toBe(true)
    expect(app).toContain('app de clientes')
    expect(app).toContain('No ves sus datos')
    expect(site).not.toContain('app de clientes')
    expect(systemPrompt('es', 'web')).toBe(site)
  })

  it('reads the source from the request, the site by default', () => {
    expect(assistantSource('app')).toBe('app')
    for (const other of [undefined, 'web', 'APP', 7]) expect(assistantSource(other)).toBe('web')
  })

  it('saves the lead with its own source, tag and note', () => {
    const lead = leadSchema.parse({ name: 'Ana López', whatsapp: '3312345678', business: 'Florería', need: 'Quiere una tienda' })
    expect(leadToContact(lead, 'app')).toMatchObject({ tags: ['app-assistant'], notes: 'Asistente de la app: Quiere una tienda' })
    expect(leadToContact(lead)).toMatchObject({ tags: ['site-assistant'], notes: 'Asistente del sitio: Quiere una tienda' })
  })
})
