'use client'

import { useCallback, useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Client } from '@/lib/types'

export function useClients() {
  const [clients, setClients] = useState<Client[]>([])
  const [loading, setLoading] = useState(true)

  const fetchClients = useCallback(async () => {
    const supabase = createClient()
    const { data } = await supabase
      .from('clients')
      .select('*')
      .order('created_at', { ascending: false })
    setClients(data || [])
    setLoading(false)
  }, [])

  useEffect(() => {
    fetchClients()
  }, [fetchClients])

  async function createClientRecord(client: Partial<Client>) {
    const supabase = createClient()
    const { data, error } = await supabase
      .from('clients')
      .insert(client)
      .select()
      .single()
    if (error) throw error
    setClients((prev) => [data, ...prev])
    return data
  }

  async function updateClientRecord(id: string, updates: Partial<Client>) {
    const supabase = createClient()
    const { data, error } = await supabase
      .from('clients')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    if (error) throw error
    setClients((prev) => prev.map((c) => (c.id === id ? data : c)))
    return data
  }

  async function deleteClientRecord(id: string) {
    const supabase = createClient()
    const { error } = await supabase.from('clients').delete().eq('id', id)
    if (error) throw error
    setClients((prev) => prev.filter((c) => c.id !== id))
  }

  return {
    clients,
    loading,
    refetch: fetchClients,
    createClient: createClientRecord,
    updateClient: updateClientRecord,
    deleteClient: deleteClientRecord,
  }
}
