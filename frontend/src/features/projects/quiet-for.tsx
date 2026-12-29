import { durationSince } from '@/lib/format'

/** "Quiet for 6 weeks", on a project that has gone quiet. */
export function QuietFor({ since }: { since: string }) {
  return (
    <span className="text-xs whitespace-nowrap text-status-orange">
      Quiet for {durationSince(since)}
    </span>
  )
}
