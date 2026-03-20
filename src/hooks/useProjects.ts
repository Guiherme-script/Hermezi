'use client'

import { useCallback, useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Project } from '@/lib/types'

export function useProjects(clientId?: string) {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)

  const fetchProjects = useCallback(async () => {
    const supabase = createClient()
    let query = supabase
      .from('projects')
      .select('*, client:clients(id, name)')
      .order('created_at', { ascending: false })

    if (clientId) {
      query = query.eq('client_id', clientId)
    }

    const { data } = await query
    setProjects(data || [])
    setLoading(false)
  }, [clientId])

  useEffect(() => {
    fetchProjects()
  }, [fetchProjects])

  async function createProject(project: Partial<Project>) {
    const supabase = createClient()
    const { data, error } = await supabase
      .from('projects')
      .insert(project)
      .select('*, client:clients(id, name)')
      .single()
    if (error) throw error
    setProjects((prev) => [data, ...prev])
    return data
  }

  async function updateProject(id: string, updates: Partial<Project>) {
    const supabase = createClient()
    const { data, error } = await supabase
      .from('projects')
      .update(updates)
      .eq('id', id)
      .select('*, client:clients(id, name)')
      .single()
    if (error) throw error
    setProjects((prev) => prev.map((p) => (p.id === id ? data : p)))
    return data
  }

  async function deleteProject(id: string) {
    const supabase = createClient()
    const { error } = await supabase.from('projects').delete().eq('id', id)
    if (error) throw error
    setProjects((prev) => prev.filter((p) => p.id !== id))
  }

  return {
    projects,
    loading,
    refetch: fetchProjects,
    createProject,
    updateProject,
    deleteProject,
  }
}
