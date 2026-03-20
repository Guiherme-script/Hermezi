'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Card } from '@/components/ui/card'
import { CLIENT_STATUS_CONFIG, NICHE_OPTIONS } from '@/lib/constants'
import type { Client } from '@/lib/types'

interface ClientFormProps {
  client?: Client
}

export function ClientForm({ client }: ClientFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const isEditing = !!client

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const formData = new FormData(e.currentTarget)
    const payload = {
      name: formData.get('name') as string,
      email: formData.get('email') as string || null,
      whatsapp: formData.get('whatsapp') as string || null,
      instagram: formData.get('instagram') as string || null,
      niche: formData.get('niche') as string || null,
      followers: parseInt(formData.get('followers') as string) || 0,
      what_they_sell: formData.get('what_they_sell') as string || null,
      status: formData.get('status') as string || 'lead',
      notes: formData.get('notes') as string || null,
    }

    const supabase = createClient()

    if (isEditing) {
      const { error } = await supabase
        .from('clients')
        .update(payload)
        .eq('id', client.id)
      if (error) {
        setError('Erro ao atualizar cliente.')
        setLoading(false)
        return
      }
    } else {
      const { error } = await supabase
        .from('clients')
        .insert(payload)
      if (error) {
        setError('Erro ao criar cliente.')
        setLoading(false)
        return
      }
    }

    router.push('/clients')
    router.refresh()
  }

  const statusOptions = Object.entries(CLIENT_STATUS_CONFIG).map(([value, config]) => ({
    value,
    label: config.label,
  }))

  return (
    <Card>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input label="Nome *" name="name" defaultValue={client?.name} required />
          <Input label="E-mail" name="email" type="email" defaultValue={client?.email ?? ''} />
          <Input label="WhatsApp" name="whatsapp" defaultValue={client?.whatsapp ?? ''} />
          <Input label="Instagram" name="instagram" defaultValue={client?.instagram ?? ''} placeholder="@perfil" />
          <Select
            label="Nicho"
            name="niche"
            options={NICHE_OPTIONS}
            placeholder="Selecione..."
            defaultValue={client?.niche ?? ''}
          />
          <Input label="Seguidores" name="followers" type="number" defaultValue={client?.followers ?? 0} />
          <Select
            label="Status"
            name="status"
            options={statusOptions}
            defaultValue={client?.status ?? 'lead'}
          />
          <Input label="O que vende" name="what_they_sell" defaultValue={client?.what_they_sell ?? ''} />
        </div>
        <Textarea label="Observações" name="notes" defaultValue={client?.notes ?? ''} />

        {error && <p className="text-sm text-red-600">{error}</p>}

        <div className="flex gap-3 justify-end">
          <Button type="button" variant="ghost" onClick={() => router.back()}>
            Cancelar
          </Button>
          <Button type="submit" loading={loading}>
            {isEditing ? 'Salvar' : 'Criar Cliente'}
          </Button>
        </div>
      </form>
    </Card>
  )
}
