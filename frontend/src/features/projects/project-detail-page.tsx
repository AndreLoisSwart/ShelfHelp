import { useNavigate, useParams, useSearchParams } from 'react-router'
import { ProjectSections } from './project-sections'

/** The open tab is kept in the URL (?tab=). */
export function ProjectDetailPage() {
  const projectId = Number(useParams().id)
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()

  const setTab = (tab: string) => {
    const next = new URLSearchParams(params)
    next.set('tab', tab)
    setParams(next, { replace: true })
  }

  return (
    <ProjectSections
      key={projectId}
      projectId={projectId}
      tab={params.get('tab') ?? undefined}
      onTabChange={setTab}
      onDeleted={() => navigate('/projects', { replace: true })}
    />
  )
}
