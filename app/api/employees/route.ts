import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { parseJsonArray } from '@/lib/utils'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const firmId = searchParams.get('firmId')
    const search = searchParams.get('search')

    const where: any = {}
    if (firmId) where.firmId = firmId
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { role: { contains: search } },
        { university: { contains: search } },
      ]
    }

    const employees = await prisma.employeeProfile.findMany({
      where,
      include: {
        firm: { select: { id: true, name: true, type: true } },
        _count: {
          select: {
            chatRequestsAsEmployee: { where: { status: 'COMPLETED' } },
          },
        },
      },
      orderBy: { name: 'asc' },
    })

    const enriched = employees.map(e => ({
      ...e,
      groups: parseJsonArray(e.groups),
      speakTo: parseJsonArray(e.speakTo),
      chatsCompleted: e._count.chatRequestsAsEmployee,
    }))

    return NextResponse.json(enriched)
  } catch (error) {
    console.error('Employees fetch error:', error)
    return NextResponse.json({ error: 'Failed to fetch employees' }, { status: 500 })
  }
}
