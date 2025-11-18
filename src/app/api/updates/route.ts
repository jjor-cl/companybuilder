import { NextResponse } from 'next/server'
import { getUpdatesByProjectId, createUpdate } from '@/lib/db'
import { CreateUpdateInput } from '@/types'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const projectId = searchParams.get('projectId')

    if (!projectId) {
      return NextResponse.json(
        { error: 'projectId is required' },
        { status: 400 }
      )
    }

    const updates = await getUpdatesByProjectId(projectId)
    return NextResponse.json(updates)
  } catch (error) {
    console.error('Error fetching updates:', error)
    return NextResponse.json({ error: 'Failed to fetch updates' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body: CreateUpdateInput = await request.json()

    if (!body.projectId || !body.content || !body.author) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const update = await createUpdate(body)
    return NextResponse.json(update, { status: 201 })
  } catch (error) {
    console.error('Error creating update:', error)
    return NextResponse.json({ error: 'Failed to create update' }, { status: 500 })
  }
}
