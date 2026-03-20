import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { PROJECT_STATUS_CONFIG } from '@/lib/constants'
import { Plus, Eye } from 'lucide-react'
import { formatDate } from '@/lib/utils'

export default async function ProjectsPage() {
  const supabase = await createClient()
  const { data: projects } = await supabase
    .from('projects')
    .select('*, client:clients(id, name)')
    .order('created_at', { ascending: false })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-primary">Projetos</h1>
        <Link href="/projects/new">
          <Button>
            <Plus size={16} className="mr-1" />
            Novo Projeto
          </Button>
        </Link>
      </div>

      <Card className="overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="text-left px-4 py-3 font-medium text-gray-600">Projeto</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Cliente</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Status</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Prioridade</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Prazo</th>
                <th className="text-right px-4 py-3 font-medium text-gray-600">Ações</th>
              </tr>
            </thead>
            <tbody>
              {projects?.map((project) => {
                const statusConfig = PROJECT_STATUS_CONFIG[project.status as keyof typeof PROJECT_STATUS_CONFIG]
                return (
                  <tr key={project.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 font-medium text-primary">{project.name}</td>
                    <td className="px-4 py-3 text-gray-600">
                      {(project.client as { name: string } | null)?.name ?? '—'}
                    </td>
                    <td className="px-4 py-3">
                      {statusConfig && (
                        <Badge color={statusConfig.color} bgColor={statusConfig.bgColor}>
                          {statusConfig.label}
                        </Badge>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className={project.priority === 'urgent' ? 'text-accent font-medium' : 'text-gray-600'}>
                        {project.priority === 'urgent' ? 'Urgente' : 'Normal'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{formatDate(project.deadline)}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end">
                        <Link href={`/projects/${project.id}`} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-primary transition-colors">
                          <Eye size={16} />
                        </Link>
                      </div>
                    </td>
                  </tr>
                )
              })}
              {(!projects || projects.length === 0) && (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-gray-400">
                    Nenhum projeto cadastrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
