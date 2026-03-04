import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const studentSchema = z.object({
  role: z.literal('STUDENT'),
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(1),
  university: z.string().min(1),
  gradYear: z.number().int().min(2020).max(2032),
  major: z.string().min(1),
  gpa: z.string().optional(),
  linkedIn: z.string().url().optional().or(z.literal('')),
})

const employeeSchema = z.object({
  role: z.literal('EMPLOYEE'),
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(1),
  firmId: z.string().min(1),
  jobTitle: z.string().min(1),
  division: z.string().optional(),
  university: z.string().min(1),
  linkedIn: z.string().url().optional().or(z.literal('')),
  photoUrl: z.string().optional(),
})

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()

    // Check if email already exists
    const existing = await prisma.user.findUnique({ where: { email: body.email } })
    if (existing) {
      return NextResponse.json({ error: 'Email already in use' }, { status: 400 })
    }

    const hashedPassword = await bcrypt.hash(body.password, 10)

    if (body.role === 'STUDENT') {
      const data = studentSchema.parse(body)
      const user = await prisma.user.create({
        data: {
          email: data.email,
          password: hashedPassword,
          role: 'STUDENT',
          studentProfile: {
            create: {
              name: data.name,
              university: data.university,
              gradYear: data.gradYear,
              major: data.major,
              gpa: data.gpa || null,
              linkedIn: data.linkedIn || null,
              interests: '[]',
              groups: '[]',
            },
          },
        },
      })
      return NextResponse.json({ success: true, userId: user.id, role: 'STUDENT' })
    }

    if (body.role === 'EMPLOYEE') {
      const data = employeeSchema.parse(body)

      // Verify firm exists
      const firm = await prisma.firm.findUnique({ where: { id: data.firmId } })
      if (!firm) {
        return NextResponse.json({ error: 'Invalid firm' }, { status: 400 })
      }

      const user = await prisma.user.create({
        data: {
          email: data.email,
          password: hashedPassword,
          role: 'EMPLOYEE',
          employeeProfile: {
            create: {
              name: data.name,
              firmId: data.firmId,
              role: data.jobTitle,
              division: data.division || 'Investment Banking',
              university: data.university,
              linkedIn: data.linkedIn || null,
              photoUrl: data.photoUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(data.name)}&background=C9A84C&color=0A0F1E&size=200&bold=true`,
              openToChats: true,
              speakTo: '[]',
              groups: '[]',
            },
          },
        },
      })
      return NextResponse.json({ success: true, userId: user.id, role: 'EMPLOYEE' })
    }

    return NextResponse.json({ error: 'Invalid role' }, { status: 400 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Validation failed', issues: error.issues }, { status: 422 })
    }
    console.error('Register error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
