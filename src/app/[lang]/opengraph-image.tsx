import { ImageResponse } from 'next/og'
import { OgCard, OgEyebrow, OgTitle, OgText, loadBrandFonts } from '@/lib/og-brand'

export const runtime = 'edge'
export const alt = 'imSoft · Transformamos ideas en soluciones de software'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default async function Image({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params
  const isEs = lang === 'es'

  return new ImageResponse(
    (
      <OgCard
        footer={isEs ? 'Precio fijo · Código 100% tuyo · 1 mes de soporte' : 'Fixed price · You own the code · 1 month of support'}
      >
        <OgEyebrow>{isEs ? 'Software a la medida · Guadalajara' : 'Custom software · Guadalajara, Mexico'}</OgEyebrow>
        <OgTitle size={66}>{isEs ? 'Transformamos ideas en soluciones de software' : 'We turn ideas into software solutions'}</OgTitle>
        <OgText>
          {isEs
            ? 'Apps web y móviles, e-commerce y automatización, con avance en tiempo real.'
            : 'Web and mobile apps, e-commerce and automation, with real-time progress.'}
        </OgText>
      </OgCard>
    ),
    { ...size, fonts: await loadBrandFonts() },
  )
}
