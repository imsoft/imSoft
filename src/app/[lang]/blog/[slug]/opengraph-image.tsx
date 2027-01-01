import { ImageResponse } from 'next/og'
import { OgCard, OgEyebrow, OgTitle, OgText, loadBrandFonts } from '@/lib/og-brand'

export const runtime = 'edge'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default async function Image({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>
}) {
  const { lang, slug } = await params
  const isEs = lang === 'es'

  let title = ''
  let excerpt = ''
  let category = ''

  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/blog?slug=eq.${slug}&published=eq.true&select=title_es,title_en,excerpt_es,excerpt_en,category&limit=1`,
      {
        headers: {
          apikey: process.env.SUPABASE_SERVICE_ROLE_KEY!,
          Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY!}`,
        },
        next: { revalidate: 3600 },
      }
    )
    const data = await res.json()
    if (data?.[0]) {
      title = isEs
        ? (data[0].title_es || data[0].title_en || '')
        : (data[0].title_en || data[0].title_es || '')
      excerpt = isEs
        ? (data[0].excerpt_es || data[0].excerpt_en || '')
        : (data[0].excerpt_en || data[0].excerpt_es || '')
      category = data[0].category || ''
    }
  } catch {}

  if (!title) {
    title = isEs ? 'Artículo del Blog' : 'Blog Article'
  }

  const shortExcerpt = excerpt.length > 110 ? excerpt.slice(0, 107) + '…' : excerpt
  const titleSize = title.length > 60 ? 44 : title.length > 36 ? 54 : 64

  return new ImageResponse(
    (
      <OgCard
        footer={isEs ? 'Blog de imSoft' : 'imSoft blog'} footerRight="imsoft.io/blog"
      >
        <OgEyebrow>{category || 'Blog'}</OgEyebrow>
        <OgTitle size={titleSize}>{title}</OgTitle>
        {shortExcerpt ? <OgText>{shortExcerpt}</OgText> : null}
      </OgCard>
    ),
    { ...size, fonts: await loadBrandFonts() },
  )
}
