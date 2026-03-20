import { createClient } from '@/lib/supabase/server'
import { Card } from '@/components/ui/card'
import { PROJECT_STATUS_CONFIG } from '@/lib/constants'
import { Users, FolderKanban, Clock, CheckCircle } from 'lucide-react'

export default async function DashboardPage() {
  const supabase = await createClient()

  const [
    { count: clientCount },
    { data: projects },
  ] = await Promise.all([
    supabase.from('clients').select('*', { count: 'exact', head: true }),
    supabase.from('projects').select('id, status'),
  ])

  const allProjects = projects || []
  const activeCount = allProjects.filter((p) => p.status !== 'delivered').length
  const reviewCount = allProjects.filter((p) => p.status === 'review').length
  const deliveredCount = allProjects.filter((p) => p.status === 'delivered').length

  const statusCounts = Object.entries(PROJECT_STATUS_CONFIG).map(([key, config]) => ({
    status: key,
    label: config.label,
    color: config.color,
    count: allProjects.filter((p) => p.status === key).length,
  }))

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-primary">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Users} label="Total Clientes" value={clientCount ?? 0} color="#0F3460" />
        <StatCard icon={FolderKanban} label="Projetos Ativos" value={activeCount} color="#6C5CE7" />
        <StatCard icon={Clock} label="Em Revisão" value={reviewCount} color="#00CEC9" />
        <StatCard icon={CheckCircle} label="Entregues" value={deliveredCount} color="#00B894" />
      </div>

      <Card>
        <h2 className="text-lg font-semibold text-primary mb-4">Projetos por Status</h2>
        <div className="space-y-3">
          {statusCounts.map((item) => (
            <div key={item.status} className="flex items-center gap-3">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
              <span className="text-sm text-gray-600 w-24">{item.label}</span>
              <div className="flex-1 h-6 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${allProjects.length ? (item.count / allProjects.length) * 100 : 0}%`,
                    backgroundColor: item.color,
                    minWidth: item.count > 0 ? '24px' : '0',
                  }}
                />
              </div>
              <span className="text-sm font-medium text-primary w-8 text-right">{item.count}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}

function StatCard({ icon: Icon, label, value, color }: {
  icon: React.ComponentType<{ size?: number; className?: string; style?: React.CSSProperties }>
  label: string
  value: number
  color: string
}) {
  return (
    <Card className="flex items-center gap-4">
      <div className="p-3 rounded-lg" style={{ backgroundColor: `${color}15` }}>
        <Icon size={24} style={{ color }} />
      </div>
      <div>
        <p className="text-sm text-gray-500">{label}</p>
        <p className="text-2xl font-bold text-primary">{value}</p>
      </div>
    </Card>
  )
}
