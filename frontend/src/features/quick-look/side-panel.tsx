import { PanelRight } from 'lucide-react'
import { useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { clampPanelWidth, MAX_PANEL_WIDTH, MIN_LIST_WIDTH, MIN_PANEL_WIDTH } from './panel-width'
import { RecordViewer } from './record-viewer'
import { QuickLookContext, recordPath, useQuickLook, type RecordRef } from './use-quick-look'
import type { SidePanelState } from './use-side-panel'

const WIDTH_KEY = 'shelf-help:side-panel-width'

function storedWidth(): number {
  try {
    return Number(localStorage.getItem(WIDTH_KEY)) || 440
  } catch {
    return 440
  }
}

function storeWidth(width: number) {
  try {
    localStorage.setItem(WIDTH_KEY, String(width))
  } catch {
    // Storage can be unavailable, e.g. in private browsing. Keep it for this visit.
  }
}

/** Shows and hides the panel. Only where there's room for one. */
export function SidePanelButton({ panel }: { panel: SidePanelState }) {
  if (!panel.available) return null
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-pressed={panel.open}
      aria-label="Side panel"
      title={panel.open ? 'Hide the side panel' : 'Show the side panel'}
      onClick={() => panel.setOpen(!panel.open)}
      className="text-muted-foreground aria-pressed:bg-muted aria-pressed:text-foreground"
    >
      <PanelRight />
    </Button>
  )
}

/** A list with the side panel at its right, when that's open. */
export function WithSidePanel({ panel, children }: { panel: SidePanelState; children: ReactNode }) {
  const quickLook = useQuickLook()
  const context = panel.open ? { look: panel.show, current: panel.record } : quickLook
  return (
    <div className={cn(panel.open && 'flex w-[100cqw] items-start justify-between gap-8')}>
      <div className={cn('min-w-0', panel.open && 'max-w-5xl flex-1')}>
        <QuickLookContext value={context}>{children}</QuickLookContext>
      </div>
      {panel.open && <SidePanel panel={panel} />}
    </div>
  )
}

function SidePanel({ panel }: { panel: SidePanelState }) {
  const ref = useRef<HTMLElement>(null)
  const [width, setWidth] = useState(storedWidth)
  const drag = useRef<{ x: number; width: number } | null>(null)

  /** Returns the width it ended up with. */
  const resize = (next: number) => {
    const clamped = clampPanelWidth(next, ref.current!.parentElement!.clientWidth)
    setWidth(clamped)
    return clamped
  }
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    // Its real width: a narrow window can hold it under the remembered one.
    drag.current = { x: e.clientX, width: ref.current!.offsetWidth }
  }
  const onPointerMove = (e: PointerEvent) => {
    if (drag.current) resize(drag.current.width + drag.current.x - e.clientX)
  }
  const onPointerEnd = (e: PointerEvent) => {
    if (!drag.current) return
    // A plain click on the edge changes nothing.
    if (e.clientX !== drag.current.x) storeWidth(ref.current!.offsetWidth)
    drag.current = null
  }
  const onKeyDown = (e: KeyboardEvent) => {
    const step = { ArrowLeft: 24, ArrowRight: -24 }[e.key]
    if (!step) return
    e.preventDefault()
    storeWidth(resize(ref.current!.offsetWidth + step))
  }

  const { record, kind } = panel
  return (
    <aside
      ref={ref}
      aria-label="Side panel"
      // Stays below the top bar. Its height fits under the page header, before any scrolling.
      className="sticky top-20 flex h-[calc(100svh-9.5rem)] shrink-0 flex-col border-l"
      style={{ width, maxWidth: `calc(100cqw - ${MIN_LIST_WIDTH}px)`, minWidth: MIN_PANEL_WIDTH }}
    >
      <div
        role="separator"
        aria-orientation="vertical"
        aria-label="Side panel width"
        aria-valuenow={width}
        aria-valuemin={MIN_PANEL_WIDTH}
        aria-valuemax={MAX_PANEL_WIDTH}
        tabIndex={0}
        title="Drag to resize"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onKeyDown={onKeyDown}
        className="absolute inset-y-0 -left-1.5 z-10 w-3 cursor-col-resize touch-none select-none outline-none after:absolute after:inset-y-0 after:left-[5px] after:w-0.5 after:transition-colors hover:after:bg-ring/60 focus-visible:after:bg-ring active:after:bg-ring"
      />
      {record ? (
        <RecordViewer
          key={recordPath(record as RecordRef)}
          record={record}
          onClose={() => panel.setOpen(false)}
          onDeleted={() => panel.show(undefined)}
          inset="pl-6 pr-1"
        />
      ) : (
        <p className="m-auto px-8 text-center text-sm text-muted-foreground">
          Select {kind === 'item' ? 'an item' : `a ${kind}`} to see it here.
        </p>
      )}
    </aside>
  )
}
