import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

/**
 * Any address no other route matches. The only layout lives in [lang], so without this
 * route Next.js showed its own English 404 instead of [lang]/not-found.tsx.
 *
 * Do not add a loading.tsx directly in [lang]: it starts the response before the page runs,
 * and every missing page then answers 200 instead of 404 (seen on 2026-12-21).
 */
export async function generateMetadata(): Promise<Metadata> {
  notFound()
}

export default function MissingPage() {
  notFound()
}
