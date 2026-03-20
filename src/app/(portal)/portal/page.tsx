import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ProgressBar } from '@/components/ui/progress-bar'
import { PROJECT_STATUS_CONFIG } from '@/lib/constants'
import { STATUS_PROGRESS } from '@/lib/utils'

export default async function PortalPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return null

  // Find the client record linked to this user
  const { data: client } = await supabase
    .from('clients')
    .select('id')
    .eq('user_id', user.id)
    .single()

  if (!client) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-primary">Meus Projetos</h1>
        <Card className="text-center text-gray-400 text-sm">
          Nenhum projeto encontrado para sua conta.
        </Card>
      </div>
    )
  }

  const { data: projects } = await supabase
    .from('projects')
    .select('*')
    .eq('client_id', client.id)
    .order('created_at', { ascending: false })

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-primary">Meus Projetos</h1>

      {projects && projects.length > 0 ? (
        <div className="grid gap-4">
          {projects.map((project) => {
            const statusConfig = PROJECT_STATUS_CONFIG[project.status as keyof typeof PROJECT_STATUS_CONFIG]
            const progress = STATUS_PROGRESS[project.status] ?? 0

            return (
              <Link key={project.id} href={`/portal/${project.id}`}>
                <Card className="hover:shadow-md transition-shadow cursor-pointer">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="font-semibold text-primary">{project.name}</p>
                      {project.deadline && (
                        <p className="text-xs text-gray-400 mt-0.5">
                          Prazo: {new Date(project.deadline).toLocaleDateString('pt-BR')}
                        </p>
                      )}
                    </div>
                    {statusConfig && (
                      <Badge color={statusConfig.color} bgColor={statusConfig.bgColor}>
                        {statusConfig.label}
                      </Badge>
                    )}
                  </div>
                  <ProgressBar value={progress} color={statusConfig?.color} />
                </Card>
              </Link>
            )
          })}
        </div>
      ) : (
        <Card className="text-center text-gray-400 text-sm">
          Nenhum projeto em andamento.
        </Card>
      )}
    </div>
  )
}
