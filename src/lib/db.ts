import { promises as fs } from 'fs'
import path from 'path'
import { v4 as uuidv4 } from 'uuid'
import { Project, ProjectUpdate, CreateProjectInput, CreateUpdateInput } from '@/types'

const DATA_DIR = path.join(process.cwd(), 'data')
const PROJECTS_FILE = path.join(DATA_DIR, 'projects.json')
const UPDATES_FILE = path.join(DATA_DIR, 'updates.json')

// Ensure data directory and files exist
async function ensureDataFiles() {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true })

    try {
      await fs.access(PROJECTS_FILE)
    } catch {
      await fs.writeFile(PROJECTS_FILE, '[]')
    }

    try {
      await fs.access(UPDATES_FILE)
    } catch {
      await fs.writeFile(UPDATES_FILE, '[]')
    }
  } catch (error) {
    console.error('Error ensuring data files:', error)
  }
}

// Projects
export async function getProjects(): Promise<Project[]> {
  await ensureDataFiles()
  const data = await fs.readFile(PROJECTS_FILE, 'utf-8')
  const projects: Project[] = JSON.parse(data)
  return projects.sort((a, b) => a.priority - b.priority)
}

export async function getProjectById(id: string): Promise<Project | null> {
  const projects = await getProjects()
  return projects.find(p => p.id === id) || null
}

export async function createProject(input: CreateProjectInput): Promise<Project> {
  await ensureDataFiles()
  const projects = await getProjects()

  const newProject: Project = {
    id: uuidv4(),
    name: input.name,
    description: input.description,
    stage: input.stage,
    priority: projects.length,
    deadline: input.deadline || null,
    deadlineResponsible: input.deadlineResponsible,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }

  projects.push(newProject)
  await fs.writeFile(PROJECTS_FILE, JSON.stringify(projects, null, 2))

  return newProject
}

export async function updateProject(id: string, updates: Partial<Project>): Promise<Project | null> {
  const projects = await getProjects()
  const index = projects.findIndex(p => p.id === id)

  if (index === -1) return null

  projects[index] = {
    ...projects[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  }

  await fs.writeFile(PROJECTS_FILE, JSON.stringify(projects, null, 2))
  return projects[index]
}

export async function deleteProject(id: string): Promise<boolean> {
  const projects = await getProjects()
  const filtered = projects.filter(p => p.id !== id)

  if (filtered.length === projects.length) return false

  // Also delete associated updates
  const updates = await getUpdates()
  const filteredUpdates = updates.filter(u => u.projectId !== id)

  await fs.writeFile(PROJECTS_FILE, JSON.stringify(filtered, null, 2))
  await fs.writeFile(UPDATES_FILE, JSON.stringify(filteredUpdates, null, 2))

  return true
}

export async function reorderProjects(projectIds: string[]): Promise<void> {
  const projects = await getProjects()

  // Update priorities based on new order
  const reordered = projectIds.map((id, index) => {
    const project = projects.find(p => p.id === id)
    if (project) {
      project.priority = index
    }
    return project
  }).filter(Boolean) as Project[]

  // Add any projects not in the reorder list
  const remaining = projects.filter(p => !projectIds.includes(p.id))
  const all = [...reordered, ...remaining]

  await fs.writeFile(PROJECTS_FILE, JSON.stringify(all, null, 2))
}

// Updates
export async function getUpdates(): Promise<ProjectUpdate[]> {
  await ensureDataFiles()
  const data = await fs.readFile(UPDATES_FILE, 'utf-8')
  return JSON.parse(data)
}

export async function getUpdatesByProjectId(projectId: string): Promise<ProjectUpdate[]> {
  const updates = await getUpdates()
  return updates
    .filter(u => u.projectId === projectId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
}

export async function getLatestUpdateByProjectId(projectId: string): Promise<ProjectUpdate | null> {
  const updates = await getUpdatesByProjectId(projectId)
  return updates[0] || null
}

export async function createUpdate(input: CreateUpdateInput): Promise<ProjectUpdate> {
  await ensureDataFiles()
  const updates = await getUpdates()

  const newUpdate: ProjectUpdate = {
    id: uuidv4(),
    projectId: input.projectId,
    content: input.content,
    author: input.author,
    createdAt: new Date().toISOString(),
  }

  updates.push(newUpdate)
  await fs.writeFile(UPDATES_FILE, JSON.stringify(updates, null, 2))

  // Update the project's updatedAt timestamp
  await updateProject(input.projectId, {})

  return newUpdate
}

export async function deleteUpdate(id: string): Promise<boolean> {
  const updates = await getUpdates()
  const filtered = updates.filter(u => u.id !== id)

  if (filtered.length === updates.length) return false

  await fs.writeFile(UPDATES_FILE, JSON.stringify(filtered, null, 2))
  return true
}

// Helper to get projects with their latest update
export async function getProjectsWithUpdates(): Promise<(Project & { latestUpdate: ProjectUpdate | null; updateCount: number })[]> {
  const projects = await getProjects()
  const updates = await getUpdates()

  return projects.map(project => {
    const projectUpdates = updates
      .filter(u => u.projectId === project.id)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

    return {
      ...project,
      latestUpdate: projectUpdates[0] || null,
      updateCount: projectUpdates.length,
    }
  })
}
