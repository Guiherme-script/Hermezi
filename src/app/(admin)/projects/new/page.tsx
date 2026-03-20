import { Suspense } from 'react'
import { ProjectForm } from '@/components/projects/ProjectForm'

export default function NewProjectPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-primary">Novo Projeto</h1>
      <Suspense fallback={<div className="text-gray-400 text-sm">Carregando...</div>}>
        <ProjectForm />
      </Suspense>
    </div>
  )
}
