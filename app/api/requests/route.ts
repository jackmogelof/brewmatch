import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id || session.user.role !== 'STUDENT') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const { employeeId, whyConnect, hopeToLearn, backgroundNote, composedMessage } = body

    if (!employeeId || !composedMessage) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const student = await prisma.studentProfile.findUnique({
      where: { userId: session.user.id },
    })

    if (!student) {
      return NextResponse.json({ error: 'Student profile not found' }, { status: 404 })
    }

    // Check for existing pending request
    const existing = await prisma.coffeeChatRequest.findFirst({
      where: {
        studentId: student.id,
        employeeId,
        status: { in: ['PENDING', 'ACCEPTED'] },
      },
    })

    if (existing) {
      return NextResponse.json({ error: 'You already have a pending request with this employee' }, { status: 409 })
    }

    const request = await prisma.coffeeChatRequest.create({
      data: {
        studentId: student.id,
        employeeId,
        composedMessage,
        whyConnect,
        hopeToLearn,
        backgroundNote,
        status: 'PENDING',
      },
    })

    return NextResponse.json({ request, success: true })
  } catch (error) {
    console.error('Request create error:', error)
    return NextResponse.json({ error: 'Failed to create request' }, { status: 500 })
  }
}

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    if (session.user.role === 'STUDENT') {
      const student = await prisma.studentProfile.findUnique({
        where: { userId: session.user.id },
      })
      if (!student) return NextResponse.json({ requests: [] })

      const requests = await prisma.coffeeChatRequest.findMany({
        where: { studentId: student.id },
        include: {
          employee: {
            include: { firm: { select: { name: true } } },
          },
        },
        orderBy: { createdAt: 'desc' },
      })

      return NextResponse.json({ requests })
    }

    if (session.user.role === 'EMPLOYEE') {
      const employee = await prisma.employeeProfile.findUnique({
        where: { userId: session.user.id },
      })
      if (!employee) return NextResponse.json({ requests: [] })

      const requests = await prisma.coffeeChatRequest.findMany({
        where: { employeeId: employee.id },
        include: {
          student: true,
        },
        orderBy: { createdAt: 'desc' },
      })

      return NextResponse.json({ requests })
    }

    return NextResponse.json({ error: 'Invalid role' }, { status: 400 })
  } catch (error) {
    console.error('Requests GET error:', error)
    return NextResponse.json({ error: 'Failed to fetch requests' }, { status: 500 })
  }
}
