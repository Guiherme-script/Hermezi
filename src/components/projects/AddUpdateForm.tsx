'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Card } from '@/components/ui/card'

interface AddUpdateFormProps {
  projectId: string
}

export function AddUpdateForm({ projectId }: AddUpdateFormProps) {
  const router = useRouter()
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!message.trim()) return

    setLoading(true)
    const supabase = createClient()
    await supabase.from('project_updates').insert({
      project_id: projectId,
      message: message.trim(),
    })

    setMessage('')
    setLoading(false)
    router.refresh()
  }

  return (
    <Card>
      <h3 className="text-lg font-semibold text-primary mb-3">Adicionar Atualização</h3>
      <form onSubmit={handleSubmit} className="space-y-3">
        <Textarea
          placeholder="Escreva uma atualização sobre o projeto..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
        <div className="flex justify-end">
          <Button type="submit" loading={loading} variant="secondary" size="sm">
            Publicar
          </Button>
        </div>
      </form>
    </Card>
  )
}
