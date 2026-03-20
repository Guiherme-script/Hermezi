'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card } from '@/components/ui/card'
import { Check } from 'lucide-react'

interface ChecklistCategory {
  category: string
  label: string
  items: { id: string; text: string; done: boolean }[]
}

interface ChecklistEditorProps {
  checklistId: string | null
  items: ChecklistCategory[]
  readOnly?: boolean
}

export function ChecklistEditor({ checklistId, items: initialItems, readOnly = false }: ChecklistEditorProps) {
  const [categories, setCategories] = useState<ChecklistCategory[]>(initialItems)

  async function toggleItem(catIndex: number, itemIndex: number) {
    if (readOnly || !checklistId) return

    const updated = categories.map((cat, ci) => {
      if (ci !== catIndex) return cat
      return {
        ...cat,
        items: cat.items.map((item, ii) => {
          if (ii !== itemIndex) return item
          return { ...item, done: !item.done }
        }),
      }
    })

    setCategories(updated)

    const supabase = createClient()
    await supabase
      .from('checklists')
      .update({ items: JSON.stringify(updated) })
      .eq('id', checklistId)
  }

  const totalItems = categories.reduce((acc, cat) => acc + cat.items.length, 0)
  const doneItems = categories.reduce((acc, cat) => acc + cat.items.filter((i) => i.done).length, 0)

  return (
    <Card>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-primary">Checklist</h3>
        <span className="text-sm text-gray-500">
          {doneItems}/{totalItems} concluídos
        </span>
      </div>

      <div className="space-y-6">
        {categories.map((cat, catIndex) => (
          <div key={cat.category}>
            <h4 className="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-2">
              {cat.label}
            </h4>
            <div className="space-y-1">
              {cat.items.map((item, itemIndex) => (
                <button
                  key={item.id}
                  type="button"
                  disabled={readOnly}
                  onClick={() => toggleItem(catIndex, itemIndex)}
                  className={`flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm transition-colors text-left ${
                    readOnly ? 'cursor-default' : 'hover:bg-gray-50 cursor-pointer'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded flex items-center justify-center border-2 transition-colors ${
                      item.done
                        ? 'bg-success border-success text-white'
                        : 'border-gray-300'
                    }`}
                  >
                    {item.done && <Check size={14} />}
                  </div>
                  <span className={item.done ? 'line-through text-gray-400' : 'text-primary'}>
                    {item.text}
                  </span>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Card>
  )
}
