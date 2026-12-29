import type { ReactNode } from 'react'

/** Labelled fields: labels beside them where there's room, above them where there isn't.
 * Measured on the container (page, window or side panel), not the screen. */
export function FieldList({ children }: { children: ReactNode }) {
  return <dl className="grid gap-x-6 gap-y-1 @lg:grid-cols-[7rem_1fr] @lg:gap-y-4">{children}</dl>
}

type Props = { label: string; htmlFor?: string; children: ReactNode }

export function Field({ label, htmlFor, children }: Props) {
  return (
    <>
      <dt className="pt-1.5 text-sm text-muted-foreground">
        <label htmlFor={htmlFor}>{label}</label>
      </dt>
      <dd className="mb-3 min-w-0 @lg:mb-0">{children}</dd>
    </>
  )
}
