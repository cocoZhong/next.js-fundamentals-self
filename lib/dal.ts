import { db } from '@/db'
import { getSession } from './auth'
import { eq } from 'drizzle-orm'
import { issues, users } from '@/db/schema'
import { mockDelay } from './utils'
import { unstable_cacheTag as cacheTag } from 'next/cache'
import { cache } from 'react'
export const getCurrentUser = cache(async () => {
  console.log('get current user...')
  const session = await getSession()
  if (!session) return null
  try {
    const result = await db
      .select()
      .from(users)
      .where(eq(users.id, session.userId))
    return result[0] || null
  } catch (error) {
    console.error('Error fetching user:', error)
    return null
  }
})
export const getUserByEmail = async (email: string) => {
  try {
    const user = await db.query.users.findFirst({
      where: eq(users.email, email),
    })
    return user
  } catch (error) {
    console.error('Error fetching user:', error)
    return null
  }
}
export async function getIssues() {
  'use cache'
  cacheTag('issues')
  await mockDelay(1000)
  console.log('fetching issues...')
  try {
    const result = await db.query.issues.findMany({
      with: {
        user: true,
      },
      orderBy: (issues, { desc }) => [desc(issues.createdAt)],
    })
    return result
  } catch (error) {
    console.error('Error fetching issues:', error)
    throw new Error('Failed to fetch issues')
  }
}

export const getIssue = async (id: number) => {
  try {
    await mockDelay(1000)
    const issue = await db.query.issues.findFirst({
      where: eq(issues.id, id),
      with: {
        user: true,
      },
    })
    return issue
  } catch (error) {
    console.error('Error fetching issue:', error)
    return null
  }
}
