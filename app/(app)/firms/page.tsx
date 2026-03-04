'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { SkeletonCard } from '@/components/ui/SkeletonCard'

interface Firm {
  id: string
  name: string
  type: string
  description: string
  _count: { employees: number }
  employees: Array<{ division: string }>
  divisions: string[]
}

const FIRM_TYPES = ['All', 'Bulge Bracket', 'Elite Boutique', 'Big 3 Consulting', 'Middle Market']

const FIRM_LOGOS: Record<string, string> = {
  'Goldman Sachs': 'GS',
  'Morgan Stanley': 'MS',
  'JP Morgan': 'JPM',
  'Blackstone': 'BX',
  'KKR': 'KKR',
  'McKinsey & Company': 'McK',
  'BCG': 'BCG',
  'Bain & Company': 'Bain',
  'Lazard': 'LAZ',
  'Evercore': 'EVR',
}

const TYPE_COLORS: Record<string, string> = {
  'Bulge Bracket': 'bg-blue-100 text-blue-700',
  'Elite Boutique': 'bg-purple-100 text-purple-700',
  'Big 3 Consulting': 'bg-emerald-100 text-emerald-700',
  'Middle Market': 'bg-orange-100 text-orange-700',
}

export default function FirmsPage() {
  const [firms, setFirms] = useState<Firm[]>([])
  const [loading, setLoading] = useState(true)
  const [typeFilter, setTypeFilter] = useState('All')
  const [search, setSearch] = useState('')

  useEffect(() => {
    fetch('/api/firms')
      .then(r => r.json())
      .then(data => { setFirms(data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  const filtered = firms.filter(f => {
    const matchType = typeFilter === 'All' || f.type === typeFilter
    const matchSearch = f.name.toLowerCase().includes(search.toLowerCase())
    return matchType && matchSearch
  })

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-10"
      >
        <h1 className="font-serif text-4xl text-navy mb-3">Browse Firms</h1>
        <p className="text-navy/60 text-lg">
          Explore firms and connect with employees who attended your school or share your interests.
        </p>
      </motion.div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <div className="flex-1 relative">
          <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search firms..."
            className="input-field pl-11"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {FIRM_TYPES.map(type => (
            <button
              key={type}
              onClick={() => setTypeFilter(type)}
              className={`px-4 py-2 rounded-full text-sm font-medium border transition-all ${
                typeFilter === type
                  ? 'bg-navy text-cream border-navy'
                  : 'bg-white text-navy/70 border-gray-200 hover:border-navy/30'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* Firms grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 9 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-5xl mb-4">🏢</div>
          <h3 className="font-serif text-xl text-navy mb-2">No firms match your search</h3>
          <p className="text-navy/50">Try adjusting your filters</p>
        </div>
      ) : (
        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ staggerChildren: 0.05 }}
        >
          {filtered.map((firm, i) => {
            const divisions = firm.employees?.map(e => e.division).filter((d, idx, arr) => arr.indexOf(d) === idx) || []
            return (
              <motion.div
                key={firm.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Link href={`/firms/${firm.id}`} className="block group">
                  <div className="bg-white rounded-xl p-6 shadow-card group-hover:shadow-card-hover group-hover:-translate-y-1 transition-all duration-300">
                    {/* Logo */}
                    <div className="flex items-start justify-between mb-5">
                      <div className="w-14 h-14 rounded-xl bg-navy flex items-center justify-center">
                        <span className="text-gold font-bold text-sm tracking-tight">
                          {FIRM_LOGOS[firm.name] || firm.name.slice(0, 3).toUpperCase()}
                        </span>
                      </div>
                      <span className={`tag text-xs ${TYPE_COLORS[firm.type] || 'bg-gray-100 text-gray-600'}`}>
                        {firm.type}
                      </span>
                    </div>

                    {/* Firm name */}
                    <h3 className="font-serif text-xl text-navy mb-1 group-hover:text-gold transition-colors">
                      {firm.name}
                    </h3>
                    <p className="text-navy/60 text-sm mb-4 line-clamp-2">{firm.description}</p>

                    {/* Stats */}
                    <div className="flex items-center gap-4 mb-4 text-sm text-navy/50">
                      <span className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-green-400" />
                        {firm._count?.employees || 0} employees
                      </span>
                    </div>

                    {/* Divisions */}
                    {divisions.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {divisions.slice(0, 3).map(d => (
                          <span key={d} className="tag-cream text-xs py-0.5">{d}</span>
                        ))}
                        {divisions.length > 3 && (
                          <span className="tag-cream text-xs py-0.5">+{divisions.length - 3}</span>
                        )}
                      </div>
                    )}

                    <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between">
                      <span className="text-xs text-navy/40">Click to explore</span>
                      <span className="text-gold text-sm font-medium group-hover:translate-x-1 transition-transform inline-block">→</span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            )
          })}
        </motion.div>
      )}
    </div>
  )
}
