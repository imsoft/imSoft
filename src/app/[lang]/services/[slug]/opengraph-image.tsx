import { ImageResponse } from 'next/og';
import { localizedServiceTitle } from '@/lib/service-seo';
import { OgCard, OgEyebrow, OgTitle, OgText, loadBrandFonts } from '@/lib/og-brand';

export const runtime = 'edge';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

/**
 * Share image for each service. It used to be the service's Unsplash stock photo:
 * sharing the link showed an unrelated photo with no brand or title.
 */
export default async function Image({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang, slug } = await params;
  const isEs = lang === 'es';
  let title = '';
  let description = '';

  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/services?slug=eq.${encodeURIComponent(slug)}&select=title_es,title_en,description_es,description_en&limit=1`,
      {
        headers: {
          apikey: process.env.SUPABASE_SERVICE_ROLE_KEY!,
          Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY!}`,
        },
        next: { revalidate: 3600 },
      },
    );
    const data = await res.json();
    const row = data?.[0];
    if (row) {
      title = localizedServiceTitle(slug, (isEs ? row.title_es : row.title_en) || row.title_es || '', lang);
      description = (isEs ? row.description_es : row.description_en) || '';
    }
  } catch {}

  if (!title) title = isEs ? 'Servicios de software en Guadalajara' : 'Software services in Guadalajara, Mexico';
  const short = description.length > 120 ? `${description.slice(0, 117)}…` : description;
  const titleSize = title.length > 48 ? 48 : title.length > 32 ? 58 : 68;

  return new ImageResponse(
    (
      <OgCard
        footer={isEs ? 'Propuesta con precio fijo en 24 h' : 'Fixed-price proposal in 24 h'}
      >
        <OgEyebrow>{isEs ? 'Servicio · Guadalajara, Jalisco' : 'Service · Guadalajara, Mexico'}</OgEyebrow>
        <OgTitle size={titleSize}>{title}</OgTitle>
        {short ? <OgText>{short}</OgText> : null}
      </OgCard>
    ),
    { ...size, fonts: await loadBrandFonts() },
  );
}
