'use client'

import { Droppable } from '@hello-pangea/dnd'
import { KanbanCard } from './KanbanCard'
import { PROJECT_STATUS_CONFIG } from '@/lib/constants'
import type { Project, ProjectStatus } from '@/lib/types'

interface KanbanColumnProps {
  status: ProjectStatus
  projects: Project[]
}

export function KanbanColumn({ status, projects }: KanbanColumnProps) {
  const config = PROJECT_STATUS_CONFIG[status]

  return (
    <div className="flex-shrink-0 w-72">
      <div className="flex items-center gap-2 mb-3 px-1">
        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: config.color }} />
        <h3 className="text-sm font-semibold text-primary">{config.label}</h3>
        <span className="text-xs text-gray-400 ml-auto">{projects.length}</span>
      </div>

      <Droppable droppableId={status}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={`min-h-[200px] rounded-lg p-2 space-y-2 transition-colors ${
              snapshot.isDraggingOver ? 'bg-gray-100' : 'bg-gray-50'
            }`}
          >
            {projects.map((project, index) => (
              <KanbanCard key={project.id} project={project} index={index} />
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </div>
  )
}
