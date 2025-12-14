'use server'

import { z } from 'zod'
import {
  verifyPassword,
  createSession,
  createUser,
  deleteSession,
} from '@/lib/auth'
import { getUserByEmail } from '@/lib/dal'
import { mockDelay } from '@/lib/utils'
import { redirect } from 'next/navigation'

// Define Zod schema for signin validation
const SignInSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Invalid email format'),
  password: z.string().min(1, 'Password is required'),
})

// Define Zod schema for signup validation
const SignUpSchema = z
  .object({
    email: z.string().min(1, 'Email is required').email('Invalid email format'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  })

export type SignInData = z.infer<typeof SignInSchema>
export type SignUpData = z.infer<typeof SignUpSchema>

export type ActionResponse = {
  success: boolean
  message: string
  errors?: Record<string, string[]>
  error?: string
}
export const signIn = async (formData: FormData): Promise<ActionResponse> => {
  try {
    // 1. check email and password is valid or not
    const data = {
      email: formData.get('email') as string,
      password: formData.get('password') as string,
    }
    const validationResult = SignInSchema.safeParse(data)
    if (!validationResult.success) {
      return {
        success: false,
        message: 'validation failed!',
        errors: validationResult.error.flatten().fieldErrors,
      }
    }
    // 2. check user already exists or not
    const user = await getUserByEmail(data.email)
    if (!user) {
      return {
        success: false,
        message: 'Invalid email or password',
        error: 'Invalid email or password',
      }
    }
    // 3. verify password
    const isPasswordValid = await verifyPassword(data.password, user.password)
    if (!isPasswordValid) {
      return {
        success: false,
        message: 'Invalid email or password',
        error: 'Invalid email or password',
      }
    }
    // 4. create session
    await createSession(user.id)
    return {
      success: true,
      message: 'Signin successful',
    }
  } catch (error) {
    console.error(error)
    return {
      success: false,
      message: 'something bad happened',
      error: 'something bad happened',
    }
  }
}
export const signUp = async (formData: FormData): Promise<ActionResponse> => {
  try {
    const data = {
      email: formData.get('email') as string,
      password: formData.get('password') as string,
      confirmPassword: formData.get('confirmPassword') as string,
    }
    // 1. check email and password is valid or not
    const validationResult = SignUpSchema.safeParse(data)
    if (!validationResult.success) {
      return {
        success: false,
        message: 'validation failed!',
        errors: validationResult.error.flatten().fieldErrors,
      }
    }
    // 2. check user already exists or not
    const existingUser = await getUserByEmail(data.email)
    if (existingUser) {
      return {
        success: false,
        message: 'Nah',
        error: 'stop spoof me',
      }
    }
    // 3. create user
    const user = await createUser(data.email, data.password)
    if (!user) {
      return {
        success: false,
        message: 'try again later',
        error: 'account cannot be created',
      }
    }
    //  4. create session
    await createSession(user.id)
    return {
      success: true,
      message: 'Account created!',
    }
  } catch (error) {
    console.error(error)
    return {
      success: false,
      message: 'something bad happened',
      error: 'something bad happened',
    }
  }
}
export const signOut = async () => {
  try {
    await deleteSession()
  } catch (error) {
    console.error(error)
    throw error
  } finally {
    redirect('/signin')
  }
}
