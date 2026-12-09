import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { createAdminClient } from '@/lib/supabase/admin'
import {
  ASSISTANT_MODEL,
  LEAD_TOOL,
  LEAD_TOOL_NAME,
  WHATSAPP_URL,
  leadNote,
  leadSchema,
  leadTag,
  leadToContact,
  systemPrompt,
  validateMessages,
  type Lead,
} from '@/lib/site-assistant'
import { assistantLang, assistantSource, type AssistantLang, type AssistantSource } from '@/lib/site-assistant-text'
import { addressHash, conversationId, markLeadSaved, readUsage, recordUsage, usageVerdict } from '@/lib/assistant-usage'

export const maxDuration = 60

/** What the route itself says to the visitor, outside the model's replies. */
const TEXT: Record<AssistantLang, { fallback: string; refusal: string; unavailable: string; tooMany: string; busy: string; invalid: string }> = {
  es: {
    fallback: `Tuve un problema para responder. Escríbenos por WhatsApp y te atendemos: ${WHATSAPP_URL}`,
    refusal: `Con eso no puedo ayudarte. Si quieres saber algo de imSoft, pregúntame o escríbenos: ${WHATSAPP_URL}`,
    unavailable: 'El asistente no está disponible.',
    tooMany: 'Demasiados mensajes. Sigamos por WhatsApp.',
    busy: `El asistente está muy solicitado en este momento. Escríbenos por WhatsApp y te atendemos: ${WHATSAPP_URL}`,
    invalid: '',
  },
  en: {
    fallback: `I had a problem answering. Message us on WhatsApp and we'll help you: ${WHATSAPP_URL}`,
    refusal: `I can't help with that. If you have a question about imSoft, ask me or message us: ${WHATSAPP_URL}`,
    unavailable: 'The assistant is not available right now.',
    tooMany: "Too many messages. Let's continue on WhatsApp.",
    busy: `The assistant is very busy right now. Message us on WhatsApp and we'll help you: ${WHATSAPP_URL}`,
    invalid: "I couldn't send that message. Let's continue on WhatsApp.",
  },
}

/**
 * Requests per visitor in a window, kept in memory. It holds per server instance, so it is
 * only the first, free check; the limits that hold across instances and the daily total
 * are counted in the database (src/lib/assistant-usage.ts). The conversation limits in
 * site-assistant.ts bound the cost of each request.
 */
const WINDOW_MS = 10 * 60 * 1000
const MAX_PER_WINDOW = 30
const hits = new Map<string, number[]>()

function allowed(ip: string): boolean {
  const now = Date.now()
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS)
  if (recent.length >= MAX_PER_WINDOW) {
    hits.set(ip, recent)
    return false
  }
  recent.push(now)
  hits.set(ip, recent)
  if (hits.size > 5000) for (const [k, v] of hits) if (v.every((t) => now - t >= WINDOW_MS)) hits.delete(k)
  return true
}

/** Saves the visitor as a CRM lead, or adds the note to the contact that already has that number. */
async function saveLead(lead: Lead, source: AssistantSource): Promise<string> {
  const contact = leadToContact(lead, source)
  if (!contact?.phone) return 'El número no es válido. Pide un número de WhatsApp de 10 dígitos.'
  const db = createAdminClient()
  const last10 = contact.phone.slice(-10)
  const { data: existing } = await db.from('contacts').select('id, notes, tags').ilike('phone', `%${last10}`).limit(1).maybeSingle()
  if (existing) {
    const notes = [existing.notes, leadNote(lead, source)].filter(Boolean).join('\n')
    const tags = [...new Set([...((existing.tags as string[] | null) ?? []), leadTag(source)])]
    const { error } = await db.from('contacts').update({ notes, tags }).eq('id', existing.id)
    if (error) throw new Error(error.message)
    return 'Guardado. Este número ya estaba en el CRM; se agregó la nota.'
  }
  const { error } = await db.from('contacts').insert(contact)
  if (error) throw new Error(error.message)
  return 'Guardado. Un asesor le escribe por WhatsApp en horario de atención.'
}

/** Chat of the home page and of the clients' mobile apps: streams the reply as plain text. */
export async function POST(req: NextRequest) {
  const payload: unknown = await req.json().catch(() => null)
  const lang = assistantLang((payload as { lang?: unknown } | null)?.lang)
  const source = assistantSource((payload as { source?: unknown } | null)?.source)
  const text = TEXT[lang]
  if (!process.env.ANTHROPIC_API_KEY) return NextResponse.json({ error: text.unavailable }, { status: 503 })
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
  if (!allowed(ip)) return NextResponse.json({ error: text.tooMany }, { status: 429 })
  const v = validateMessages(payload)
  if (!v.ok) return NextResponse.json({ error: text.invalid || v.error }, { status: 400 })

  // Limits that hold across instances, and the record that measures the chat. If the table
  // can't be read (for instance, the migration is not applied yet) the chat still answers
  // with the in-memory limit above.
  const db = createAdminClient()
  const hash = addressHash(ip, process.env.SUPABASE_SERVICE_ROLE_KEY ?? 'assistant')
  const usage = await readUsage(db, hash).catch(() => null)
  const verdict = usage ? usageVerdict(usage) : 'ok'
  if (verdict === 'address') return NextResponse.json({ error: text.tooMany }, { status: 429 })
  if (verdict === 'everyone') return NextResponse.json({ error: text.busy }, { status: 429 })
  const usageId = usage
    ? await recordUsage(db, {
        hash,
        conversation: conversationId((payload as { conversationId?: unknown } | null)?.conversationId),
        lang,
        userTurn: Math.ceil(v.messages.length / 2),
        source,
      }).catch(() => null)
    : null

  const client = new Anthropic()
  const messages: Anthropic.MessageParam[] = v.messages.map((m) => ({ role: m.role, content: m.content }))
  const encoder = new TextEncoder()

  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      let sent = false
      const write = (chunk: string) => {
        if (!chunk) return
        sent = true
        controller.enqueue(encoder.encode(chunk))
      }
      try {
        // One turn normally; a second one when the model saved a lead and has to tell the visitor.
        for (let turn = 0; turn < 3; turn++) {
          const stream = client.messages.stream(
            {
              model: ASSISTANT_MODEL,
              max_tokens: 2000,
              output_config: { effort: 'low' },
              system: [{ type: 'text', text: systemPrompt(lang, source), cache_control: { type: 'ephemeral' } }],
              tools: [LEAD_TOOL],
              messages,
            },
            { signal: req.signal },
          )
          stream.on('text', write)
          const message = await stream.finalMessage()
          if (message.stop_reason === 'refusal') {
            if (!sent) write(text.refusal)
            break
          }
          const calls = message.content.filter((b): b is Anthropic.ToolUseBlock => b.type === 'tool_use')
          if (message.stop_reason !== 'tool_use' || calls.length === 0) break

          messages.push({ role: 'assistant', content: message.content })
          const results: Anthropic.ToolResultBlockParam[] = []
          for (const call of calls) {
            const parsed = call.name === LEAD_TOOL_NAME ? leadSchema.safeParse(call.input) : null
            if (!parsed?.success) {
              results.push({ type: 'tool_result', tool_use_id: call.id, is_error: true, content: 'Datos incompletos: hacen falta nombre y número de WhatsApp.' })
              continue
            }
            try {
              results.push({ type: 'tool_result', tool_use_id: call.id, content: await saveLead(parsed.data, source) })
              if (usageId !== null) await markLeadSaved(db, usageId).catch(() => undefined)
            } catch (err) {
              console.error('[assistant] save_lead', err)
              results.push({ type: 'tool_result', tool_use_id: call.id, is_error: true, content: `No se pudo guardar. Pídele que escriba directo a ${WHATSAPP_URL}` })
            }
          }
          messages.push({ role: 'user', content: results })
        }
        if (!sent) write(text.fallback)
      } catch (err) {
        if (!req.signal.aborted) {
          console.error('[assistant]', err instanceof Anthropic.APIError ? `Anthropic ${err.status}: ${err.message}` : err)
          if (!sent) write(text.fallback)
        }
      } finally {
        controller.close()
      }
    },
  })

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', 'X-Accel-Buffering': 'no' },
  })
}
