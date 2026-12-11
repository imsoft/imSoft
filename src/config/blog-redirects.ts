/**
 * Blog consolidation (August 2026).
 *
 * The daily generator kept writing about the same ~7 topics without knowing they already
 * existed: 92 posts, 36 of which cannibalized a more complete one. None had enough weight
 * to rank, and Search Console reported 34 "Crawled - currently not indexed".
 *
 * Those 36 are unpublished (`published = false`, reversible) and their URL 301s to the
 * article that absorbs the topic, so links and accumulated authority are kept.
 * The redirects are applied in `next.config.ts` for both languages.
 *
 * Keys are the slugs of the unpublished duplicates (each slug mirrors its post title).
 */
export const BLOG_SLUG_REDIRECTS: Record<string, string> = {
  // Published by the cron on 2026-08-24, after the consolidation but before the
  // anti-duplicate gate was deployed: 71% overlap with the target.
  'responsive-web-design-the-key-to-selling-on-any-device':
    'responsive-web-design-the-key-to-capturing-mobile-customers',
  '5-common-mistakes-slowing-down-your-digital-transformation-in-2026':
    'digital-transformation-for-smes-where-to-start-in-2026',
  '5-common-mistakes-when-launching-your-online-store-that-cost-money':
    '5-common-mistakes-when-building-an-online-store-and-how-to-avoid-them',
  '5-common-web-development-mistakes-costing-your-business-thousands':
    '5-tips-to-optimize-your-website-and-multiply-your-conversions',
  '5-common-web-development-mistakes-that-cost-you-money':
    '5-tips-to-optimize-your-website-and-multiply-your-conversions',
  '5-mistakes-costing-you-sales-in-your-online-store':
    '5-common-mistakes-when-building-an-online-store-and-how-to-avoid-them',
  '5-mistakes-sabotaging-your-online-store-and-how-to-fix-them':
    '5-common-mistakes-when-building-an-online-store-and-how-to-avoid-them',
  '5-mistakes-that-destroy-your-online-store-and-how-to-fix-them':
    '5-common-mistakes-when-building-an-online-store-and-how-to-avoid-them',
  '5-signs-your-business-needs-digital-transformation-now':
    'how-digital-transformation-increases-your-business-profits',
  'digital-transformation-for-smbs-where-to-start-in-2026':
    'digital-transformation-for-smes-where-to-start-in-2026',
  'digital-transformation-for-smes-the-practical-guide-you-need-in-2026':
    'digital-transformation-for-smes-where-to-start-in-2026',
  'digital-transformation-how-to-modernize-your-business-in-2026':
    'digital-transformation-for-smes-where-to-start-in-2026',
  'digital-transformation-the-key-for-your-smb-to-grow-in-2026':
    'digital-transformation-for-smes-where-to-start-in-2026',
  'how-digital-transformation-saves-smes-from-extinction':
    'digital-transformation-for-smes-where-to-start-in-2026',
  'how-to-automate-your-smb-the-practical-guide-for-2026':
    'how-to-digitalize-your-sme-without-losing-control-of-your-business',
  'how-to-build-an-online-store-that-actually-sells-in-2026':
    'complete-guide-how-to-create-a-profitable-online-store-from-scratch',
  'how-to-choose-the-right-technology-for-your-digital-project-in-2026':
    'how-to-choose-the-best-platform-for-mobile-app-development-in-2026',
  'how-to-choose-the-right-technology-for-your-startup-practical-guide-2026':
    'how-to-choose-the-best-platform-for-mobile-app-development-in-2026',
  'how-to-create-an-online-store-in-2026-a-practical-guide-for-smbs':
    'complete-guide-how-to-create-a-profitable-online-store-from-scratch',
  'how-to-create-an-online-store-in-2026-practical-guide-for-smes':
    'complete-guide-how-to-create-a-profitable-online-store-from-scratch',
  'how-to-rank-your-smb-on-google-without-spending-on-ads':
    'seo-positioning-for-smes-how-to-dominate-google-without-expensive-agencies',
  'mobile-app-vs-web-which-one-to-choose-for-your-business-in-2026':
    'how-to-choose-the-best-platform-for-mobile-app-development-in-2026',
  'modern-web-design-how-to-convert-visitors-into-customers':
    'modern-web-design-how-to-attract-clients-with-quality-digital-presence',
  'modern-web-design-how-to-convert-visitors-into-customers-1784128744839':
    'modern-web-design-how-to-attract-clients-with-quality-digital-presence',
  'responsive-web-design-the-key-to-converting-visitors-into-customers':
    'modern-web-design-how-to-attract-clients-with-quality-digital-presence',
  'responsive-web-design-the-key-to-selling-on-every-device':
    'responsive-web-design-the-key-to-capturing-mobile-customers',
  'software-trends-in-2026-what-you-need-to-know-for-your-business':
    '5-tech-trends-that-will-transform-your-business-in-2026',
  'the-5-tech-trends-that-will-transform-your-business-in-2026':
    '5-tech-trends-that-will-transform-your-business-in-2026',
  'the-5-tech-trends-that-will-transform-your-business-in-2026-1784385835167':
    '5-tech-trends-that-will-transform-your-business-in-2026',
  'the-5-tech-trends-that-will-transform-your-business-in-2026-1787149413318':
    '5-tech-trends-that-will-transform-your-business-in-2026',
  'the-software-trends-that-will-transform-your-business-in-2026':
    '5-tech-trends-that-will-transform-your-business-in-2026',
  'the-tech-trends-that-will-transform-your-business-in-2026':
    '5-tech-trends-that-will-transform-your-business-in-2026',
  'the-technology-trends-that-will-transform-businesses-in-2026':
    '5-tech-trends-that-will-transform-your-business-in-2026',
  'why-your-smb-needs-a-mobile-app-in-2026':
    'how-to-choose-the-best-platform-for-mobile-app-development-in-2026',
  'why-your-smb-needs-a-mobile-app-in-2026-1781708631804':
    'how-to-choose-the-best-platform-for-mobile-app-development-in-2026',
  'why-your-smb-needs-a-mobile-app-in-2026-1783093749788':
    'how-to-choose-the-best-platform-for-mobile-app-development-in-2026',
  'why-your-smb-needs-a-professional-website-in-2026':
    'nextjs-in-2026-why-your-smb-must-modernize-its-website',
};

/**
 * Spanish slug of every post named in `BLOG_SLUG_REDIRECTS` (retired posts and targets).
 *
 * The first consolidation predates per-language slugs: its rules sent
 * /es/blog/<retired> to /es/blog/<English target>, which then needed a second hop to
 * the Spanish slug, and a retired post requested by its Spanish slug got a 404.
 */
export const BLOG_SLUG_ES: Record<string, string> = {
  '5-common-mistakes-slowing-down-your-digital-transformation-in-2026':
    '5-errores-comunes-frenan-transformacion-digital-2026',
  '5-common-mistakes-when-building-an-online-store-and-how-to-avoid-them':
    '5-errores-comunes-construir-tienda-online-como-evitarlos',
  '5-common-mistakes-when-launching-your-online-store-that-cost-money':
    '5-errores-comunes-lanzar-tienda-online-cuestan-dinero',
  '5-common-web-development-mistakes-costing-your-business-thousands':
    '5-errores-comunes-desarrollo-web-cuestan-miles-negocio',
  '5-common-web-development-mistakes-that-cost-you-money':
    '5-errores-comunes-desarrollar-sitio-web-cuestan-dinero',
  '5-mistakes-costing-you-sales-in-your-online-store':
    '5-errores-te-cuestan-ventas-tienda-online',
  '5-mistakes-sabotaging-your-online-store-and-how-to-fix-them':
    '5-errores-estan-saboteando-tienda-online-como-evitarlos',
  '5-mistakes-that-destroy-your-online-store-and-how-to-fix-them':
    '5-errores-arruinan-tienda-online-como-evitarlos',
  '5-signs-your-business-needs-digital-transformation-now':
    '5-senales-negocio-necesita-transformacion-digital-ya',
  '5-tech-trends-that-will-transform-your-business-in-2026':
    '5-tendencias-tech-transformaran-negocio-2026',
  '5-tips-to-optimize-your-website-and-multiply-your-conversions':
    '5-tips-optimizar-sitio-web-multiplicar-conversiones',
  'complete-guide-how-to-create-a-profitable-online-store-from-scratch':
    'guia-completa-como-crear-tienda-online-rentable-desde-cero',
  'digital-transformation-for-smbs-where-to-start-in-2026':
    'transformacion-digital-pymes-donde-empezar-2026-2',
  'digital-transformation-for-smes-the-practical-guide-you-need-in-2026':
    'transformacion-digital-pymes-guia-practica-necesitas-2026',
  'digital-transformation-for-smes-where-to-start-in-2026':
    'transformacion-digital-pymes-donde-empezar-2026',
  'digital-transformation-how-to-modernize-your-business-in-2026':
    'transformacion-digital-como-modernizar-negocio-2026',
  'digital-transformation-the-key-for-your-smb-to-grow-in-2026':
    'transformacion-digital-clave-pyme-crezca-2026',
  'how-digital-transformation-increases-your-business-profits':
    'como-transformacion-digital-aumenta-ganancias-negocio',
  'how-digital-transformation-saves-smes-from-extinction':
    'como-transformacion-digital-salva-pymes-extincion',
  'how-to-automate-your-smb-the-practical-guide-for-2026':
    'como-automatizar-pyme-guia-practica-2026',
  'how-to-build-an-online-store-that-actually-sells-in-2026':
    'como-crear-tienda-online-realmente-venda-2026',
  'how-to-choose-the-best-platform-for-mobile-app-development-in-2026':
    'como-elegir-mejor-plataforma-desarrollar-aplicacion-movil-2026',
  'how-to-choose-the-right-technology-for-your-digital-project-in-2026':
    'como-elegir-tecnologia-correcta-proyecto-digital-2026',
  'how-to-choose-the-right-technology-for-your-startup-practical-guide-2026':
    'como-elegir-tecnologia-correcta-startup-guia-practica-2026',
  'how-to-create-an-online-store-in-2026-a-practical-guide-for-smbs':
    'como-crear-tienda-online-2026-guia-practica-pymes-2',
  'how-to-create-an-online-store-in-2026-practical-guide-for-smes':
    'como-crear-tienda-online-2026-guia-practica-pymes',
  'how-to-digitalize-your-sme-without-losing-control-of-your-business':
    'como-digitalizar-pyme-sin-perder-control-negocio',
  'how-to-rank-your-smb-on-google-without-spending-on-ads':
    'como-posicionar-pyme-google-sin-gastar-publicidad',
  'mobile-app-vs-web-which-one-to-choose-for-your-business-in-2026':
    'app-movil-vs-web-cual-elegir-negocio-2026',
  'modern-web-design-how-to-attract-clients-with-quality-digital-presence':
    'diseno-web-moderno-como-atraer-clientes-presencia-digital-calidad',
  'modern-web-design-how-to-convert-visitors-into-customers':
    'diseno-web-moderno-como-convertir-visitantes-clientes',
  'modern-web-design-how-to-convert-visitors-into-customers-1784128744839':
    'diseno-web-moderno-como-convertir-visitantes-clientes-2',
  'nextjs-in-2026-why-your-smb-must-modernize-its-website':
    'next-js-2026-pyme-debe-modernizar-sitio-web',
  'responsive-web-design-the-key-to-capturing-mobile-customers':
    'diseno-web-responsive-clave-captar-clientes-movil',
  'responsive-web-design-the-key-to-converting-visitors-into-customers':
    'diseno-web-responsivo-clave-convertir-visitantes-clientes',
  'responsive-web-design-the-key-to-selling-on-any-device':
    'diseno-web-responsivo-clave-vender-cualquier-dispositivo',
  'responsive-web-design-the-key-to-selling-on-every-device':
    'diseno-web-responsivo-clave-vender-todos-dispositivos',
  'seo-positioning-for-smes-how-to-dominate-google-without-expensive-agencies':
    'posicionamiento-seo-pymes-como-dominar-google-sin-agencia-cara',
  'software-trends-in-2026-what-you-need-to-know-for-your-business':
    'tendencias-software-2026-debes-saber-negocio',
  'the-5-tech-trends-that-will-transform-your-business-in-2026':
    '5-tendencias-tecnologicas-transformaran-negocio-2026',
  'the-5-tech-trends-that-will-transform-your-business-in-2026-1784385835167':
    '5-tendencias-tecnologicas-transformaran-negocio-2026-2',
  'the-5-tech-trends-that-will-transform-your-business-in-2026-1787149413318':
    '5-tendencias-tecnologicas-transformaran-negocio-2026-3',
  'the-software-trends-that-will-transform-your-business-in-2026':
    'tendencias-software-transformaran-negocio-2026',
  'the-tech-trends-that-will-transform-your-business-in-2026':
    'tendencias-tech-van-transformar-negocio-2026',
  'the-technology-trends-that-will-transform-businesses-in-2026':
    'tendencias-tecnologicas-transformaran-negocios-2026',
  'why-your-smb-needs-a-mobile-app-in-2026':
    'pyme-necesita-aplicacion-movil-2026',
  'why-your-smb-needs-a-mobile-app-in-2026-1781708631804':
    'pyme-necesita-app-movil-2026',
  'why-your-smb-needs-a-mobile-app-in-2026-1783093749788':
    'pyme-necesita-app-movil-2026-2',
  'why-your-smb-needs-a-professional-website-in-2026':
    'pyme-necesita-sitio-web-profesional-2026',
};

/**
 * Redirect rules for `BLOG_SLUG_REDIRECTS`: either slug of a retired post, under either
 * language, lands on the target's slug for that language in a single hop.
 * Explicit 301 instead of `permanent: true` (which emits 308): any crawler or audit
 * tool understands it.
 */
export function blogSlugRedirects() {
  return Object.entries(BLOG_SLUG_REDIRECTS).flatMap(([from, to]) => {
    const fromEs = BLOG_SLUG_ES[from];
    const toEs = BLOG_SLUG_ES[to] ?? to;
    const rules = [
      { source: `/en/blog/${from}`, destination: `/en/blog/${to}`, statusCode: 301 as const },
      { source: `/es/blog/${from}`, destination: `/es/blog/${toEs}`, statusCode: 301 as const },
    ];
    if (fromEs && fromEs !== from) {
      rules.push(
        { source: `/es/blog/${fromEs}`, destination: `/es/blog/${toEs}`, statusCode: 301 as const },
        { source: `/en/blog/${fromEs}`, destination: `/en/blog/${to}`, statusCode: 301 as const },
      );
    }
    return rules;
  });
}

/**
 * Second consolidation (December 2026).
 *
 * Four months after the first one the blog had 62 posts again, with up to 7 on the same
 * topic. Search Console showed 36 Spanish posts as "Discovered - currently not indexed".
 * One post per topic stays (the one with the most impressions in the last 3 months);
 * these 31 are unpublished and 301 to it.
 *
 * Posts now have a slug per language, so each entry carries both: a post can be
 * requested by either slug under either language, and all four land on the target's
 * slug for that language in a single hop.
 */
export const BLOG_CONSOLIDATION_2026_12: Array<{ fromEn: string; fromEs: string; toEn: string; toEs: string }> = [
  { fromEn: 'seo-in-2026-how-to-rank-your-website-without-breaking-the-bank', fromEs: 'seo-2026-como-posicionar-sitio-web-sin-gastar-fortuna', toEn: 'seo-positioning-for-smes-how-to-dominate-google-without-expensive-agencies', toEs: 'posicionamiento-seo-pymes-como-dominar-google-sin-agencia-cara' },
  { fromEn: 'seo-for-smes-how-to-rank-on-google-without-spending-on-ads', fromEs: 'seo-pymes-como-posicionarte-google-sin-gastar-publicidad', toEn: 'seo-positioning-for-smes-how-to-dominate-google-without-expensive-agencies', toEs: 'posicionamiento-seo-pymes-como-dominar-google-sin-agencia-cara' },
  { fromEn: 'google-ranking-the-strategy-that-generates-real-sales-for-your-business', fromEs: 'posicionamiento-google-estrategia-genera-ventas-reales-negocio', toEn: 'seo-positioning-for-smes-how-to-dominate-google-without-expensive-agencies', toEs: 'posicionamiento-seo-pymes-como-dominar-google-sin-agencia-cara' },
  { fromEn: 'seo-positioning-for-smbs-the-guide-you-need-in-2026', fromEs: 'posicionamiento-seo-pymes-guia-necesitas-2026', toEn: 'seo-positioning-for-smes-how-to-dominate-google-without-expensive-agencies', toEs: 'posicionamiento-seo-pymes-como-dominar-google-sin-agencia-cara' },
  { fromEn: 'seo-in-2026-how-to-rank-on-google-without-losing-your-mind', fromEs: 'seo-2026-como-posicionarse-google-sin-morir-intento', toEn: 'seo-positioning-for-smes-how-to-dominate-google-without-expensive-agencies', toEs: 'posicionamiento-seo-pymes-como-dominar-google-sin-agencia-cara' },
  { fromEn: 'seo-for-smes-rank-your-business-on-google-without-agency-budget', fromEs: 'seo-pymes-posiciona-negocio-google-sin-presupuesto-agencia', toEn: 'seo-positioning-for-smes-how-to-dominate-google-without-expensive-agencies', toEs: 'posicionamiento-seo-pymes-como-dominar-google-sin-agencia-cara' },
  { fromEn: 'professional-web-design-why-your-sme-cant-afford-to-skip-it', fromEs: 'diseno-web-profesional-pyme-no-puede-seguir-sin-uno', toEn: 'modern-web-design-how-to-attract-clients-with-quality-digital-presence', toEs: 'diseno-web-moderno-como-atraer-clientes-presencia-digital-calidad' },
  { fromEn: 'modern-web-design-the-key-to-converting-visitors-into-customers', fromEs: 'diseno-web-moderno-clave-convertir-visitantes-clientes', toEn: 'modern-web-design-how-to-attract-clients-with-quality-digital-presence', toEs: 'diseno-web-moderno-como-atraer-clientes-presencia-digital-calidad' },
  { fromEn: 'responsive-web-design-how-to-serve-customers-on-any-device', fromEs: 'diseno-web-responsivo-como-atender-clientes-cualquier-dispositivo', toEn: 'responsive-web-design-the-key-to-capturing-mobile-customers', toEs: 'diseno-web-responsive-clave-captar-clientes-movil' },
  { fromEn: 'responsive-web-design-the-key-to-not-losing-customers-on-mobile', fromEs: 'diseno-web-responsivo-clave-no-perder-clientes-moviles', toEn: 'responsive-web-design-the-key-to-capturing-mobile-customers', toEs: 'diseno-web-responsive-clave-captar-clientes-movil' },
  { fromEn: 'responsive-web-design-why-your-site-must-look-perfect-on-every-device', fromEs: 'diseno-web-responsivo-sitio-debe-verse-bien-todos-dispositivos', toEn: 'responsive-web-design-the-key-to-capturing-mobile-customers', toEs: 'diseno-web-responsive-clave-captar-clientes-movil' },
  { fromEn: '5-tricks-to-speed-up-your-website-and-boost-conversions', fromEs: '5-trucos-acelerar-sitio-web-aumentar-conversiones', toEn: '5-tips-to-optimize-your-website-and-multiply-your-conversions', toEs: '5-tips-optimizar-sitio-web-multiplicar-conversiones' },
  { fromEn: 'why-your-slow-website-is-costing-you-sales', fromEs: 'sitio-web-lento-esta-costando-ventas', toEn: '5-tips-to-optimize-your-website-and-multiply-your-conversions', toEs: '5-tips-optimizar-sitio-web-multiplicar-conversiones' },
  { fromEn: '5-web-development-tips-to-accelerate-your-online-presence', fromEs: '5-trucos-desarrollo-web-aceleran-presencia-online', toEn: '5-tips-to-optimize-your-website-and-multiply-your-conversions', toEs: '5-tips-optimizar-sitio-web-multiplicar-conversiones' },
  { fromEn: 'why-your-website-isnt-converting-common-web-development-mistakes', fromEs: 'sitio-web-no-convierte-errores-comunes-desarrollo-web', toEn: '5-tips-to-optimize-your-website-and-multiply-your-conversions', toEs: '5-tips-optimizar-sitio-web-multiplicar-conversiones' },
  { fromEn: 'best-web-development-practices-in-2024', fromEs: 'mejores-practicas-desarrollo-web-2024', toEn: '5-tips-to-optimize-your-website-and-multiply-your-conversions', toEs: '5-tips-optimizar-sitio-web-multiplicar-conversiones' },
  { fromEn: '5-mistakes-halting-your-digital-transformation-and-how-to-avoid-them', fromEs: '5-errores-frenan-transformacion-digital-como-evitarlos', toEn: 'digital-transformation-for-smes-where-to-start-in-2026', toEs: 'transformacion-digital-pymes-donde-empezar-2026' },
  { fromEn: 'digital-transformation-the-urgent-reality-your-smb-cant-ignore-in-2026', fromEs: 'transformacion-digital-urgencia-pyme-no-puede-ignorar-2026', toEn: 'digital-transformation-for-smes-where-to-start-in-2026', toEs: 'transformacion-digital-pymes-donde-empezar-2026' },
  { fromEn: 'how-to-digitalize-your-sme-in-2026-the-practical-guide-you-need', fromEs: 'como-digitalizar-pyme-2026-guia-practica-necesitas', toEn: 'how-to-digitalize-your-sme-without-losing-control-of-your-business', toEs: 'como-digitalizar-pyme-sin-perder-control-negocio' },
  { fromEn: 'the-5-technologies-that-will-transform-your-business-in-2026', fromEs: '5-tecnologias-van-transformar-negocio-2026', toEn: '5-tech-trends-that-will-transform-your-business-in-2026', toEs: '5-tendencias-tech-transformaran-negocio-2026' },
  { fromEn: 'digital-marketing-strategy-for-smes-how-to-attract-customers-in-2026', fromEs: 'estrategia-marketing-digital-pymes-como-atraer-clientes-2026', toEn: '5-digital-marketing-strategies-that-drive-results-in-2026', toEs: '5-estrategias-marketing-digital-generan-resultados-2026' },
  { fromEn: 'how-to-build-a-mobile-app-with-react-native-a-practical-guide-for-entrepreneurs', fromEs: 'como-construir-app-movil-react-native-guia-practica-emprendedores', toEn: 'mobile-apps-with-react-native-how-to-reach-ios-and-android-with-a-single-codebas', toEs: 'aplicaciones-moviles-react-native-como-llegar-ios-android-solo-codigo' },
  { fromEn: 'how-to-choose-the-right-technology-for-your-mobile-app-in-2026', fromEs: 'como-elegir-tecnologia-correcta-app-movil-2026', toEn: 'how-to-choose-the-best-platform-for-mobile-app-development-in-2026', toEs: 'como-elegir-mejor-plataforma-desarrollar-aplicacion-movil-2026' },
  { fromEn: 'how-to-build-a-native-mobile-app-without-exceeding-your-budget', fromEs: 'como-crear-aplicacion-movil-nativa-sin-perder-presupuesto', toEn: 'mobile-app-development-how-to-reach-your-customers-where-they-are', toEs: 'desarrollo-apps-moviles-como-llegar-clientes-donde-estan' },
  { fromEn: '5-critical-e-commerce-mistakes-that-cost-you-customers-and-revenue', fromEs: '5-errores-criticos-e-commerce-pierden-clientes-dinero', toEn: '5-common-mistakes-when-building-an-online-store-and-how-to-avoid-them', toEs: '5-errores-comunes-construir-tienda-online-como-evitarlos' },
  { fromEn: '5-mistakes-slowing-down-your-e-commerce-growth', fromEs: '5-errores-frenan-crecimiento-e-commerce', toEn: '5-common-mistakes-when-building-an-online-store-and-how-to-avoid-them', toEs: '5-errores-comunes-construir-tienda-online-como-evitarlos' },
  { fromEn: 'how-to-build-an-online-store-with-nextjs-a-practical-guide-for-smbs', fromEs: 'como-crear-tienda-linea-next-js-guia-practica-pymes', toEn: 'complete-guide-how-to-create-a-profitable-online-store-from-scratch', toEs: 'guia-completa-como-crear-tienda-online-rentable-desde-cero' },
  { fromEn: 'how-to-build-an-online-store-with-react-practical-guide-for-2026', fromEs: 'como-crear-tienda-online-react-guia-practica-negocios-2026', toEn: 'complete-guide-how-to-create-a-profitable-online-store-from-scratch', toEs: 'guia-completa-como-crear-tienda-online-rentable-desde-cero' },
  { fromEn: 'how-to-build-a-rest-api-with-nodejs-and-express-in-2024', fromEs: 'como-crear-api-rest-node-js-express-2024', toEn: 'rest-apis-the-foundation-of-modern-digital-integration', toEs: 'apis-rest-base-toda-integracion-digital-moderna' },
  { fromEn: 'nextjs-the-solution-your-business-needs-to-grow-online', fromEs: 'next-js-solucion-negocio-necesita-crecer-linea', toEn: 'nextjs-in-2026-why-your-smb-must-modernize-its-website', toEs: 'next-js-2026-pyme-debe-modernizar-sitio-web' },
  { fromEn: 'how-to-choose-the-right-framework-for-your-web-project-in-2026', fromEs: 'como-elegir-framework-correcto-siguiente-proyecto-web-2026', toEn: 'nextjs-in-2026-why-your-smb-must-modernize-its-website', toEs: 'next-js-2026-pyme-debe-modernizar-sitio-web' },
];

/** Redirect rules for `BLOG_CONSOLIDATION_2026_12`, ready for `next.config.ts`. */
export function blogConsolidationRedirects() {
  return BLOG_CONSOLIDATION_2026_12.flatMap(({ fromEn, fromEs, toEn, toEs }) => [
    { source: `/es/blog/${fromEs}`, destination: `/es/blog/${toEs}`, statusCode: 301 as const },
    { source: `/es/blog/${fromEn}`, destination: `/es/blog/${toEs}`, statusCode: 301 as const },
    { source: `/en/blog/${fromEn}`, destination: `/en/blog/${toEn}`, statusCode: 301 as const },
    { source: `/en/blog/${fromEs}`, destination: `/en/blog/${toEn}`, statusCode: 301 as const },
  ]);
}
