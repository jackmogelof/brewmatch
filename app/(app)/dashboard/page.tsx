'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { redirect } from 'next/navigation'
import StudentDashboard from './StudentDashboard'
import EmployeeDashboard from './EmployeeDashboard'

export default function DashboardPage() {
  const { data: session, status } = useSession()

  if (status === 'loading') {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 rounded-full border-4 border-gold border-t-transparent animate-spin mx-auto mb-4" />
          <p className="text-navy/60">Loading your dashboard...</p>
        </div>
      </div>
    )
  }

  if (!session) {
    redirect('/login')
  }

  return session.user.role === 'STUDENT' ? <StudentDashboard /> : <EmployeeDashboard />
}
