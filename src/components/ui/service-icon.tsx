import {
  ChartColumn, Cog, Globe, Link2, Lock, Palette, ShieldCheck, Sparkles, Target, Layers,
  type LucideIcon, type LucideProps,
} from 'lucide-react'

/**
 * Line icon of each secondary service, by slug. The `services` table stores an emoji, which
 * every system draws differently and clashes with the rest of the site's line icons.
 */
const ICONS: Record<string, LucideIcon> = {
  'data-analysis': ChartColumn,
  'mantenimiento-y-soporte': ShieldCheck,
  'inteligencia-artificial': Sparkles,
  'automatizacion-de-procesos': Cog,
  'integraciones-de-sistemas': Link2,
  'diseno-ux-ui': Palette,
  'desarrollo-seguro': Lock,
  'consultoria-tecnologica': Target,
  'web-applications': Globe,
}

export function ServiceIcon({ slug, ...props }: { slug: string } & LucideProps) {
  const Icon = ICONS[slug] ?? Layers
  return <Icon aria-hidden {...props} />
}
