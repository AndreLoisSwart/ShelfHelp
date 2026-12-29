import type { TagRef } from '@/api/generated/model'
import { cn } from '@/lib/utils'

/** A record's tags as quiet text, "#wood #garden", so they don't compete with its status. */
export function TagChips({ tags, className }: { tags: TagRef[]; className?: string }) {
  if (tags.length === 0) return null
  return (
    <div className={cn('flex flex-wrap gap-x-2 text-xs text-muted-foreground', className)}>
      {tags.map((tag) => (
        <span key={tag.id} className="wrap-anywhere">
          <span aria-hidden className="opacity-60">
            #
          </span>
          {tag.name}
        </span>
      ))}
    </div>
  )
}
