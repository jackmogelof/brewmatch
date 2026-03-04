'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import Image from 'next/image'
import { useSession } from 'next-auth/react'
import EmployeeModal from '@/components/modals/EmployeeModal'
import { SkeletonEmployeeCard } from '@/components/ui/SkeletonCard'
import Link from 'next/link'

interface Employee {
  id: string
  name: string
  role: string
  division: string
  university: string
  bio: string | null
  linkedIn: string | null
  photoUrl: string | null
  openToChats: boolean
  groups: string[]
  speakTo: string[]
  sharedGroups: string[]
  fromSameSchool: boolean
  chatsCompleted: number
  firm: { id: string; name: string; type: string }
}

interface FirmData {
  id: string
  name: string
  type: string
  description: string
  divisions: string[]
  employees: Employee[]
  studentGroups: string[]
  studentUniversity: string
}

const FIRM_LOGOS: Record<string, string> = {
  'Goldman Sachs': 'GS', 'Morgan Stanley': 'MS', 'JP Morgan': 'JPM',
  'Blackstone': 'BX', 'KKR': 'KKR', 'McKinsey & Company': 'McK',
  'BCG': 'BCG', 'Bain & Company': 'Bain', 'Lazard': 'LAZ', 'Evercore': 'EVR',
}

export default function FirmDetailPage() {
  const { firmId } = useParams<{ firmId: string }>()
  const { data: session } = useSession()
  const [firm, setFirm] = useState<FirmData | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null)
  const [divisionFilter, setDivisionFilter] = useState('All')
  const [openOnly, setOpenOnly] = useState(false)
  const [schoolFilter, setSchoolFilter] = useState(false)

  useEffect(() => {
    if (!firmId) return
    fetch(`/api/firms/${firmId}`)
      .then(r => r.json())
      .then(data => { setFirm(data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [firmId])

  const divisions = firm ? ['All', ...Array.from(new Set(firm.employees.map(e => e.division)))] : ['All']

  const filtered = (firm?.employees || []).filter(e => {
    if (divisionFilter !== 'All' && e.division !== divisionFilter) return false
    if (openOnly && !e.openToChats) return false
    if (schoolFilter && !e.fromSameSchool) return false
    return true
  })

  const sameSchoolEmployees = (firm?.employees || []).filter(e => e.fromSameSchool)

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="h-8 skeleton w-48 rounded-full mb-2" />
        <div className="h-5 skeleton w-80 rounded-full mb-8" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => <SkeletonEmployeeCard key={i} />)}
        </div>
      </div>
    )
  }

  if (!firm) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <p className="text-navy/50">Firm not found.</p>
        <Link href="/firms" className="text-gold font-medium mt-3 inline-block">← Back to firms</Link>
      </div>
    )
  }

  return (
    <>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Breadcrumb */}
        <Link href="/firms" className="text-sm text-navy/50 hover:text-navy transition-colors mb-6 inline-flex items-center gap-1">
          ← All Firms
        </Link>

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-start gap-6 mb-10 mt-4"
        >
          <div className="w-16 h-16 rounded-2xl bg-navy flex items-center justify-center flex-shrink-0">
            <span className="text-gold font-bold text-sm tracking-tight">
              {FIRM_LOGOS[firm.name] || firm.name.slice(0, 3)}
            </span>
          </div>
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="font-serif text-4xl text-navy">{firm.name}</h1>
              <span className="tag tag-navy text-xs">{firm.type}</span>
            </div>
            <p className="text-navy/60 mt-1 max-w-2xl">{firm.description}</p>
            <div className="flex flex-wrap gap-2 mt-3">
              {firm.divisions.map(d => (
                <span key={d} className="tag-cream text-xs">{d}</span>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Employees from your school */}
        {session?.user?.role === 'STUDENT' && sameSchoolEmployees.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mb-10"
          >
            <div className="flex items-center gap-3 mb-5">
              <span className="text-2xl">🎓</span>
              <div>
                <h2 className="font-serif text-2xl text-navy">From your school</h2>
                <p className="text-navy/50 text-sm">{sameSchoolEmployees.length} employee{sameSchoolEmployees.length > 1 ? 's' : ''} at {firm.name} attended {firm && sameSchoolEmployees[0]?.university}</p>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {sameSchoolEmployees.slice(0, 3).map(emp => (
                <EmployeeCard key={emp.id} employee={emp} onClick={() => setSelectedEmployee(emp)} />
              ))}
            </div>
          </motion.section>
        )}

        {/* All employees */}
        <section>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
            <h2 className="font-serif text-2xl text-navy">
              All Employees <span className="text-navy/40 text-lg font-sans font-normal">({filtered.length})</span>
            </h2>
            <div className="flex flex-wrap gap-2 items-center">
              <label className="flex items-center gap-2 text-sm text-navy/70 cursor-pointer">
                <input
                  type="checkbox"
                  checked={openOnly}
                  onChange={e => setOpenOnly(e.target.checked)}
                  className="rounded border-gray-300 text-gold focus:ring-gold"
                />
                Open to chats
              </label>
              {session?.user?.role === 'STUDENT' && (
                <label className="flex items-center gap-2 text-sm text-navy/70 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={schoolFilter}
                    onChange={e => setSchoolFilter(e.target.checked)}
                    className="rounded border-gray-300 text-gold focus:ring-gold"
                  />
                  My school only
                </label>
              )}
            </div>
          </div>

          {/* Division tabs */}
          <div className="flex gap-2 flex-wrap mb-6">
            {divisions.map(d => (
              <button
                key={d}
                onClick={() => setDivisionFilter(d)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all border ${
                  divisionFilter === d
                    ? 'bg-navy text-cream border-navy'
                    : 'bg-white text-navy/60 border-gray-200 hover:border-navy/30'
                }`}
              >
                {d}
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
              <div className="text-4xl mb-3">🔍</div>
              <h3 className="font-serif text-xl text-navy mb-2">No employees match your filters</h3>
              <button
                onClick={() => { setDivisionFilter('All'); setOpenOnly(false); setSchoolFilter(false) }}
                className="text-gold font-medium text-sm mt-1"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <motion.div
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
              layout
            >
              <AnimatePresence>
                {filtered.map(emp => (
                  <motion.div
                    key={emp.id}
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                  >
                    <EmployeeCard employee={emp} onClick={() => setSelectedEmployee(emp)} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </section>
      </div>

      {/* Employee modal */}
      <AnimatePresence>
        {selectedEmployee && (
          <EmployeeModal
            key={selectedEmployee.id}
            employee={{ ...selectedEmployee, firm }}
            onClose={() => setSelectedEmployee(null)}
          />
        )}
      </AnimatePresence>
    </>
  )
}

function EmployeeCard({ employee, onClick }: { employee: Employee; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="bg-white rounded-xl p-5 shadow-card hover:shadow-card-hover hover:-translate-y-1 transition-all duration-300 text-left w-full group"
    >
      <div className="flex items-start gap-3 mb-3">
        <div className="relative w-11 h-11 rounded-xl overflow-hidden flex-shrink-0">
          {employee.photoUrl ? (
            <Image
              src={employee.photoUrl}
              alt={employee.name}
              fill
              className="object-cover"
              unoptimized={employee.photoUrl.startsWith('https://ui-avatars')}
            />
          ) : (
            <div className="w-full h-full bg-gold/20 flex items-center justify-center text-gold text-lg font-bold">
              {employee.name.charAt(0)}
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-semibold text-navy text-sm group-hover:text-gold transition-colors truncate">
              {employee.name}
            </h3>
            {employee.openToChats && (
              <span className="w-2 h-2 rounded-full bg-green-400 flex-shrink-0 mt-1" />
            )}
          </div>
          <p className="text-navy/60 text-xs truncate">{employee.role}</p>
          <p className="text-navy/40 text-xs">{employee.university}</p>
        </div>
      </div>

      {/* Shared groups */}
      {employee.sharedGroups.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-3">
          {employee.sharedGroups.slice(0, 2).map(g => (
            <span key={g} className="tag-gold text-xs py-0.5">{g}</span>
          ))}
          {employee.sharedGroups.length > 2 && (
            <span className="tag-gold text-xs py-0.5">+{employee.sharedGroups.length - 2} more</span>
          )}
        </div>
      )}

      {employee.fromSameSchool && employee.sharedGroups.length === 0 && (
        <div className="mb-3">
          <span className="text-xs text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full">🎓 Same school</span>
        </div>
      )}

      {/* Speak to tags */}
      {employee.speakTo.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {employee.speakTo.slice(0, 2).map(s => (
            <span key={s} className="text-xs text-navy/40">{s}</span>
          ))}
          {employee.speakTo.length > 2 && <span className="text-xs text-navy/30">+{employee.speakTo.length - 2}</span>}
        </div>
      )}
    </button>
  )
}
