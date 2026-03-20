'use client'

import { useCallback, useEffect, useState, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Project, ProjectStatus } from '@/lib/types'
import { PROJECT_STATUS_ORDER } from '@/lib/constants'
import type { DropResult } from '@hello-pangea/dnd'

export function useKanban() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const previousRef = useRef<Project[]>([])

  const fetchProjects = useCallback(async () => {
    const supabase = createClient()
    const { data } = await supabase
      .from('projects')
      .select('*, client:clients(id, name)')
      .order('kanban_order', { ascending: true })
    setProjects(data || [])
    setLoading(false)
  }, [])

  useEffect(() => {
    fetchProjects()
  }, [fetchProjects])

  const columns = PROJECT_STATUS_ORDER.map((status) => ({
    status,
    projects: projects.filter((p) => p.status === status),
  }))

  async function handleDragEnd(result: DropResult) {
    const { source, destination, draggableId } = result
    if (!destination) return
    if (source.droppableId === destination.droppableId && source.index === destination.index) return

    // Save previous state for rollback
    previousRef.current = [...projects]

    const newStatus = destination.droppableId as ProjectStatus
    const projectId = draggableId

    // Optimistic update
    setProjects((prev) => {
      const updated = prev.map((p) => {
        if (p.id === projectId) {
          return { ...p, status: newStatus, kanban_order: destination.index }
        }
        return p
      })
      return updated
    })

    // Persist to database
    const supabase = createClient()
    const { error } = await supabase
      .from('projects')
      .update({ status: newStatus, kanban_order: destination.index })
      .eq('id', projectId)

    if (error) {
      // Rollback on error
      setProjects(previousRef.current)
    }
  }

  return {
    columns,
    projects,
    loading,
    handleDragEnd,
    refetch: fetchProjects,
  }
}
