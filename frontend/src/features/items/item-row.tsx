import { CornerDownRight, Minus, Plus } from 'lucide-react'
import type { ItemSummary } from '@/api/generated/model'
import { StatusBadge } from '@/components/status-badge'
import { TagChips } from '@/components/tag-chips'
import { Button } from '@/components/ui/button'
import { RecordLink } from '@/features/quick-look/record-link'
import { shortPath } from '@/lib/format'

/** A parent row's +/- control for showing its child items. */
export type Expander = { count: number; open: boolean; onToggle: () => void }

type Props = {
  item: ItemSummary
  depth?: number
  locationPath?: string
  /** Leave room for an expander on every row, so names line up. */
  gutter?: boolean
  expander?: Expander
}

export function ItemRow({ item, depth = 0, locationPath, gutter = false, expander }: Props) {
  return (
    <div
      className="flex items-center rounded-md hover:bg-muted/60 has-[a[aria-current=true]]:bg-muted"
      style={{ paddingLeft: (gutter ? 4 : 12) + depth * 20 }}
    >
      {gutter &&
        (expander ? (
          <Button
            variant="ghost"
            size="icon"
            className="size-8 shrink-0"
            onClick={expander.onToggle}
            aria-expanded={expander.open}
            aria-label={`${expander.open ? 'Hide' : 'Show'} the parts of ${item.name}`}
          >
            {expander.open ? <Minus /> : <Plus />}
          </Button>
        ) : (
          <span className="size-8 shrink-0" />
        ))}
      <RecordLink
        record={{ kind: 'item', id: item.id }}
        className="flex min-w-0 flex-1 items-center gap-3 py-2.5 pr-3"
      >
        {depth > 0 && <CornerDownRight className="size-3.5 shrink-0 text-muted-foreground" />}
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-2">
            <span title={item.name} className="line-clamp-2 font-medium wrap-anywhere">
              {item.name}
            </span>
            {expander && (
              <span className="shrink-0 text-xs text-muted-foreground">
                {expander.count} {expander.count === 1 ? 'part' : 'parts'}
              </span>
            )}
          </div>
          {(locationPath || item.tags.length > 0) && (
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
              {locationPath && <span title={locationPath}>{shortPath(locationPath)}</span>}
              {/* On a phone they're on the item itself, a tap away. */}
              <TagChips tags={item.tags} className="max-sm:hidden" />
            </div>
          )}
        </div>
        <StatusBadge status={item.status} />
      </RecordLink>
    </div>
  )
}
