import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { isDark, parseTheme, THEME_KEY, THEMES } from './theme'

const named = THEMES.map((t) => t.theme).filter((theme) => theme !== 'auto')

describe('themes', () => {
  it('falls back to Automatic for anything unknown', () => {
    expect(parseTheme(null)).toBe('auto')
    expect(parseTheme('neon')).toBe('auto')
    expect(parseTheme('gold')).toBe('gold')
  })

  it('follows the device only on Automatic', () => {
    expect(isDark('auto', false)).toBe(false)
    expect(isDark('auto', true)).toBe(true)
    expect(isDark('pine', false)).toBe(true)
  })

  // index.html can't import this module, so its copy has to be kept in step.
  it('has the same key and names in the first-paint script', () => {
    const html = readFileSync('index.html', 'utf8')
    expect(html).toContain(`localStorage.getItem('${THEME_KEY}')`)
    expect(html).toContain(`[${named.map((theme) => `'${theme}'`).join(', ')}]`)
  })

  it('has colours for every named theme', () => {
    const css = readFileSync('src/index.css', 'utf8')
    for (const theme of named) expect(css).toContain(`.dark[data-theme='${theme}'] {`)
  })
})
