import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    if (session.user.role === 'STUDENT') {
      const profile = await prisma.studentProfile.findUnique({
        where: { userId: session.user.id },
        include: { user: { select: { email: true } } },
      })
      return NextResponse.json({ profile, role: 'STUDENT' })
    }

    if (session.user.role === 'EMPLOYEE') {
      const profile = await prisma.employeeProfile.findUnique({
        where: { userId: session.user.id },
        include: {
          user: { select: { email: true } },
          firm: true,
        },
      })
      return NextResponse.json({ profile, role: 'EMPLOYEE' })
    }

    return NextResponse.json({ error: 'Invalid role' }, { status: 400 })
  } catch (error) {
    console.error('Profile GET error:', error)
    return NextResponse.json({ error: 'Failed to fetch profile' }, { status: 500 })
  }
}

export async function PUT(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()

    if (session.user.role === 'STUDENT') {
      const profile = await prisma.studentProfile.update({
        where: { userId: session.user.id },
        data: {
          name: body.name,
          bio: body.bio,
          lookingFor: body.lookingFor,
          interests: JSON.stringify(body.interests || []),
          groups: JSON.stringify(body.groups || []),
          linkedIn: body.linkedIn,
          resumeUrl: body.resumeUrl,
          university: body.university,
          major: body.major,
          gpa: body.gpa,
        },
      })
      return NextResponse.json({ profile, success: true })
    }

    if (session.user.role === 'EMPLOYEE') {
      const profile = await prisma.employeeProfile.update({
        where: { userId: session.user.id },
        data: {
          bio: body.bio,
          openToChats: body.openToChats,
          groups: JSON.stringify(body.groups || []),
          speakTo: JSON.stringify(body.speakTo || []),
          linkedIn: body.linkedIn,
          photoUrl: body.photoUrl,
        },
      })
      return NextResponse.json({ profile, success: true })
    }

    return NextResponse.json({ error: 'Invalid role' }, { status: 400 })
  } catch (error) {
    console.error('Profile PUT error:', error)
    return NextResponse.json({ error: 'Failed to update profile' }, { status: 500 })
  }
}
