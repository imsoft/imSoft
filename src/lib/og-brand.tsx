/**
 * Piezas compartidas de las imágenes para compartir (Open Graph) con la marca 2027:
 * fondo Noche plano (sin degradados), logo Semilla dibujado en SVG y tipografías de la marca.
 * Lo usan las rutas opengraph-image (edge), así que no depende de nada del servidor.
 */
import type { ReactNode } from 'react'
import { SEED, WORD_PATHS, I_DOT } from '@/components/brand/logo'

export const BRAND = {
  azul: '#1D4ED8',
  cielo: '#60A5FA',
  marino: '#0B2A6B',
  noche: '#07142E',
  palido: '#EFF4FF',
  blanco: '#FFFFFF',
  /** Texto secundario sobre Noche. */
  gris: '#A9B6D3',
} as const

export const OG_SIZE = { width: 1200, height: 630 }

/** Solo la semilla (13 puntos). */
export function OgSymbol({ height, main = BRAND.blanco, accent = BRAND.cielo }: { height: number; main?: string; accent?: string }) {
  const width = (height * 111.86) / 103.23
  return (
    <svg width={width} height={height} viewBox="8.00 10.73 111.86 103.23">
      {SEED.map(([cx, cy, r, isAccent], i) => (
        <circle key={i} cx={cx} cy={cy} r={r} fill={isAccent ? accent : main} />
      ))}
    </svg>
  )
}

/** Logo horizontal: semilla + nombre, con las proporciones del archivo oficial. */
export function OgLogo({ height = 52, main = BRAND.blanco, accent = BRAND.cielo }: { height?: number; main?: string; accent?: string }) {
  const k = height / 103.23
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', height }}>
      <OgSymbol height={height} main={main} accent={accent} />
      <svg
        width={267.69 * k}
        height={87.02 * k}
        viewBox="-6 16 283.0 92"
        style={{ marginLeft: 22.71 * k, marginTop: 8.1 * k }}
      >
        {WORD_PATHS.map((d) => (
          <path key={d} d={d} fill="none" stroke={main} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
        ))}
        <circle cx={I_DOT[0]} cy={I_DOT[1]} r={I_DOT[2]} fill={accent} />
      </svg>
    </div>
  )
}

async function googleFont(family: string, weight: number): Promise<ArrayBuffer | null> {
  try {
    const css = await (await fetch(`https://fonts.googleapis.com/css2?family=${family.replace(/ /g, '+')}:wght@${weight}`)).text()
    const url = css.match(/src: url\((.+?)\) format/)?.[1]
    return url ? await (await fetch(url)).arrayBuffer() : null
  } catch {
    return null
  }
}

/** Plus Jakarta Sans 800 (títulos) y Manrope 500 (texto). Si Google Fonts falla, la imagen sale con la fuente por defecto. */
export async function loadBrandFonts() {
  const [jakarta, manrope] = await Promise.all([googleFont('Plus Jakarta Sans', 800), googleFont('Manrope', 500)])
  const fonts: { name: string; data: ArrayBuffer; weight: 500 | 800; style: 'normal' }[] = []
  if (jakarta) fonts.push({ name: 'Plus Jakarta Sans', data: jakarta, weight: 800, style: 'normal' })
  if (manrope) fonts.push({ name: 'Manrope', data: manrope, weight: 500, style: 'normal' })
  return fonts
}

export const HEADING_FONT = '"Plus Jakarta Sans", system-ui, sans-serif'
export const BODY_FONT = 'Manrope, system-ui, sans-serif'

/** Tarjeta base: logo arriba, contenido en medio, pie abajo; semilla grande de fondo a la derecha. */
/** `footer` is the left text, `footerRight` the cielo-colored URL on the right. Two props instead of a
 * fragment: Satori merges a fragment's children into one flex item, so space-between never split them. */
export function OgCard({ top, children, footer, footerRight = 'imsoft.io' }: { top?: ReactNode; children: ReactNode; footer: ReactNode; footerRight?: string }) {
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '64px 80px',
        background: BRAND.noche,
        color: BRAND.blanco,
        fontFamily: BODY_FONT,
        position: 'relative',
      }}
    >
      <div style={{ position: 'absolute', right: -70, bottom: -90, display: 'flex', opacity: 0.22 }}>
        <OgSymbol height={520} main={BRAND.azul} accent={BRAND.cielo} />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <OgLogo height={52} />
        {top}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 900 }}>{children}</div>
      <div style={{ display: 'flex', width: '100%', gap: 24, justifyContent: 'space-between', alignItems: 'center', fontSize: 21, color: BRAND.gris }}>
        <span>{footer}</span>
        <span style={{ color: BRAND.cielo }}>{footerRight}</span>
      </div>
    </div>
  )
}

export function OgEyebrow({ children }: { children: ReactNode }) {
  return (
    <div style={{ display: 'flex', background: BRAND.marino, color: BRAND.cielo, borderRadius: 100, padding: '8px 22px', fontSize: 17, letterSpacing: 1.5, textTransform: 'uppercase', width: 'auto', alignSelf: 'flex-start' }}>
      {children}
    </div>
  )
}

export function OgTitle({ children, size }: { children: ReactNode; size: number }) {
  return (
    <div style={{ display: 'flex', fontFamily: HEADING_FONT, fontWeight: 800, fontSize: size, lineHeight: 1.1, letterSpacing: -1 }}>
      {children}
    </div>
  )
}

export function OgText({ children }: { children: ReactNode }) {
  return <div style={{ display: 'flex', fontSize: 25, lineHeight: 1.45, color: BRAND.gris, maxWidth: 860 }}>{children}</div>
}
