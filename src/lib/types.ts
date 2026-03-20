export type UserRole = 'admin' | 'client'
export type ClientStatus = 'lead' | 'negotiation' | 'active' | 'finished'
export type ProjectStatus = 'briefing' | 'copy' | 'production' | 'review' | 'delivered'
export type Priority = 'normal' | 'urgent'
export type Niche = 'espiritualidade' | 'terapias' | 'dev_pessoal' | 'coaching' | 'outro'

export interface Profile {
  id: string
  role: UserRole
  full_name: string | null
  phone: string | null
  avatar_url: string | null
  created_at: string
  updated_at: string
}

export interface Client {
  id: string
  name: string
  email: string | null
  whatsapp: string | null
  instagram: string | null
  niche: Niche | null
  followers: number
  what_they_sell: string | null
  status: ClientStatus
  notes: string | null
  user_id: string | null
  created_at: string
  updated_at: string
}

export interface Project {
  id: string
  name: string
  client_id: string
  status: ProjectStatus
  priority: Priority
  deadline: string | null
  description: string | null
  kanban_order: number
  created_at: string
  updated_at: string
  client?: Client  // joined
}

export interface Briefing {
  id: string
  project_id: string
  creator_name: string | null
  creator_artistic_name: string | null
  instagram: string | null
  active_channels: string | null
  followers: number | null
  niche: string | null
  what_they_sell: string | null
  main_product: string | null
  price_range: string | null
  revenue: string | null
  main_difficulty: string | null
  audience: string | null
  audience_pain: string | null
  audience_language: string | null
  objections: string | null
  expected_result: string | null
  urgency: string | null
  launch_date: string | null
  references: string | null
  created_at: string
  updated_at: string
}

export interface ChecklistItem {
  id: string
  label: string
  checked: boolean
  category: 'copy' | 'paginas' | 'funil' | 'entrega'
}

export interface Checklist {
  id: string
  project_id: string
  items: ChecklistItem[]
  created_at: string
  updated_at: string
}

export interface ProjectUpdate {
  id: string
  project_id: string
  old_status: ProjectStatus | null
  new_status: ProjectStatus | null
  message: string | null
  created_at: string
}
