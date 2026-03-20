'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Card } from '@/components/ui/card'
import { PROJECT_STATUS_CONFIG } from '@/lib/constants'
import type { Project } from '@/lib/types'

interface ClientOption {
  id: string
  name: string
}

interface ProjectFormProps {
  project?: Project
}

export function ProjectForm({ project }: ProjectFormProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [clients, setClients] = useState<ClientOption[]>([])

  const isEditing = !!project
  const defaultClientId = searchParams.get('client_id') || project?.client_id || ''

  useEffect(() => {
    async function loadClients() {
      const supabase = createClient()
      const { data } = await supabase
        .from('clients')
        .select('id, name')
        .order('name')
      setClients(data || [])
    }
    loadClients()
  }, [])

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const formData = new FormData(e.currentTarget)
    const payload = {
      name: formData.get('name') as string,
      client_id: formData.get('client_id') as string,
      status: formData.get('status') as string || 'briefing',
      priority: formData.get('priority') as string || 'normal',
      deadline: (formData.get('deadline') as string) || null,
      description: (formData.get('description') as string) || null,
    }

    const supabase = createClient()

    if (isEditing) {
      const { error } = await supabase
        .from('projects')
        .update(payload)
        .eq('id', project.id)
      if (error) {
        setError('Erro ao atualizar projeto.')
        setLoading(false)
        return
      }
    } else {
      const { error } = await supabase
        .from('projects')
        .insert(payload)
      if (error) {
        setError('Erro ao criar projeto.')
        setLoading(false)
        return
      }
    }

    router.push('/projects')
    router.refresh()
  }

  const statusOptions = Object.entries(PROJECT_STATUS_CONFIG).map(([value, config]) => ({
    value,
    label: config.label,
  }))

  const priorityOptions = [
    { value: 'normal', label: 'Normal' },
    { value: 'urgent', label: 'Urgente' },
  ]

  const clientOptions = clients.map((c) => ({ value: c.id, label: c.name }))

  return (
    <Card>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input label="Nome do Projeto *" name="name" defaultValue={project?.name} required />
          <Select
            label="Cliente *"
            name="client_id"
            options={clientOptions}
            placeholder="Selecione um cliente..."
            defaultValue={defaultClientId}
            required
          />
          <Select
            label="Status"
            name="status"
            options={statusOptions}
            defaultValue={project?.status ?? 'briefing'}
          />
          <Select
            label="Prioridade"
            name="priority"
            options={priorityOptions}
            defaultValue={project?.priority ?? 'normal'}
          />
          <Input label="Prazo" name="deadline" type="date" defaultValue={project?.deadline ?? ''} />
        </div>
        <Textarea label="Descrição" name="description" defaultValue={project?.description ?? ''} />

        {error && <p className="text-sm text-red-600">{error}</p>}

        <div className="flex gap-3 justify-end">
          <Button type="button" variant="ghost" onClick={() => router.back()}>
            Cancelar
          </Button>
          <Button type="submit" loading={loading}>
            {isEditing ? 'Salvar' : 'Criar Projeto'}
          </Button>
        </div>
      </form>
    </Card>
  )
}
