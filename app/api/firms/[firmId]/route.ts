import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { parseJsonArray } from '@/lib/utils'

export async function GET(
  req: NextRequest,
  { params }: { params: { firmId: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    const { firmId } = params

    const firm = await prisma.firm.findUnique({
      where: { id: firmId },
      include: {
        employees: {
          include: {
            user: { select: { id: true, email: true } },
            _count: {
              select: {
                chatRequestsAsEmployee: {
                  where: { status: 'COMPLETED' },
                },
              },
            },
          },
          orderBy: { name: 'asc' },
        },
      },
    })

    if (!firm) {
      return NextResponse.json({ error: 'Firm not found' }, { status: 404 })
    }

    // Get student's groups for matching
    let studentGroups: string[] = []
    let studentUniversity = ''
    if (session?.user?.id && session.user.role === 'STUDENT') {
      const profile = await prisma.studentProfile.findUnique({
        where: { userId: session.user.id },
        select: { groups: true, university: true },
      })
      if (profile) {
        studentGroups = parseJsonArray(profile.groups)
        studentUniversity = profile.university
      }
    }

    const enrichedEmployees = firm.employees.map(emp => ({
      ...emp,
      groups: parseJsonArray(emp.groups),
      speakTo: parseJsonArray(emp.speakTo),
      sharedGroups: parseJsonArray(emp.groups).filter(g => studentGroups.includes(g)),
      fromSameSchool: studentUniversity && emp.university === studentUniversity,
      chatsCompleted: emp._count.chatRequestsAsEmployee,
    }))

    return NextResponse.json({
      ...firm,
      divisions: JSON.parse(firm.divisions || '[]'),
      employees: enrichedEmployees,
      studentGroups,
      studentUniversity,
    })
  } catch (error) {
    console.error('Firm detail error:', error)
    return NextResponse.json({ error: 'Failed to fetch firm' }, { status: 500 })
  }
}
