import type { NextConfig } from "next";
import { blogConsolidationRedirects, blogSlugRedirects } from "./src/config/blog-redirects";
import { legacyRedirects } from "./src/config/legacy-redirects";
import { blogSlugLanguageRedirects } from "./src/config/blog-language-redirects";

const nextConfig: NextConfig = {
  reactCompiler: true,
  compress: true,
  async headers() {
    // The consent page can't be shown inside another site, where a hidden button could be
    // clicked by mistake.
    return [{ source: '/:lang(es|en)/connect-ai', headers: [{ key: 'Content-Security-Policy', value: "frame-ancestors 'none'" }, { key: 'X-Frame-Options', value: 'DENY' }] }];
  },
  async redirects() {
    return [
      // URLs del sitio anterior que Search Console reporta en 404.
      ...legacyRedirects(),
      // Admin routes renamed to English (2026-11). Old links in emails and bookmarks keep working.
      { source: '/:lang(es|en)/dashboard/admin/cotizaciones/:id/contrato', destination: '/:lang/dashboard/admin/quotes/:id/contract', permanent: true },
      { source: '/:lang(es|en)/dashboard/admin/cotizaciones/:path*', destination: '/:lang/dashboard/admin/quotes/:path*', permanent: true },
      { source: '/:lang(es|en)/dashboard/admin/crm/prospeccion', destination: '/:lang/dashboard/admin/crm/prospecting', permanent: true },
      { source: '/:lang(es|en)/dashboard/admin/crm/buscar', destination: '/:lang/dashboard/admin/crm/search', permanent: true },
      { source: '/:lang(es|en)/dashboard/admin/simulador', destination: '/:lang/dashboard/admin/fee-simulator', permanent: true },
      // December 2026 blog consolidation: both slugs of each unpublished post, in both
      // languages. Before the language rules so it resolves in a single hop.
      ...blogConsolidationRedirects(),
      // Slug del otro idioma -> slug del idioma pedido.
      ...(await blogSlugLanguageRedirects()),
      { source: '/:lang(es|en)/servicios', destination: '/:lang/services', permanent: true },
      { source: '/:lang(es|en)/servicios/:slug', destination: '/:lang/services/:slug', permanent: true },
      // /quote nunca existio: este redirect terminaba en 404. El cotizador es el
      // formulario de contacto.
      { source: '/:lang(es|en)/cotizador', destination: '/:lang/contact', permanent: true },
      // August 2026 blog consolidation, one hop per language. See src/config/blog-redirects.ts.
      ...blogSlugRedirects(),
    ];
  },
  async rewrites() {
    // Static guide sent to people who comment "SISTEMA". The proxy turns /manual into
    // /es/manual or /en/manual; both serve the same Spanish page.
    return { beforeFiles: [{ source: '/:lang(es|en)/manual', destination: '/manual/index.html' }], afterFiles: [], fallback: [] };
  },
  images: {
    // Vercel Hobby agoto la cuota del optimizador (402 tambien para /logos). No hay
    // imagenes locales pesadas, asi que se sirven tal cual; las remotas ya iban
    // directas via src/components/ui/image.tsx.
    unoptimized: true,
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      // Supabase Storage (cualquier proyecto)
      { protocol: 'https', hostname: '*.supabase.co' },
      { protocol: 'https', hostname: '*.supabase.in' },
      // Imágenes de stock / CDNs habituales
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: '*.unsplash.com' },
      { protocol: 'https', hostname: 'ik.imagekit.io' },
      // Avatares de terceros
      { protocol: 'https', hostname: 'lh3.googleusercontent.com' },
      { protocol: 'https', hostname: 'avatars.githubusercontent.com' },
      // CDN de imágenes adicionales
      { protocol: 'https', hostname: 'res.cloudinary.com' },
      // Placeholders usados en la UI
      { protocol: 'https', hostname: 'tailark.com' },
      { protocol: 'https', hostname: 'via.placeholder.com' },
      { protocol: 'https', hostname: 'placehold.co' },
    ],
  },
  experimental: {
    optimizePackageImports: [
      'lucide-react',
      'motion',
      '@radix-ui/react-dialog',
      '@radix-ui/react-dropdown-menu',
      '@radix-ui/react-select',
      '@radix-ui/react-tabs',
      '@radix-ui/react-tooltip',
    ],
  },
};

export default nextConfig;
