import { useState } from 'react'
import { useMediaQuery } from '@/lib/use-media-query'
import { usePersistentState } from '@/lib/use-persistent-state'
import type { RecordKind, RecordRef } from './use-quick-look'

/** What each page's panel last showed, to come back to from a full page. */
const lastShown = new Map<RecordKind, RecordRef>()

/** A page's side panel: whether there's room for it, whether it's open (remembered, and the
 * same on every page that has one) and what it shows. */
export function useSidePanel(kind: RecordKind) {
  const available = useMediaQuery('(width >= 75rem)')
  const [open, setOpen] = usePersistentState('side-panel', 'closed', ['open', 'closed'])
  const [record, setRecord] = useState(() => lastShown.get(kind))
  return {
    kind,
    available,
    open: available && open === 'open',
    setOpen: (next: boolean) => setOpen(next ? 'open' : 'closed'),
    record,
    show: (next: RecordRef | undefined) => {
      if (next) lastShown.set(kind, next)
      else lastShown.delete(kind)
      setRecord(next)
    },
  }
}

export type SidePanelState = ReturnType<typeof useSidePanel>
