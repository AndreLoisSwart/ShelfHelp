import type { ItemSummary } from '@/api/generated/model'

export type NestedItem = { item: ItemSummary; depth: number; childCount: number }

/**
 * Orders items so children follow their parent, with a depth for indenting and how many
 * children each has in the list. A child whose parent isn't in the list (e.g. filtered
 * out) shows at the top level.
 */
export function nestItems(items: ItemSummary[]): NestedItem[] {
  const ids = new Set(items.map((item) => item.id))
  const children = new Map<number, ItemSummary[]>()
  const roots: ItemSummary[] = []
  for (const item of items) {
    if (item.parent_id != null && ids.has(item.parent_id)) {
      children.set(item.parent_id, [...(children.get(item.parent_id) ?? []), item])
    } else {
      roots.push(item)
    }
  }
  const nested: NestedItem[] = []
  const walk = (list: ItemSummary[], depth: number) => {
    for (const item of list) {
      const below = children.get(item.id) ?? []
      nested.push({ item, depth, childCount: below.length })
      walk(below, depth + 1)
    }
  }
  walk(roots, 0)
  return nested
}

/** The rows to show: children only under parents that are expanded, all the way up. */
export function visibleRows(nested: NestedItem[], expanded: ReadonlySet<number>): NestedItem[] {
  const shown: NestedItem[] = []
  let hiddenBelow: number | null = null // rows deeper than this sit under a collapsed parent
  for (const row of nested) {
    if (hiddenBelow !== null && row.depth > hiddenBelow) continue
    hiddenBelow = null
    shown.push(row)
    if (row.childCount > 0 && !expanded.has(row.item.id)) hiddenBelow = row.depth
  }
  return shown
}

/** The item and everything below it, e.g. to stop it being picked as its own parent. */
export function subtreeIds(items: ItemSummary[], itemId: number): Set<number> {
  const ids = new Set([itemId])
  let grew = true
  while (grew) {
    grew = false
    for (const item of items) {
      if (item.parent_id != null && ids.has(item.parent_id) && !ids.has(item.id)) {
        ids.add(item.id)
        grew = true
      }
    }
  }
  return ids
}
