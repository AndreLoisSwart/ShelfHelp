import { Package, Plus, Search, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { useListItems } from '@/api/generated/items/items'
import type { ItemStatus } from '@/api/generated/model'
import { useListTags } from '@/api/generated/tags/tags'
import { EmptyState } from '@/components/empty-state'
import { EntityPicker } from '@/components/entity-picker'
import { FilterBar } from '@/components/filter-bar'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { useLocationTree } from '@/features/locations/location-tree'
import { LocationTreeSelect } from '@/features/locations/location-tree-select'
import { SidePanelButton, WithSidePanel } from '@/features/quick-look/side-panel'
import { useSidePanel } from '@/features/quick-look/use-side-panel'
import { STATUS_ACTIVE_TONES, ITEM_STATUS_LABELS, ITEM_STATUSES } from '@/lib/statuses'
import { ItemRow } from './item-row'
import { nestItems, visibleRows } from './item-tree'
import { NewItemDialog } from './new-item-dialog'
import { LoadError } from '@/components/load-error'
import { ListSkeleton } from '@/components/loading'

const newItemButton = (
  <Button variant="outline">
    <Plus />
    New item
  </Button>
)

/** Text filter that writes to the URL a moment after typing stops. */
function TextFilter({ value, onChange }: { value: string; onChange: (text: string) => void }) {
  const [text, setText] = useState(value)
  const [shown, setShown] = useState(value)
  // The URL changed elsewhere (Clear, or search's "Show all"): show its text.
  if (value !== shown) {
    setShown(value)
    setText(value)
  }
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  return (
    <div className="relative min-w-0 flex-1 sm:w-56 sm:flex-none">
      <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        type="search"
        value={text}
        onChange={(event) => {
          const next = event.target.value
          setText(next)
          clearTimeout(timer.current)
          timer.current = setTimeout(() => onChange(next.trim()), 200)
        }}
        // Straight away when leaving the field, so it's in the URL before quick look opens.
        onBlur={() => {
          clearTimeout(timer.current)
          if (text.trim() !== value) onChange(text.trim())
        }}
        placeholder="Filter by name…"
        aria-label="Filter by name"
        maxLength={200}
        className="pl-8"
      />
    </div>
  )
}

const EXPANDED_KEY = 'shelf-help:items-expanded'

/**
 * Which parent items are expanded. Kept for the browser tab, so coming back from an item
 * keeps them open, while a new visit starts with everything collapsed.
 */
function useExpanded() {
  const [expanded, setExpanded] = useState<ReadonlySet<number>>(() => {
    try {
      const stored: unknown = JSON.parse(sessionStorage.getItem(EXPANDED_KEY) ?? '[]')
      return new Set(Array.isArray(stored) ? stored.filter(Number.isInteger) : [])
    } catch {
      return new Set()
    }
  })
  const toggle = (id: number) => {
    const next = new Set(expanded)
    if (!next.delete(id)) next.add(id)
    setExpanded(next)
    try {
      sessionStorage.setItem(EXPANDED_KEY, JSON.stringify([...next]))
    } catch {
      // Storage can be unavailable, e.g. in private browsing. Keep it for this visit.
    }
  }
  return [expanded, toggle] as const
}

export function ItemsPage() {
  // Filters live in the URL, so they survive going back from an item.
  const [params, setParams] = useSearchParams()
  const locationId = params.has('location') ? Number(params.get('location')) : undefined
  const statuses = params.getAll('status') as ItemStatus[]
  const tagId = params.has('tag') ? Number(params.get('tag')) : undefined
  const q = params.get('q') ?? ''
  const filtered = locationId !== undefined || statuses.length > 0 || tagId !== undefined || !!q

  const setFilter = (key: string, values: (string | number)[]) => {
    setParams(
      (current) => {
        const next = new URLSearchParams(current)
        next.delete(key)
        values.forEach((value) => next.append(key, String(value)))
        return next
      },
      { replace: true },
    )
  }

  const {
    data: items,
    isPending,
    error,
    refetch,
  } = useListItems({
    location_id: locationId,
    status: statuses.length ? statuses : undefined,
    tag_id: tagId !== undefined ? [tagId] : undefined,
    q: q || undefined,
  })
  const { data: tags = [] } = useListTags()
  const { byId: locations } = useLocationTree()
  const [expanded, toggle] = useExpanded()
  const panel = useSidePanel('item')
  const nested = items ? nestItems(items) : []
  // While filtering by text, show every match rather than hiding some under a parent.
  const rows = q ? nested : visibleRows(nested, expanded)
  const gutter = !q && nested.some((row) => row.childCount > 0)

  return (
    <>
      <PageHeader
        title="Items"
        count={items?.length}
        actions={
          <>
            <SidePanelButton panel={panel} />
            <NewItemDialog trigger={newItemButton} />
          </>
        }
      />

      <WithSidePanel panel={panel}>
        <FilterBar
          lead={<TextFilter value={q} onChange={(text) => setFilter('q', text ? [text] : [])} />}
          more={
            <>
              <LocationTreeSelect
                value={locationId ?? null}
                onChange={(id) => setFilter('location', id === null ? [] : [id])}
                noneLabel="All locations"
                className="w-full sm:w-56"
              />
              <EntityPicker
                options={tags.map((tag) => ({ id: tag.id, label: tag.name }))}
                value={tagId ?? null}
                onChange={(id) => setFilter('tag', id === null ? [] : [id])}
                placeholder="All tags"
                noneLabel="All tags"
                searchPlaceholder="Find a tag…"
                className="w-full sm:w-40"
              />
            </>
          }
          moreActive={[locationId, tagId].filter((id) => id !== undefined).length}
        >
          <ToggleGroup
            type="multiple"
            variant="outline"
            size="sm"
            value={statuses}
            onValueChange={(next) => setFilter('status', next)}
            className="flex-wrap"
            aria-label="Status"
          >
            {ITEM_STATUSES.map((status) => (
              <ToggleGroupItem key={status} value={status} className={STATUS_ACTIVE_TONES[status]}>
                {ITEM_STATUS_LABELS[status]}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          {filtered && (
            <Button variant="ghost" size="sm" onClick={() => setParams({}, { replace: true })}>
              <X />
              Clear
            </Button>
          )}
        </FilterBar>

        {isPending ? (
          <ListSkeleton />
        ) : error ? (
          <LoadError what="items" error={error} onRetry={refetch} />
        ) : items?.length ? (
          <div className="-mx-3 divide-y">
            {rows.map(({ item, depth, childCount }) => (
              <ItemRow
                key={item.id}
                item={item}
                depth={depth}
                gutter={gutter}
                expander={
                  gutter && childCount > 0
                    ? {
                        count: childCount,
                        open: expanded.has(item.id),
                        onToggle: () => toggle(item.id),
                      }
                    : undefined
                }
                locationPath={
                  item.location_id == null ? undefined : locations.get(item.location_id)?.path
                }
              />
            ))}
          </div>
        ) : filtered ? (
          <EmptyState icon={Package} title="No items match these filters" />
        ) : (
          <EmptyState
            icon={Package}
            title="No items yet"
            description="Tools, components, consumables and household goods."
          >
            <NewItemDialog trigger={newItemButton} />
          </EmptyState>
        )}
      </WithSidePanel>
    </>
  )
}
