import { useNavigate, useParams } from 'react-router'
import { TaskSections } from './task-sections'

export function TaskDetailPage() {
  const taskId = Number(useParams().id)
  const navigate = useNavigate()
  return (
    <TaskSections
      key={taskId}
      taskId={taskId}
      onDeleted={({ project }) =>
        navigate(project ? `/projects/${project.id}?tab=tasks` : '/tasks', { replace: true })
      }
    />
  )
}
