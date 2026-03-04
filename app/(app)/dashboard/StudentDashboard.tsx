'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'
import { formatDate, getProfileCompleteness } from '@/lib/utils'
import { SkeletonCard, SkeletonEmployeeCard } from '@/components/ui/SkeletonCard'
import EmployeeModal from '@/components/modals/EmployeeModal'

const KANBAN_COLS = [
  { key: 'PENDING', label: 'Requested', color: 'bg-amber-100 text-amber-700' },
  { key: 'ACCEPTED', label: 'Accepted', color: 'bg-blue-100 text-blue-700' },
  { key: 'SCHEDULED', label: 'Scheduled', color: 'bg-purple-100 text-purple-700' },
  { key: 'COMPLETED', label: 'Completed', color: 'bg-green-100 text-green-700' },
]

const STATUS_NEXT: Record<string, string> = {
  PENDING: 'ACCEPTED',
  ACCEPTED: 'SCHEDULED',
  SCHEDULED: 'COMPLETED',
}

interface DashboardData {
  profile: {
    name: string
    bio: string | null
    interests: string[]
    groups: string[]
    resumeUrl: string | null
    linkedIn: string | null
    university: string
    gradYear: number
  }
  requests: any[]
  recommended: any[]
  stats: { requested: number; completed: number; firmsExplored: number }
}

export default function StudentDashboard() {
  const { data: session } = useSession()
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedEmployee, setSelectedEmployee] = useState<any | null>(null)
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  const fetchData = () => {
    fetch('/api/dashboard')
      .then(r => r.json())
      .then(d => { setData(d); setLoading(false) })
      .catch(() => setLoading(false))
  }

  useEffect(() => { fetchData() }, [])

  const updateStatus = async (requestId: string, status: string) => {
    setUpdatingId(requestId)
    try {
      await fetch(`/api/requests/${requestId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })
      toast.success(`Moved to ${status.toLowerCase()}`)
      fetchData()
    } catch {
      toast.error('Failed to update status')
    } finally {
      setUpdatingId(null)
    }
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="h-8 skeleton w-64 rounded-full mb-2" />
        <div className="h-5 skeleton w-40 rounded-full mb-8" />
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[1, 2, 3].map(i => <SkeletonCard key={i} />)}
        </div>
        <div className="grid grid-cols-2 gap-4">
          {[1, 2].map(i => <SkeletonEmployeeCard key={i} />)}
        </div>
      </div>
    )
  }

  if (!data) return null

  const { profile, requests, recommended, stats } = data
  const completeness = getProfileCompleteness({
    bio: profile.bio,
    interests: profile.interests,
    groups: profile.groups,
    resumeUrl: profile.resumeUrl,
    linkedIn: profile.linkedIn,
  })

  return (
    <>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Welcome */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="font-serif text-3xl text-navy">
            Good morning, {profile.name.split(' ')[0]} ☀️
          </h1>
          <p className="text-navy/50 mt-1">{profile.university} · Class of {profile.gradYear}</p>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: 'Chats Requested', value: stats.requested, icon: '📨' },
            { label: 'Chats Completed', value: stats.completed, icon: '✅' },
            { label: 'Firms Explored', value: stats.firmsExplored, icon: '🏢' },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 * i }}
              className="bg-white rounded-xl p-5 shadow-card"
            >
              <div className="text-2xl mb-2">{stat.icon}</div>
              <div className="font-serif text-3xl text-navy font-semibold">{stat.value}</div>
              <div className="text-navy/50 text-sm">{stat.label}</div>
            </motion.div>
          ))}
        </div>

        {/* Profile completeness */}
        {completeness.percent < 100 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-xl p-5 shadow-card mb-8"
          >
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="font-semibold text-navy">Profile Completeness</h3>
                <p className="text-sm text-navy/50">A complete profile gets more accepted requests</p>
              </div>
              <span className="font-serif text-2xl text-gold font-semibold">{completeness.percent}%</span>
            </div>
            <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden mb-4">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${completeness.percent}%` }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
                className="h-full bg-gold rounded-full"
              />
            </div>
            {completeness.nudges.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {completeness.nudges.slice(0, 2).map(nudge => (
                  <Link
                    key={nudge}
                    href="/profile"
                    className="text-xs text-gold-dark bg-gold/10 px-3 py-1.5 rounded-full border border-gold/30 hover:bg-gold/20 transition-colors"
                  >
                    💡 {nudge}
                  </Link>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {/* Recommended employees */}
        {recommended.length > 0 && (
          <section className="mb-10">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="font-serif text-2xl text-navy">Recommended For You</h2>
                <p className="text-navy/50 text-sm">Based on your school, groups, and interests</p>
              </div>
              <Link href="/firms" className="text-gold font-medium text-sm hover:text-gold-dark transition-colors">
                Browse all →
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {recommended.map((emp, i) => (
                <motion.button
                  key={emp.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 * i }}
                  onClick={() => setSelectedEmployee(emp)}
                  className="bg-white rounded-xl p-4 shadow-card hover:shadow-card-hover hover:-translate-y-1 transition-all duration-300 text-left group"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div className="relative w-10 h-10 rounded-xl overflow-hidden flex-shrink-0">
                      {emp.photoUrl ? (
                        <Image src={emp.photoUrl} alt={emp.name} fill className="object-cover" unoptimized />
                      ) : (
                        <div className="w-full h-full bg-gold/20 flex items-center justify-center text-gold font-bold">
                          {emp.name.charAt(0)}
                        </div>
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-navy text-sm truncate group-hover:text-gold transition-colors">{emp.name}</p>
                      <p className="text-navy/50 text-xs truncate">{emp.role}</p>
                    </div>
                  </div>
                  <p className="text-xs text-navy/60 font-medium">{emp.firm.name}</p>
                  {emp.sharedGroups?.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {emp.sharedGroups.slice(0, 1).map((g: string) => (
                        <span key={g} className="tag-gold text-xs py-0.5">{g}</span>
                      ))}
                    </div>
                  )}
                  {emp.sameSchool && emp.sharedGroups?.length === 0 && (
                    <span className="text-xs text-blue-600 mt-2 inline-block">🎓 Same school</span>
                  )}
                </motion.button>
              ))}
            </div>
          </section>
        )}

        {/* Kanban board */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="font-serif text-2xl text-navy">Coffee Chat Tracker</h2>
              <p className="text-navy/50 text-sm">Track all your outreach in one place</p>
            </div>
          </div>

          {requests.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-2xl border-2 border-dashed border-gray-200">
              <div className="text-5xl mb-4">☕</div>
              <h3 className="font-serif text-xl text-navy mb-2">No chats yet</h3>
              <p className="text-navy/50 mb-6">Browse firms to find professionals and request your first coffee chat.</p>
              <Link href="/firms" className="btn-gold inline-block">
                Browse Firms →
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {KANBAN_COLS.map(col => {
                const colRequests = requests.filter(r => r.status === col.key)
                return (
                  <div key={col.key} className="kanban-col">
                    <div className="flex items-center gap-2 mb-3">
                      <span className={`tag text-xs ${col.color}`}>{col.label}</span>
                      <span className="text-xs text-navy/40 font-medium">{colRequests.length}</span>
                    </div>
                    <div className="space-y-3">
                      {colRequests.map(req => (
                        <motion.div
                          key={req.id}
                          layout
                          className="bg-white rounded-xl p-4 shadow-card"
                        >
                          <div className="flex items-start gap-3 mb-2">
                            <div className="relative w-9 h-9 rounded-lg overflow-hidden flex-shrink-0">
                              {req.employee.photoUrl ? (
                                <Image src={req.employee.photoUrl} alt={req.employee.name} fill className="object-cover" unoptimized />
                              ) : (
                                <div className="w-full h-full bg-gold/20 flex items-center justify-center text-gold text-sm font-bold">
                                  {req.employee.name.charAt(0)}
                                </div>
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-semibold text-navy text-sm truncate">{req.employee.name}</p>
                              <p className="text-navy/50 text-xs">{req.employee.firm.name}</p>
                            </div>
                          </div>
                          <p className="text-xs text-navy/40 mb-3">{formatDate(req.createdAt)}</p>

                          {STATUS_NEXT[req.status] && (
                            <button
                              onClick={() => updateStatus(req.id, STATUS_NEXT[req.status])}
                              disabled={updatingId === req.id}
                              className="w-full text-xs py-1.5 px-3 rounded-lg border border-gray-200 text-navy/60 hover:border-gold hover:text-gold transition-colors disabled:opacity-50"
                            >
                              {updatingId === req.id ? '...' : `Mark as ${STATUS_NEXT[req.status].toLowerCase()} →`}
                            </button>
                          )}
                        </motion.div>
                      ))}
                      {colRequests.length === 0 && (
                        <div className="text-center py-8 text-navy/20 text-sm border-2 border-dashed border-gray-100 rounded-xl">
                          Empty
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </section>
      </div>

      <AnimatePresence>
        {selectedEmployee && (
          <EmployeeModal
            key={selectedEmployee.id}
            employee={selectedEmployee}
            onClose={() => setSelectedEmployee(null)}
          />
        )}
      </AnimatePresence>
    </>
  )
}
