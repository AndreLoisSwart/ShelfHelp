import { describe, expect, it } from 'vitest'
import { clampPanelWidth } from './panel-width'

describe('clampPanelWidth', () => {
  it('keeps a width that fits', () => expect(clampPanelWidth(500, 1300)).toBe(500))
  it('has a minimum and a maximum', () => {
    expect(clampPanelWidth(100, 1300)).toBe(340)
    expect(clampPanelWidth(2000, 1600)).toBe(720)
  })
  it('leaves room for the list', () => expect(clampPanelWidth(700, 900)).toBe(440))
  it('never goes under its minimum', () => expect(clampPanelWidth(500, 700)).toBe(340))
})
