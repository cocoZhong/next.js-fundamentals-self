import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/db'
import { eq } from 'drizzle-orm'
import { issues } from '@/db/schema'
export const GET = async (
  req: NextRequest,
  { params }: { params: { id: string } }
) => {
  try {
    const { id } = await params
    const issue = await db.query.issues.findFirst({
      where: eq(issues.id, parseInt(id)),
    })
    return NextResponse.json({ data: issue })
  } catch (error) {
    console.error('Error fetching issue:', error)
    return NextResponse.json({ error: 'not here' }, { status: 404 })
  }
}
