import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import type { ProjectSummary } from '@/api/generated/model'
import { useGetSettings } from '@/api/generated/settings/settings'
import { ReadinessBar } from '@/components/readiness-bar'
import { StatusBadge } from '@/components/status-badge'
import { TagChips } from '@/components/tag-chips'
import { QuickLookButton } from '@/features/quick-look/quick-look-button'
import { cn } from '@/lib/utils'
import { hasGoneQuiet } from './gone-quiet'
import { QuietFor } from './quiet-for'

type Props = {
  project: ProjectSummary
  /** Off on the board, where the column already says it. */
  showStatus?: boolean
  className?: string
}

export function ProjectCard({ project, showStatus = true, className }: Props) {
  const { data: settings } = useGetSettings()
  const quiet = settings !== undefined && hasGoneQuiet(project, settings.stale_after_days)
  return (
    <div
      className={cn(
        'group/card relative rounded-lg border bg-card p-3 text-card-foreground transition-colors hover:border-ring/60',
        className,
      )}
    >
      <div className="flex items-start gap-2">
        <h3 className="mr-auto line-clamp-2 min-w-0 leading-snug font-medium wrap-anywhere">
          {/* Its click area is the whole card. */}
          <Link
            to={`/projects/${project.id}`}
            title={project.name}
            className="after:absolute after:inset-0 after:rounded-lg"
          >
            {project.name}
          </Link>
        </h3>
        {showStatus && <StatusBadge status={project.status} />}
        <QuickLookButton
          record={{ kind: 'project', id: project.id }}
          name={project.name}
          className="relative -my-1 -mr-1"
        />
      </div>
      {project.next_task ? (
        <p className="mt-1.5 flex items-start gap-1.5 text-sm">
          <ArrowRight aria-hidden className="mt-1 size-3 shrink-0 text-muted-foreground" />
          <span className="sr-only">Next step:</span>
          <span className="line-clamp-2 min-w-0 wrap-anywhere">{project.next_task.title}</span>
        </p>
      ) : (
        <p className="mt-1.5 text-sm text-muted-foreground">No next step</p>
      )}
      <ReadinessBar readiness={project.readiness} className="mt-2.5 max-w-xs" />
      {(quiet || project.tags.length > 0) && (
        <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1">
          {quiet && <QuietFor since={project.last_touched_at} />}
          <TagChips tags={project.tags} />
        </div>
      )}
    </div>
  )
}
