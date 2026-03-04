import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const firms = await prisma.firm.findMany({
      include: {
        _count: { select: { employees: true } },
        employees: {
          select: { division: true },
          distinct: ['division'],
        },
      },
      orderBy: { name: 'asc' },
    })

    return NextResponse.json(firms)
  } catch (error) {
    console.error('Firms fetch error:', error)
    return NextResponse.json({ error: 'Failed to fetch firms' }, { status: 500 })
  }
}
