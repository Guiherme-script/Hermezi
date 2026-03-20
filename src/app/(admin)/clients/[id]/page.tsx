import Link from 'next/link'
import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { CLIENT_STATUS_CONFIG, PROJECT_STATUS_CONFIG } from '@/lib/constants'
import { Pencil, Plus } from 'lucide-react'

export default async function ClientDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const { data: client } = await supabase
    .from('clients')
    .select('*')
    .eq('id', id)
    .single()

  if (!client) notFound()

  const { data: projects } = await supabase
    .from('projects')
    .select('*')
    .eq('client_id', id)
    .order('created_at', { ascending: false })

  const statusConfig = CLIENT_STATUS_CONFIG[client.status as keyof typeof CLIENT_STATUS_CONFIG]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-primary">{client.name}</h1>
        <div className="flex gap-2">
          <Link href={`/clients/${id}/edit`}>
            <Button variant="ghost" size="sm">
              <Pencil size={16} className="mr-1" /> Editar
            </Button>
          </Link>
          <Link href={`/projects/new?client_id=${id}`}>
            <Button size="sm">
              <Plus size={16} className="mr-1" /> Novo Projeto
            </Button>
          </Link>
        </div>
      </div>

      <Card>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div>
            <span className="text-gray-500">Status</span>
            <div className="mt-1">
              {statusConfig && <Badge color={statusConfig.color}>{statusConfig.label}</Badge>}
            </div>
          </div>
          <div>
            <span className="text-gray-500">E-mail</span>
            <p className="mt-1 font-medium">{client.email || '—'}</p>
          </div>
          <div>
            <span className="text-gray-500">WhatsApp</span>
            <p className="mt-1 font-medium">{client.whatsapp || '—'}</p>
          </div>
          <div>
            <span className="text-gray-500">Instagram</span>
            <p className="mt-1 font-medium">{client.instagram || '—'}</p>
          </div>
          <div>
            <span className="text-gray-500">Nicho</span>
            <p className="mt-1 font-medium capitalize">{client.niche || '—'}</p>
          </div>
          <div>
            <span className="text-gray-500">Seguidores</span>
            <p className="mt-1 font-medium">{client.followers?.toLocaleString('pt-BR') ?? '—'}</p>
          </div>
          {client.what_they_sell && (
            <div className="md:col-span-3">
              <span className="text-gray-500">O que vende</span>
              <p className="mt-1 font-medium">{client.what_they_sell}</p>
            </div>
          )}
          {client.notes && (
            <div className="md:col-span-3">
              <span className="text-gray-500">Observações</span>
              <p className="mt-1 font-medium">{client.notes}</p>
            </div>
          )}
        </div>
      </Card>

      <div>
        <h2 className="text-lg font-semibold text-primary mb-3">Projetos</h2>
        {projects && projects.length > 0 ? (
          <div className="grid gap-3">
            {projects.map((project) => {
              const pConfig = PROJECT_STATUS_CONFIG[project.status as keyof typeof PROJECT_STATUS_CONFIG]
              return (
                <Link key={project.id} href={`/projects/${project.id}`}>
                  <Card className="hover:shadow-md transition-shadow cursor-pointer flex items-center justify-between">
                    <div>
                      <p className="font-medium text-primary">{project.name}</p>
                      {project.deadline && (
                        <p className="text-xs text-gray-400 mt-1">
                          Prazo: {new Date(project.deadline).toLocaleDateString('pt-BR')}
                        </p>
                      )}
                    </div>
                    {pConfig && <Badge color={pConfig.color} bgColor={pConfig.bgColor}>{pConfig.label}</Badge>}
                  </Card>
                </Link>
              )
            })}
          </div>
        ) : (
          <Card className="text-center text-gray-400 text-sm">
            Nenhum projeto para este cliente.
          </Card>
        )}
      </div>
    </div>
  )
}
