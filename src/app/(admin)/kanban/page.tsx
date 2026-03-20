import { KanbanBoard } from '@/components/kanban/KanbanBoard'

export default function KanbanPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-primary">Kanban</h1>
      <KanbanBoard />
    </div>
  )
}
