import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

/** The page frame's full width (see AppShell), whatever the width of the content below, so
 * what's at the right end is in the same place on every page. */
const FRAME = 'w-[100cqw]'

type Props = { title: string; count?: number; description?: string; actions?: ReactNode }

export function PageHeader({ title, count, description, actions }: Props) {
  return (
    <div className={cn(FRAME, 'mb-4 flex min-h-8 items-start justify-between gap-4')}>
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold tracking-tight">
          {title}
          {count !== undefined && (
            <span className="ml-2.5 text-sm font-normal tracking-normal text-muted-foreground tabular-nums">
              {count}
            </span>
          )}
        </h1>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </div>
  )
}

/** A detail page's title, edited in place, with its actions where PageHeader has them. */
export function DetailHeader({ children, actions }: { children: ReactNode; actions: ReactNode }) {
  return (
    <div className={cn(FRAME, 'flex min-h-8 items-start gap-4')}>
      {/* Pulled up by the field's own padding, so the text is where a page's title is. */}
      <div className="-my-[5px] flex min-w-0 flex-1 items-start gap-3">{children}</div>
      <div className="flex shrink-0 items-center gap-2">{actions}</div>
    </div>
  )
}
