import { create } from 'zustand'
import { Project, ProjectUpdate, ProjectStage, CreateProjectInput, CreateUpdateInput } from '@/types'

interface ProjectWithUpdate extends Project {
  latestUpdate: ProjectUpdate | null
  updateCount: number
}

interface Store {
  // State
  projects: ProjectWithUpdate[]
  selectedProject: Project | null
  selectedProjectUpdates: ProjectUpdate[]
  stageFilter: ProjectStage | 'all'
  isLoading: boolean
  error: string | null

  // Modals
  isAddProjectOpen: boolean
  isAddUpdateOpen: boolean
  isProjectDetailOpen: boolean
  quickUpdateProjectId: string | null

  // Actions
  setProjects: (projects: ProjectWithUpdate[]) => void
  setSelectedProject: (project: Project | null) => void
  setSelectedProjectUpdates: (updates: ProjectUpdate[]) => void
  setStageFilter: (stage: ProjectStage | 'all') => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void

  // Modal actions
  openAddProject: () => void
  closeAddProject: () => void
  openAddUpdate: (projectId?: string) => void
  closeAddUpdate: () => void
  openProjectDetail: (project: Project) => void
  closeProjectDetail: () => void

  // API actions
  fetchProjects: () => Promise<void>
  createProject: (input: CreateProjectInput) => Promise<void>
  deleteProject: (id: string) => Promise<void>
  reorderProjects: (projectIds: string[]) => Promise<void>
  fetchProjectUpdates: (projectId: string) => Promise<void>
  createUpdate: (input: CreateUpdateInput) => Promise<void>
}

export const useStore = create<Store>((set, get) => ({
  // Initial state
  projects: [],
  selectedProject: null,
  selectedProjectUpdates: [],
  stageFilter: 'all',
  isLoading: false,
  error: null,

  // Modal state
  isAddProjectOpen: false,
  isAddUpdateOpen: false,
  isProjectDetailOpen: false,
  quickUpdateProjectId: null,

  // Setters
  setProjects: (projects) => set({ projects }),
  setSelectedProject: (project) => set({ selectedProject: project }),
  setSelectedProjectUpdates: (updates) => set({ selectedProjectUpdates: updates }),
  setStageFilter: (stage) => set({ stageFilter: stage }),
  setLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),

  // Modal actions
  openAddProject: () => set({ isAddProjectOpen: true }),
  closeAddProject: () => set({ isAddProjectOpen: false }),
  openAddUpdate: (projectId) => set({ isAddUpdateOpen: true, quickUpdateProjectId: projectId || null }),
  closeAddUpdate: () => set({ isAddUpdateOpen: false, quickUpdateProjectId: null }),
  openProjectDetail: (project) => set({ isProjectDetailOpen: true, selectedProject: project }),
  closeProjectDetail: () => set({ isProjectDetailOpen: false, selectedProject: null, selectedProjectUpdates: [] }),

  // API actions
  fetchProjects: async () => {
    set({ isLoading: true, error: null })
    try {
      const response = await fetch('/api/projects')
      if (!response.ok) throw new Error('Failed to fetch projects')
      const projects = await response.json()
      set({ projects, isLoading: false })
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false })
    }
  },

  createProject: async (input) => {
    set({ isLoading: true, error: null })
    try {
      const response = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      })
      if (!response.ok) throw new Error('Failed to create project')
      await get().fetchProjects()
      set({ isAddProjectOpen: false })
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false })
    }
  },

  deleteProject: async (id) => {
    set({ isLoading: true, error: null })
    try {
      const response = await fetch(`/api/projects/${id}`, {
        method: 'DELETE',
      })
      if (!response.ok) throw new Error('Failed to delete project')
      await get().fetchProjects()
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false })
    }
  },

  reorderProjects: async (projectIds) => {
    // Optimistic update
    const currentProjects = get().projects
    const reordered = projectIds.map((id, index) => {
      const project = currentProjects.find(p => p.id === id)
      return project ? { ...project, priority: index } : null
    }).filter(Boolean) as ProjectWithUpdate[]

    set({ projects: reordered })

    try {
      const response = await fetch('/api/projects/reorder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectIds }),
      })
      if (!response.ok) {
        // Revert on failure
        set({ projects: currentProjects })
        throw new Error('Failed to reorder projects')
      }
    } catch (error) {
      set({ error: (error as Error).message })
    }
  },

  fetchProjectUpdates: async (projectId) => {
    try {
      const response = await fetch(`/api/updates?projectId=${projectId}`)
      if (!response.ok) throw new Error('Failed to fetch updates')
      const updates = await response.json()
      set({ selectedProjectUpdates: updates })
    } catch (error) {
      set({ error: (error as Error).message })
    }
  },

  createUpdate: async (input) => {
    set({ isLoading: true, error: null })
    try {
      const response = await fetch('/api/updates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      })
      if (!response.ok) throw new Error('Failed to create update')

      // Refresh data
      await get().fetchProjects()
      if (get().selectedProject?.id === input.projectId) {
        await get().fetchProjectUpdates(input.projectId)
      }

      set({ isAddUpdateOpen: false, quickUpdateProjectId: null, isLoading: false })
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false })
    }
  },
}))
