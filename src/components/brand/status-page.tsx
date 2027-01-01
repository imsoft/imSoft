import type { ReactNode } from 'react'
import { BrandLogo } from './logo'

/** Full-screen brand message, shared by the 404 and error pages. */
export function StatusPage({ code, title, message, children }: {
  /** Large line above the title: the 404 with the seed as its zero, for example. */
  code?: ReactNode
  title: string
  message: string
  children: ReactNode
}) {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center bg-background px-6 py-16 text-center text-foreground">
      {code ?? <BrandLogo variant="symbol" className="h-20" title="" />}
      <h1 className="mt-8 text-3xl font-bold md:text-4xl">{title}</h1>
      <p className="mt-3 max-w-md text-lg text-muted-foreground">{message}</p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">{children}</div>
    </main>
  )
}
