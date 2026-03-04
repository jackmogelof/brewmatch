'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'
import MultiSelect from '@/components/ui/MultiSelect'
import TagInput from '@/components/ui/TagInput'

const SPEAK_TO = [
  'Recruiting Process', 'Day in the Life', 'Career Pivots',
  'Technical Prep', 'Culture & Fit', 'Networking Tips', 'Industry Overview',
]

const GROUPS_SUGGESTIONS = [
  'Finance Club', 'Investment Banking Club', 'Alpha Kappa Psi', 'Delta Sigma Pi',
  'Varsity Rowing', 'Student Government', 'Diversity in Finance', 'Women in Business',
  'Consulting Club', 'Rugby Team', 'Case Competition Team', 'Economics Club',
]

const STEPS = ['Groups & Background', 'About You', 'Availability']

export default function EmployeeOnboarding() {
  const router = useRouter()
  const [step, setStep] = useState(0)
  const [loading, setLoading] = useState(false)

  const [data, setData] = useState({
    groups: [] as string[],
    bio: '',
    openToChats: true,
    speakTo: [] as string[],
  })

  const handleSubmit = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      if (!res.ok) throw new Error('Failed to save profile')

      toast.success('Profile ready! Students can now find you.')
      router.push('/dashboard')
    } catch {
      toast.error('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-cream flex">
      {/* Side progress */}
      <div className="hidden md:flex w-72 bg-navy flex-col p-8">
        <div className="flex items-center gap-2 mb-12">
          <div className="w-8 h-8 rounded-lg bg-gold flex items-center justify-center text-navy text-lg">☕</div>
          <span className="font-serif text-xl text-cream">Brew<span className="text-gold">Match</span></span>
        </div>

        <div className="flex-1">
          <h2 className="font-serif text-2xl text-cream mb-2">Set up your profile</h2>
          <p className="text-cream/50 text-sm mb-8">Help students understand your background and how you can help them.</p>

          <div className="space-y-4">
            {STEPS.map((s, i) => (
              <div key={i} className={`flex items-center gap-3 ${i <= step ? 'text-gold' : 'text-cream/30'}`}>
                <div className={`w-7 h-7 rounded-full border-2 flex items-center justify-center text-xs font-bold transition-all ${
                  i < step ? 'bg-gold border-gold text-navy' :
                  i === step ? 'border-gold text-gold' :
                  'border-white/20 text-white/20'
                }`}>
                  {i < step ? '✓' : i + 1}
                </div>
                <span className="text-sm font-medium">{s}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-gold/10 rounded-xl p-4 border border-gold/20">
          <p className="text-cream/60 text-xs leading-relaxed">
            <strong className="text-gold">Why this matters:</strong> Students can only request chats with employees who are open to them. Your groups help us match you with students who share your background.
          </p>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-2xl">
          <div className="md:hidden mb-6">
            <div className="flex gap-2 mb-4">
              {STEPS.map((_, i) => (
                <div key={i} className={`h-1.5 flex-1 rounded-full transition-all ${i <= step ? 'bg-gold' : 'bg-gray-200'}`} />
              ))}
            </div>
          </div>

          <AnimatePresence mode="wait">
            {step === 0 && (
              <motion.div key="step0" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
                <h1 className="font-serif text-3xl text-navy mb-2">Your groups & affiliations</h1>
                <p className="text-navy/60 mb-8">
                  When students share a group with you, we'll highlight it prominently — it's one of the strongest signals for a successful chat.
                </p>
                <TagInput
                  tags={data.groups}
                  onChange={groups => setData({ ...data, groups })}
                  placeholder="Finance Club, Varsity Rowing, Alpha Kappa Psi..."
                  suggestions={GROUPS_SUGGESTIONS}
                />
                <p className="text-sm text-navy/40 mt-3">
                  {data.groups.length === 0
                    ? 'Add clubs, sports teams, Greek orgs, or any other groups from your college days'
                    : `${data.groups.length} group${data.groups.length > 1 ? 's' : ''} added`}
                </p>
              </motion.div>
            )}

            {step === 1 && (
              <motion.div key="step1" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} className="space-y-6">
                <div>
                  <h1 className="font-serif text-3xl text-navy mb-2">About you</h1>
                  <p className="text-navy/60 mb-8">Students will see this when viewing your profile.</p>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-navy mb-2">Short Bio</label>
                  <textarea
                    value={data.bio}
                    onChange={e => setData({ ...data, bio: e.target.value })}
                    placeholder="VP in Goldman IBD focusing on TMT M&A. Harvard and HBS alum. I love helping students navigate the recruiting process — I was in your shoes 6 years ago..."
                    className="input-field min-h-[120px] resize-none"
                    rows={4}
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-navy mb-3">What can you speak to?</label>
                  <MultiSelect
                    options={SPEAK_TO}
                    selected={data.speakTo}
                    onChange={speakTo => setData({ ...data, speakTo })}
                  />
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div key="step2" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
                <h1 className="font-serif text-3xl text-navy mb-2">Set your availability</h1>
                <p className="text-navy/60 mb-10">You can change this anytime from your dashboard.</p>

                <div className="space-y-4">
                  <button
                    type="button"
                    onClick={() => setData({ ...data, openToChats: true })}
                    className={`w-full p-6 rounded-xl border-2 text-left transition-all ${
                      data.openToChats ? 'border-gold bg-gold/5 shadow-gold' : 'border-gray-200 bg-white hover:border-gold/30'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                        data.openToChats ? 'border-gold bg-gold' : 'border-gray-300'
                      }`}>
                        {data.openToChats && <div className="w-2 h-2 rounded-full bg-white" />}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-navy">Open to coffee chats</span>
                          <span className="w-2.5 h-2.5 rounded-full bg-green-400 animate-pulse" />
                        </div>
                        <p className="text-sm text-navy/50 mt-1">Students can see your profile and request chats</p>
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setData({ ...data, openToChats: false })}
                    className={`w-full p-6 rounded-xl border-2 text-left transition-all ${
                      !data.openToChats ? 'border-navy bg-navy/5' : 'border-gray-200 bg-white hover:border-navy/30'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                        !data.openToChats ? 'border-navy bg-navy' : 'border-gray-300'
                      }`}>
                        {!data.openToChats && <div className="w-2 h-2 rounded-full bg-white" />}
                      </div>
                      <div>
                        <span className="font-semibold text-navy">Paused for now</span>
                        <p className="text-sm text-navy/50 mt-1">Your profile is hidden — you won't receive new requests</p>
                      </div>
                    </div>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Navigation */}
          <div className="flex items-center justify-between mt-10">
            <button
              onClick={() => step > 0 ? setStep(step - 1) : router.push('/dashboard')}
              className="text-navy/50 hover:text-navy text-sm font-medium transition-colors"
            >
              {step === 0 ? 'Skip for now →' : '← Back'}
            </button>

            {step < STEPS.length - 1 ? (
              <button onClick={() => setStep(step + 1)} className="btn-gold">Continue →</button>
            ) : (
              <button onClick={handleSubmit} disabled={loading} className="btn-gold disabled:opacity-60">
                {loading ? 'Saving...' : 'Go to Dashboard →'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
