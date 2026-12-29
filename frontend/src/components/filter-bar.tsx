import { SlidersHorizontal } from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

type Props = {
  /** Always shown, before `more`. */
  lead?: ReactNode
  /** Behind a Filters button on a phone, where they'd push the list down the screen. */
  more?: ReactNode
  /** How many of `more` are in use, so a hidden filter still shows. */
  moreActive?: number
  /** Always shown, after `more`. */
  children?: ReactNode
}

export function FilterBar({ lead, more, moreActive = 0, children }: Props) {
  const [open, setOpen] = useState(false)
  const id = useId()
  return (
    <div className="mb-4 flex flex-wrap items-center gap-2">
      {lead}
      {more && (
        <>
          <Button
            variant="outline"
            className={cn('sm:hidden', moreActive > 0 && 'border-primary')}
            aria-expanded={open}
            aria-controls={id}
            onClick={() => setOpen(!open)}
          >
            <SlidersHorizontal />
            Filters
            {moreActive > 0 && <span className="text-primary tabular-nums">{moreActive}</span>}
          </Button>
          <div
            id={id}
            className={cn(
              'w-full flex-wrap items-center gap-2 sm:contents',
              open ? 'flex' : 'hidden',
            )}
          >
            {more}
          </div>
        </>
      )}
      {children}
    </div>
  )
}
