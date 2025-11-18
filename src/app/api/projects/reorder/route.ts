import { NextResponse } from 'next/server'
import { reorderProjects } from '@/lib/db'

export async function POST(request: Request) {
  try {
    const { projectIds }: { projectIds: string[] } = await request.json()

    if (!Array.isArray(projectIds)) {
      return NextResponse.json(
        { error: 'projectIds must be an array' },
        { status: 400 }
      )
    }

    await reorderProjects(projectIds)
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error reordering projects:', error)
    return NextResponse.json({ error: 'Failed to reorder projects' }, { status: 500 })
  }
}
