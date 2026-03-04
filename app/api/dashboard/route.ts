import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { parseJsonArray } from '@/lib/utils'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    if (session.user.role === 'STUDENT') {
      const profile = await prisma.studentProfile.findUnique({
        where: { userId: session.user.id },
        include: {
          chatRequestsAsStudent: {
            include: {
              employee: {
                include: { firm: { select: { name: true, type: true } } },
              },
            },
            orderBy: { createdAt: 'desc' },
          },
        },
      })

      if (!profile) return NextResponse.json({ error: 'Profile not found' }, { status: 404 })

      const studentGroups = parseJsonArray(profile.groups)
      const studentInterests = parseJsonArray(profile.interests)

      // Recommend employees: same school > shared groups > same interests
      const allEmployees = await prisma.employeeProfile.findMany({
        where: { openToChats: true },
        include: { firm: { select: { id: true, name: true, type: true } } },
        take: 50,
      })

      const scored = allEmployees.map(emp => {
        const empGroups = parseJsonArray(emp.groups)
        const sharedGroups = empGroups.filter(g => studentGroups.includes(g))
        const sameSchool = emp.university === profile.university

        const score = (sameSchool ? 10 : 0) + sharedGroups.length * 5
        return { ...emp, groups: empGroups, sharedGroups, sameSchool, score }
      })

      const recommended = scored
        .sort((a, b) => b.score - a.score)
        .slice(0, 4)

      return NextResponse.json({
        profile: {
          ...profile,
          interests: parseJsonArray(profile.interests),
          groups: studentGroups,
        },
        requests: profile.chatRequestsAsStudent.map(r => ({
          ...r,
          employee: {
            ...r.employee,
            groups: parseJsonArray(r.employee.groups),
            speakTo: parseJsonArray(r.employee.speakTo),
          },
        })),
        recommended,
        stats: {
          requested: profile.chatRequestsAsStudent.length,
          completed: profile.chatRequestsAsStudent.filter(r => r.status === 'COMPLETED').length,
          firmsExplored: new Set(profile.chatRequestsAsStudent.map(r => r.employee.firm.name)).size,
        },
      })
    }

    if (session.user.role === 'EMPLOYEE') {
      const profile = await prisma.employeeProfile.findUnique({
        where: { userId: session.user.id },
        include: {
          firm: true,
          chatRequestsAsEmployee: {
            include: {
              student: true,
            },
            orderBy: { createdAt: 'desc' },
          },
        },
      })

      if (!profile) return NextResponse.json({ error: 'Profile not found' }, { status: 404 })

      return NextResponse.json({
        profile: {
          ...profile,
          groups: parseJsonArray(profile.groups),
          speakTo: parseJsonArray(profile.speakTo),
        },
        requests: profile.chatRequestsAsEmployee.map(r => ({
          ...r,
          student: {
            ...r.student,
            interests: parseJsonArray(r.student.interests),
            groups: parseJsonArray(r.student.groups),
          },
        })),
        stats: {
          pending: profile.chatRequestsAsEmployee.filter(r => r.status === 'PENDING').length,
          accepted: profile.chatRequestsAsEmployee.filter(r => r.status === 'ACCEPTED').length,
          completed: profile.chatRequestsAsEmployee.filter(r => r.status === 'COMPLETED').length,
        },
      })
    }

    return NextResponse.json({ error: 'Invalid role' }, { status: 400 })
  } catch (error) {
    console.error('Dashboard error:', error)
    return NextResponse.json({ error: 'Failed to fetch dashboard data' }, { status: 500 })
  }
}
