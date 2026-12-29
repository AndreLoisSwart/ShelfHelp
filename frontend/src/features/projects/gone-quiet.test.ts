import { describe, expect, it } from 'vitest'
import { hasGoneQuiet } from './gone-quiet'

const now = Date.UTC(2026, 10, 30, 12)
const touched = (days: number) => new Date(now - days * 86_400_000).toISOString()

describe('hasGoneQuiet', () => {
  it('needs longer than the threshold', () => {
    expect(hasGoneQuiet({ status: 'active', last_touched_at: touched(20) }, 21, now)).toBe(false)
    expect(hasGoneQuiet({ status: 'active', last_touched_at: touched(22) }, 21, now)).toBe(true)
  })

  it('is only for active and paused projects', () => {
    expect(hasGoneQuiet({ status: 'paused', last_touched_at: touched(90) }, 21, now)).toBe(true)
    expect(hasGoneQuiet({ status: 'someday', last_touched_at: touched(90) }, 21, now)).toBe(false)
    expect(hasGoneQuiet({ status: 'done', last_touched_at: touched(90) }, 21, now)).toBe(false)
  })
})
