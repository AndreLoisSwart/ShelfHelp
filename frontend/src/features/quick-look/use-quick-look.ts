import { createContext, use } from 'react'

export type RecordKind = 'item' | 'task' | 'project'
/** A record to show. `tab` is a project's open tab. */
export type RecordRef = { kind: RecordKind; id: number; tab?: string }

export const recordPath = ({ kind, id, tab }: RecordRef) =>
  `/${kind}s/${id}${tab ? `?tab=${tab}` : ''}`

export const isSameRecord = (a?: RecordRef | null, b?: RecordRef | null) =>
  !!a && !!b && a.kind === b.kind && a.id === b.id

type QuickLook = {
  /** Shows a record without leaving the page. */
  look?: (record: RecordRef) => void
  /** In a window or panel already, where linked records replace the one shown. */
  inside?: boolean
  /** What the side panel shows, to mark its row. */
  current?: RecordRef | null
}

export const QuickLookContext = createContext<QuickLook>({})
export const useQuickLook = () => use(QuickLookContext)
