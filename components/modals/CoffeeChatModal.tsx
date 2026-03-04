'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'
import { composeMessage } from '@/lib/utils'

interface CoffeeChatModalProps {
  employee: {
    id: string
    name: string
    role: string
    firm: { name: string }
  }
  onClose: () => void
  onSuccess: () => void
}

export default function CoffeeChatModal({ employee, onClose, onSuccess }: CoffeeChatModalProps) {
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    whyConnect: '',
    hopeToLearn: '',
    backgroundNote: '',
  })

  const firstName = employee.name.split(' ')[0]
  const preview = composeMessage(employee.name, form.whyConnect, form.hopeToLearn, form.backgroundNote)
  const isStep1Valid = form.whyConnect.trim().length > 20

  const handleSend = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employeeId: employee.id,
          ...form,
          composedMessage: preview,
        }),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to send request')

      toast.success(`Coffee chat request sent to ${firstName}! ☕`)
      onSuccess()
    } catch (e: any) {
      toast.error(e.message || 'Failed to send request')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-navy/50 backdrop-blur-sm"
        onClick={onClose}
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto z-10"
      >
        {/* Header */}
        <div className="p-6 border-b border-gray-100 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-2xl">☕</span>
              <h2 className="font-serif text-xl text-navy">Request Coffee Chat</h2>
            </div>
            <p className="text-sm text-navy/50">
              with {employee.name} · {employee.role} at {employee.firm.name}
            </p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Step indicator */}
        <div className="px-6 pt-4 flex gap-2">
          {[1, 2].map(s => (
            <div key={s} className={`h-1 flex-1 rounded-full transition-all ${s <= step ? 'bg-gold' : 'bg-gray-200'}`} />
          ))}
        </div>

        <div className="p-6">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-5"
              >
                <div className="bg-gold/5 border border-gold/20 rounded-xl p-4">
                  <p className="text-sm text-navy/70 leading-relaxed">
                    <strong className="text-navy">Tip:</strong> Personalized outreach gets 3× more responses. Mention shared background, reference something specific about {firstName}'s career path, and be concise.
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-navy mb-1.5">
                    Why do you want to connect with {firstName} specifically?
                    <span className="text-xs font-normal text-navy/40 ml-1">(hint: shared background, career path)</span>
                  </label>
                  <textarea
                    value={form.whyConnect}
                    onChange={e => setForm({ ...form, whyConnect: e.target.value })}
                    placeholder={`Hi ${firstName}, I noticed you attended [your school] and are now in [their role] at ${employee.firm.name}. As someone also pursuing a career in finance from [your school]...`}
                    className="input-field min-h-[100px] resize-none text-sm"
                    rows={4}
                  />
                  {form.whyConnect.length > 0 && form.whyConnect.length < 20 && (
                    <p className="text-amber-600 text-xs mt-1">Add a bit more context (at least 20 characters)</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-navy mb-1.5">
                    What do you hope to learn from this conversation?
                  </label>
                  <textarea
                    value={form.hopeToLearn}
                    onChange={e => setForm({ ...form, hopeToLearn: e.target.value })}
                    placeholder="I hope to learn about your day-to-day in the IB role, what the recruiting process looks like at your firm, and any advice you'd give to students breaking in..."
                    className="input-field min-h-[80px] resize-none text-sm"
                    rows={3}
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-navy mb-1.5">
                    One thing about your background you'd like them to know
                  </label>
                  <textarea
                    value={form.backgroundNote}
                    onChange={e => setForm({ ...form, backgroundNote: e.target.value })}
                    placeholder="I'm a junior at Duke with a 3.8 GPA, president of our Investment Banking Club, and I've completed a summer internship at a boutique advisory firm..."
                    className="input-field min-h-[80px] resize-none text-sm"
                    rows={3}
                  />
                </div>

                <div className="flex justify-between items-center pt-2">
                  <button onClick={onClose} className="text-navy/50 hover:text-navy text-sm">Cancel</button>
                  <button
                    onClick={() => setStep(2)}
                    disabled={!isStep1Valid}
                    className="btn-gold disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Preview Message →
                  </button>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-5"
              >
                <div>
                  <h3 className="font-semibold text-navy mb-1">Your composed message</h3>
                  <p className="text-sm text-navy/50 mb-4">This will be sent to {firstName} when you confirm.</p>

                  <div className="bg-cream rounded-xl p-5 border border-cream-300">
                    <pre className="text-sm text-navy/80 leading-relaxed whitespace-pre-wrap font-sans">
                      {preview}
                    </pre>
                    <div className="mt-3 pt-3 border-t border-cream-300 text-sm text-navy/60">
                      — via BrewMatch
                    </div>
                  </div>
                </div>

                <div className="bg-navy/5 rounded-lg p-4 text-sm text-navy/60">
                  <strong className="text-navy">What happens next:</strong> {firstName} will receive your message and can accept or decline. You'll see the status in your dashboard.
                </div>

                <div className="flex justify-between items-center pt-2">
                  <button onClick={() => setStep(1)} className="text-navy/50 hover:text-navy text-sm flex items-center gap-1">
                    ← Edit message
                  </button>
                  <button
                    onClick={handleSend}
                    disabled={loading}
                    className="btn-gold flex items-center gap-2 disabled:opacity-60"
                  >
                    {loading ? (
                      <>
                        <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                        Sending...
                      </>
                    ) : (
                      <>☕ Send Request</>
                    )}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  )
}
