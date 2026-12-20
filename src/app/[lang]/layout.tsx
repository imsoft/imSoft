import type { Metadata, Viewport } from "next";
import { Manrope, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { notFound } from 'next/navigation';
import { getDictionary, hasLocale } from './dictionaries';
import { ThemeProvider } from '@/components/theme-provider';
import { Analytics } from '@vercel/analytics/next';
import { Toaster } from '@/components/ui/sonner';
import { generateMetadata as generateSEOMetadata } from '@/lib/seo';
import { businessSchema, websiteSchema } from '@/lib/structured-data';
import { StructuredData } from '@/components/seo/structured-data';
import Script from 'next/script';
import { CookieBanner } from '@/components/cookies/cookie-banner';
import { CookiePreferences } from '@/components/cookies/cookie-preferences';
import { WhatsAppButton } from '@/components/ui/whatsapp-button';
import { CtaTracker } from '@/components/analytics/cta-tracker';
import { SpeedInsights } from "@vercel/speed-insights/next"

// Marca 2027: Manrope para el texto y Plus Jakarta Sans para los títulos.
const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  display: "swap",
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#FFFFFF' },
    { media: '(prefers-color-scheme: dark)', color: '#07142E' },
  ],
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  return generateSEOMetadata({}, lang);
}

export async function generateStaticParams() {
  return [{ lang: 'en' }, { lang: 'es' }]
}

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;

  if (!hasLocale(lang)) notFound();

  const dict = await getDictionary(lang);
  const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.imsoft.io';


  return (
    <html
      lang={lang === 'es' ? 'es-MX' : 'en'}
      suppressHydrationWarning
      // The next/font variables go on <html> (= :root), where globals.css reads them to build
      // --font-sans and --font-heading. On <body> they were invisible to :root and the site fell
      // back to the system font.
      className={`${manrope.variable} ${jakarta.variable} overflow-x-hidden`}
    >
      <head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="imSoft" />
        <link rel="icon" href="/favicon.ico" sizes="48x48" />
        <link rel="icon" type="image/svg+xml" href="/brand/favicon.svg" />
        <link rel="apple-touch-icon" sizes="180x180" href="/brand/apple-touch-icon.png" />
        {/* Preconnect to critical resources to improve FCP */}
        <link rel="preconnect" href="https://wuttmqoohdsgbsdbanoj.supabase.co" />
        <link rel="preconnect" href="https://ik.imagekit.io" />
        <link rel="dns-prefetch" href="https://lh3.googleusercontent.com" />
        <link rel="dns-prefetch" href="https://avatars.githubusercontent.com" />
        {process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID && (
          <link rel="dns-prefetch" href="https://www.googletagmanager.com" />
        )}
        {/* LLM discoverability */}
        <link rel="alternate" type="text/plain" href={`${SITE_URL}/llms.txt`} title="LLM Context" />
        <Script id="register-sw" strategy="afterInteractive">
          {`
            if ('serviceWorker' in navigator) {
              window.addEventListener('load', function() {
                navigator.serviceWorker.register('/sw.js').then(
                  function(registration) {
                    console.log('Service Worker registrado con éxito: ', registration.scope);
                  },
                  function(err) {
                    console.log('Fallo al registrar Service Worker: ', err);
                  }
                );
              });
            }
          `}
        </Script>
        {/* Business identity, on every page. */}
        <StructuredData data={businessSchema(lang)} id="business-schema" />
        <StructuredData data={websiteSchema(lang)} id="website-schema" />
        {/* Google Analytics 4 */}
        {process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID}', { page_path: window.location.pathname });
              `}
            </Script>
          </>
        )}
      </head>
      {/* No overflow-x-hidden on body: with <html> already clipped, body would become a
          scroll container that never scrolls and would break every position: sticky. */}
      <body className="font-sans antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <Analytics />
          <CtaTracker />
          <WhatsAppButton lang={lang} />
          <CookieBanner lang={lang as 'es' | 'en'} dict={dict} />
          <CookiePreferences lang={lang as 'es' | 'en'} dict={dict} />
          <Toaster />
          <SpeedInsights />
        </ThemeProvider>
      </body>
    </html>
  );
}

