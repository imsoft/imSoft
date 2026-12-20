import { describe, expect, it } from 'vitest'
import { nextRevealCount } from './hero-assistant'

describe('nextRevealCount', () => {
  it('advances at least one character per frame and never passes the text', () => {
    expect(nextRevealCount(0, 10, 1)).toBe(1)
    expect(nextRevealCount(9, 10, 1000)).toBe(10)
    expect(nextRevealCount(10, 10, 16)).toBe(10)
  })

  it('runs at a reading pace for short backlogs and speeds up for long ones', () => {
    // 20 pending chars: 70 chars/s floor → about 1 char per 16 ms frame.
    expect(nextRevealCount(0, 20, 16)).toBe(1)
    // 600 pending chars arrive at once: 700 chars/s cap → about 11 per frame.
    expect(nextRevealCount(0, 600, 16)).toBe(11)
  })

  it('catches up with a long reply in a few seconds', () => {
    let shown = 0
    let ms = 0
    while (shown < 800) { shown = nextRevealCount(shown, 800, 16); ms += 16 }
    expect(ms).toBeLessThan(4000)
    expect(ms).toBeGreaterThan(1000)
  })
})
