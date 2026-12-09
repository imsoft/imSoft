/**
 * Price floors published on the site ("Desde $X MXN"). A single source: used by the home
 * page service cards and the pricing reference, and the tests check that none of them
 * shows a different number.
 *
 * They are honest floors for imSoft's typical ticket ($30,000 to $100,000 MXN per
 * project). "Software a la medida" used to say "desde $150,000", the level of full
 * platforms (JTP, Aduvanta): it left out exactly the SMBs being prospected (2026-10-26).
 * That level stays, under its own name: full platform. The software ($60,000) and app
 * ($90,000) floors were set on 2026-10-27 after comparing with the market: national
 * agencies quote a scoped system from $80,000 and a basic app from $80,000 to $180,000; at
 * $45,000 and $60,000 the price read "freelancer".
 *
 * Since 2026-10-31 the list price already includes the card fee for a single payment
 * (~5 %), and paying by bank transfer gets a 5 % discount: that way Brandon receives the
 * net he calculated (60k, 90k) without charging anyone a "card fee", which card networks
 * forbid. Installments and the monthly plan are quoted separately, with their total shown.
 *
 * Keys are the service slugs used across the site (public URL slugs), so they stay as is.
 *
 * Since 2026-12-08 the published peso price (`mxn`) includes VAT, in round figures Brandon
 * chose; `netMxn` is the price before VAT, the one the quote breaks down and the one the
 * USD price is computed from, because clients abroad are not charged Mexican VAT.
 *
 * USD prices are not set by hand: they are the peso price before VAT at MXN_PER_USD, rounded up to the
 * next amount ending in 9 (Brandon's rule of 2026-12-08: $6,499 MXN at 327.43 reads $329 USD).
 */

/** Exchange rate behind the USD prices. Update it when the peso moves enough to matter. */
export const MXN_PER_USD = 19.85

/** A peso price in dollars, rounded up to the next amount ending in 9. */
export function usdPrice(mxn: number): number {
  return Math.ceil((mxn / MXN_PER_USD - 9) / 10) * 10 + 9
}

export const PRICE_FLOORS = {
  /** One-page landing (below the installments minimum; no surcharge). */
  landing: { mxn: 5_999, netMxn: 5_000, usd: usdPrice(5_000) },
  'web-pages': { mxn: 18_999, netMxn: 16_000, usd: usdPrice(16_000) },
  'tiendas-en-linea': { mxn: 37_499, netMxn: 32_000, usd: usdPrice(32_000) },
  /** System for the operation: users, roles, client portal. */
  'software-a-medida': { mxn: 73_499, netMxn: 63_000, usd: usdPrice(63_000) },
  /** Own app (orders, points, promotions) published in the stores. */
  'aplicaciones-moviles': { mxn: 110_999, netMxn: 95_000, usd: usdPrice(95_000) },
  /** Digital product or MVP with sign-up, payments and admin. */
  'desarrollo-de-mvp': { mxn: 73_499, netMxn: 63_000, usd: usdPrice(63_000) },
  /** SaaS or enterprise system with several roles and modules. */
  'plataforma-completa': { mxn: 183_999, netMxn: 158_000, usd: usdPrice(158_000) },
} as const

/** Discount for paying by bank transfer (equal to the card fee the list price already includes). */
export const TRANSFER_DISCOUNT_PCT = 5

/** Price when paying by transfer, rounded to pesos. */
export function withTransferDiscount(amount: number, pct: number = TRANSFER_DISCOUNT_PCT): number {
  return Math.round(amount * (1 - pct / 100))
}

export type PriceKey = keyof typeof PRICE_FLOORS

/** "Desde $63,000 MXN" or "From $3,400 USD". */
export function startingPriceLabel(key: PriceKey, lang: string): string {
  const p = PRICE_FLOORS[key]
  return lang === 'en' ? `From $${p.usd.toLocaleString('en-US')} USD` : `Desde $${p.mxn.toLocaleString('en-US')} MXN`
}
