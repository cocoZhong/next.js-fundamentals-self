import { db } from '@/db'
import { NextResponse, NextRequest } from 'next/server'
import { issues } from '@/db/schema'
import { getCurrentUser } from '@/lib/dal'
export const GET = async (req: NextRequest) => {
  try {
    const issues = await db.query.issues.findMany({})
    return NextResponse.json({ data: { issues } })
  } catch (error) {
    console.error('Error fetching issues:', error)
    return NextResponse.json(
      { error: 'Failed to fetch issues' },
      { status: 500 }
    )
  }
}
export const POST = async (req: NextRequest) => {
  const user = await getCurrentUser()
  const issueData = await req.json()
  try {
    const newIssue = await db
      .insert(issues)
      .values({ userId: user?.id, ...issueData })
      .returning()
    return NextResponse.json({ data: { newIssue } })
  } catch (error) {
    console.error('Error creating issue:', error)
    return NextResponse.json(
      { error: 'Failed to create issue' },
      { status: 500 }
    )
  }
}
