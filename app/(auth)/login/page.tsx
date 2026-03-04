'use client'

import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'

const schema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
})
type FormData = z.infer<typeof schema>

export default function LoginPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (data: FormData) => {
    setLoading(true)
    const result = await signIn('credentials', {
      email: data.email,
      password: data.password,
      redirect: false,
    })

    if (result?.error) {
      toast.error('Invalid email or password')
      setLoading(false)
      return
    }

    toast.success('Welcome back!')
    router.push('/dashboard')
    router.refresh()
  }

  return (
    <div className="min-h-screen flex">
      {/* Left branding panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-navy-pattern flex-col justify-between p-12">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-gold flex items-center justify-center text-navy text-xl">☕</div>
          <span className="font-serif text-2xl font-semibold text-cream">Brew<span className="text-gold">Match</span></span>
        </Link>

        <div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="font-serif text-5xl text-cream leading-tight mb-6"
          >
            Your next coffee chat could change{' '}
            <span className="text-gradient-gold">everything.</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-cream/60 text-lg leading-relaxed mb-10"
          >
            Connect with investment banking and consulting professionals who want to help you break in.
          </motion.p>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="flex items-center gap-4"
          >
            <div className="flex -space-x-2">
              {['J', 'P', 'S', 'M'].map((l, i) => (
                <div key={i} className="w-9 h-9 rounded-full bg-gold/20 border-2 border-navy flex items-center justify-center text-gold text-sm font-bold">
                  {l}
                </div>
              ))}
            </div>
            <p className="text-cream/50 text-sm">Join 200+ students already networking</p>
          </motion.div>
        </div>

        <div className="text-cream/30 text-sm">
          © 2024 BrewMatch. Built for ambitious students.
        </div>
      </div>

      {/* Right form panel */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 bg-cream">
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="w-full max-w-md"
        >
          {/* Mobile logo */}
          <Link href="/" className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-8 h-8 rounded-lg bg-navy flex items-center justify-center text-gold text-lg">☕</div>
            <span className="font-serif text-xl font-semibold text-navy">Brew<span className="text-gold">Match</span></span>
          </Link>

          <h2 className="font-serif text-3xl text-navy mb-2">Welcome back</h2>
          <p className="text-navy/60 mb-8">Sign in to continue building your network.</p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-navy mb-1.5">Email address</label>
              <input
                {...register('email')}
                type="email"
                placeholder="you@university.edu"
                className="input-field"
                autoComplete="email"
              />
              {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-navy mb-1.5">Password</label>
              <input
                {...register('password')}
                type="password"
                placeholder="••••••••"
                className="input-field"
                autoComplete="current-password"
              />
              {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password.message}</p>}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-gold w-full flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Signing in...
                </>
              ) : 'Sign In'}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-gray-200">
            <p className="text-center text-navy/60 text-sm">
              Don't have an account?{' '}
              <Link href="/signup" className="text-gold-dark font-semibold hover:text-gold transition-colors">
                Create one →
              </Link>
            </p>
          </div>

          <div className="mt-4 p-4 bg-navy/5 rounded-lg text-xs text-navy/50">
            <strong className="text-navy/70">Demo accounts:</strong><br />
            Student: demo.student@brewmatch.com / Password123!<br />
            Employee: demo.employee@brewmatch.com / Password123!
          </div>
        </motion.div>
      </div>
    </div>
  )
}
