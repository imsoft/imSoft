/**
 * Logo imSoft 2027 ("Semilla"): 13 puntos en espiral áurea + el nombre dibujado a la medida.
 * Geometría copiada de los SVG oficiales del paquete de marca (public/brand/). No la edites a
 * mano: si cambia el logo, vuelve a copiar los números de horizontal-azul.svg.
 *
 * tone="auto": Azul en claro y blanco en oscuro (los puntos de acento siempre en Cielo).
 */
import { cn } from '@/lib/utils'

// [cx, cy, r, esAcento]
export const SEED: ReadonlyArray<readonly [number, number, number, boolean]> = [
  [49.53, 69.59, 3.82, false],
  [61.76, 40.00, 4.24, false],
  [74.96, 79.52, 4.66, true],
  [32.03, 55.05, 5.08, false],
  [86.79, 42.96, 5.50, false],
  [50.97, 93.59, 5.92, true],
  [42.68, 26.66, 6.34, false],
  [97.73, 73.78, 6.76, false],
  [20.62, 76.25, 7.18, true],
  [79.03, 19.33, 7.60, false],
  [74.09, 104.94, 8.02, false],
  [17.44, 35.33, 8.44, true],
  [110.01, 49.01, 8.86, false],
  [60, 60, 5.2, true],
]

export const WORD_PATHS = [
  'M5 54 V100',
  'M25 100 V63 A11 11 0 0 1 47 63 V100 M47 63 A11 11 0 0 1 69 63 V100',
  'M119 57 C115 51 108 50 104 50 C96 50 91 55 91 61 C91 68 98 71 105 73 C113 75 120 79 120 87 C120 95 113 100 105 100 C98 100 92 97 89 92',
  'M164 51 A24 24 0 1 1 163.9 51 Z',
  'M236 30 C232 26 228 24 224 24 C216 24 212 30 212 38 V100 M204 54 H230',
  'M249 32 V88 C249 96 254 100 261 100 C264 100 267 99 270 97 M241 54 H267',
]

export const I_DOT = [5, 32, 7.2] as const

type Tone = 'auto' | 'azul' | 'blanco' | 'marino'

const TONE: Record<Tone, string> = {
  auto: 'text-[#1D4ED8] dark:text-white',
  azul: 'text-[#1D4ED8]',
  blanco: 'text-white',
  marino: 'text-[#0B2A6B]',
}

function accentFor(tone: Tone) {
  return tone === 'marino' ? '#3B82F6' : '#60A5FA'
}

function Seed({ tone }: { tone: Tone }) {
  const accent = accentFor(tone)
  return (
    <>
      {SEED.map(([cx, cy, r, isAccent], i) => (
        <circle key={i} cx={cx} cy={cy} r={r} fill={isAccent ? accent : 'currentColor'} />
      ))}
    </>
  )
}

type LogoProps = {
  /** horizontal: símbolo + nombre (principal). symbol: solo la semilla. */
  variant?: 'horizontal' | 'symbol'
  tone?: Tone
  className?: string
  title?: string
}

export function BrandLogo({ variant = 'horizontal', tone = 'auto', className, title = 'imSoft' }: LogoProps) {
  if (variant === 'symbol') {
    return (
      <svg viewBox="8.00 10.73 111.86 103.23" role="img" aria-label={title} className={cn('h-8 w-auto', TONE[tone], className)}>
        <Seed tone={tone} />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 402.26 103.23" role="img" aria-label={title} className={cn('h-8 w-auto', TONE[tone], className)}>
      <svg x="0" y="0" width="111.86" height="103.23" viewBox="8.00 10.73 111.86 103.23">
        <Seed tone={tone} />
      </svg>
      <svg x="134.57" y="8.10" width="267.69" height="87.02" viewBox="-6 16 283.0 92">
        {WORD_PATHS.map((d) => (
          <path key={d} d={d} fill="none" stroke="currentColor" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
        ))}
        <circle cx={I_DOT[0]} cy={I_DOT[1]} r={I_DOT[2]} fill={accentFor(tone)} />
      </svg>
    </svg>
  )
}

/**
 * Animación de carga de la marca (la malla que conecta los puntos). Es un SVG con CSS propio,
 * así que no necesita JavaScript; con "reducir movimiento" se queda quieto.
 */
export function BrandLoader({ className, label = 'Cargando' }: { className?: string; label?: string }) {
  return (
    <span role="status" aria-label={label} className={cn('inline-flex size-16 items-center justify-center', className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/loading-azul.svg" alt="" className="size-full dark:hidden" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/loading-blanco.svg" alt="" className="hidden size-full dark:block" />
    </span>
  )
}
