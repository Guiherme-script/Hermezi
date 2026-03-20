import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { CLIENT_STATUS_CONFIG } from '@/lib/constants'
import { Plus, Eye, Pencil } from 'lucide-react'

export default async function ClientsPage() {
  const supabase = await createClient()
  const { data: clients } = await supabase
    .from('clients')
    .select('*')
    .order('created_at', { ascending: false })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-primary">Clientes</h1>
        <Link href="/clients/new">
          <Button>
            <Plus size={16} className="mr-1" />
            Novo Cliente
          </Button>
        </Link>
      </div>

      <Card className="overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="text-left px-4 py-3 font-medium text-gray-600">Nome</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Instagram</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Nicho</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Status</th>
                <th className="text-right px-4 py-3 font-medium text-gray-600">Ações</th>
              </tr>
            </thead>
            <tbody>
              {clients?.map((client) => {
                const statusConfig = CLIENT_STATUS_CONFIG[client.status as keyof typeof CLIENT_STATUS_CONFIG]
                return (
                  <tr key={client.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 font-medium text-primary">{client.name}</td>
                    <td className="px-4 py-3 text-gray-600">{client.instagram || '—'}</td>
                    <td className="px-4 py-3 text-gray-600 capitalize">{client.niche || '—'}</td>
                    <td className="px-4 py-3">
                      {statusConfig && (
                        <Badge color={statusConfig.color}>{statusConfig.label}</Badge>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2 justify-end">
                        <Link href={`/clients/${client.id}`} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-primary transition-colors">
                          <Eye size={16} />
                        </Link>
                        <Link href={`/clients/${client.id}/edit`} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-primary transition-colors">
                          <Pencil size={16} />
                        </Link>
                      </div>
                    </td>
                  </tr>
                )
              })}
              {(!clients || clients.length === 0) && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-gray-400">
                    Nenhum cliente cadastrado.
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
