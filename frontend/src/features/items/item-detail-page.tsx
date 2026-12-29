import { useNavigate, useParams } from 'react-router'
import { ItemSections } from './item-sections'

export function ItemDetailPage() {
  const itemId = Number(useParams().id)
  const navigate = useNavigate()
  return (
    <ItemSections
      key={itemId}
      itemId={itemId}
      onDeleted={() => navigate('/items', { replace: true })}
    />
  )
}
