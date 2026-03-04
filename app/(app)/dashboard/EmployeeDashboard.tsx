'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'
import { formatDate } from '@/lib/utils'
import { SkeletonCard } from '@/components/ui/SkeletonCard'
import Link from 'next/link'

interface StudentRequest {
  id: string
  status: string
  composedMessage: string
  createdAt: string
  student: {
    id: string
    name: string
    university: string
    gradYear: number
    major: string
    gpa: string | null
    resumeUrl: string | null
    interests: string[]
    groups: string[]
    bio: string | null
  }
}

interface DashboardData {
  profile: {
    name: string
    openToChats: boolean
    groups: string[]
    speakTo: string[]
    firm: { name: string; type: string }
    role: string
  }
  requests: StudentRequest[]
  stats: { pending: number; accepted: number; completed: number }
}

const STATUS_COLORS: Record<string, string> = {
  PENDING: 'bg-amber-100 text-amber-700',
  ACCEPTED: 'bg-blue-100 text-blue-700',
  DECLINED: 'bg-red-100 text-red-600',
  SCHEDULED: 'bg-purple-100 text-purple-700',
  COMPLETED: 'bg-green-100 text-green-700',
}

export default function EmployeeDashboard() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  const [availabilityLoading, setAvailabilityLoading] = useState(false)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [filter, setFilter] = useState('PENDING')

  const fetchData = () => {
    fetch('/api/dashboard')
      .then(r => r.json())
      .then(d => { setData(d); setLoading(false) })
      .catch(() => setLoading(false))
  }

  useEffect(() => { fetchData() }, [])

  const handleStatus = async (id: string, status: string) => {
    setUpdatingId(id)
    try {
      const res = await fetch(`/api/requests/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })
      if (!res.ok) throw new Error()
      toast.success(status === 'ACCEPTED' ? '✅ Request accepted!' : '❌ Request declined')
      fetchData()
    } catch {
      toast.error('Failed to update request')
    } finally {
      setUpdatingId(null)
    }
  }

  const toggleAvailability = async () => {
    if (!data) return
    setAvailabilityLoading(true)
    try {
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ openToChats: !data.profile.openToChats }),
      })
      if (!res.ok) throw new Error()
      toast.success(data.profile.openToChats ? 'Availability paused' : 'Now open to chat requests!')
      fetchData()
    } catch {
      toast.error('Failed to update availability')
    } finally {
      setAvailabilityLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="h-8 skeleton w-64 rounded-full mb-8" />
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[1, 2, 3].map(i => <SkeletonCard key={i} />)}
        </div>
      </div>
    )
  }

  if (!data) return null

  const { profile, requests, stats } = data
  const filtered = requests.filter(r => filter === 'ALL' || r.status === filter)

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-serif text-3xl text-navy">Welcome back, {profile.name.split(' ')[0]}</h1>
          <p className="text-navy/50 mt-1">{profile.role} · {profile.firm?.name}</p>
        </div>

        {/* Availability toggle */}
        <button
          onClick={toggleAvailability}
          disabled={availabilityLoading}
          className={`flex items-center gap-3 px-5 py-3 rounded-xl border-2 transition-all font-medium text-sm ${
            profile.openToChats
              ? 'border-green-300 bg-green-50 text-green-700 hover:bg-green-100'
              : 'border-gray-200 bg-white text-navy/60 hover:border-navy/30'
          }`}
        >
          <div className={`w-10 h-5 rounded-full relative transition-colors ${profile.openToChats ? 'bg-green-400' : 'bg-gray-300'}`}>
            <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${profile.openToChats ? 'translate-x-5' : 'translate-x-0.5'}`} />
          </div>
          {profile.openToChats ? 'Open to chats' : 'Availability paused'}
        </button>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { label: 'Pending', value: stats.pending, icon: '📨', color: 'text-amber-600' },
          { label: 'Accepted', value: stats.accepted, icon: '✅', color: 'text-blue-600' },
          { label: 'Completed', value: stats.completed, icon: '🏆', color: 'text-green-600' },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 * i }}
            className="bg-white rounded-xl p-5 shadow-card"
          >
            <div className="text-2xl mb-2">{stat.icon}</div>
            <div className={`font-serif text-3xl font-semibold ${stat.color}`}>{stat.value}</div>
            <div className="text-navy/50 text-sm">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Request inbox */}
      <section>
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-serif text-2xl text-navy">Chat Requests</h2>
          <Link href="/profile" className="text-sm text-gold font-medium hover:text-gold-dark transition-colors">
            Edit Profile →
          </Link>
        </div>

        {/* Filter tabs */}
        <div className="flex gap-2 flex-wrap mb-6">
          {['PENDING', 'ACCEPTED', 'SCHEDULED', 'COMPLETED', 'DECLINED', 'ALL'].map(s => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all border ${
                filter === s ? 'bg-navy text-cream border-navy' : 'bg-white text-navy/60 border-gray-200 hover:border-navy/30'
              }`}
            >
              {s === 'ALL' ? 'All' : s.charAt(0) + s.slice(1).toLowerCase()}
              {s === 'PENDING' && stats.pending > 0 && (
                <span className="ml-1.5 bg-amber-400 text-navy text-xs rounded-full px-1.5 py-0.5 font-bold">{stats.pending}</span>
              )}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border-2 border-dashed border-gray-200">
            <div className="text-5xl mb-4">📭</div>
            <h3 className="font-serif text-xl text-navy mb-2">
              {filter === 'PENDING' ? 'No pending requests' : `No ${filter.toLowerCase()} requests`}
            </h3>
            <p className="text-navy/50">
              {filter === 'PENDING' ? 'You\'re all caught up! Students will find you when they browse firms.' : ''}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((req, i) => (
              <motion.div
                key={req.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.04 * i }}
                className="bg-white rounded-2xl shadow-card overflow-hidden"
              >
                <div className="p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-4 flex-1">
                      {/* Avatar */}
                      <div className="w-12 h-12 rounded-xl bg-gold/20 flex items-center justify-center text-gold text-lg font-bold flex-shrink-0">
                        {req.student.name.charAt(0)}
                      </div>

                      {/* Student info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 flex-wrap">
                          <h3 className="font-semibold text-navy">{req.student.name}</h3>
                          <span className={`tag text-xs ${STATUS_COLORS[req.status] || 'bg-gray-100 text-gray-600'}`}>
                            {req.status.charAt(0) + req.status.slice(1).toLowerCase()}
                          </span>
                        </div>
                        <p className="text-navy/60 text-sm">
                          {req.student.university} · Class of {req.student.gradYear} · {req.student.major}
                          {req.student.gpa && ` · ${req.student.gpa} GPA`}
                        </p>
                        <p className="text-navy/40 text-xs mt-1">Requested {formatDate(req.createdAt)}</p>

                        {/* Groups */}
                        {req.student.groups.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mt-2">
                            {req.student.groups.map((g: string) => (
                              <span key={g} className="tag-cream text-xs py-0.5">{g}</span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col items-end gap-2 flex-shrink-0">
                      {req.student.resumeUrl && (
                        <a
                          href={req.student.resumeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-gold flex items-center gap-1 hover:text-gold-dark transition-colors"
                        >
                          📄 Resume
                        </a>
                      )}
                      <button
                        onClick={() => setExpandedId(expandedId === req.id ? null : req.id)}
                        className="text-xs text-navy/50 hover:text-navy transition-colors"
                      >
                        {expandedId === req.id ? 'Hide message ↑' : 'View message ↓'}
                      </button>
                    </div>
                  </div>

                  {/* Expanded message */}
                  <AnimatePresence>
                    {expandedId === req.id && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="mt-4 bg-cream rounded-xl p-4 border border-cream-300">
                          <p className="text-xs text-navy/40 mb-2 uppercase tracking-wide font-medium">Their message</p>
                          <pre className="text-sm text-navy/80 whitespace-pre-wrap font-sans leading-relaxed">
                            {req.composedMessage}
                          </pre>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Accept/Decline buttons */}
                  {req.status === 'PENDING' && (
                    <div className="flex gap-3 mt-4 pt-4 border-t border-gray-100">
                      <button
                        onClick={() => handleStatus(req.id, 'ACCEPTED')}
                        disabled={updatingId === req.id}
                        className="flex-1 bg-green-50 hover:bg-green-100 text-green-700 border border-green-200 font-semibold text-sm py-2 rounded-lg transition-colors disabled:opacity-50"
                      >
                        {updatingId === req.id ? '...' : '✓ Accept'}
                      </button>
                      <button
                        onClick={() => handleStatus(req.id, 'DECLINED')}
                        disabled={updatingId === req.id}
                        className="flex-1 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 font-semibold text-sm py-2 rounded-lg transition-colors disabled:opacity-50"
                      >
                        ✕ Decline
                      </button>
                    </div>
                  )}

                  {req.status === 'ACCEPTED' && (
                    <div className="mt-4 pt-4 border-t border-gray-100">
                      <button
                        onClick={() => handleStatus(req.id, 'COMPLETED')}
                        disabled={updatingId === req.id}
                        className="text-sm text-navy/60 hover:text-navy border border-gray-200 hover:border-navy/30 px-4 py-2 rounded-lg transition-colors"
                      >
                        Mark as Completed →
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
