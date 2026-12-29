import type { ComponentProps, MouseEvent } from 'react'
import { Link } from 'react-router'
import { isSameRecord, recordPath, useQuickLook, type RecordRef } from './use-quick-look'

/** Ctrl-click and the like keep their usual meaning, such as a new tab. */
const isPlainClick = (e: MouseEvent) =>
  e.button === 0 && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey

type Props = { record: RecordRef } & Omit<ComponentProps<typeof Link>, 'to' | 'onClick'>

/** A link to an item, task or project. Items and tasks open in quick look. A project opens
 * its page, except from inside quick look, where it replaces what's shown. */
export function RecordLink({ record, ...props }: Props) {
  const { look, inside, current } = useQuickLook()
  const quick = look && (inside || record.kind !== 'project')
  return (
    <Link
      {...props}
      to={recordPath(record)}
      aria-current={isSameRecord(record, current) || undefined}
      onClick={(e) => {
        if (!quick || !isPlainClick(e)) return
        e.preventDefault()
        look(record)
      }}
    />
  )
}
