// The app's look, chosen per browser: Automatic follows the device's light or dark
// setting, a named theme is always dark. The colours are in index.css, picked by the
// `dark` class and data-theme on <html>. index.html sets both before the first paint, so
// the page never flashes the wrong one.
import { useSyncExternalStore } from 'react'

export type Theme = 'auto' | 'gold' | 'walnut' | 'harbour' | 'pine'

/** A new theme also needs its colours in index.css and its name in index.html's script. */
export const THEMES: { theme: Theme; label: string; hint: string }[] = [
  { theme: 'auto', label: 'Automatic', hint: 'Light or dark, as your device is set' },
  { theme: 'gold', label: 'Black and gold', hint: 'Near black, pale gold accent' },
  { theme: 'walnut', label: 'Walnut and linen', hint: 'Dark wood browns, linen accent' },
  { theme: 'harbour', label: 'Harbour', hint: 'Deep blue-grey, aqua accent' },
  { theme: 'pine', label: 'Pine', hint: 'Dark forest green, pale sky accent' },
]

/** Also read by index.html. */
export const THEME_KEY = 'shelf-help:theme'

export const parseTheme = (stored: string | null): Theme =>
  THEMES.find((t) => t.theme === stored)?.theme ?? 'auto'

export const isDark = (theme: Theme, deviceDark: boolean) => theme !== 'auto' || deviceDark

function read(): Theme {
  try {
    return parseTheme(localStorage.getItem(THEME_KEY))
  } catch {
    return 'auto'
  }
}

const deviceDark = () => window.matchMedia('(prefers-color-scheme: dark)').matches
const listeners = new Set<() => void>()
let current: Theme = 'auto'

function apply() {
  const root = document.documentElement
  const dark = isDark(current, deviceDark())
  root.classList.toggle('dark', dark)
  root.dataset.theme = current
  root.style.colorScheme = dark ? 'dark' : 'light'
  listeners.forEach((listener) => listener())
}

export function setTheme(theme: Theme) {
  current = theme
  try {
    localStorage.setItem(THEME_KEY, theme)
  } catch {
    // Without storage it lasts until the page is reloaded.
  }
  apply()
}

/** Keeps <html> right as the device's setting, or the choice in another tab, changes. */
export function startTheme() {
  current = read()
  apply()
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', apply)
  window.addEventListener('storage', (event) => {
    // A null key means all of storage was cleared.
    if (event.key !== THEME_KEY && event.key !== null) return
    current = read()
    apply()
  })
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export const useTheme = () => useSyncExternalStore(subscribe, () => current)

/** 'dark' or 'light', for components that theme themselves (toasts). */
export const useColorMode = () =>
  useSyncExternalStore(subscribe, () => (isDark(current, deviceDark()) ? 'dark' : 'light'))
