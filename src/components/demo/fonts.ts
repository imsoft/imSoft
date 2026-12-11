import localFont from 'next/font/local'

// Each sample site uses one pair. `preload: false` keeps a demo from downloading the
// other pairs up front; `display: swap` shows text right away. next/font needs literal
// options in every call, so they are repeated instead of spread from a shared object.
//
// The files live in ./font-files (latin subset, from Google Fonts, all under the SIL
// Open Font License). They used to be fetched with next/font/google, and the build failed
// whenever one of the nine downloads did (twice on 2026-12-11). Most are variable fonts:
// one file covers the weight range.

const fraunces = localFont({
  src: [
    { path: './font-files/fraunces-normal.woff2', weight: '400 600', style: 'normal' },
    { path: './font-files/fraunces-italic.woff2', weight: '400 600', style: 'italic' },
  ],
  display: 'swap', preload: false, variable: '--demo-display', fallback: ['Georgia', 'serif'],
})
const figtree = localFont({ src: [{ path: './font-files/figtree-normal.woff2', weight: '400 600', style: 'normal' }], display: 'swap', preload: false, variable: '--demo-body', fallback: ['Arial', 'sans-serif'] })
const anton = localFont({ src: [{ path: './font-files/anton-normal.woff2', weight: '400', style: 'normal' }], display: 'swap', preload: false, variable: '--demo-display', fallback: ['Impact', 'sans-serif'] })
const barlow = localFont({
  src: [
    { path: './font-files/barlow-normal-400.woff2', weight: '400', style: 'normal' },
    { path: './font-files/barlow-normal-500.woff2', weight: '500', style: 'normal' },
    { path: './font-files/barlow-normal-600.woff2', weight: '600', style: 'normal' },
    { path: './font-files/barlow-normal-700.woff2', weight: '700', style: 'normal' },
  ],
  display: 'swap', preload: false, variable: '--demo-body', fallback: ['Arial', 'sans-serif'],
})
const dmSerif = localFont({
  src: [
    { path: './font-files/dm-serif-display-normal.woff2', weight: '400', style: 'normal' },
    { path: './font-files/dm-serif-display-italic.woff2', weight: '400', style: 'italic' },
  ],
  display: 'swap', preload: false, variable: '--demo-display', fallback: ['Georgia', 'serif'],
})
const karla = localFont({ src: [{ path: './font-files/karla-normal.woff2', weight: '400 700', style: 'normal' }], display: 'swap', preload: false, variable: '--demo-body', fallback: ['Arial', 'sans-serif'] })
const cormorant = localFont({
  src: [
    { path: './font-files/cormorant-garamond-normal.woff2', weight: '500 600', style: 'normal' },
    { path: './font-files/cormorant-garamond-italic.woff2', weight: '500 600', style: 'italic' },
  ],
  display: 'swap', preload: false, variable: '--demo-display', fallback: ['Georgia', 'serif'],
})
const manrope = localFont({ src: [{ path: './font-files/manrope-normal.woff2', weight: '400 700', style: 'normal' }], display: 'swap', preload: false, variable: '--demo-body', fallback: ['Arial', 'sans-serif'] })
const archivoDisplay = localFont({ src: [{ path: './font-files/archivo-normal.woff2', weight: '400 800', style: 'normal' }], display: 'swap', preload: false, variable: '--demo-display', fallback: ['Arial', 'sans-serif'] })
const archivoBody = localFont({ src: [{ path: './font-files/archivo-normal.woff2', weight: '400 800', style: 'normal' }], display: 'swap', preload: false, variable: '--demo-body', fallback: ['Arial', 'sans-serif'] })

export const DEMO_FONTS = {
  /** Soft editorial serif: health, beauty. */
  serif: `${fraunces.variable} ${figtree.variable}`,
  /** Condensed and loud: garages, hardware stores. */
  condensed: `${anton.variable} ${barlow.variable}`,
  /** Warm display serif: restaurants, food. */
  warm: `${dmSerif.variable} ${karla.variable}`,
  /** Classic serif: law firms, accountants. */
  classic: `${cormorant.variable} ${manrope.variable}`,
  /** Heavy grotesk: construction, architecture. */
  grotesk: `${archivoDisplay.variable} ${archivoBody.variable}`,
} as const

export type DemoFont = keyof typeof DEMO_FONTS
