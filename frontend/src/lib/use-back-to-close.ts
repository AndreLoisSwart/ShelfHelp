import { useEffect, useId, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router'

/** The overlays a history entry has open, the top one last. */
function overlaysIn(state: unknown): string[] {
  const overlays = (state as { overlays?: unknown } | null)?.overlays
  return Array.isArray(overlays) ? overlays : []
}

/**
 * Lets the phone's back button close an overlay instead of leaving the page behind it.
 *
 * While the overlay is open, it adds a history entry for the same page, listing itself
 * and any overlays already open under it. Back removes that entry, which closes this
 * overlay and not the ones under it; closing it any other way removes the entry too.
 * Returns afterClose, for doing something on closing (navigating, opening another
 * overlay) once the entry is gone, so it doesn't race the history change.
 */
export function useBackToClose(open: boolean, close: () => void) {
  const location = useLocation()
  const navigate = useNavigate()
  const id = useId()
  const overlays = overlaysIn(location.state)
  const ours = overlays.includes(id)
  const onTop = overlays.at(-1) === id
  const pushed = useRef(false) // our entry is (or was) in history
  const pending = useRef(false) // a push or back is on its way
  const closeRef = useRef(close)
  useEffect(() => {
    closeRef.current = close
  })

  useEffect(() => {
    if (open && ours) {
      pushed.current = true
      pending.current = false
    } else if (open && !ours) {
      if (pushed.current) {
        // Back was pressed (or something navigated away): close.
        pushed.current = false
        closeRef.current()
      } else if (!pending.current) {
        pending.current = true
        const { pathname, hash, state } = location
        // From the browser: a filter typed just before opening may not have rendered yet.
        const { search } = window.location
        navigate(
          { pathname, search, hash },
          { state: { ...(state ?? {}), overlays: [...overlaysIn(state), id] } },
        )
      }
    } else if (!open && ours) {
      // Closed some other way: drop our entry, once, when nothing is open over it.
      if (onTop && !pending.current) {
        pending.current = true
        navigate(-1)
      }
    } else {
      pushed.current = false
      pending.current = false
    }
  }, [open, ours, onTop, location, navigate, id])

  return (then: () => void) => {
    if (!ours) return then()
    // Wait for the router to see the back step before the next history change.
    window.addEventListener('popstate', () => setTimeout(then), { once: true })
  }
}
