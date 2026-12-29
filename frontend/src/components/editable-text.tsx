import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

type Props = {
  value: string
  onSave: (value: string) => void
  'aria-label': string
  id?: string
  multiline?: boolean
  /** Single line reverts an emptied value instead of saving it, unless this is set. */
  allowEmpty?: boolean
  placeholder?: string
  className?: string
}

/** Text that reads as plain text and edits in place. Saves on blur or Enter, or when it
 * goes away while being edited (the phone's back button). Without `multiline` it's one line of text, which still wraps when it's long. */
export function EditableText({
  value,
  onSave,
  multiline,
  allowEmpty = multiline,
  className,
  ...rest
}: Props) {
  const [draft, setDraft] = useState(value)
  const [saved, setSaved] = useState(value)
  const cancelled = useRef(false)
  const dirty = useRef(false) // typed in since the last save

  // Take on the new value when it changes elsewhere, e.g. after saving.
  if (value !== saved) {
    setSaved(value)
    setDraft(value)
  }

  const commit = () => {
    dirty.current = false
    if (cancelled.current) {
      cancelled.current = false
      setDraft(value)
      return
    }
    const next = multiline ? draft : draft.replace(/\s*\n\s*/g, ' ').trim()
    if (!next && !allowEmpty) setDraft(value)
    else if (next !== value) onSave(next)
  }

  const commitRef = useRef(commit)
  useEffect(() => {
    commitRef.current = commit
  })
  useEffect(
    () => () => {
      if (dirty.current) commitRef.current()
    },
    [],
  )

  const props = {
    ...rest,
    value: draft,
    onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      dirty.current = true
      setDraft(e.target.value)
    },
    onBlur: commit,
    onKeyDown: (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === 'Escape') {
        cancelled.current = true
        e.currentTarget.blur()
      } else if (e.key === 'Enter' && !multiline) {
        e.preventDefault()
        e.currentTarget.blur()
      }
    },
  }
  const look =
    'w-full min-w-0 rounded-md border border-transparent bg-transparent px-2 py-1 outline-none transition-colors placeholder:text-muted-foreground hover:border-input focus:border-ring focus:ring-[3px] focus:ring-ring/50'
  if (multiline) return <textarea rows={4} {...props} className={cn(look, className)} />
  return (
    // A hidden copy of the text gives the field its height (field-sizing isn't in every
    // browser yet). The field takes its font from here, so className styles both.
    <span className={cn('grid w-full min-w-0 grid-cols-[minmax(0,1fr)]', className)}>
      <span
        aria-hidden
        className="invisible col-start-1 row-start-1 border border-transparent px-2 py-1 wrap-anywhere whitespace-pre-wrap"
      >
        {(draft || rest.placeholder) + ' '}
      </span>
      <textarea
        rows={1}
        enterKeyHint="done"
        {...props}
        className={cn(
          look,
          'col-start-1 row-start-1 resize-none overflow-hidden wrap-anywhere [text-decoration:inherit]',
        )}
      />
    </span>
  )
}
