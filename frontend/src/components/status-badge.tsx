import { STATUS_LABELS, STATUS_TONES, type Status } from '@/lib/statuses'
import { cn } from '@/lib/utils'

/** A tinted pill, except for Have: that's how things should be, so it's a quiet dot and
 * what's low, out or needed stands out. */
export function StatusBadge({ status, className }: { status: Status; className?: string }) {
  if (status === 'have') {
    return (
      <span
        className={cn(
          'inline-flex shrink-0 items-center gap-1.5 px-2 py-0.5 text-xs whitespace-nowrap text-muted-foreground',
          className,
        )}
      >
        <span aria-hidden className="size-1.5 rounded-full bg-status-green" />
        {STATUS_LABELS[status]}
      </span>
    )
  }
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap',
        STATUS_TONES[status],
        className,
      )}
    >
      {STATUS_LABELS[status]}
    </span>
  )
}
