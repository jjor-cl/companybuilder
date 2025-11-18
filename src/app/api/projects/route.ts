import { NextResponse } from 'next/server'
import { getProjectsWithUpdates, createProject } from '@/lib/db'
import { CreateProjectInput } from '@/types'

export async function GET() {
  try {
    const projects = await getProjectsWithUpdates()
    return NextResponse.json(projects)
  } catch (error) {
    console.error('Error fetching projects:', error)
    return NextResponse.json({ error: 'Failed to fetch projects' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body: CreateProjectInput = await request.json()

    if (!body.name || !body.stage || !body.deadlineResponsible) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const project = await createProject(body)
    return NextResponse.json(project, { status: 201 })
  } catch (error) {
    console.error('Error creating project:', error)
    return NextResponse.json({ error: 'Failed to create project' }, { status: 500 })
  }
}
