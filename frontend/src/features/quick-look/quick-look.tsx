import { useMemo, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { useBackToClose } from '@/lib/use-back-to-close'
import { RecordViewer } from './record-viewer'
import { QuickLookContext, type RecordRef } from './use-quick-look'

/** Opens items, tasks and projects over the page: in a window, or the whole screen on a
 * phone. The page behind keeps its place. */
export function QuickLookProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  // Kept while closing, so the content doesn't vanish before the window does.
  const [shown, setShown] = useState<{ record: RecordRef; visit: number } | null>(null)
  const close = () => setOpen(false)
  const afterClose = useBackToClose(open, close)
  const context = useMemo(
    () => ({
      look: (record: RecordRef) => {
        setShown((last) => ({ record, visit: (last?.visit ?? 0) + 1 }))
        setOpen(true)
      },
    }),
    [],
  )

  return (
    <QuickLookContext value={context}>
      {children}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          showCloseButton={false}
          aria-describedby={undefined}
          className="flex flex-col gap-0 overflow-hidden bg-background p-0 max-md:inset-0 max-md:h-dvh max-md:max-w-none max-md:translate-0 max-md:rounded-none max-md:pt-[env(safe-area-inset-top)] max-md:pb-[env(safe-area-inset-bottom)] max-md:ring-0 md:h-[min(46rem,86svh)] md:max-w-3xl"
          // Not into the first field, which would bring up a phone's keyboard.
          onOpenAutoFocus={(e) => {
            e.preventDefault()
            ;(e.currentTarget as HTMLElement).focus()
          }}
          // The first Escape leaves the field being edited, the next closes the window.
          onEscapeKeyDown={(e) => {
            const target = e.target as HTMLElement
            if (!target.matches('input, textarea, [contenteditable="true"]')) return
            e.preventDefault()
            // EditableText cancels its edit itself.
            if (!target.matches('textarea')) target.blur()
          }}
          // A toast's Undo isn't a click outside.
          onInteractOutside={(e) => {
            if ((e.target as HTMLElement).closest('[data-sonner-toaster]')) e.preventDefault()
          }}
        >
          <DialogTitle className="sr-only">Quick look</DialogTitle>
          {shown && (
            <RecordViewer
              key={shown.visit}
              record={shown.record}
              onClose={close}
              onDeleted={close}
              onLeave={(path) => {
                close()
                afterClose(() => navigate(path))
              }}
              inset="px-4 first:pt-3 md:px-6"
            />
          )}
        </DialogContent>
      </Dialog>
    </QuickLookContext>
  )
}
