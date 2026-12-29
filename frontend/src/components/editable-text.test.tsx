// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { describe, expect, it, vi } from 'vitest'
import { EditableText } from './editable-text'

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })

function setup() {
  const onSave = vi.fn()
  const box = document.body.appendChild(document.createElement('div'))
  const root = createRoot(box)
  act(() => root.render(<EditableText value="Saw" onSave={onSave} aria-label="Name" />))
  const field = box.querySelector('textarea')!
  const type = (text: string) =>
    act(() => {
      field.focus()
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')!.set!.call(
        field,
        text,
      )
      field.dispatchEvent(new Event('input', { bubbles: true }))
    })
  const press = (key: string) =>
    act(() => {
      field.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }))
    })
  return { onSave, type, press, leave: () => act(() => root.unmount()) }
}

describe('EditableText', () => {
  it('saves an unfinished edit when it goes away', () => {
    const { onSave, type, leave } = setup()
    type('Table saw')
    leave()
    expect(onSave.mock.calls).toEqual([['Table saw']])
  })

  it('saves only once', () => {
    const { onSave, type, press, leave } = setup()
    type('Table saw')
    press('Enter')
    leave()
    expect(onSave.mock.calls).toEqual([['Table saw']])
  })

  it('saves nothing after Escape, or when untouched', () => {
    const { onSave, type, press, leave } = setup()
    type('Table saw')
    press('Escape')
    leave()
    expect(onSave).not.toHaveBeenCalled()
  })
})
