import { describe, expect, it } from 'vitest'
import { matchesIdealClientFilter } from './ideal-client'

describe('matchesIdealClientFilter', () => {
  it('lets everyone through without a filter', () => {
    expect(matchesIdealClientFilter(null, undefined)).toBe(true)
    expect(matchesIdealClientFilter([], '')).toBe(true)
    expect(matchesIdealClientFilter(['manufacturing'], 'all')).toBe(true)
  })
  it('keeps only ideal clients', () => {
    expect(matchesIdealClientFilter(['ideal-client'], 'ideal')).toBe(true)
    expect(matchesIdealClientFilter(['ideal-client', 'owner-to-confirm'], 'ideal')).toBe(true)
    expect(matchesIdealClientFilter(['manufacturing'], 'ideal')).toBe(false)
    expect(matchesIdealClientFilter(null, 'ideal')).toBe(false)
  })
  it('leaves out those whose owner is still to be confirmed', () => {
    expect(matchesIdealClientFilter(['ideal-client'], 'ideal-with-owner')).toBe(true)
    expect(matchesIdealClientFilter(['ideal-client', 'owner-to-confirm'], 'ideal-with-owner')).toBe(false)
  })
})
