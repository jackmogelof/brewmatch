'use client'

import { useState, useEffect } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion, AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'

type Role = 'STUDENT' | 'EMPLOYEE'

const studentSchema = z.object({
  role: z.literal('STUDENT'),
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  name: z.string().min(1, 'Name is required'),
  university: z.string().min(1, 'University is required'),
  gradYear: z.string().min(1, 'Graduation year is required'),
  major: z.string().min(1, 'Major is required'),
  gpa: z.string().optional(),
  linkedIn: z.string().optional(),
})

const employeeSchema = z.object({
  role: z.literal('EMPLOYEE'),
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  name: z.string().min(1, 'Name is required'),
  firmId: z.string().min(1, 'Please select your firm'),
  jobTitle: z.string().min(1, 'Title is required'),
  division: z.string().optional(),
  university: z.string().min(1, 'University is required'),
  linkedIn: z.string().optional(),
  photoUrl: z.string().optional(),
})

type StudentForm = z.infer<typeof studentSchema> & { gradYear: string }
type EmployeeForm = z.infer<typeof employeeSchema>

interface Firm { id: string; name: string; type: string }

const DIVISIONS = ['Investment Banking', 'Sales & Trading', 'Asset Management', 'Research', 'Private Equity', 'Strategy', 'Technology', 'Corporate Banking']
const UNIVERSITIES = ['Harvard University', 'Wharton School', 'Duke University', 'Cornell University', 'Georgetown University', 'University of Virginia', 'University of Michigan', 'Notre Dame University', 'NYU Stern', 'Columbia University', 'Yale University', 'Princeton University', 'Dartmouth College', 'Northwestern University', 'UNC Chapel Hill', 'University of Texas', 'Vanderbilt University', 'Emory University', 'Other']

export default function SignupPage() {
  const router = useRouter()
  const [role, setRole] = useState<Role | null>(null)
  const [firms, setFirms] = useState<Firm[]>([])
  const [loading, setLoading] = useState(false)
  const [resumeFile, setResumeFile] = useState<File | null>(null)

  const studentForm = useForm<StudentForm>({
    resolver: zodResolver(studentSchema),
    defaultValues: { role: 'STUDENT' },
  })

  const employeeForm = useForm<EmployeeForm>({
    resolver: zodResolver(employeeSchema),
    defaultValues: { role: 'EMPLOYEE' },
  })

  useEffect(() => {
    fetch('/api/firms').then(r => r.json()).then(setFirms)
  }, [])

  const handleStudentSubmit = async (data: StudentForm) => {
    setLoading(true)
    try {
      let resumeUrl = ''
      if (resumeFile) {
        const fd = new FormData()
        fd.append('file', resumeFile)
        const r = await fetch('/api/upload', { method: 'POST', body: fd })
        const j = await r.json()
        resumeUrl = j.url || ''
      }

      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, gradYear: parseInt(data.gradYear), resumeUrl }),
      })

      const json = await res.json()
      if (!res.ok) throw new Error(json.error || 'Registration failed')

      await signIn('credentials', { email: data.email, password: data.password, redirect: false })
      toast.success('Account created! Let\'s complete your profile.')
      router.push('/onboarding')
    } catch (e: any) {
      toast.error(e.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  const handleEmployeeSubmit = async (data: EmployeeForm) => {
    setLoading(true)
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      const json = await res.json()
      if (!res.ok) throw new Error(json.error || 'Registration failed')

      await signIn('credentials', { email: data.email, password: data.password, redirect: false })
      toast.success('Account created! Let\'s finish setting up.')
      router.push('/onboarding')
    } catch (e: any) {
      toast.error(e.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  const sErr = studentForm.formState.errors
  const eErr = employeeForm.formState.errors

  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-5/12 bg-navy-pattern flex-col justify-between p-12">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-gold flex items-center justify-center text-navy text-xl">☕</div>
          <span className="font-serif text-2xl font-semibold text-cream">Brew<span className="text-gold">Match</span></span>
        </Link>

        <div>
          <h1 className="font-serif text-4xl text-cream leading-tight mb-5">
            Start your journey to{' '}
            <span className="text-gradient-gold">Wall Street.</span>
          </h1>
          <div className="space-y-4">
            {[
              { icon: '🎯', text: 'Get matched with employees from your school' },
              { icon: '☕', text: 'Request coffee chats with guided outreach messages' },
              { icon: '📈', text: 'Track your networking pipeline like a pro' },
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 * (i + 1) }}
                className="flex items-center gap-3 text-cream/70"
              >
                <span className="text-2xl">{item.icon}</span>
                <span>{item.text}</span>
              </motion.div>
            ))}
          </div>
        </div>

        <p className="text-cream/30 text-sm">© 2024 BrewMatch</p>
      </div>

      {/* Right panel */}
      <div className="w-full lg:w-7/12 flex items-start justify-center p-6 sm:p-10 bg-cream overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="w-full max-w-lg py-6"
        >
          {/* Mobile logo */}
          <Link href="/" className="lg:hidden flex items-center gap-2 mb-6">
            <div className="w-8 h-8 rounded-lg bg-navy flex items-center justify-center text-gold text-lg">☕</div>
            <span className="font-serif text-xl text-navy">Brew<span className="text-gold">Match</span></span>
          </Link>

          <h2 className="font-serif text-3xl text-navy mb-2">Create your account</h2>
          <p className="text-navy/60 mb-6">Already have one? <Link href="/login" className="text-gold-dark font-semibold">Sign in</Link></p>

          {/* Role selector */}
          <div className="grid grid-cols-2 gap-3 mb-8">
            {(['STUDENT', 'EMPLOYEE'] as Role[]).map(r => (
              <button
                key={r}
                type="button"
                onClick={() => setRole(r)}
                className={`p-4 rounded-xl border-2 text-left transition-all duration-200 ${
                  role === r
                    ? 'border-gold bg-gold/5 shadow-gold'
                    : 'border-gray-200 bg-white hover:border-gold/50'
                }`}
              >
                <div className="text-2xl mb-1">{r === 'STUDENT' ? '🎓' : '💼'}</div>
                <div className="font-semibold text-navy text-sm">{r === 'STUDENT' ? 'I\'m a Student' : 'I\'m an Employee'}</div>
                <div className="text-xs text-navy/50 mt-0.5">
                  {r === 'STUDENT' ? 'Looking for internships' : 'Open to coffee chats'}
                </div>
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            {role === 'STUDENT' && (
              <motion.form
                key="student"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                onSubmit={studentForm.handleSubmit(handleStudentSubmit)}
                className="space-y-4"
              >
                <input type="hidden" {...studentForm.register('role')} value="STUDENT" />

                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-navy mb-1.5">Full Name *</label>
                    <input {...studentForm.register('name')} placeholder="Alex Morgan" className="input-field" />
                    {sErr.name && <p className="text-red-500 text-xs mt-1">{sErr.name.message}</p>}
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-navy mb-1.5">Email *</label>
                    <input {...studentForm.register('email')} type="email" placeholder="alex@university.edu" className="input-field" />
                    {sErr.email && <p className="text-red-500 text-xs mt-1">{sErr.email.message}</p>}
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-navy mb-1.5">Password *</label>
                    <input {...studentForm.register('password')} type="password" placeholder="Min. 8 characters" className="input-field" />
                    {sErr.password && <p className="text-red-500 text-xs mt-1">{sErr.password.message}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-navy mb-1.5">University *</label>
                    <select {...studentForm.register('university')} className="input-field">
                      <option value="">Select university</option>
                      {UNIVERSITIES.map(u => <option key={u} value={u}>{u}</option>)}
                    </select>
                    {sErr.university && <p className="text-red-500 text-xs mt-1">{sErr.university.message}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-navy mb-1.5">Grad Year *</label>
                    <select {...studentForm.register('gradYear')} className="input-field">
                      <option value="">Year</option>
                      {[2025, 2026, 2027, 2028, 2029].map(y => <option key={y} value={y}>{y}</option>)}
                    </select>
                    {sErr.gradYear && <p className="text-red-500 text-xs mt-1">{sErr.gradYear.message}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-navy mb-1.5">Major *</label>
                    <input {...studentForm.register('major')} placeholder="Finance & Statistics" className="input-field" />
                    {sErr.major && <p className="text-red-500 text-xs mt-1">{sErr.major.message}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-navy mb-1.5">GPA <span className="text-navy/40">(optional)</span></label>
                    <input {...studentForm.register('gpa')} placeholder="3.8" className="input-field" />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-navy mb-1.5">LinkedIn URL <span className="text-navy/40">(optional)</span></label>
                    <input {...studentForm.register('linkedIn')} placeholder="https://linkedin.com/in/yourprofile" className="input-field" />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-navy mb-1.5">Resume <span className="text-navy/40">(PDF, optional — can add later)</span></label>
                    <div className="relative">
                      <input
                        type="file"
                        accept=".pdf"
                        onChange={e => setResumeFile(e.target.files?.[0] || null)}
                        className="hidden"
                        id="resume-upload"
                      />
                      <label
                        htmlFor="resume-upload"
                        className="flex items-center gap-3 px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-gold hover:bg-gold/5 transition-all"
                      >
                        <span className="text-2xl">📄</span>
                        <span className="text-sm text-navy/60">
                          {resumeFile ? resumeFile.name : 'Click to upload PDF resume'}
                        </span>
                      </label>
                    </div>
                  </div>
                </div>

                <button type="submit" disabled={loading} className="btn-gold w-full mt-2 disabled:opacity-60">
                  {loading ? 'Creating account...' : 'Create Student Account →'}
                </button>
              </motion.form>
            )}

            {role === 'EMPLOYEE' && (
              <motion.form
                key="employee"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                onSubmit={employeeForm.handleSubmit(handleEmployeeSubmit)}
                className="space-y-4"
              >
                <input type="hidden" {...employeeForm.register('role')} value="EMPLOYEE" />

                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-navy mb-1.5">Full Name *</label>
                    <input {...employeeForm.register('name')} placeholder="James Whitfield" className="input-field" />
                    {eErr.name && <p className="text-red-500 text-xs mt-1">{eErr.name.message}</p>}
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-navy mb-1.5">Email *</label>
                    <input {...employeeForm.register('email')} type="email" placeholder="james@firm.com" className="input-field" />
                    {eErr.email && <p className="text-red-500 text-xs mt-1">{eErr.email.message}</p>}
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-navy mb-1.5">Password *</label>
                    <input {...employeeForm.register('password')} type="password" placeholder="Min. 8 characters" className="input-field" />
                    {eErr.password && <p className="text-red-500 text-xs mt-1">{eErr.password.message}</p>}
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-navy mb-1.5">Firm *</label>
                    <select {...employeeForm.register('firmId')} className="input-field">
                      <option value="">Select your firm</option>
                      {firms.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
                    </select>
                    {eErr.firmId && <p className="text-red-500 text-xs mt-1">{eErr.firmId.message}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-navy mb-1.5">Job Title *</label>
                    <input {...employeeForm.register('jobTitle')} placeholder="Vice President" className="input-field" />
                    {eErr.jobTitle && <p className="text-red-500 text-xs mt-1">{eErr.jobTitle.message}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-navy mb-1.5">Division</label>
                    <select {...employeeForm.register('division')} className="input-field">
                      {DIVISIONS.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-navy mb-1.5">University Attended *</label>
                    <select {...employeeForm.register('university')} className="input-field">
                      <option value="">Select university</option>
                      {UNIVERSITIES.map(u => <option key={u} value={u}>{u}</option>)}
                    </select>
                    {eErr.university && <p className="text-red-500 text-xs mt-1">{eErr.university.message}</p>}
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-navy mb-1.5">LinkedIn URL <span className="text-navy/40">(optional)</span></label>
                    <input {...employeeForm.register('linkedIn')} placeholder="https://linkedin.com/in/yourprofile" className="input-field" />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-navy mb-1.5">Profile Photo URL <span className="text-navy/40">(optional)</span></label>
                    <input {...employeeForm.register('photoUrl')} placeholder="https://..." className="input-field" />
                  </div>
                </div>

                <button type="submit" disabled={loading} className="btn-gold w-full mt-2 disabled:opacity-60">
                  {loading ? 'Creating account...' : 'Create Employee Account →'}
                </button>
              </motion.form>
            )}

            {!role && (
              <motion.div
                key="placeholder"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-8 text-navy/40"
              >
                <p>Select your role above to get started</p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  )
}
