import { ProjectStatus, ClientStatus } from './types'

export const PROJECT_STATUS_CONFIG: Record<ProjectStatus, { label: string; color: string; bgColor: string }> = {
  briefing: { label: 'Briefing', color: '#6C5CE7', bgColor: '#6C5CE720' },
  copy: { label: 'Copy', color: '#FDCB6E', bgColor: '#FDCB6E20' },
  production: { label: 'Produção', color: '#F39C12', bgColor: '#F39C1220' },
  review: { label: 'Revisão', color: '#00CEC9', bgColor: '#00CEC920' },
  delivered: { label: 'Entregue', color: '#00B894', bgColor: '#00B89420' },
}

export const PROJECT_STATUS_ORDER: ProjectStatus[] = ['briefing', 'copy', 'production', 'review', 'delivered']

export const CLIENT_STATUS_CONFIG: Record<ClientStatus, { label: string; color: string }> = {
  lead: { label: 'Lead', color: '#6C5CE7' },
  negotiation: { label: 'Em negociação', color: '#FDCB6E' },
  active: { label: 'Cliente ativo', color: '#00B894' },
  finished: { label: 'Finalizado', color: '#636e72' },
}

export const NICHE_OPTIONS = [
  { value: 'espiritualidade', label: 'Espiritualidade' },
  { value: 'terapias', label: 'Terapias' },
  { value: 'dev_pessoal', label: 'Desenvolvimento Pessoal' },
  { value: 'coaching', label: 'Coaching' },
  { value: 'outro', label: 'Outro' },
]

export const DEFAULT_CHECKLIST_ITEMS = [
  { id: '1', label: 'Copy da página de vendas finalizada', checked: false, category: 'copy' as const },
  { id: '2', label: 'Copy da página de captura finalizada', checked: false, category: 'copy' as const },
  { id: '3', label: 'Headlines e CTAs definidos', checked: false, category: 'copy' as const },
  { id: '4', label: 'Sequência de mensagens escrita', checked: false, category: 'copy' as const },
  { id: '5', label: 'Página de vendas montada e publicada', checked: false, category: 'paginas' as const },
  { id: '6', label: 'Página de captura montada e publicada', checked: false, category: 'paginas' as const },
  { id: '7', label: 'Design responsivo (mobile ok)', checked: false, category: 'paginas' as const },
  { id: '8', label: 'Todos os links funcionando', checked: false, category: 'paginas' as const },
  { id: '9', label: 'Isca digital definida e configurada', checked: false, category: 'funil' as const },
  { id: '10', label: 'Formulário de captura funcionando', checked: false, category: 'funil' as const },
  { id: '11', label: 'Sequência de e-mails/mensagens configurada', checked: false, category: 'funil' as const },
  { id: '12', label: 'Fluxo testado do início ao fim', checked: false, category: 'funil' as const },
  { id: '13', label: 'Reunião de entrega agendada', checked: false, category: 'entrega' as const },
  { id: '14', label: 'Acessos transferidos ao cliente', checked: false, category: 'entrega' as const },
  { id: '15', label: 'Cliente sabe operar a estrutura', checked: false, category: 'entrega' as const },
  { id: '16', label: 'Pagamento final recebido', checked: false, category: 'entrega' as const },
]
