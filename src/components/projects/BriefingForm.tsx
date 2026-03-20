'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card } from '@/components/ui/card'
import type { Briefing } from '@/lib/types'

interface BriefingFormProps {
  briefing: Briefing | null
  projectId: string
  readOnly?: boolean
}

const FIELDS: { name: keyof Briefing; label: string; type?: 'textarea' }[] = [
  { name: 'creator_name', label: 'Nome do criador' },
  { name: 'creator_artistic_name', label: 'Nome artístico' },
  { name: 'instagram', label: 'Instagram' },
  { name: 'active_channels', label: 'Canais ativos' },
  { name: 'followers', label: 'Seguidores' },
  { name: 'niche', label: 'Nicho' },
  { name: 'what_they_sell', label: 'O que vende' },
  { name: 'main_product', label: 'Produto principal' },
  { name: 'price_range', label: 'Faixa de preço' },
  { name: 'revenue', label: 'Faturamento' },
  { name: 'main_difficulty', label: 'Principal dificuldade', type: 'textarea' },
  { name: 'audience', label: 'Público-alvo', type: 'textarea' },
  { name: 'audience_pain', label: 'Dor do público', type: 'textarea' },
  { name: 'audience_language', label: 'Linguagem do público', type: 'textarea' },
  { name: 'objections', label: 'Objeções comuns', type: 'textarea' },
  { name: 'expected_result', label: 'Resultado esperado', type: 'textarea' },
  { name: 'urgency', label: 'Nível de urgência' },
  { name: 'launch_date', label: 'Data de lançamento' },
  { name: 'references', label: 'Referências', type: 'textarea' },
]

export function BriefingForm({ briefing, projectId, readOnly = false }: BriefingFormProps) {
  const [loading, setLoading] = useState(false)
  const [saved, setSaved] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setSaved(false)

    const formData = new FormData(e.currentTarget)
    const payload: Record<string, unknown> = { project_id: projectId }
    FIELDS.forEach((f) => {
      const val = formData.get(f.name) as string
      payload[f.name] = val || null
    })

    const supabase = createClient()

    if (briefing) {
      await supabase.from('briefings').update(payload).eq('id', briefing.id)
    } else {
      await supabase.from('briefings').insert(payload)
    }

    setLoading(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <Card>
      <h3 className="text-lg font-semibold text-primary mb-4">Briefing</h3>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {FIELDS.map((field) => {
            const value = briefing?.[field.name] ?? ''
            if (field.type === 'textarea') {
              return (
                <div key={field.name} className="md:col-span-2">
                  <Textarea
                    label={field.label}
                    name={field.name}
                    defaultValue={String(value)}
                    readOnly={readOnly}
                  />
                </div>
              )
            }
            return (
              <Input
                key={field.name}
                label={field.label}
                name={field.name}
                defaultValue={String(value)}
                readOnly={readOnly}
              />
            )
          })}
        </div>
        {!readOnly && (
          <div className="flex items-center gap-3 justify-end">
            {saved && <span className="text-sm text-success">Salvo!</span>}
            <Button type="submit" loading={loading} variant="secondary">
              Salvar Briefing
            </Button>
          </div>
        )}
      </form>
    </Card>
  )
}
