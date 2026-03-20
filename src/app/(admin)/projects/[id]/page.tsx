import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { PROJECT_STATUS_CONFIG } from '@/lib/constants'
import { BriefingForm } from '@/components/projects/BriefingForm'
import { ChecklistEditor } from '@/components/projects/ChecklistEditor'
import { ProjectTimeline } from '@/components/projects/ProjectTimeline'
import { AddUpdateForm } from '@/components/projects/AddUpdateForm'
import { formatDate } from '@/lib/utils'

export default async function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const [
    { data: project },
    { data: briefing },
    { data: checklist },
    { data: updates },
  ] = await Promise.all([
    supabase.from('projects').select('*, client:clients(id, name)').eq('id', id).single(),
    supabase.from('briefings').select('*').eq('project_id', id).single(),
    supabase.from('checklists').select('*').eq('project_id', id).single(),
    supabase.from('project_updates').select('*').eq('project_id', id).order('created_at', { ascending: false }),
  ])

  if (!project) notFound()

  const statusConfig = PROJECT_STATUS_CONFIG[project.status as keyof typeof PROJECT_STATUS_CONFIG]
  const checklistItems = (checklist?.items as unknown[]) || []

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-primary">{project.name}</h1>

      <Card>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
          <div>
            <span className="text-gray-500">Cliente</span>
            <p className="mt-1 font-medium">
              {(project.client as { name: string } | null)?.name ?? '—'}
            </p>
          </div>
          <div>
            <span className="text-gray-500">Status</span>
            <div className="mt-1">
              {statusConfig && <Badge color={statusConfig.color} bgColor={statusConfig.bgColor}>{statusConfig.label}</Badge>}
            </div>
          </div>
          <div>
            <span className="text-gray-500">Prioridade</span>
            <p className={`mt-1 font-medium ${project.priority === 'urgent' ? 'text-accent' : ''}`}>
              {project.priority === 'urgent' ? 'Urgente' : 'Normal'}
            </p>
          </div>
          <div>
            <span className="text-gray-500">Prazo</span>
            <p className="mt-1 font-medium">{formatDate(project.deadline) || '—'}</p>
          </div>
          {project.description && (
            <div className="md:col-span-4">
              <span className="text-gray-500">Descrição</span>
              <p className="mt-1">{project.description}</p>
            </div>
          )}
        </div>
      </Card>

      <BriefingForm briefing={briefing} projectId={id} />

      <ChecklistEditor
        checklistId={checklist?.id ?? null}
        items={checklistItems as { category: string; label: string; items: { id: string; text: string; done: boolean }[] }[]}
      />

      <AddUpdateForm projectId={id} />

      <ProjectTimeline updates={updates || []} />
    </div>
  )
}
