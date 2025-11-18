export type ProjectStage = 'idea' | 'mvp' | 'validation' | 'construction' | 'gtm'

export interface Project {
  id: string
  name: string
  description: string
  stage: ProjectStage
  priority: number
  deadline: string | null
  deadlineResponsible: string
  createdAt: string
  updatedAt: string
  updates?: ProjectUpdate[]
  _count?: {
    updates: number
  }
}

export interface ProjectUpdate {
  id: string
  projectId: string
  content: string
  author: string
  createdAt: string
}

export interface CreateProjectInput {
  name: string
  description: string
  stage: ProjectStage
  deadline?: string | null
  deadlineResponsible: string
}

export interface CreateUpdateInput {
  projectId: string
  content: string
  author: string
}

export const STAGE_CONFIG: Record<ProjectStage, { label: string; color: string; bgColor: string }> = {
  idea: { label: 'Idea', color: 'text-gray-700', bgColor: 'bg-gray-100' },
  mvp: { label: 'MVP', color: 'text-blue-700', bgColor: 'bg-blue-100' },
  validation: { label: 'Validation', color: 'text-yellow-700', bgColor: 'bg-yellow-100' },
  construction: { label: 'Construction', color: 'text-purple-700', bgColor: 'bg-purple-100' },
  gtm: { label: 'GTM', color: 'text-green-700', bgColor: 'bg-green-100' },
}
