'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from '@/components/ui/image'
import { ArrowRight, Check, Menu, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { AnimatedGroup } from '@/components/animations/animated-group'
import { cn } from '@/lib/utils'
import { Variants } from 'motion/react'
import { LanguageSwitcher } from '@/components/language-switcher'
import { ModeToggle } from '@/components/mode-toggle'
import type { HeroSectionProps, HeroHeaderProps } from '@/types/components'
import { WhatsAppCtaLink } from '@/components/ui/whatsapp-cta-link'
import { HeroAssistant } from '@/components/blocks/hero-assistant'

const transitionVariants: { item: Variants } = {
    item: {
        hidden: {
            opacity: 0,
            filter: 'blur(12px)',
            y: 12,
        },
        visible: {
            opacity: 1,
            filter: 'blur(0px)',
            y: 0,
            transition: {
                type: 'spring' as const,
                bounce: 0.3,
                duration: 1.5,
            },
        },
    },
}

/** Hero copy around the assistant. The h1 comes from the dictionary, as before. */
const HERO_COPY = {
    es: {
        eyebrow: 'Páginas web, tiendas, apps y sistemas',
        highlight: 'a la medida',
        lead: 'Cuéntale a nuestro asistente qué negocio tienes y te dice qué te conviene, cuánto cuesta y en cuánto tiempo queda.',
        callMessage: 'Hola imSoft, me interesa agendar la llamada gratuita de diagnóstico para iniciar mi proyecto digital.',
        trust: ['Cotización en 24 horas', 'Precio fijo', 'Primera llamada gratis'],
        carousel: 'Proyectos que ya construimos',
    },
    en: {
        eyebrow: 'Websites, stores, apps and systems',
        highlight: 'Custom software',
        lead: 'Tell our assistant about your business and it will tell you what fits, what it costs and how the work goes.',
        callMessage: "Hi imSoft, I'm interested in scheduling the free diagnostic call to start my digital project.",
        trust: ['Quote within 24 hours', 'Fixed price', 'First call is free'],
        carousel: 'Projects we have built',
    },
} as const

/**
 * The hero is the assistant: a short headline, the chat and nothing competing with it.
 * The blog announcement pill and the two large buttons that used to sit here made the
 * top of the page crowded once the chat arrived (2026-12-08).
 */
export function HeroSection({ dict, lang, portfolioProjects = [] }: HeroSectionProps) {
    const copy = HERO_COPY[lang === 'en' ? 'en' : 'es']
    // The title comes from the dictionary; the highlighted phrase is painted if it is still in it.
    const [before, after] = dict.hero.title.includes(copy.highlight) ? dict.hero.title.split(copy.highlight) : [dict.hero.title, null]

    return (
        <>
            <HeroHeader dict={dict} lang={lang} />
            <main className="overflow-x-hidden">
                <div
                    aria-hidden
                    className="z-[2] absolute inset-0 pointer-events-none isolate opacity-50 contain-strict hidden lg:block overflow-hidden">
                    <div className="w-[35rem] h-[80rem] -translate-y-[350px] absolute left-0 top-0 -rotate-45 rounded-full bg-[radial-gradient(68.54%_68.72%_at_55.02%_31.46%,hsla(0,0%,85%,.08)_0,hsla(0,0%,55%,.02)_50%,hsla(0,0%,45%,0)_80%)]" />
                    <div className="h-[80rem] absolute left-0 top-0 w-56 -rotate-45 rounded-full bg-[radial-gradient(50%_50%_at_50%_50%,hsla(0,0%,85%,.06)_0,hsla(0,0%,45%,.02)_80%,transparent_100%)] [translate:5%_-50%]" />
                    <div className="h-[80rem] -translate-y-[350px] absolute left-0 top-0 w-56 -rotate-45 bg-[radial-gradient(50%_50%_at_50%_50%,hsla(0,0%,85%,.04)_0,hsla(0,0%,45%,.02)_80%,transparent_100%)]" />
                </div>
                <section>
                    <div className="relative pt-28 sm:pt-32 md:pt-40 lg:pt-44">
                        <div aria-hidden className="absolute inset-0 -z-10 size-full [background:radial-gradient(125%_125%_at_50%_100%,transparent_0%,var(--background)_75%)]" />
                        {/* Blurred lights of the brand color that drift slowly behind the hero (see globals.css). */}
                        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[44rem] overflow-hidden">
                            <div className="hero-light hero-light-a bg-primary/20 absolute -top-24 left-[8%] size-[34rem] rounded-full blur-3xl" />
                            <div className="hero-light hero-light-b absolute top-10 right-[4%] size-[30rem] rounded-full bg-sky-400/15 blur-3xl" />
                            <div className="hero-light hero-light-c bg-primary/15 absolute top-56 left-[38%] size-[26rem] rounded-full blur-3xl" />
                        </div>
                        <div className="mx-auto max-w-7xl px-4 sm:px-6">
                            {/*
                              * From lg up: headline and links on the left, the chat on the right,
                              * spanning both rows. Below lg everything stacks in reading order:
                              * headline, chat, links.
                              */}
                            <div className="grid grid-cols-[minmax(0,1fr)] text-center lg:grid-cols-[minmax(0,1fr)_minmax(0,27rem)] lg:items-center lg:gap-x-12 xl:grid-cols-[minmax(0,1fr)_minmax(0,32rem)] lg:text-left xl:gap-x-24">
                                <div className="lg:self-end">
                                    <p className="text-muted-foreground bg-background/60 mx-auto mb-6 inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium tracking-wide backdrop-blur-sm sm:text-sm lg:mx-0">
                                        <span aria-hidden className="bg-primary size-1.5 rounded-full" />
                                        {copy.eyebrow}
                                    </p>
                                    {/*
                                      * The h1 is the home page's LCP element and is NOT animated.
                                      * Wrapped in AnimatedGroup it left the server with
                                      * `opacity:0; filter:blur(12px)` and wasn't painted until
                                      * the motion bundle downloaded and hydrated:
                                      * 6.5s of render delay on a 7.2s LCP. The text is
                                      * now visible on first paint.
                                      */}
                                    <h1 className="mx-auto max-w-3xl text-balance text-[2.25rem] leading-[1.08] font-semibold tracking-tight sm:text-5xl lg:mx-0 lg:text-6xl xl:text-7xl">
                                        {before}
                                        {after !== null && (
                                            <>
                                                <span className="from-primary bg-linear-to-r to-sky-300 bg-clip-text text-transparent">{copy.highlight}</span>
                                                {after}
                                            </>
                                        )}
                                    </h1>
                                    <p className="text-muted-foreground mx-auto mt-6 max-w-xl text-balance text-base sm:text-lg lg:mx-0 lg:text-xl">{copy.lead}</p>
                                </div>
                                <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
                                    <HeroAssistant lang={lang} />
                                </div>
                                <div className="text-muted-foreground mt-10 flex flex-col items-center gap-5 text-sm sm:mt-12 lg:mt-9 lg:items-start lg:self-start">
                                    <div className="flex flex-col items-center justify-center gap-x-6 gap-y-2 min-[400px]:flex-row">
                                        <a
                                            href={`https://wa.me/523325365558?text=${encodeURIComponent(copy.callMessage)}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-foreground inline-flex items-center gap-1.5 font-medium underline-offset-4 hover:underline">
                                            {dict.hero.startBuilding}
                                            <ArrowRight className="size-3.5" />
                                        </a>
                                        <Link
                                            href={`/${lang}/portfolio`}
                                            className="text-foreground inline-flex items-center gap-1.5 font-medium underline-offset-4 hover:underline">
                                            {dict.hero.requestDemo}
                                            <ArrowRight className="size-3.5" />
                                        </Link>
                                    </div>
                                    <ul className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 lg:justify-start">
                                        {copy.trust.map((item) => (
                                            <li key={item} className="inline-flex items-center gap-1.5">
                                                <Check aria-hidden className="text-primary size-4" />
                                                {item}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        </div>

                        <AnimatedGroup
                            variants={{
                                container: {
                                    visible: {
                                        transition: {
                                            staggerChildren: 0.05,
                                            delayChildren: 0.75,
                                        },
                                    },
                                },
                                ...transitionVariants,
                            }}>
                            <p className="text-muted-foreground mt-20 text-center text-xs font-medium tracking-[0.2em] uppercase md:mt-28">
                                {copy.carousel}
                            </p>
                            <div className="relative mt-6 overflow-hidden px-2">
                                <div
                                    aria-hidden
                                    className="bg-linear-to-b to-background absolute inset-0 z-10 from-transparent from-35%"
                                />
                                <div className="inset-shadow-2xs ring-background dark:inset-shadow-white/20 bg-background relative mx-auto max-w-7xl overflow-hidden rounded-2xl border p-2 shadow-lg shadow-zinc-950/15 ring-1">
                                    <PortfolioCarousel portfolioProjects={portfolioProjects} />
                                </div>
                            </div>
                        </AnimatedGroup>
                    </div>
                </section>
            </main>
        </>
    )
}

export const HeroHeader = ({ dict, lang }: HeroHeaderProps) => {
    const menuItems = [
        { name: dict.nav.services, href: `/${lang}/services` },
        { name: dict.nav.portfolio, href: `/${lang}/portfolio` },
        { name: dict.nav.about, href: `/${lang}/about` },
        { name: dict.nav.blog, href: `/${lang}/blog` },
        { name: dict.nav.contact, href: `/${lang}/contact` },
    ]
    const [menuState, setMenuState] = React.useState(false)
    const [isScrolled, setIsScrolled] = React.useState(false)

    React.useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 50)
        }
        window.addEventListener('scroll', handleScroll)
        return () => window.removeEventListener('scroll', handleScroll)
    }, [])
    return (
        <header className="overflow-x-hidden">
            <nav
                data-state={menuState && 'active'}
                className="fixed z-20 w-full px-2 group max-w-full">
                <div className={cn('mx-auto mt-2 max-w-6xl px-4 sm:px-6 transition-all duration-300 lg:px-12', isScrolled && 'bg-background/50 max-w-4xl rounded-2xl border backdrop-blur-lg lg:px-5')}>
                    <div className="flex flex-wrap items-center justify-between gap-6 py-3 lg:gap-0 lg:py-4">
                        <div className="flex w-full justify-between items-center lg:w-auto">
                            <Link
                                href={`/${lang}`}
                                aria-label="home"
                                className="flex items-center space-x-2">
                                <Logo />
                            </Link>

                            <button
                                type="button"
                                onClick={() => setMenuState(!menuState)}
                                aria-label={menuState == true ? 'Close Menu' : 'Open Menu'}
                                className="relative z-20 -m-2.5 -mr-4 block cursor-pointer p-2.5 lg:hidden">
                                <Menu className="in-data-[state=active]:rotate-180 group-data-[state=active]:scale-0 group-data-[state=active]:opacity-0 m-auto size-6 duration-200" />
                                <X className="group-data-[state=active]:rotate-0 group-data-[state=active]:scale-100 group-data-[state=active]:opacity-100 absolute inset-0 m-auto size-6 -rotate-180 scale-0 opacity-0 duration-200" />
                            </button>
                        </div>

                        <ul className="hidden lg:flex flex-1 justify-center gap-8 text-sm items-center">
                            {menuItems.map((item, index) => (
                                <li key={index}>
                                    <Link
                                        href={item.href}
                                        className="text-muted-foreground hover:text-accent-foreground block duration-150">
                                        <span>{item.name}</span>
                                    </Link>
                                </li>
                            ))}
                        </ul>

                        <div className="bg-background group-data-[state=active]:block lg:group-data-[state=active]:flex mb-6 hidden w-full flex-wrap items-center justify-end space-y-8 rounded-3xl border p-6 shadow-2xl shadow-zinc-300/20 md:flex-nowrap lg:m-0 lg:flex lg:w-fit lg:gap-6 lg:space-y-0 lg:border-transparent lg:bg-transparent lg:p-0 lg:shadow-none dark:shadow-none dark:lg:bg-transparent">
                            <div className="lg:hidden">
                                <ul className="space-y-6 text-base">
                                    {menuItems.map((item, index) => (
                                        <li key={index}>
                                            <Link
                                                href={item.href}
                                                className="text-muted-foreground hover:text-accent-foreground block duration-150">
                                                <span>{item.name}</span>
                                            </Link>
                                        </li>
                                    ))}
                                    <li className="pt-4">
                                        <div className="flex items-center gap-4">
                                            <div className="flex items-center gap-2">
                                                <span className="text-muted-foreground text-sm">Idioma:</span>
                                                <LanguageSwitcher currentLang={lang} />
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <span className="text-muted-foreground text-sm">Tema:</span>
                                                <ModeToggle dict={dict} />
                                            </div>
                                        </div>
                                    </li>
                                </ul>
                            </div>
                            <div className="flex w-full flex-col space-y-3 sm:flex-row sm:gap-3 sm:space-y-0 md:w-fit items-center">
                                {/*
                                  * A single button, to WhatsApp with the page context:
                                  * it's the channel we answer. Sign-in and sign-up are
                                  * for clients with a panel and live in the footer; in the
                                  * header they competed with the CTA.
                                  */}
                                <Button asChild size="sm">
                                    <WhatsAppCtaLink lang={lang}>
                                        <span>{dict.nav.talkToUs}</span>
                                    </WhatsAppCtaLink>
                                </Button>
                                <div className="hidden lg:block w-px h-5 bg-border mx-1" />
                                <div className="flex items-center gap-2">
                                    <LanguageSwitcher currentLang={lang} />
                                    <ModeToggle dict={dict} />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </nav>
        </header>
    )
}

const PortfolioCarousel = ({ portfolioProjects }: { portfolioProjects: Array<{ id: string; title: string; description: string; image: string }> }) => {
    const [currentIndex, setCurrentIndex] = useState(0)
    // Only load the images already shown: avoids downloading the WHOLE carousel
    // on first render, which caused the high LCP on mobile.
    const [loaded, setLoaded] = useState<Set<number>>(() => new Set([0]))

    // If there are no projects, use default images
    const displayProjects = portfolioProjects.length > 0
        ? portfolioProjects
        : [
            { id: '1', title: 'Default Image', description: '', image: 'https://tailark.com/_next/image?url=%2Fmail2.png&w=1280&q=75' },
            { id: '2', title: 'Default Image Light', description: '', image: 'https://tailark.com/_next/image?url=%2Fmail2-light.png&w=1280&q=75' },
        ]
    
    const images = displayProjects.map(p => p.image)

    useEffect(() => {
        if (images.length <= 1) return

        const interval = setInterval(() => {
            setCurrentIndex((prevIndex) => {
                const next = (prevIndex + 1) % images.length
                setLoaded((prev) => new Set(prev).add(next))
                return next
            })
        }, 2000) // Change every 2 seconds

        return () => clearInterval(interval)
    }, [images.length])

    if (images.length === 0) {
        return (
            <>
                <Image
                    className="bg-background aspect-[16/9] relative hidden rounded-2xl dark:block"
                    src="https://tailark.com//_next/image?url=%2Fmail2.png&w=3840&q=75"
                    alt="app screen"
                    width={1280}
                    height={720}
                    sizes="(max-width: 768px) 100vw, (max-width: 1280px) 90vw, 1280px"
                />
                <Image
                    className="z-2 border-border/25 aspect-[16/9] relative rounded-2xl border dark:hidden"
                    src="https://tailark.com/_next/image?url=%2Fmail2-light.png&w=3840&q=75"
                    alt="app screen"
                    width={1280}
                    height={720}
                    sizes="(max-width: 768px) 100vw, (max-width: 1280px) 90vw, 1280px"
                />
            </>
        )
    }

    return (
        <div className="relative aspect-[16/9] overflow-hidden rounded-2xl">
            {images.map((image, index) => {
                const isActive = index === currentIndex

                return (
                    <div
                        key={index}
                        className={cn(
                            "absolute inset-0 w-full h-full transition-opacity duration-1000 ease-in-out",
                            isActive ? "opacity-100 z-10" : "opacity-0 z-0"
                        )}
                    >
                        {loaded.has(index) && (
                            <Image
                                className="w-full h-full object-cover rounded-2xl"
                                src={image}
                                alt={displayProjects[index]?.title || `Portfolio image ${index + 1}`}
                                width={1280}
                                height={720}
                                priority={index === 0}
                                sizes="(max-width: 768px) 100vw, (max-width: 1280px) 90vw, 1280px"
                            />
                        )}
                    </div>
                )
            })}
            {/* Indicators */}
            {images.length > 1 && (
                <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2 z-20">
                    {images.map((_, index) => (
                        <button
                            key={index}
                            type="button"
                            onClick={() => {
                                setLoaded((prev) => new Set(prev).add(index))
                                setCurrentIndex(index)
                            }}
                            className={cn(
                                "h-2 rounded-full transition-all duration-300",
                                index === currentIndex
                                    ? "w-8 bg-white dark:bg-white"
                                    : "w-2 bg-white/50 dark:bg-white/50 hover:bg-white/75 dark:hover:bg-white/75"
                            )}
                            aria-label={`Go to image ${index + 1}`}
                        />
                    ))}
                </div>
            )}
        </div>
    )
}

export const Logo = ({ className }: { className?: string }) => {
    return (
        <div className={cn('relative flex items-center justify-center h-8 w-8', className)}>
            <Image
                src="/logos/isotype-imsoft-blue.png"
                alt="imSoft"
                width={32}
                height={32}
                className="dark:hidden object-contain"
            />
            <Image
                src="/logos/isotype-imsoft-white.png"
                alt="imSoft"
                width={32}
                height={32}
                className="hidden dark:block object-contain"
            />
        </div>
    )
}