'use client'

import { useSession } from 'next-auth/react'
import { redirect } from 'next/navigation'
import StudentOnboarding from './StudentOnboarding'
import EmployeeOnboarding from './EmployeeOnboarding'

export default function OnboardingPage() {
  const { data: session, status } = useSession()

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 rounded-full border-4 border-gold border-t-transparent animate-spin mx-auto mb-4" />
          <p className="text-navy/60">Loading...</p>
        </div>
      </div>
    )
  }

  if (!session) {
    redirect('/login')
  }

  return session.user.role === 'STUDENT' ? <StudentOnboarding /> : <EmployeeOnboarding />
}
