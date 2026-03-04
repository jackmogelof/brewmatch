'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { redirect } from 'next/navigation'
import TagInput from '@/components/ui/TagInput'
import MultiSelect from '@/components/ui/MultiSelect'
import Image from 'next/image'

const INTERESTS = [
  'Investment Banking', 'Private Equity', 'Sales & Trading', 'Consulting',
  'Venture Capital', 'Asset Management', 'Equity Research', 'Corporate Finance',
  'Restructuring', 'Hedge Funds',
]

const SPEAK_TO = [
  'Recruiting Process', 'Day in the Life', 'Career Pivots',
  'Technical Prep', 'Culture & Fit', 'Networking Tips', 'Industry Overview',
]

const GROUPS_SUGGESTIONS = [
  'Finance Club', 'Investment Banking Club', 'Alpha Kappa Psi', 'Delta Sigma Pi',
  'Varsity Rowing', 'Student Government', 'Diversity in Finance', 'Women in Business',
  'Consulting Club', 'Rugby Team', 'Case Competition Team',
]

export default function ProfilePage() {
  const { data: session, status } = useSession()
  const [profile, setProfile] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [previewMode, setPreviewMode] = useState(false)
  const [resumeFile, setResumeFile] = useState<File | null>(null)

  useEffect(() => {
    fetch('/api/profile')
      .then(r => r.json())
      .then(d => { setProfile(d.profile); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  if (status === 'loading' || loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 flex justify-center">
        <div className="w-12 h-12 rounded-full border-4 border-gold border-t-transparent animate-spin" />
      </div>
    )
  }

  if (!session) { redirect('/login'); return null }

  const isStudent = session.user.role === 'STUDENT'

  const update = (key: string, value: any) => setProfile((p: any) => ({ ...p, [key]: value }))

  const handleSave = async () => {
    setSaving(true)
    try {
      let resumeUrl = profile.resumeUrl
      if (resumeFile) {
        const fd = new FormData()
        fd.append('file', resumeFile)
        const r = await fetch('/api/upload', { method: 'POST', body: fd })
        const j = await r.json()
        resumeUrl = j.url || resumeUrl
      }

      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...profile,
          resumeUrl,
          interests: isStudent ? (profile.interests || []) : undefined,
          groups: profile.groups || [],
          speakTo: !isStudent ? (profile.speakTo || []) : undefined,
        }),
      })

      if (!res.ok) throw new Error('Failed to save')
      toast.success('Profile saved!')
      if (resumeFile) setResumeFile(null)
    } catch {
      toast.error('Failed to save profile')
    } finally {
      setSaving(false)
    }
  }

  const interests = isStudent ? (Array.isArray(profile?.interests) ? profile.interests : JSON.parse(profile?.interests || '[]')) : []
  const groups = Array.isArray(profile?.groups) ? profile.groups : JSON.parse(profile?.groups || '[]')
  const speakTo = !isStudent ? (Array.isArray(profile?.speakTo) ? profile.speakTo : JSON.parse(profile?.speakTo || '[]')) : []

  if (!profile) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <p className="text-navy/50">Profile not found. Please complete onboarding.</p>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex items-start justify-between mb-8 gap-4">
        <div>
          <h1 className="font-serif text-3xl text-navy mb-1">My Profile</h1>
          <p className="text-navy/50 text-sm">
            {previewMode ? 'Preview how employees see your profile' : 'Manage your public profile and preferences'}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setPreviewMode(!previewMode)}
            className="text-sm text-navy/60 hover:text-navy border border-gray-200 hover:border-navy/30 px-4 py-2 rounded-lg transition-colors"
          >
            {previewMode ? '✏️ Edit' : '👁️ Preview'}
          </button>
          {!previewMode && (
            <button onClick={handleSave} disabled={saving} className="btn-gold text-sm py-2 disabled:opacity-60">
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          )}
        </div>
      </motion.div>

      {previewMode ? (
        <ProfilePreview profile={profile} isStudent={isStudent} interests={interests} groups={groups} speakTo={speakTo} />
      ) : (
        <div className="space-y-6">
          {/* Profile photo / name */}
          <div className="bg-white rounded-2xl p-6 shadow-card">
            <h2 className="font-semibold text-navy mb-5">Basic Info</h2>
            <div className="flex items-center gap-5 mb-6">
              <div className="relative w-16 h-16 rounded-2xl overflow-hidden ring-2 ring-gold/20">
                {!isStudent && profile.photoUrl ? (
                  <Image src={profile.photoUrl} alt={profile.name} fill className="object-cover" unoptimized />
                ) : (
                  <div className="w-full h-full bg-gold/20 flex items-center justify-center text-gold text-2xl font-bold">
                    {profile.name?.charAt(0) || '?'}
                  </div>
                )}
              </div>
              <div>
                <p className="font-semibold text-navy">{profile.name}</p>
                <p className="text-navy/50 text-sm">
                  {isStudent ? `${profile.university} · ${profile.major}` : `${profile.role} · ${profile.firm?.name || ''}`}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {!isStudent && (
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-navy mb-1.5">Profile Photo URL</label>
                  <input
                    value={profile.photoUrl || ''}
                    onChange={e => update('photoUrl', e.target.value)}
                    placeholder="https://..."
                    className="input-field"
                  />
                </div>
              )}
              <div className="col-span-2">
                <label className="block text-sm font-medium text-navy mb-1.5">LinkedIn URL</label>
                <input
                  value={profile.linkedIn || ''}
                  onChange={e => update('linkedIn', e.target.value)}
                  placeholder="https://linkedin.com/in/..."
                  className="input-field"
                />
              </div>
              {isStudent && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-navy mb-1.5">Major</label>
                    <input
                      value={profile.major || ''}
                      onChange={e => update('major', e.target.value)}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-navy mb-1.5">GPA</label>
                    <input
                      value={profile.gpa || ''}
                      onChange={e => update('gpa', e.target.value)}
                      placeholder="3.8"
                      className="input-field"
                    />
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Bio */}
          <div className="bg-white rounded-2xl p-6 shadow-card">
            <h2 className="font-semibold text-navy mb-4">About Me</h2>
            <textarea
              value={profile.bio || ''}
              onChange={e => update('bio', e.target.value)}
              placeholder="Write 2–3 sentences about yourself, your background, and what you're working toward..."
              className="input-field min-h-[100px] resize-none"
              rows={4}
            />
          </div>

          {/* Student-specific */}
          {isStudent && (
            <>
              <div className="bg-white rounded-2xl p-6 shadow-card">
                <h2 className="font-semibold text-navy mb-2">What are you looking for?</h2>
                <p className="text-sm text-navy/50 mb-4">Employees will see this — be specific about roles and firms</p>
                <textarea
                  value={profile.lookingFor || ''}
                  onChange={e => update('lookingFor', e.target.value)}
                  placeholder="I'm exploring summer analyst roles at bulge bracket banks..."
                  className="input-field min-h-[80px] resize-none"
                  rows={3}
                />
              </div>

              <div className="bg-white rounded-2xl p-6 shadow-card">
                <h2 className="font-semibold text-navy mb-2">Interests</h2>
                <p className="text-sm text-navy/50 mb-4">Select all areas you're interested in</p>
                <MultiSelect
                  options={INTERESTS}
                  selected={interests}
                  onChange={v => update('interests', v)}
                />
              </div>

              <div className="bg-white rounded-2xl p-6 shadow-card">
                <h2 className="font-semibold text-navy mb-2">Clubs & Groups</h2>
                <p className="text-sm text-navy/50 mb-4">These power your shared-background matching</p>
                <TagInput
                  tags={groups}
                  onChange={v => update('groups', v)}
                  suggestions={GROUPS_SUGGESTIONS}
                />
              </div>

              <div className="bg-white rounded-2xl p-6 shadow-card">
                <h2 className="font-semibold text-navy mb-2">Resume</h2>
                {profile.resumeUrl && (
                  <div className="flex items-center gap-3 mb-4 p-3 bg-green-50 rounded-lg border border-green-200">
                    <span className="text-xl">📄</span>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-green-700">Resume uploaded</p>
                      <a href={profile.resumeUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-green-600 hover:underline">
                        View current resume
                      </a>
                    </div>
                  </div>
                )}
                <input type="file" accept=".pdf" onChange={e => setResumeFile(e.target.files?.[0] || null)} className="hidden" id="profile-resume" />
                <label htmlFor="profile-resume" className="flex items-center gap-3 px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-gold hover:bg-gold/5 transition-all">
                  <span className="text-xl">📤</span>
                  <span className="text-sm text-navy/60">{resumeFile ? resumeFile.name : 'Upload new resume (PDF)'}</span>
                </label>
              </div>
            </>
          )}

          {/* Employee-specific */}
          {!isStudent && (
            <>
              <div className="bg-white rounded-2xl p-6 shadow-card">
                <h2 className="font-semibold text-navy mb-2">Groups & Affiliations</h2>
                <p className="text-sm text-navy/50 mb-4">From your college days — used for student matching</p>
                <TagInput
                  tags={groups}
                  onChange={v => update('groups', v)}
                  suggestions={GROUPS_SUGGESTIONS}
                />
              </div>

              <div className="bg-white rounded-2xl p-6 shadow-card">
                <h2 className="font-semibold text-navy mb-2">What can you speak to?</h2>
                <MultiSelect
                  options={SPEAK_TO}
                  selected={speakTo}
                  onChange={v => update('speakTo', v)}
                />
              </div>

              <div className="bg-white rounded-2xl p-6 shadow-card">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-semibold text-navy">Open to Coffee Chats</h2>
                    <p className="text-sm text-navy/50">Students can request chats when this is on</p>
                  </div>
                  <button
                    onClick={() => update('openToChats', !profile.openToChats)}
                    className={`w-12 h-6 rounded-full relative transition-colors ${profile.openToChats ? 'bg-green-400' : 'bg-gray-300'}`}
                  >
                    <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${profile.openToChats ? 'translate-x-6' : 'translate-x-0.5'}`} />
                  </button>
                </div>
              </div>
            </>
          )}

          <div className="flex justify-end pb-10">
            <button onClick={handleSave} disabled={saving} className="btn-gold disabled:opacity-60">
              {saving ? 'Saving...' : 'Save All Changes'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function ProfilePreview({ profile, isStudent, interests, groups, speakTo }: any) {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-2xl shadow-card overflow-hidden">
      {/* Header */}
      <div className="bg-navy p-8">
        <div className="flex items-end gap-5">
          <div className="relative w-20 h-20 rounded-2xl overflow-hidden ring-3 ring-gold/40">
            {profile.photoUrl ? (
              <Image src={profile.photoUrl} alt={profile.name} fill className="object-cover" unoptimized />
            ) : (
              <div className="w-full h-full bg-gold/20 flex items-center justify-center text-gold text-3xl font-bold">
                {profile.name?.charAt(0)}
              </div>
            )}
          </div>
          <div>
            <h2 className="font-serif text-2xl text-cream">{profile.name}</h2>
            <p className="text-gold text-sm">
              {isStudent ? `${profile.major} · ${profile.university}` : `${profile.role}`}
            </p>
            {isStudent && <p className="text-cream/50 text-sm">Class of {profile.gradYear}</p>}
          </div>
        </div>
      </div>

      <div className="p-6 space-y-5">
        {profile.bio && (
          <div>
            <h3 className="text-sm font-semibold text-navy/50 uppercase tracking-wide mb-2">About</h3>
            <p className="text-navy/80 text-sm leading-relaxed">{profile.bio}</p>
          </div>
        )}

        {isStudent && profile.lookingFor && (
          <div>
            <h3 className="text-sm font-semibold text-navy/50 uppercase tracking-wide mb-2">Looking For</h3>
            <p className="text-navy/80 text-sm leading-relaxed">{profile.lookingFor}</p>
          </div>
        )}

        {isStudent && interests.length > 0 && (
          <div>
            <h3 className="text-sm font-semibold text-navy/50 uppercase tracking-wide mb-2">Interests</h3>
            <div className="flex flex-wrap gap-2">
              {interests.map((i: string) => <span key={i} className="tag-navy text-xs">{i}</span>)}
            </div>
          </div>
        )}

        {groups.length > 0 && (
          <div>
            <h3 className="text-sm font-semibold text-navy/50 uppercase tracking-wide mb-2">Groups & Affiliations</h3>
            <div className="flex flex-wrap gap-2">
              {groups.map((g: string) => <span key={g} className="tag-cream text-xs">{g}</span>)}
            </div>
          </div>
        )}

        {!isStudent && speakTo.length > 0 && (
          <div>
            <h3 className="text-sm font-semibold text-navy/50 uppercase tracking-wide mb-2">Can speak to</h3>
            <div className="flex flex-wrap gap-2">
              {speakTo.map((s: string) => <span key={s} className="tag-navy text-xs">{s}</span>)}
            </div>
          </div>
        )}

        {isStudent && profile.resumeUrl && (
          <div className="pt-4 border-t border-gray-100">
            <a href={profile.resumeUrl} target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-2 text-gold font-medium text-sm hover:text-gold-dark transition-colors">
              📄 View Resume
            </a>
          </div>
        )}
      </div>
    </motion.div>
  )
}
