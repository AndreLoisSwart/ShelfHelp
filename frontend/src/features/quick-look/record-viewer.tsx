import { ArrowLeft, Maximize2, X } from 'lucide-react'
import { lazy, Suspense, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router'
import { ErrorBoundary } from '@/components/error-boundary'
import { DetailSkeleton } from '@/components/loading'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import {
  isSameRecord,
  QuickLookContext,
  recordPath,
  type RecordKind,
  type RecordRef,
} from './use-quick-look'

// The detail pages' own sections, loaded when first needed, as those pages are.
const ItemSections = lazy(() =>
  import('@/features/items/item-sections').then((m) => ({ default: m.ItemSections })),
)
const TaskSections = lazy(() =>
  import('@/features/tasks/task-sections').then((m) => ({ default: m.TaskSections })),
)
const ProjectSections = lazy(() =>
  import('@/features/projects/project-sections').then((m) => ({ default: m.ProjectSections })),
)

const KIND_LABELS: Record<RecordKind, string> = { item: 'Item', task: 'Task', project: 'Project' }

type Props = {
  record: RecordRef
  onClose: () => void
  /** The record shown first was deleted. */
  onDeleted: () => void
  /** Goes to the full page, where that takes more than following the link. */
  onLeave?: (path: string) => void
  /** Padding for the bar and the content. */
  inset: string
}

/**
 * A record in the quick look window or the side panel. Opening a linked record replaces it,
 * with an arrow to go back. Give it a new `key` to start over with another record.
 */
export function RecordViewer({ record, onClose, onDeleted, onLeave, inset }: Props) {
  // Each keeps its own tab, so going back to a project returns to where it was.
  const [stack, setStack] = useState([record])
  const current = stack.at(-1)!
  const root = useRef<HTMLDivElement>(null)

  // The link or button used goes away with the old content, so keep the focus here.
  const change = (next: (stack: RecordRef[]) => RecordRef[]) => {
    root.current?.focus({ preventScroll: true })
    setStack(next)
  }
  const back = () => change((s) => s.slice(0, -1))
  const deleted = () => (stack.length > 1 ? back() : onDeleted())
  const setTab = (tab: string) => setStack((s) => [...s.slice(0, -1), { ...s.at(-1)!, tab }])
  const context = useMemo(
    () => ({
      inside: true,
      look: (next: RecordRef) => {
        root.current?.focus({ preventScroll: true })
        setStack((s) => (isSameRecord(s.at(-1), next) ? s : [...s, next]))
      },
    }),
    [],
  )

  const path = recordPath(current)
  const key = `${stack.length}-${current.kind}-${current.id}`
  return (
    <div ref={root} tabIndex={-1} className="flex min-h-0 flex-1 flex-col outline-none">
      <div className={cn('flex shrink-0 items-center gap-1 pb-2', inset)}>
        {stack.length > 1 && (
          <Button variant="ghost" size="icon" className="-ml-2" onClick={back} aria-label="Back">
            <ArrowLeft />
          </Button>
        )}
        <span className="mr-auto text-sm text-muted-foreground">{KIND_LABELS[current.kind]}</span>
        <Button variant="ghost" size="icon" asChild>
          <Link
            to={path}
            aria-label="Open the full page"
            title="Open the full page"
            onClick={(e) => {
              if (!onLeave || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
              e.preventDefault()
              onLeave(path)
            }}
          >
            <Maximize2 />
          </Link>
        </Button>
        <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close" title="Close">
          <X />
        </Button>
      </div>
      {/* Keyed, so each record starts at its top and saves what was being typed. */}
      <div
        key={key}
        className={cn('min-h-0 flex-1 overflow-y-auto overscroll-contain pt-1', inset)}
      >
        <div className="@container pb-8">
          <QuickLookContext value={context}>
            <ErrorBoundary>
              <Suspense fallback={<DetailSkeleton />}>
                {current.kind === 'item' ? (
                  <ItemSections itemId={current.id} onDeleted={deleted} />
                ) : current.kind === 'task' ? (
                  <TaskSections taskId={current.id} onDeleted={deleted} />
                ) : (
                  <ProjectSections
                    projectId={current.id}
                    tab={current.tab}
                    onTabChange={setTab}
                    onDeleted={deleted}
                  />
                )}
              </Suspense>
            </ErrorBoundary>
          </QuickLookContext>
        </div>
      </div>
    </div>
  )
}
