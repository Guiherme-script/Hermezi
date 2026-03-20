'use client'

import { Draggable } from '@hello-pangea/dnd'
import { Badge } from '@/components/ui/badge'
import { Calendar, AlertTriangle } from 'lucide-react'
import type { Project } from '@/lib/types'
import Link from 'next/link'

interface KanbanCardProps {
  project: Project
  index: number
}

export function KanbanCard({ project, index }: KanbanCardProps) {
  const clientName = (project.client as { name: string } | undefined)?.name

  return (
    <Draggable draggableId={project.id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={`bg-white rounded-lg p-3 shadow-sm border border-gray-100 transition-shadow ${
            snapshot.isDragging ? 'shadow-lg' : ''
          }`}
        >
          <Link href={`/projects/${project.id}`} className="block">
            <p className="text-sm font-medium text-primary mb-1">{project.name}</p>
            {clientName && (
              <p className="text-xs text-gray-400 mb-2">{clientName}</p>
            )}
            <div className="flex items-center gap-2">
              {project.priority === 'urgent' && (
                <Badge color="#E94560">
                  <AlertTriangle size={10} className="mr-0.5" />
                  Urgente
                </Badge>
              )}
              {project.deadline && (
                <span className="flex items-center gap-1 text-xs text-gray-400">
                  <Calendar size={10} />
                  {new Date(project.deadline).toLocaleDateString('pt-BR')}
                </span>
              )}
            </div>
          </Link>
        </div>
      )}
    </Draggable>
  )
}
