import { NextResponse } from 'next/server'
import { llmsText } from '@/lib/llms-text'
import { createAdminClient } from '@/lib/supabase/admin'

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.imsoft.io'

export const dynamic = 'force-dynamic'
export const revalidate = 86400 // 24 hours

export async function GET() {
  let blogSection = `- [Blog](${SITE_URL}/es/blog): Artículos prácticos sobre desarrollo de software, transformación digital y tecnología para empresarios.\n`
  let portfolioSection = `- [Portafolio / Portfolio](${SITE_URL}/es/portfolio): Casos de éxito reales: e-commerce, clínicas dentales, sistemas de logística, inventarios y plataformas SaaS.\n`

  try {
    const supabase = createAdminClient()

    const [{ data: posts }, { data: portfolio }] = await Promise.all([
      supabase
        .from('blog')
        .select('slug, slug_es, title_es, title_en, excerpt_es, excerpt_en')
        .eq('published', true)
        .order('created_at', { ascending: false })
        .limit(50),
      supabase
        .from('portfolio')
        .select('slug, title_es, title_en, description_es, description_en, client, project_type')
        .not('slug', 'is', null)
        .order('created_at', { ascending: false }),
    ])

    if (posts && posts.length > 0) {
      const esEntries = posts
        .map((p) => {
          const title = p.title_es || p.title_en || ''
          const excerpt = p.excerpt_es || p.excerpt_en || ''
          return `- [${title}](${SITE_URL}/es/blog/${p.slug_es || p.slug})${excerpt ? `: ${excerpt}` : ''}`
        })
        .join('\n')

      const enEntries = posts
        .map((p) => {
          const title = p.title_en || p.title_es || ''
          const excerpt = p.excerpt_en || p.excerpt_es || ''
          return `- [${title}](${SITE_URL}/en/blog/${p.slug})${excerpt ? `: ${excerpt}` : ''}`
        })
        .join('\n')

      blogSection = `- [Blog](${SITE_URL}/es/blog): Artículos prácticos sobre desarrollo de software, transformación digital y tecnología para empresarios.

### Blog articles (ES)

${esEntries}

### Blog articles (EN)

${enEntries}
`
    }

    if (portfolio && portfolio.length > 0) {
      const portfolioEntries = portfolio
        .map((p) => {
          const title = p.title_es || p.title_en || ''
          const desc = p.description_es || p.description_en || ''
          const meta = [p.client, p.project_type].filter(Boolean).join(' — ')
          const summary = [meta, desc].filter(Boolean).join('. ')
          return `- [${title}](${SITE_URL}/es/portfolio/${p.slug})${summary ? `: ${summary}` : ''}`
        })
        .join('\n')

      portfolioSection = `- [Portafolio / Portfolio](${SITE_URL}/es/portfolio): Casos de éxito reales de imSoft.

### Portfolio projects

${portfolioEntries}
`
    }
  } catch {
    // If Supabase fails, the static fallbacks are used
  }

  const content = llmsText({ site: SITE_URL, portfolioSection, blogSection })

  return new NextResponse(content, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=86400',
    },
  })
}
