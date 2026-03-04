import { redirect } from 'next/navigation'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import Link from 'next/link'

export default async function HomePage() {
  const session = await getServerSession(authOptions)
  if (session) redirect('/dashboard')

  return (
    <div className="min-h-screen bg-navy-pattern flex flex-col">
      {/* Nav */}
      <nav className="flex items-center justify-between px-8 py-5">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gold flex items-center justify-center text-navy text-lg">☕</div>
          <span className="font-serif text-xl text-cream">Brew<span className="text-gold">Match</span></span>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/login" className="text-cream/60 hover:text-cream text-sm transition-colors">Sign In</Link>
          <Link href="/signup" className="btn-gold text-sm py-2 px-5">Get Started</Link>
        </div>
      </nav>

      {/* Hero */}
      <main className="flex-1 flex items-center justify-center px-6 py-20 text-center">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 bg-gold/10 border border-gold/20 rounded-full px-4 py-1.5 text-sm text-gold mb-8">
            <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
            200+ students networking actively
          </div>
          <h1 className="font-serif text-5xl sm:text-7xl text-cream leading-tight mb-6">
            Your next coffee chat<br />
            could change{' '}
            <span className="text-gradient-gold">everything.</span>
          </h1>
          <p className="text-cream/60 text-xl mb-10 max-w-2xl mx-auto leading-relaxed">
            Connect with investment banking and consulting professionals from your school who want to help you break in. One conversation at a time.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/signup" className="btn-gold text-base py-4 px-8">
              Get Started Free →
            </Link>
            <Link href="/login" className="text-cream/60 hover:text-cream border border-white/20 hover:border-white/40 text-base py-4 px-8 rounded-lg transition-all">
              Sign In
            </Link>
          </div>

          <div className="mt-16 grid grid-cols-3 gap-8 max-w-lg mx-auto">
            {[
              { value: '10+', label: 'Top Firms' },
              { value: '20+', label: 'Professionals' },
              { value: '100%', label: 'Free to Use' },
            ].map(stat => (
              <div key={stat.label} className="text-center">
                <div className="font-serif text-3xl text-gold font-semibold">{stat.value}</div>
                <div className="text-cream/50 text-sm">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  )
}
