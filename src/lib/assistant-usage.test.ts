import { describe, expect, it } from 'vitest'
import { USAGE_LIMITS, addressHash, conversationId, usageInsert, usageVerdict } from './assistant-usage'

describe('usageVerdict', () => {
  const none = { addressShort: 0, addressDay: 0, everyoneDay: 0 }

  it('lets a message through while every count is under its limit', () => {
    expect(usageVerdict(none)).toBe('ok')
    expect(
      usageVerdict({ addressShort: USAGE_LIMITS.perAddressShort - 1, addressDay: USAGE_LIMITS.perAddressDay - 1, everyoneDay: USAGE_LIMITS.everyoneDay - 1 }),
    ).toBe('ok')
  })

  it('stops one visitor at the ten-minute limit or at the daily one', () => {
    expect(usageVerdict({ ...none, addressShort: USAGE_LIMITS.perAddressShort })).toBe('address')
    expect(usageVerdict({ ...none, addressDay: USAGE_LIMITS.perAddressDay })).toBe('address')
  })

  it('stops everyone once the day is spent, even a visitor who has sent nothing', () => {
    expect(usageVerdict({ ...none, everyoneDay: USAGE_LIMITS.everyoneDay })).toBe('everyone')
  })
})

describe('addressHash', () => {
  it('is stable for an address and key, and does not contain the address', () => {
    const hash = addressHash('187.190.10.20', 'key')
    expect(addressHash('187.190.10.20', 'key')).toBe(hash)
    expect(hash).toMatch(/^[0-9a-f]{32}$/)
    expect(hash).not.toContain('187')
  })

  it('changes with the address and with the key', () => {
    expect(addressHash('187.190.10.21', 'key')).not.toBe(addressHash('187.190.10.20', 'key'))
    expect(addressHash('187.190.10.20', 'other')).not.toBe(addressHash('187.190.10.20', 'key'))
  })
})

describe('conversationId', () => {
  it('keeps a valid id and replaces anything else with a new one', () => {
    const id = '3f2b8a52-6c1e-4d0a-9b7e-2a1c4e5f6a7b'
    expect(conversationId(id.toUpperCase())).toBe(id)
    for (const bad of [undefined, 42, 'abc', `${id}; drop table`]) {
      const made = conversationId(bad)
      expect(made).toMatch(/^[0-9a-f-]{36}$/)
      expect(made).not.toBe(bad)
    }
  })
})

describe('usageInsert', () => {
  const row = { hash: 'h', conversation: '3f2b8a52-6c1e-4d0a-9b7e-2a1c4e5f6a7b', lang: 'es' as const, userTurn: 2 }

  it('leaves the source to the column default for the site', () => {
    expect(usageInsert(row)).toEqual({ ip_hash: 'h', conversation_id: row.conversation, lang: 'es', user_turn: 2 })
    expect(usageInsert({ ...row, source: 'web' })).not.toHaveProperty('source')
  })

  it('marks app messages, and can leave the column out while it does not exist', () => {
    expect(usageInsert({ ...row, source: 'app' })).toMatchObject({ source: 'app' })
    expect(usageInsert({ ...row, source: 'app' }, false)).not.toHaveProperty('source')
  })
})
