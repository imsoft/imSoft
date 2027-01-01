import { ImageResponse } from 'next/og';
import { cityServiceContent } from '@/config/city-services';
import { resolveLandingContent } from '@/config/landing-pages-i18n';
import { CITY_LABELS, LANDING_CITIES } from '@/config/landing-pages-index';
import type { City, Industry } from '@/types/landing-pages';
import { OgCard, OgEyebrow, OgTitle, OgText, loadBrandFonts } from '@/lib/og-brand';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const alt = 'imSoft';

/**
 * Share image for the city + service and city + industry landings. They used to point to
 * /og-image.jpg, a file that did not exist, so the links were shared without an image.
 */
export default async function Image({ params }: { params: Promise<{ lang: string; city: string; service: string }> }) {
  const { lang, city, service } = await params;
  const isEs = lang === 'es' || !!cityServiceContent(city, service);

  let title = isEs ? 'Software a la medida en Guadalajara' : 'Custom software from Guadalajara, Mexico';
  let text = '';
  let place = 'Guadalajara';

  const cs = cityServiceContent(city, service);
  if (cs) {
    title = cs.h1;
    text = cs.heroSubtitle;
    place = title.split(' en ').pop() ?? place;
  } else if (LANDING_CITIES.includes(city as City)) {
    const resolved = resolveLandingContent(lang, city as City, service as Industry);
    if (resolved) {
      title = resolved.data.h1;
      text = resolved.data.heroSubtitle;
      place = CITY_LABELS[city as City][lang === 'en' ? 'en' : 'es'];
    }
  }

  const short = text.length > 120 ? `${text.slice(0, 117)}…` : text;
  const titleSize = title.length > 56 ? 46 : title.length > 36 ? 56 : 66;

  return new ImageResponse(
    (
      <OgCard footer={isEs ? 'Precio fijo · Código 100% tuyo · 1 mes de soporte' : 'Fixed price · You own the code · 1 month of support'}>
        <OgEyebrow>{isEs ? `Software a la medida · ${place}` : `Custom software · ${place}`}</OgEyebrow>
        <OgTitle size={titleSize}>{title}</OgTitle>
        {short ? <OgText>{short}</OgText> : null}
      </OgCard>
    ),
    { ...size, fonts: await loadBrandFonts() },
  );
}
