import { Card } from '@/components/ui/card'
import { formatDateRelative } from '@/lib/utils'
import type { ProjectUpdate } from '@/lib/types'

interface ProjectTimelineProps {
  updates: ProjectUpdate[]
}

export function ProjectTimeline({ updates }: ProjectTimelineProps) {
  if (updates.length === 0) {
    return (
      <Card className="text-center text-gray-400 text-sm">
        Nenhuma atualização ainda.
      </Card>
    )
  }

  return (
    <Card>
      <h3 className="text-lg font-semibold text-primary mb-4">Atualizações</h3>
      <div className="space-y-4">
        {updates.map((update) => (
          <div key={update.id} className="flex gap-3">
            <div className="flex flex-col items-center">
              <div className="w-2 h-2 rounded-full bg-secondary mt-2" />
              <div className="w-px flex-1 bg-gray-200" />
            </div>
            <div className="pb-4">
              {update.message && (
                <p className="text-sm text-primary">{update.message}</p>
              )}
              {update.old_status && update.new_status && (
                <p className="text-xs text-gray-400 mt-0.5">
                  Status: {update.old_status} → {update.new_status}
                </p>
              )}
              <p className="text-xs text-gray-400 mt-1">
                {formatDateRelative(update.created_at)}
              </p>
            </div>
          </div>
        ))}
      </div>
    </Card>
  )
}
