import { describe, expect, it } from 'vitest'
import type { ItemSummary } from '@/api/generated/model'
import { nestItems, visibleRows } from './item-tree'

const item = (id: number, parent_id: number | null = null) =>
  ({ id, name: `Item ${id}`, parent_id }) as ItemSummary

// 1 > (2 > 3), 4; 5 is a child of an item not in the list.
const items = [item(1), item(2, 1), item(3, 2), item(4), item(5, 99)]
const names = (rows: ReturnType<typeof nestItems>) => rows.map((row) => row.item.id)

describe('nestItems', () => {
  it('puts children under their parent and counts them', () => {
    const nested = nestItems(items)
    expect(names(nested)).toEqual([1, 2, 3, 4, 5])
    expect(nested.map((row) => [row.depth, row.childCount])).toEqual([
      [0, 1],
      [1, 1],
      [2, 0],
      [0, 0],
      [0, 0],
    ])
  })
})

describe('visibleRows', () => {
  const nested = nestItems(items)
  it('hides every child while collapsed', () => {
    expect(names(visibleRows(nested, new Set()))).toEqual([1, 4, 5])
  })
  it('shows one level per expanded parent', () => {
    expect(names(visibleRows(nested, new Set([1])))).toEqual([1, 2, 4, 5])
    expect(names(visibleRows(nested, new Set([1, 2])))).toEqual([1, 2, 3, 4, 5])
  })
  it('keeps grandchildren hidden when only the inner parent is expanded', () => {
    expect(names(visibleRows(nested, new Set([2])))).toEqual([1, 4, 5])
  })
})
