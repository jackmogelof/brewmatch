'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Image from 'next/image'
import { useSession } from 'next-auth/react'
import CoffeeChatModal from './CoffeeChatModal'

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

interface EmployeeModalProps {
  employee: Employee
  onClose: () => void
}

export default function EmployeeModal({ employee, onClose }: EmployeeModalProps) {
  const { data: session } = useSession()
  const [showChatModal, setShowChatModal] = useState(false)
  const [requestSent, setRequestSent] = useState(false)

  const isStudent = session?.user?.role === 'STUDENT'

  return (
    <>
      <AnimatePresence>
        {!showChatModal && (
          <div className="fixed inset-0 z-50 flex">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-navy/40 backdrop-blur-sm"
              onClick={onClose}
            />

            {/* Slide-in panel */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 30 }}
              className="relative ml-auto w-full max-w-lg bg-white h-full overflow-y-auto shadow-2xl"
            >
              {/* Close button */}
              <button
                onClick={onClose}
                className="absolute top-4 right-4 z-10 p-2 rounded-full bg-white/80 hover:bg-gray-100 text-gray-500 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>

              {/* Header */}
              <div className="bg-navy p-8 pb-6">
                <div className="flex items-end gap-5">
                  <div className="relative w-20 h-20 rounded-2xl overflow-hidden ring-3 ring-gold/40 flex-shrink-0">
                    {employee.photoUrl ? (
                      <Image
                        src={employee.photoUrl}
                        alt={employee.name}
                        fill
                        className="object-cover"
                        unoptimized={employee.photoUrl.startsWith('https://ui-avatars')}
                      />
                    ) : (
                      <div className="w-full h-full bg-gold/20 flex items-center justify-center text-gold text-2xl font-bold">
                        {employee.name.charAt(0)}
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <h2 className="font-serif text-2xl text-cream mb-0.5">{employee.name}</h2>
                    <p className="text-gold text-sm font-medium">{employee.role}</p>
                    <p className="text-cream/60 text-sm">{employee.firm.name} · {employee.division}</p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 mt-5">
                  {employee.openToChats ? (
                    <span className="flex items-center gap-1.5 text-xs text-green-400 bg-green-400/10 px-3 py-1 rounded-full border border-green-400/20">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                      Open to chats
                    </span>
                  ) : (
                    <span className="text-xs text-cream/40 bg-white/10 px-3 py-1 rounded-full">Paused</span>
                  )}
                  {employee.chatsCompleted > 0 && (
                    <span className="text-xs text-cream/60 bg-white/10 px-3 py-1 rounded-full">
                      {employee.chatsCompleted} chats completed
                    </span>
                  )}
                  {employee.fromSameSchool && (
                    <span className="text-xs text-gold bg-gold/10 px-3 py-1 rounded-full border border-gold/20">
                      🎓 {employee.university}
                    </span>
                  )}
                </div>
              </div>

              {/* Body */}
              <div className="p-6 space-y-6">
                {/* Shared groups — most prominent */}
                {employee.sharedGroups.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-gold/5 border border-gold/30 rounded-xl p-4"
                  >
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-xl">🤝</span>
                      <h3 className="font-semibold text-navy text-sm">You share something in common!</h3>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {employee.sharedGroups.map(g => (
                        <span key={g} className="tag-gold text-xs">
                          {g}
                        </span>
                      ))}
                    </div>
                    <p className="text-xs text-navy/50 mt-3">
                      Mention this in your outreach — shared background dramatically increases response rates.
                    </p>
                  </motion.div>
                )}

                {/* School match banner (no shared groups) */}
                {!employee.sharedGroups.length && employee.fromSameSchool && (
                  <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                    <p className="text-sm text-blue-700">
                      🎓 <strong>{employee.name.split(' ')[0]}</strong> attended your university — mention it in your message!
                    </p>
                  </div>
                )}

                {/* Bio */}
                {employee.bio && (
                  <div>
                    <h3 className="text-sm font-semibold text-navy/50 uppercase tracking-wide mb-2">About</h3>
                    <p className="text-navy/80 text-sm leading-relaxed">{employee.bio}</p>
                  </div>
                )}

                {/* What they can speak to */}
                {employee.speakTo.length > 0 && (
                  <div>
                    <h3 className="text-sm font-semibold text-navy/50 uppercase tracking-wide mb-3">Can speak to</h3>
                    <div className="flex flex-wrap gap-2">
                      {employee.speakTo.map(s => (
                        <span key={s} className="tag-navy text-xs">{s}</span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Background / university */}
                <div>
                  <h3 className="text-sm font-semibold text-navy/50 uppercase tracking-wide mb-3">Background</h3>
                  <div className="space-y-2">
                    <div className="flex items-center gap-3 text-sm">
                      <span className="text-lg">🎓</span>
                      <div>
                        <div className="text-navy font-medium">{employee.university}</div>
                        <div className="text-navy/50 text-xs">Undergraduate</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                      <span className="text-lg">💼</span>
                      <div>
                        <div className="text-navy font-medium">{employee.role} @ {employee.firm.name}</div>
                        <div className="text-navy/50 text-xs">{employee.division}</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* All groups */}
                {employee.groups.length > 0 && (
                  <div>
                    <h3 className="text-sm font-semibold text-navy/50 uppercase tracking-wide mb-3">Groups & Affiliations</h3>
                    <div className="flex flex-wrap gap-2">
                      {employee.groups.map(g => (
                        <span
                          key={g}
                          className={employee.sharedGroups.includes(g) ? 'tag-gold text-xs' : 'tag-cream text-xs'}
                        >
                          {g}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* LinkedIn */}
                {employee.linkedIn && (
                  <a
                    href={employee.linkedIn}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-sm text-navy/60 hover:text-navy transition-colors"
                  >
                    <span className="text-lg">🔗</span>
                    View LinkedIn Profile
                  </a>
                )}
              </div>

              {/* CTA */}
              {isStudent && (
                <div className="sticky bottom-0 bg-white border-t border-gray-100 p-5">
                  {requestSent ? (
                    <div className="flex items-center justify-center gap-2 py-3 text-green-600 font-medium">
                      <span>✓</span> Request sent! Check your dashboard for updates.
                    </div>
                  ) : employee.openToChats ? (
                    <button
                      onClick={() => setShowChatModal(true)}
                      className="btn-gold w-full text-center flex items-center justify-center gap-2"
                    >
                      <span>☕</span>
                      Request Coffee Chat with {employee.name.split(' ')[0]}
                    </button>
                  ) : (
                    <div className="text-center py-3 text-navy/50 text-sm">
                      {employee.name.split(' ')[0]} is not currently accepting new chat requests.
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Coffee chat modal layer */}
      <AnimatePresence>
        {showChatModal && (
          <CoffeeChatModal
            employee={employee}
            onClose={() => setShowChatModal(false)}
            onSuccess={() => {
              setShowChatModal(false)
              setRequestSent(true)
            }}
          />
        )}
      </AnimatePresence>
    </>
  )
}
