'use client'

import { DragDropContext } from '@hello-pangea/dnd'
import { KanbanColumn } from './KanbanColumn'
import { useKanban } from '@/hooks/useKanban'

export function KanbanBoard() {
  const { columns, loading, handleDragEnd } = useKanban()

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-400 text-sm">
        Carregando projetos...
      </div>
    )
  }

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <div className="flex gap-4 overflow-x-auto pb-4">
        {columns.map((col) => (
          <KanbanColumn
            key={col.status}
            status={col.status}
            projects={col.projects}
          />
        ))}
      </div>
    </DragDropContext>
  )
}
