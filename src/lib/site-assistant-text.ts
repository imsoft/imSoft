/**
 * The part of the site assistant the browser needs: message shape, input limit and how a
 * reply is split into text and links. Kept apart from site-assistant.ts so the chat
 * component doesn't pull the prompt, the sample sites and zod into the client bundle.
 */

export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

export const MAX_USER_CHARS = 800

/** Languages the assistant speaks: the two the site is published in. */
export type AssistantLang = 'es' | 'en'

export function assistantLang(value: unknown): AssistantLang {
  return value === 'en' ? 'en' : 'es'
}

/** Where the conversation happens: the home page of the site or the clients' mobile app. */
export type AssistantSource = 'web' | 'app'

export function assistantSource(value: unknown): AssistantSource {
  return value === 'app' ? 'app' : 'web'
}

export type TextPart = { type: 'text'; text: string } | { type: 'link'; href: string }

import { BUSINESS } from '@/config/business'

const SITE_HOSTS = ['imsoft.io', 'www.imsoft.io']
/** imSoft's own social profiles, without the trailing slash. */
const SOCIAL_PROFILES: ReadonlySet<string> = new Set(BUSINESS.sameAs.map((url) => url.replace(/\/$/, '')))
/** Sections of the site the assistant may link to; a path outside them is a made-up link. */
const SITE_PATH = /^\/(es|en)\/(demo|services|portfolio|blog|cuanto-cuesta|contact)(\/[a-z0-9-]+)?\/?$/

function isAllowedLink(url: URL): boolean {
  if (url.protocol !== 'https:') return false
  if (url.hostname === 'wa.me') return true
  if (SOCIAL_PROFILES.has(url.href.replace(/\/$/, ''))) return true
  return SITE_HOSTS.includes(url.hostname) && SITE_PATH.test(url.pathname)
}

/**
 * Splits a reply into text and links for rendering. Only imSoft's own URLs and its
 * WhatsApp become links; any other URL, or a page of the site the assistant isn't meant
 * to send, stays as plain text.
 */
export function textParts(text: string): TextPart[] {
  const parts: TextPart[] = []
  let last = 0
  for (const match of text.matchAll(/https?:\/\/[^\s<>"']+/g)) {
    const href = match[0].replace(/[).,;:!?]+$/, '')
    let url: URL
    try {
      url = new URL(href)
    } catch {
      continue
    }
    if (!isAllowedLink(url)) continue
    if (match.index > last) parts.push({ type: 'text', text: text.slice(last, match.index) })
    parts.push({ type: 'link', href })
    last = match.index + href.length
  }
  if (last < text.length) parts.push({ type: 'text', text: text.slice(last) })
  return parts
}
