// @vitest-environment jsdom
import { act, useState } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { BrowserRouter, useLocation, useNavigate } from 'react-router'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { useBackToClose } from './use-back-to-close'

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })

type Overlay = { open: boolean; set: (open: boolean) => void; afterClose: (f: () => void) => void }
let under: Overlay
let over: Overlay
let path: string
let go: ReturnType<typeof useNavigate>

function useOverlay(): Overlay {
  const [open, set] = useState(false)
  return { open, set, afterClose: useBackToClose(open, () => set(false)) }
}

function Page() {
  const u = useOverlay()
  const o = useOverlay()
  const location = useLocation()
  const navigate = useNavigate()
  // Handed to the tests; they only read them between renders.
  // eslint-disable-next-line react-hooks/globals
  ;[under, over, path, go] = [u, o, location.pathname + location.search, navigate]
  return null
}

let root: Root
const wait = () => new Promise((resolve) => setTimeout(resolve, 60))
// act renders when its callback ends, and only then do the history changes start. Going
// somewhere after closing takes another round.
const settle = async (change: () => void) => {
  await act(async () => change())
  await act(wait)
  await act(wait)
}

beforeEach(async () => {
  window.history.pushState(null, '', '/start')
  window.history.pushState(null, '', '/items?q=saw')
  root = createRoot(document.createElement('div'))
  await settle(() =>
    root.render(
      <BrowserRouter>
        <Page />
      </BrowserRouter>,
    ),
  )
})
afterEach(() => act(() => root.unmount()))

describe('useBackToClose', () => {
  it('closes on back and stays on the page', async () => {
    await settle(() => under.set(true))
    expect(under.open).toBe(true)
    await settle(() => window.history.back())
    expect(under.open).toBe(false)
    expect(path).toBe('/items?q=saw')
  })

  it('leaves no entry behind when closed another way', async () => {
    await settle(() => under.set(true))
    await settle(() => under.set(false))
    expect(path).toBe('/items?q=saw')
    await settle(() => window.history.back())
    expect(path).toBe('/start')
  })

  it('closes only the top one of two', async () => {
    await settle(() => under.set(true))
    await settle(() => over.set(true))
    expect([under.open, over.open]).toEqual([true, true])
    await settle(() => window.history.back())
    expect([under.open, over.open]).toEqual([true, false])
    await settle(() => window.history.back())
    expect([under.open, over.open]).toEqual([false, false])
    expect(path).toBe('/items?q=saw')
  })

  it('closes the one under when the top one goes to another page', async () => {
    await settle(() => under.set(true))
    await settle(() => over.set(true))
    await settle(() => {
      over.set(false)
      over.afterClose(() => go('/notes/4'))
    })
    expect(path).toBe('/notes/4')
    expect([under.open, over.open]).toEqual([false, false])
    await settle(() => window.history.back())
    expect(path).toBe('/items?q=saw')
    expect(under.open).toBe(false)
  })
})
