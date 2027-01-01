import { describe, expect, it } from 'vitest'
import { BUSINESS } from '@/config/business'
import { PRICE_FLOORS, usdPrice } from '@/config/pricing'
import { BASIC_PAGE_OFFER } from '@/lib/site-assistant'
import { llmsText } from './llms-text'

const text = llmsText({ site: 'https://www.imsoft.io', portfolioSection: '- PORTFOLIO', blogSection: '- BLOG' })

describe('llms.txt', () => {
  it('only quotes prices the site publishes', () => {
    const offers = [...Object.values(PRICE_FLOORS), BASIC_PAGE_OFFER]
    const published = offers.map((p) => usdPrice(p.netMxn))
    const quoted = [...text.matchAll(/\$([\d,]+) USD/g)].map((m) => Number(m[1].replace(/,/g, '')))
    expect(quoted.length).toBeGreaterThan(8)
    for (const n of quoted) expect(published).toContain(n)
    for (const p of offers) expect(text).toContain(`$${p.mxn.toLocaleString('en-US')} MXN`)
  })

  it('carries the differentiators, the business email and the city pages', () => {
    expect(text).toContain('First month of support included')
    expect(text).toContain(BUSINESS.email)
    expect(text).toContain('https://www.imsoft.io/es/guadalajara/paginas-web')
    expect(text).toContain('- PORTFOLIO')
    expect(text).toContain('- BLOG')
  })
})
