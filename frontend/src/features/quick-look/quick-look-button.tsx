import { Eye } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useQuickLook, type RecordRef } from './use-quick-look'

type Props = { record: RecordRef; name: string; className?: string }

/** The eye on a card whose name opens the full page. With a mouse it shows on hover (of
 * the nearest `group/card`) or focus; on touch it's always there. */
export function QuickLookButton({ record, name, className }: Props) {
  const { look } = useQuickLook()
  if (!look) return null
  return (
    <Button
      variant="ghost"
      size="icon-sm"
      aria-label={`Quick look at ${name}`}
      title="Quick look"
      onClick={() => look(record)}
      // On the board, Enter and Space on the card itself start a drag.
      onKeyDown={(e) => e.stopPropagation()}
      className={cn(
        'shrink-0 text-muted-foreground pointer-fine:not-group-hover/card:not-focus-visible:opacity-0',
        className,
      )}
    >
      <Eye />
    </Button>
  )
}
