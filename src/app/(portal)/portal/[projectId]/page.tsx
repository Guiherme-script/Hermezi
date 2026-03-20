import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ProgressBar } from '@/components/ui/progress-bar'
import { PROJECT_STATUS_CONFIG } from '@/lib/constants'
import { STATUS_PROGRESS } from '@/lib/utils'
import { BriefingForm } from '@/components/projects/BriefingForm'
import { ChecklistEditor } from '@/components/projects/ChecklistEditor'
import { ProjectTimeline } from '@/components/projects/ProjectTimeline'

export default async function PortalProjectPage({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params
  const supabase = await createClient()

  const [
    { data: project },
    { data: briefing },
    { data: checklist },
    { data: updates },
  ] = await Promise.all([
    supabase.from('projects').select('*').eq('id', projectId).single(),
    supabase.from('briefings').select('*').eq('project_id', projectId).single(),
    supabase.from('checklists').select('*').eq('project_id', projectId).single(),
    supabase.from('project_updates').select('*').eq('project_id', projectId).order('created_at', { ascending: false }),
  ])

  if (!project) notFound()

  const statusConfig = PROJECT_STATUS_CONFIG[project.status as keyof typeof PROJECT_STATUS_CONFIG]
  const progress = STATUS_PROGRESS[project.status] ?? 0
  const checklistItems = (checklist?.items as unknown[]) || []

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-primary">{project.name}</h1>

      <Card>
        <div className="flex items-center justify-between mb-4">
          <div>
            <span className="text-sm text-gray-500">Status atual</span>
            <div className="mt-1">
              {statusConfig && <Badge color={statusConfig.color} bgColor={statusConfig.bgColor}>{statusConfig.label}</Badge>}
            </div>
          </div>
          {project.deadline && (
            <div className="text-right">
              <span className="text-sm text-gray-500">Prazo</span>
              <p className="mt-1 text-sm font-medium">{new Date(project.deadline).toLocaleDateString('pt-BR')}</p>
            </div>
          )}
        </div>
        <ProgressBar value={progress} color={statusConfig?.color} />
      </Card>

      {briefing && (
        <BriefingForm briefing={briefing} projectId={projectId} readOnly />
      )}

      {checklistItems.length > 0 && (
        <ChecklistEditor
          checklistId={null}
          items={checklistItems as { category: string; label: string; items: { id: string; text: string; done: boolean }[] }[]}
          readOnly
        />
      )}

      <ProjectTimeline updates={updates || []} />
    </div>
  )
}
