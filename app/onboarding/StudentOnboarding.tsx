'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'
import MultiSelect from '@/components/ui/MultiSelect'
import TagInput from '@/components/ui/TagInput'

const INTERESTS = [
  'Investment Banking', 'Private Equity', 'Sales & Trading', 'Consulting',
  'Venture Capital', 'Asset Management', 'Equity Research', 'Corporate Finance',
  'Restructuring', 'Hedge Funds', 'Real Estate',
]

const GROUPS_SUGGESTIONS = [
  'Finance Club', 'Investment Banking Club', 'Alpha Kappa Psi', 'Delta Sigma Pi',
  'Varsity Rowing', 'Student Government', 'Diversity in Finance', 'Women in Business',
  'Consulting Club', 'Rugby Team', 'Case Competition Team', 'Economics Club',
  'Student Investment Fund', 'Pre-Law Society',
]

const STEPS = ['Interests', 'Groups & Activities', 'About You']

export default function StudentOnboarding() {
  const router = useRouter()
  const [step, setStep] = useState(0)
  const [loading, setLoading] = useState(false)
  const [resumeFile, setResumeFile] = useState<File | null>(null)

  const [data, setData] = useState({
    interests: [] as string[],
    groups: [] as string[],
    bio: '',
    lookingFor: '',
    resumeUrl: '',
  })

  const canProceed = () => {
    if (step === 0) return data.interests.length > 0
    if (step === 1) return true
    return true
  }

  const handleSubmit = async () => {
    setLoading(true)
    try {
      let resumeUrl = data.resumeUrl
      if (resumeFile) {
        const fd = new FormData()
        fd.append('file', resumeFile)
        const r = await fetch('/api/upload', { method: 'POST', body: fd })
        const j = await r.json()
        resumeUrl = j.url || ''
      }

      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, resumeUrl }),
      })

      if (!res.ok) throw new Error('Failed to save profile')

      toast.success('Profile set up! Welcome to BrewMatch 🎉')
      router.push('/dashboard')
    } catch (e) {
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
          <p className="text-cream/50 text-sm mb-8">This helps us match you with the right employees.</p>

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

        <p className="text-cream/20 text-xs">Step {step + 1} of {STEPS.length}</p>
      </div>

      {/* Main content */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-2xl">
          {/* Mobile header */}
          <div className="md:hidden mb-6">
            <div className="flex gap-2 mb-4">
              {STEPS.map((_, i) => (
                <div key={i} className={`h-1.5 flex-1 rounded-full transition-all ${i <= step ? 'bg-gold' : 'bg-gray-200'}`} />
              ))}
            </div>
            <p className="text-sm text-navy/50">Step {step + 1} of {STEPS.length}</p>
          </div>

          <AnimatePresence mode="wait">
            {step === 0 && (
              <motion.div key="step0" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
                <h1 className="font-serif text-3xl text-navy mb-2">What are you interested in?</h1>
                <p className="text-navy/60 mb-8">Select all that apply. We'll use this to surface relevant employees for you.</p>
                <MultiSelect
                  options={INTERESTS}
                  selected={data.interests}
                  onChange={interests => setData({ ...data, interests })}
                />
                {data.interests.length === 0 && (
                  <p className="text-amber-600 text-sm mt-3">Select at least one interest to continue</p>
                )}
              </motion.div>
            )}

            {step === 1 && (
              <motion.div key="step1" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
                <h1 className="font-serif text-3xl text-navy mb-2">Your clubs & activities</h1>
                <p className="text-navy/60 mb-8">
                  These are used to find shared connections with employees — a powerful icebreaker.
                </p>
                <TagInput
                  tags={data.groups}
                  onChange={groups => setData({ ...data, groups })}
                  placeholder="Type a club name and press Enter..."
                  suggestions={GROUPS_SUGGESTIONS}
                />
                <p className="text-sm text-navy/40 mt-3">
                  {data.groups.length === 0
                    ? 'Skip this step or add some clubs — even one shared group unlocks powerful matches'
                    : `${data.groups.length} club${data.groups.length > 1 ? 's' : ''} added`}
                </p>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div key="step2" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} className="space-y-6">
                <div>
                  <h1 className="font-serif text-3xl text-navy mb-2">Tell us about yourself</h1>
                  <p className="text-navy/60 mb-8">Employees will see this when you request a chat.</p>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-navy mb-2">
                    About Me <span className="font-normal text-navy/50">(2–3 sentences)</span>
                  </label>
                  <textarea
                    value={data.bio}
                    onChange={e => setData({ ...data, bio: e.target.value })}
                    placeholder="I'm a junior at Duke studying Finance and Statistics. I'm passionate about data-driven investing and have been deeply involved in our Investment Banking Club. I'm looking to leverage my analytical skills in a bulge bracket summer analyst role..."
                    className="input-field min-h-[100px] resize-none"
                    rows={4}
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-navy mb-2">What are you looking for?</label>
                  <textarea
                    value={data.lookingFor}
                    onChange={e => setData({ ...data, lookingFor: e.target.value })}
                    placeholder="I'm exploring summer analyst roles at bulge bracket banks and elite boutiques, particularly in TMT or sponsors groups. I'd love to connect with anyone in M&A or coverage roles."
                    className="input-field min-h-[80px] resize-none"
                    rows={3}
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-navy mb-2">
                    Resume <span className="font-normal text-navy/50">(PDF)</span>
                  </label>
                  <input
                    type="file"
                    accept=".pdf"
                    onChange={e => setResumeFile(e.target.files?.[0] || null)}
                    className="hidden"
                    id="resume-onboarding"
                  />
                  <label
                    htmlFor="resume-onboarding"
                    className="flex items-center gap-3 px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-gold hover:bg-gold/5 transition-all"
                  >
                    <span className="text-2xl">📄</span>
                    <div>
                      <div className="text-sm font-medium text-navy">
                        {resumeFile ? resumeFile.name : 'Upload your resume'}
                      </div>
                      <div className="text-xs text-navy/40">PDF only, max 5MB</div>
                    </div>
                  </label>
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

            <div className="flex items-center gap-4">
              {step < STEPS.length - 1 ? (
                <button
                  onClick={() => setStep(step + 1)}
                  disabled={!canProceed()}
                  className="btn-gold disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Continue →
                </button>
              ) : (
                <button
                  onClick={handleSubmit}
                  disabled={loading}
                  className="btn-gold disabled:opacity-60"
                >
                  {loading ? 'Saving...' : 'Complete Profile →'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
