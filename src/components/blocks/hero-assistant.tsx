'use client'

import { useEffect, useRef, useState, type CSSProperties, type FormEvent, type KeyboardEvent } from 'react'
import { ArrowUp, Maximize2, Minimize2, MessageCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { BrandLoader, BrandLogo } from '@/components/brand/logo'
import { ASSISTANT_EVENT } from '@/lib/cta-events'
import { MAX_USER_CHARS, assistantLang, textParts, type AssistantLang, type ChatMessage } from '@/lib/site-assistant-text'

const WHATSAPP_URL = 'https://wa.me/523325365558'

const COPY: Record<
  AssistantLang,
  {
    starters: string[]
    label: string
    /** Example messages typed one after another in the empty box. */
    examples: string[]
    expand: string
    collapse: string
    emptyTitle: string
    placeholderStarted: string
    badge: string
    send: string
    typing: string
    failed: string
    person: string
    personLink: string
    disclaimer: string
    /** Small link under the latest reply, and the message WhatsApp opens with. */
    whatsappReply: string
    whatsappText: string
  }
> = {
  es: {
    starters: [
      // Ordered so a long one and a short one share each row of the chat's width.
      '¿Cuánto cuesta una página web?',
      'Quiero ver ejemplos',
      'Tengo un negocio y no tengo página',
      'Quiero una tienda en línea',
      'Necesito un sistema para mi negocio',
      '¿En cuánto tiempo está lista?',
    ],
    label: 'Pregúntale al asistente de imSoft',
    examples: [
      'Tengo una veterinaria y no tengo página web',
      'Quiero una app para que mis clientes pidan y junten puntos',
      'Necesito controlar mi inventario sin Excel',
      '¿Cuánto cuesta una tienda en línea?',
    ],
    expand: 'Agrandar el chat',
    collapse: 'Regresar al tamaño normal',
    emptyTitle: 'Cuéntame de tu negocio',
    placeholderStarted: 'Escribe tu mensaje…',
    badge: 'Asistente de imSoft · IA',
    send: 'Enviar',
    typing: 'Pensando…',
    failed: 'No pude responder en este momento.',
    person: '¿Prefieres hablar con una persona?',
    personLink: 'Habla con un asesor por WhatsApp',
    disclaimer: 'El asistente puede equivocarse: el precio final es el de tu cotización.',
    whatsappReply: 'Seguir por WhatsApp con un asesor',
    whatsappText: 'Hola, vengo del asistente de imsoft.io y quiero más información.',
  },
  en: {
    starters: [
      'How much does a website cost?',
      'I want an online store',
      'I need an app for my business',
      'How does the process work?',
      'I need a system for my operation',
      'Show me projects you have built',
    ],
    label: 'Ask the imSoft assistant',
    examples: [
      'I run a logistics company and need an inventory system',
      'I want an app so my customers can order and earn points',
      'We need to get our operation out of spreadsheets',
      'How much does an online store cost?',
    ],
    expand: 'Expand the chat',
    collapse: 'Back to normal size',
    emptyTitle: 'Tell me about your business',
    placeholderStarted: 'Type your message…',
    badge: 'imSoft assistant · AI',
    send: 'Send',
    typing: 'Thinking…',
    failed: "I couldn't answer right now.",
    person: 'Would you rather talk to a person?',
    personLink: 'Chat with an advisor on WhatsApp',
    disclaimer: 'The assistant can make mistakes: the final price is the one in your quote.',
    whatsappReply: 'Continue on WhatsApp with an advisor',
    whatsappText: 'Hi, I come from the assistant on imsoft.io and would like more information.',
  },
}

/** A reply with imSoft's links clickable; they open in a new tab so the chat isn't lost. */
function Reply({ text }: { text: string }) {
  return (
    <>
      {textParts(text).map((part, i) =>
        part.type === 'link' ? (
          <a key={i} href={part.href} target="_blank" rel="noopener noreferrer" className="font-medium underline underline-offset-4 break-words">
            {part.href.replace(/^https?:\/\/(www\.)?/, '')}
          </a>
        ) : (
          <span key={i}>{part.text}</span>
        ),
      )}
    </>
  )
}

/**
 * Characters to show of a reply that is still arriving. The server streams in large chunks, so
 * the text used to land all at once; this lets it run out at a reading pace that speeds up when
 * a lot is pending (it never falls more than a couple of seconds behind). Reduced motion: all at once.
 */
export function nextRevealCount(shown: number, target: number, elapsedMs: number): number {
  if (shown >= target) return target
  const charsPerSecond = Math.min(700, Math.max(70, (target - shown) * 1.6))
  return Math.min(target, shown + Math.max(1, Math.round((charsPerSecond * elapsedMs) / 1000)))
}

/** The latest reply, written out progressively with a caret; reports when it has caught up. */
function StreamingReply({ text, streaming, onTyping }: { text: string; streaming: boolean; onTyping: (typing: boolean) => void }) {
  // With reduced motion the reply shows whole as it arrives.
  const [still] = useState(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [shown, setShown] = useState(still ? Number.MAX_SAFE_INTEGER : 0)
  const targetRef = useRef(text.length)
  useEffect(() => {
    targetRef.current = text.length
  }, [text.length])
  const typing = shown < text.length || streaming

  useEffect(() => {
    if (still) return
    let frame = 0
    let last = performance.now()
    const tick = (now: number) => {
      const elapsed = now - last
      last = now
      setShown((prev) => nextRevealCount(prev, targetRef.current, elapsed))
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [still])

  useEffect(() => onTyping(typing), [typing, onTyping])
  useEffect(() => () => onTyping(false), [onTyping])

  return (
    <>
      <Reply text={text.slice(0, shown)} />
      {typing && <span aria-hidden className="ml-0.5 bg-[#60A5FA] inline-block h-[1em] w-[3px] translate-y-[0.15em] animate-pulse rounded-full" />}
    </>
  )
}

const TYPE_MS = 42
const ERASE_MS = 18
const HOLD_MS = 1900

/**
 * Stands in for the placeholder of the empty box: types an example, holds it, erases it
 * and moves to the next one, so the visitor sees what they can ask without reading a list.
 * With reduced motion it shows the first example, still.
 */
function TypedExamples({ examples }: { examples: string[] }) {
  const [text, setText] = useState(examples[0])

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let index = 0
    let length = examples[0].length
    let erasing = true
    let timer = window.setTimeout(step, HOLD_MS)

    function step() {
      const phrase = examples[index]
      if (erasing) {
        length -= 1
        if (length <= 0) {
          erasing = false
          index = (index + 1) % examples.length
          length = 0
        }
      } else {
        length += 1
        if (length >= phrase.length) erasing = true
      }
      const current = examples[index]
      setText(current.slice(0, length))
      const held = erasing && length === current.length
      timer = window.setTimeout(step, held ? HOLD_MS : erasing ? ERASE_MS : TYPE_MS)
    }

    return () => window.clearTimeout(timer)
  }, [examples])

  return (
    <span aria-hidden className="text-muted-foreground pointer-events-none absolute inset-x-2 top-1.5 text-base">
      {text}
      <span className="bg-primary ml-0.5 inline-block h-[1.1em] w-0.5 translate-y-[0.2em] motion-safe:animate-pulse" />
    </span>
  )
}

const RESIZE_MS = 420
const RESIZE_EASING = 'cubic-bezier(0.32, 0.72, 0, 1)'

interface Box {
  top: number
  left: number
  width: number
  height: number
}

/** The rectangle as inline styles, with the transition that carries it to the next one. */
function panelStyle(box: Box): CSSProperties {
  const move = `${RESIZE_MS}ms ${RESIZE_EASING}`
  return { ...box, transition: `top ${move}, left ${move}, width ${move}, height ${move}` }
}

const boxOf = (el: Element): Box => {
  const r = el.getBoundingClientRect()
  return { top: r.top, left: r.left, width: r.width, height: r.height }
}

/** Where the expanded chat sits; the same numbers as its classes (inset-2, sm:inset-5, lg:inset-y-8, max-w-4xl). */
function dialogBox(): Box {
  const vw = document.documentElement.clientWidth
  const vh = window.innerHeight
  const x = vw < 640 ? 8 : 20
  const y = vw < 640 ? 8 : vw < 1024 ? 20 : 32
  const width = Math.min(vw - x * 2, 896)
  return { top: y, left: (vw - width) / 2, width, height: vh - y * 2 }
}

/**
 * The chat at the top of the home page: the visitor asks about their own business and the
 * assistant answers with imSoft's prices, timelines and sample sites.
 */
export function HeroAssistant({ lang }: { lang: string }) {
  const language = assistantLang(lang)
  const copy = COPY[language]
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [pending, setPending] = useState(false)
  // The latest reply is still being written out on screen (it can lag a bit behind the stream).
  const [typing, setTyping] = useState(false)
  const [error, setError] = useState<string | null>(null)
  // 'growing' and 'shrinking' are the two animated stretches between the chat in the page
  // and the chat as a dialog. While either runs, `box` holds the rectangle being animated.
  const [mode, setMode] = useState<'inline' | 'growing' | 'dialog' | 'shrinking'>('inline')
  const [box, setBox] = useState<Box | null>(null)
  const [lit, setLit] = useState(false)
  const [homeHeight, setHomeHeight] = useState<number | null>(null)
  const expanded = mode !== 'inline'
  const homeRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const resizeTimer = useRef<number | null>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const abortRef = useRef<AbortController | null>(null)
  // One id per conversation, so the server can tell conversations apart without storing their text.
  const conversationRef = useRef<string | null>(null)

  useEffect(() => () => abortRef.current?.abort(), [])

  useEffect(() => {
    const list = listRef.current
    if (list) list.scrollTop = list.scrollHeight
  }, [messages, expanded])

  // While the reply is written out the list grows without `messages` changing: keep the end in view.
  useEffect(() => {
    const list = listRef.current
    if (!list || !typing) return
    const observer = new MutationObserver(() => { list.scrollTop = list.scrollHeight })
    observer.observe(list, { subtree: true, childList: true, characterData: true })
    return () => observer.disconnect()
  }, [typing])

  useEffect(() => () => {
    if (resizeTimer.current) window.clearTimeout(resizeTimer.current)
  }, [])

  /** Animates the panel from one rectangle to another and then hands the layout back to CSS. */
  function resize(from: Box, to: Box, then: () => void) {
    if (resizeTimer.current) window.clearTimeout(resizeTimer.current)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setBox(null)
      then()
      return
    }
    setBox(from)
    // Two frames: the first paints the starting rectangle, the second starts the transition.
    requestAnimationFrame(() => requestAnimationFrame(() => setBox(to)))
    resizeTimer.current = window.setTimeout(() => {
      setBox(null)
      then()
    }, RESIZE_MS + 40)
  }

  function expand() {
    const panel = panelRef.current
    if (!panel || mode !== 'inline') return
    const from = boxOf(panel)
    setHomeHeight(from.height)
    setMode('growing')
    requestAnimationFrame(() => requestAnimationFrame(() => setLit(true)))
    resize(from, dialogBox(), () => setMode('dialog'))
  }

  function collapse() {
    const panel = panelRef.current
    const home = homeRef.current
    if (!panel || !home || mode === 'inline' || mode === 'shrinking') return
    setMode('shrinking')
    setLit(false)
    resize(boxOf(panel), boxOf(home), () => {
      setMode('inline')
      setHomeHeight(null)
    })
  }

  // The Escape listener outlives a render; it always calls the latest collapse.
  const collapseRef = useRef(collapse)
  useEffect(() => {
    collapseRef.current = collapse
  })

  // Expanded, the chat is a dialog over the page: Escape closes it and the page behind doesn't scroll.
  useEffect(() => {
    if (!expanded) return
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') collapseRef.current()
    }
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', onKey)
    inputRef.current?.focus()
    return () => {
      document.body.style.overflow = overflow
      document.removeEventListener('keydown', onKey)
    }
  }, [expanded])

  async function send(text: string) {
    const content = text.trim().slice(0, MAX_USER_CHARS)
    if (!content || pending) return
    const history: ChatMessage[] = [...messages, { role: 'user', content }]
    if (!conversationRef.current) {
      conversationRef.current = crypto.randomUUID()
      window.dispatchEvent(new Event(ASSISTANT_EVENT))
    }
    setMessages([...history, { role: 'assistant', content: '' }])
    setInput('')
    setError(null)
    setPending(true)
    const abort = new AbortController()
    abortRef.current = abort
    try {
      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history, lang: language, conversationId: conversationRef.current }),
        signal: abort.signal,
      })
      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => null)
        throw new Error(data?.error ?? copy.failed)
      }
      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let reply = ''
      for (;;) {
        const { done, value } = await reader.read()
        if (done) break
        reply += decoder.decode(value, { stream: true })
        setMessages([...history, { role: 'assistant', content: reply }])
      }
    } catch (err) {
      if (abort.signal.aborted) return
      // Drop the empty reply so the visitor can send the same question again.
      setMessages(history.slice(0, -1))
      setInput(content)
      setError(err instanceof Error ? err.message : copy.failed)
    } finally {
      setPending(false)
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    void send(input)
  }

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault()
      void send(input)
    }
  }

  const started = messages.length > 0

  const chips = (
    <div
      className={cn(
        'flex gap-2',
        expanded
          ? 'flex-wrap justify-center'
          : // One swipeable row on phones, so six chips don't push the page down. From sm up they
            // wrap, each exactly as wide as its text; the order of the list pairs a long one with
            // a short one so the rows end close to the edge of the chat.
            '-mx-4 mt-4 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden',
      )}>
      {copy.starters.map((q) => (
        <button
          key={q}
          type="button"
          onClick={() => void send(q)}
          className={cn(
            'hover:bg-muted text-muted-foreground hover:text-foreground hover:border-primary/40 bg-background/60 shrink-0 rounded-full border px-3.5 py-1.5 text-sm whitespace-nowrap transition-colors',
            !expanded && 'sm:px-4 sm:py-2',
          )}>
          {q}
        </button>
      ))}
    </div>
  )

  return (
    // While the panel floats, this wrapper keeps its height so the page behind doesn't jump.
    <div ref={homeRef} style={homeHeight ? { minHeight: homeHeight } : undefined} className="mx-auto mt-8 w-full max-w-2xl text-left sm:mt-10 lg:mt-0">
      {expanded && (
        <div
          aria-hidden
          onClick={collapse}
          style={{ transitionDuration: `${RESIZE_MS}ms` }}
          className={cn('bg-background/80 fixed inset-0 z-60 backdrop-blur-md transition-opacity', lit ? 'opacity-100' : 'opacity-0')}
        />
      )}

      <div
        role={expanded ? 'dialog' : undefined}
        aria-modal={expanded || undefined}
        aria-label={expanded ? copy.label : undefined}
        ref={panelRef}
        style={box ? panelStyle(box) : undefined}
        className={cn(
          'relative',
          expanded && 'fixed z-61 flex flex-col',
          // Settled as a dialog, CSS places it, so it follows the window if it is resized.
          expanded && !box && 'inset-2 mx-auto max-w-4xl sm:inset-5 lg:inset-y-8',
        )}>

        {/* Marco de un pixel en el color de la marca (sin degradados, marca 2027). */}
        <div className={cn('bg-primary/40 rounded-3xl p-px shadow-xl', expanded && 'flex min-h-0 flex-1 flex-col')}>
          <div className={cn('bg-background/95 rounded-[calc(1.5rem-1px)] backdrop-blur-sm', expanded && 'flex min-h-0 flex-1 flex-col')}>
            <div className="flex items-center justify-between gap-3 border-b px-4 py-2.5 sm:px-5">
              <span className="text-muted-foreground inline-flex items-center gap-2 text-xs font-medium">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex size-full rounded-full bg-emerald-400 opacity-75 motion-safe:animate-ping" />
                  <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
                </span>
                {copy.badge}
              </span>
              <button
                type="button"
                onClick={expanded ? collapse : expand}
                aria-label={expanded ? copy.collapse : copy.expand}
                title={expanded ? copy.collapse : copy.expand}
                className="text-muted-foreground hover:text-foreground hover:bg-muted -mr-1.5 inline-flex size-8 items-center justify-center rounded-lg transition-colors">
                {expanded ? <Minimize2 className="size-4" /> : <Maximize2 className="size-4" />}
              </button>
            </div>

            {started ? (
              <div
                ref={listRef}
                aria-live="polite"
                className={cn('space-y-3 overflow-y-auto px-4 pt-4 sm:px-5 sm:pt-5', expanded ? 'min-h-0 flex-1' : 'max-h-[min(24rem,55svh)]')}>
                {messages.map((m, i) => (
                  <div key={i} className={cn('flex flex-col', m.role === 'user' ? 'items-end' : 'items-start')}>
                    <div className={cn('animate-in fade-in-0 slide-in-from-bottom-2 flex w-full items-end gap-2 duration-300 motion-reduce:animate-none', m.role === 'user' ? 'justify-end' : 'justify-start')}>
                      {/* The assistant's "profile picture": the seed, animated while it thinks. */}
                      {m.role === 'assistant' && <AssistantAvatar thinking={!m.content} label={copy.typing} />}
                      <div
                        className={cn(
                          'rounded-2xl px-4 py-2.5 text-[15px] leading-relaxed whitespace-pre-wrap',
                          expanded ? 'max-w-[88%] sm:max-w-[75%]' : 'max-w-[88%]',
                          m.role === 'user' ? 'bg-primary text-primary-foreground rounded-br-md' : 'bg-muted rounded-bl-md',
                        )}>
                        {m.content ? (
                          m.role === 'assistant' && i === messages.length - 1 ? (
                            <StreamingReply text={m.content} streaming={pending} onTyping={setTyping} />
                          ) : (
                            <Reply text={m.content} />
                          )
                        ) : (
                          <span className="text-muted-foreground">{copy.typing}</span>
                        )}
                      </div>
                    </div>
                    {/* The way to a person, right under the latest reply: few visitors read the note below the chat. */}
                    {m.role === 'assistant' && i === messages.length - 1 && !pending && !typing && m.content && !m.content.includes('wa.me/') && (
                      <a
                        href={`${WHATSAPP_URL}?text=${encodeURIComponent(copy.whatsappText)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-muted-foreground hover:text-foreground mt-1.5 ml-11 inline-flex items-center gap-1.5 text-xs font-medium underline-offset-4 hover:underline">
                        <MessageCircle className="size-3.5" aria-hidden />
                        {copy.whatsappReply}
                      </a>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              expanded && (
                <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-6 overflow-y-auto px-4 py-8 text-center">
                  <p className="text-2xl font-semibold tracking-tight sm:text-3xl">{copy.emptyTitle}</p>
                  {chips}
                </div>
              )
            )}

            <form onSubmit={onSubmit} className="p-3 sm:p-4">
              <label htmlFor="hero-assistant-input" className="sr-only">
                {copy.label}
              </label>
              <div className="flex items-end gap-2">
                <div className="relative min-w-0 flex-1">
                  {!started && !input && <TypedExamples examples={copy.examples} />}
                  <textarea
                    ref={inputRef}
                    id="hero-assistant-input"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={onKeyDown}
                    rows={started ? 1 : 2}
                    maxLength={MAX_USER_CHARS}
                    placeholder={started ? copy.placeholderStarted : undefined}
                    className={cn(
                      'placeholder:text-muted-foreground field-sizing-content relative block max-h-32 w-full resize-none bg-transparent px-2 pt-1.5 text-base outline-none',
                      started ? 'min-h-9' : expanded ? 'min-h-14' : 'min-h-16 lg:min-h-24',
                    )}
                  />
                </div>
                <Button type="submit" size="icon" disabled={pending || !input.trim()} aria-label={copy.send} className="size-10 shrink-0 rounded-full">
                  <ArrowUp className="size-5" />
                </Button>
              </div>
            </form>
          </div>
        </div>

        {error && (
          <p role="alert" className="text-destructive mt-3 text-center text-sm">
            {error}
          </p>
        )}

        {started ? (
          <div className="text-muted-foreground mt-4 space-y-1.5 text-center">
            <p className="text-sm">
              {copy.person}{' '}
              <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="text-foreground font-medium underline underline-offset-4">
                {copy.personLink}
              </a>
            </p>
            <p className="text-muted-foreground/80 text-xs">{copy.disclaimer}</p>
          </div>
        ) : (
          !expanded && chips
        )}
      </div>
    </div>
  )
}

/** Round avatar next to each reply: the brand seed, or the Malla C loader while the reply is on its way. */
function AssistantAvatar({ thinking, label }: { thinking: boolean; label: string }) {
  return (
    <span className="bg-secondary ring-border inline-flex size-9 shrink-0 items-center justify-center rounded-full ring-1" aria-hidden={!thinking}>
      {thinking ? <BrandLoader className="size-7" label={label} /> : <BrandLogo variant="symbol" className="size-5" title="imSoft" />}
    </span>
  )
}
