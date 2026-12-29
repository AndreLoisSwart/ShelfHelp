import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import { useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { ProjectStatus, ProjectSummary } from '@/api/generated/model'
import { PROJECT_STATUS_DOTS, PROJECT_STATUS_LABELS } from '@/lib/statuses'
import { cn } from '@/lib/utils'
import { ProjectCard } from './project-card'
import { HorizontalScroller } from '@/components/horizontal-scroller'

type Props = {
  projects: ProjectSummary[]
  statuses: ProjectStatus[]
  onMove: (projectId: number, status: ProjectStatus) => void
}

function DraggableCard({ project }: { project: ProjectSummary }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: project.id })
  return (
    <div ref={setNodeRef} {...attributes} {...listeners} className={cn(isDragging && 'opacity-40')}>
      <ProjectCard project={project} showStatus={false} />
    </div>
  )
}

function Column({ status, projects }: { status: ProjectStatus; projects: ProjectSummary[] }) {
  const { setNodeRef, isOver } = useDroppable({ id: status })
  return (
    <section
      ref={setNodeRef}
      aria-label={PROJECT_STATUS_LABELS[status]}
      className={cn(
        // Nearly a phone's width, so names have room and the next column still peeks in.
        'flex min-w-[88%] flex-1 basis-0 snap-start flex-col gap-2 rounded-lg bg-muted/50 p-2 transition-shadow md:min-w-52',
        isOver && 'ring-2 ring-ring/50',
      )}
    >
      <h2 className="flex items-center gap-2 px-1 pt-1 text-sm font-medium">
        <span aria-hidden className={cn('size-2 rounded-full', PROJECT_STATUS_DOTS[status])} />
        {PROJECT_STATUS_LABELS[status]}
        <span className="ml-auto text-xs font-normal text-muted-foreground">{projects.length}</span>
      </h2>
      {projects.map((project) => (
        <DraggableCard key={project.id} project={project} />
      ))}
      {projects.length === 0 && (
        <p className="px-1 py-6 text-center text-xs text-muted-foreground">Drop a project here</p>
      )}
    </section>
  )
}

/** The column a phone last showed, to come back to from a project. Starts at Active. */
let lastColumn: ProjectStatus = 'active'

/**
 * A phone shows one column at a time: which one, and a way to go to any of them. On wider
 * screens the board shows several, with arrows to scroll (HorizontalScroller).
 */
function useColumns(statuses: ProjectStatus[]) {
  const board = useRef<HTMLDivElement>(null)
  const [current, setCurrent] = useState<ProjectStatus>(lastColumn)

  const columns = () => [...(board.current?.querySelectorAll<HTMLElement>('section') ?? [])]
  // At once, like tabs: a glide would pass over the columns between.
  const scrollTo = (status: ProjectStatus) => {
    const all = columns()
    const column = all[statuses.indexOf(status)]
    column?.parentElement?.scrollTo({
      left: column.offsetLeft - all[0].offsetLeft,
      behavior: 'instant',
    })
  }
  const goTo = (status: ProjectStatus) => {
    scrollTo(status)
    lastColumn = status
    setCurrent(status)
  }
  const onScroll = () => {
    const all = columns()
    const scroller = all[0]?.parentElement
    if (!scroller) return
    const distance = (el: HTMLElement) =>
      Math.abs(el.offsetLeft - all[0].offsetLeft - scroller.scrollLeft)
    // At the far end the last column may not reach the left edge.
    const atEnd = scroller.scrollLeft + scroller.clientWidth >= scroller.scrollWidth - 1
    const index = atEnd
      ? all.length - 1
      : all.reduce((best, el, i) => (distance(el) < distance(all[best]) ? i : best), 0)
    lastColumn = statuses[index]
    setCurrent(statuses[index])
  }

  // Only when the board opens, before it's drawn.
  useLayoutEffect(() => {
    if (window.matchMedia('(width < 48rem)').matches) scrollTo(lastColumn)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return { board, current, goTo, onScroll }
}

/** A column per status. Dragging a card to another column changes its status. */
export function ProjectBoard({ projects, statuses, onMove }: Props) {
  const { board, current, goTo, onScroll } = useColumns(statuses)
  const [activeId, setActiveId] = useState<number | null>(null)
  const [animateDrop, setAnimateDrop] = useState(true)
  // A drag that ends over the card's own link would otherwise also open the project.
  const justDragged = useRef(false)
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    // Press and hold on touch, so a swipe still scrolls the board.
    useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 8 } }),
    useSensor(KeyboardSensor),
  )
  const active = projects.find((project) => project.id === activeId)

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    setTimeout(() => (justDragged.current = false))
    const project = projects.find((p) => p.id === active.id)
    const status = over?.id as ProjectStatus | undefined
    const target = project && status && project.status !== status ? status : null
    // Set with the drag ending, so the overlay reads it as it drops.
    setAnimateDrop(target === null)
    setActiveId(null)
    if (project && target) onMove(project.id, target)
  }

  return (
    <DndContext
      sensors={sensors}
      onDragStart={({ active }) => {
        justDragged.current = true
        setActiveId(Number(active.id))
      }}
      onDragEnd={onDragEnd}
      onDragCancel={() => {
        setAnimateDrop(true)
        setActiveId(null)
      }}
    >
      <nav
        aria-label="Columns"
        className="mb-3 flex flex-wrap gap-0.5 rounded-lg bg-muted p-[3px] md:hidden"
      >
        {statuses.map((status) => (
          <button
            key={status}
            type="button"
            aria-current={status === current || undefined}
            onClick={() => goTo(status)}
            className="flex h-8 flex-auto items-center justify-center gap-1 rounded-md px-1 text-[0.8125rem] font-medium whitespace-nowrap text-muted-foreground aria-[current]:bg-background aria-[current]:text-foreground"
          >
            {PROJECT_STATUS_LABELS[status]}
            <span className="text-xs font-normal text-muted-foreground">
              {projects.filter((project) => project.status === status).length}
            </span>
          </button>
        ))}
      </nav>
      <div ref={board} onScrollCapture={onScroll}>
        <HorizontalScroller
          // The columns need the whole frame, not just the reading width.
          wrapperClassName="md:w-[100cqw]"
          className="-mx-4 flex snap-x scroll-px-4 gap-2 overflow-x-auto px-4 pb-2 md:mx-0 md:scroll-px-0 md:px-0"
          onClickCapture={(e) => {
            if (justDragged.current) {
              e.preventDefault()
              e.stopPropagation()
            }
          }}
        >
          {statuses.map((status) => (
            <Column
              key={status}
              status={status}
              projects={projects.filter((project) => project.status === status)}
            />
          ))}
        </HorizontalScroller>
      </div>
      {/* The default animation glides back to the card's old spot, which is wrong once the
          card has moved column: it would fly back, then jump. Only animate a drag that's undone. */}
      {/* In the body: older browsers place it relative to the page's frame (a container). */}
      {createPortal(
        <DragOverlay dropAnimation={animateDrop ? undefined : null}>
          {active && (
            <ProjectCard project={active} showStatus={false} className="rotate-2 shadow-lg" />
          )}
        </DragOverlay>,
        document.body,
      )}
    </DndContext>
  )
}
