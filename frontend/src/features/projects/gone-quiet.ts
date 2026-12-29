import type { ProjectStatus } from '@/api/generated/model'

const CAN_GO_QUIET: ProjectStatus[] = ['active', 'paused']

/** The same rule as the dashboard's "Gone quiet" (backend: dashboard/service.py). */
export function hasGoneQuiet(
  project: { status: ProjectStatus; last_touched_at: string },
  afterDays: number,
  now = Date.now(),
): boolean {
  return (
    CAN_GO_QUIET.includes(project.status) &&
    now - new Date(project.last_touched_at).getTime() > afterDays * 86_400_000
  )
}
