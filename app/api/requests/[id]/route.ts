import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { status } = await req.json()
    const validStatuses = ['ACCEPTED', 'DECLINED', 'SCHEDULED', 'COMPLETED']

    if (!validStatuses.includes(status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 })
    }

    const request = await prisma.coffeeChatRequest.findUnique({
      where: { id: params.id },
      include: {
        employee: { select: { userId: true } },
        student: { select: { userId: true } },
      },
    })

    if (!request) {
      return NextResponse.json({ error: 'Request not found' }, { status: 404 })
    }

    // Employee can accept/decline, both can move to scheduled/completed
    const isEmployee = request.employee.userId === session.user.id
    const isStudent = request.student.userId === session.user.id

    if (!isEmployee && !isStudent) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    if ((status === 'ACCEPTED' || status === 'DECLINED') && !isEmployee) {
      return NextResponse.json({ error: 'Only employees can accept/decline requests' }, { status: 403 })
    }

    const updated = await prisma.coffeeChatRequest.update({
      where: { id: params.id },
      data: { status },
    })

    return NextResponse.json({ request: updated, success: true })
  } catch (error) {
    console.error('Request PATCH error:', error)
    return NextResponse.json({ error: 'Failed to update request' }, { status: 500 })
  }
}
