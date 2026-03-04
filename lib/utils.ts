import { type ClassValue, clsx } from 'clsx'

export function cn(...inputs: ClassValue[]) {
  return inputs.filter(Boolean).join(' ')
}

export function parseJsonArray(value: string | null | undefined): string[] {
  if (!value) return []
  try {
    const parsed = JSON.parse(value)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function getSharedGroups(studentGroups: string[], employeeGroups: string[]): string[] {
  return studentGroups.filter(g => employeeGroups.includes(g))
}

export function formatDate(date: Date | string): string {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export function composeMessage(
  employeeName: string,
  whyConnect: string,
  hopeToLearn: string,
  backgroundNote: string
): string {
  const firstName = employeeName.split(' ')[0]
  const parts: string[] = []

  parts.push(`Hi ${firstName},`)
  parts.push('')

  if (whyConnect.trim()) {
    parts.push(whyConnect.trim())
  }

  if (hopeToLearn.trim()) {
    parts.push('')
    parts.push(`In our conversation, I'm hoping to ${hopeToLearn.trim().toLowerCase().replace(/^i('m)?\s+(hoping|hope)\s+to\s+/i, '')}`)
  }

  if (backgroundNote.trim()) {
    parts.push('')
    parts.push(`One thing I'd love for you to know about me: ${backgroundNote.trim()}`)
  }

  parts.push('')
  parts.push('I would be incredibly grateful for even 20-30 minutes of your time. Please let me know if you\'re available for a brief call or coffee chat.')
  parts.push('')
  parts.push('Thank you so much,')

  return parts.join('\n')
}

export function getProfileCompleteness(profile: {
  bio?: string | null
  interests: string[]
  groups: string[]
  resumeUrl?: string | null
  linkedIn?: string | null
}): { percent: number; nudges: string[] } {
  const checks = [
    { done: !!profile.bio, nudge: 'Add your bio to stand out' },
    { done: profile.interests.length > 0, nudge: 'Add your interests to find better matches' },
    { done: profile.groups.length > 0, nudge: 'Add your clubs to find more matches!' },
    { done: !!profile.resumeUrl, nudge: 'Upload your resume for employees to review' },
    { done: !!profile.linkedIn, nudge: 'Connect your LinkedIn profile' },
  ]

  const doneCount = checks.filter(c => c.done).length
  const percent = Math.round((doneCount / checks.length) * 100)
  const nudges = checks.filter(c => !c.done).map(c => c.nudge)

  return { percent, nudges }
}
