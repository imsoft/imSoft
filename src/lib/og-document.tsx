import { OgCard, OgTitle, BRAND } from '@/lib/og-brand'

/**
 * Share card (WhatsApp, email, Slack) for quotes and contracts. No amounts: anyone the
 * link is forwarded to can see the preview. Used from the opengraph-image routes (edge),
 * so it depends on nothing server-side.
 */

export interface OgDocument {
  /** Visible label of the document kind. */
  kind: 'Cotización' | 'Contrato'
  number: string
  title: string
  client: string
  footer: string
}

export const OG_SIZE = { width: 1200, height: 630 }

export function documentCard(d: OgDocument) {
  const titleSize = d.title.length > 60 ? 44 : d.title.length > 40 ? 52 : 60
  return (
    <OgCard
      top={
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
          <span style={{ fontSize: 18, letterSpacing: 4, color: BRAND.cielo, textTransform: 'uppercase' }}>{d.kind}</span>
          <span style={{ fontSize: 34, fontWeight: 700, fontFamily: 'ui-monospace, Menlo, monospace' }}>{d.number}</span>
        </div>
      }
      footer={d.footer}
    >
      {d.client ? <div style={{ display: 'flex', fontSize: 24, color: BRAND.gris }}>{`Para ${d.client}`}</div> : null}
      <OgTitle size={titleSize}>{d.title}</OgTitle>
    </OgCard>
  )
}

export function truncate(s: string, max: number): string {
  const t = s.trim()
  return t.length > max ? `${t.slice(0, max - 1)}…` : t
}
