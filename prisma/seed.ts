import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

const GROUPS_POOL = [
  'Finance Club',
  'Investment Banking Club',
  'Alpha Kappa Psi',
  'Delta Sigma Pi',
  'Varsity Rowing',
  'Student Government',
  'Diversity in Finance',
  'Women in Business',
  'Consulting Club',
  'Rugby Team',
  'Case Competition Team',
]

const INTERESTS_POOL = [
  'Investment Banking',
  'Private Equity',
  'Sales & Trading',
  'Consulting',
  'Venture Capital',
  'Asset Management',
  'Equity Research',
  'Corporate Finance',
]

const SPEAK_TO_OPTIONS = [
  'Recruiting Process',
  'Day in the Life',
  'Career Pivots',
  'Technical Prep',
  'Culture & Fit',
]

const SCHOOLS = [
  'Harvard University',
  'Wharton School',
  'Duke University',
  'Cornell University',
  'Georgetown University',
  'University of Virginia',
  'University of Michigan',
  'Notre Dame University',
]

function pick<T>(arr: T[], n: number): T[] {
  const shuffled = [...arr].sort(() => Math.random() - 0.5)
  return shuffled.slice(0, n)
}

async function main() {
  console.log('🌱 Seeding database...')

  // Clean existing data
  await prisma.coffeeChatRequest.deleteMany()
  await prisma.employeeProfile.deleteMany()
  await prisma.studentProfile.deleteMany()
  await prisma.user.deleteMany()
  await prisma.firm.deleteMany()

  // === FIRMS ===
  const firmData = [
    {
      name: 'Goldman Sachs',
      type: 'Bulge Bracket',
      description: 'A leading global investment banking, securities and investment management firm.',
      divisions: JSON.stringify(['Investment Banking', 'Sales & Trading', 'Asset Management', 'Equity Research']),
    },
    {
      name: 'Morgan Stanley',
      type: 'Bulge Bracket',
      description: 'A global financial services firm providing investment banking, securities, and wealth management.',
      divisions: JSON.stringify(['Investment Banking', 'Sales & Trading', 'Wealth Management', 'Research']),
    },
    {
      name: 'JP Morgan',
      type: 'Bulge Bracket',
      description: 'One of the world\'s oldest, largest and best-known financial institutions.',
      divisions: JSON.stringify(['Investment Banking', 'Markets', 'Corporate Banking', 'Asset Management']),
    },
    {
      name: 'Blackstone',
      type: 'Elite Boutique',
      description: 'The world\'s largest alternative asset management firm, focused on private equity and real estate.',
      divisions: JSON.stringify(['Private Equity', 'Real Estate', 'Hedge Fund Solutions', 'Credit']),
    },
    {
      name: 'KKR',
      type: 'Elite Boutique',
      description: 'A leading global investment firm that manages multiple alternative asset classes.',
      divisions: JSON.stringify(['Private Equity', 'Real Assets', 'Credit', 'Growth Equity']),
    },
    {
      name: 'McKinsey & Company',
      type: 'Big 3 Consulting',
      description: 'A global management consulting firm serving leading businesses, governments, and institutions.',
      divisions: JSON.stringify(['Strategy', 'Operations', 'Digital', 'Risk & Resilience']),
    },
    {
      name: 'BCG',
      type: 'Big 3 Consulting',
      description: 'Boston Consulting Group is a global management consulting firm known for strategy.',
      divisions: JSON.stringify(['Strategy', 'Technology', 'Digital Ventures', 'Social Impact']),
    },
    {
      name: 'Bain & Company',
      type: 'Big 3 Consulting',
      description: 'A global management consulting firm advising on strategy, operations, technology, and mergers.',
      divisions: JSON.stringify(['Strategy', 'Private Equity', 'Healthcare', 'Technology']),
    },
    {
      name: 'Lazard',
      type: 'Elite Boutique',
      description: 'A leading financial advisory and asset management firm with global reach and local expertise.',
      divisions: JSON.stringify(['Financial Advisory', 'Asset Management', 'Restructuring']),
    },
    {
      name: 'Evercore',
      type: 'Elite Boutique',
      description: 'An independent investment banking advisory firm, consistently ranked as one of the top M&A advisors.',
      divisions: JSON.stringify(['Advisory', 'Equity Capital Markets', 'Restructuring']),
    },
  ]

  const firms = await Promise.all(
    firmData.map(f => prisma.firm.create({ data: f }))
  )

  console.log(`✅ Created ${firms.length} firms`)

  const firmMap = Object.fromEntries(firms.map(f => [f.name, f]))

  // === EMPLOYEES ===
  const employeeData = [
    { name: 'James Whitfield', firmName: 'Goldman Sachs', role: 'Vice President', division: 'Investment Banking', university: 'Harvard University', bio: 'VP in GS IBD focusing on TMT M&A. Harvard Business School alum. Love helping students navigate the recruiting process.', groups: pick(GROUPS_POOL, 3), speakTo: pick(SPEAK_TO_OPTIONS, 3) },
    { name: 'Priya Mehta', firmName: 'Goldman Sachs', role: 'Associate', division: 'Sales & Trading', university: 'Wharton School', bio: 'Fixed income trader at Goldman. Wharton undergrad. Happy to talk about the path from undergrad to trading desks.', groups: pick(GROUPS_POOL, 2), speakTo: pick(SPEAK_TO_OPTIONS, 2) },
    { name: 'Tyler Brooks', firmName: 'Morgan Stanley', role: 'Analyst', division: 'Investment Banking', university: 'Duke University', bio: 'First-year analyst in MS Healthcare IB. Duke finance alum. Ready to share my recruiting experience and day-to-day.', groups: pick(GROUPS_POOL, 3), speakTo: pick(SPEAK_TO_OPTIONS, 3) },
    { name: 'Sophia Chen', firmName: 'Morgan Stanley', role: 'Associate', division: 'Research', university: 'Cornell University', bio: 'Equity research associate covering technology. Cornell ORIE grad. Can speak to quant and fundamental research paths.', groups: pick(GROUPS_POOL, 2), speakTo: pick(SPEAK_TO_OPTIONS, 4) },
    { name: 'Marcus Johnson', firmName: 'JP Morgan', role: 'Vice President', division: 'Investment Banking', university: 'Georgetown University', bio: 'VP in JPM Leveraged Finance. Georgetown alum. Strong believer in paying it forward in the recruiting process.', groups: pick(GROUPS_POOL, 3), speakTo: pick(SPEAK_TO_OPTIONS, 3) },
    { name: 'Claire Lawson', firmName: 'JP Morgan', role: 'Analyst', division: 'Corporate Banking', university: 'University of Virginia', bio: 'First-year analyst in JPM Corporate Banking. UVA McIntire alum. Happy to chat about the corporate banking path.', groups: pick(GROUPS_POOL, 2), speakTo: pick(SPEAK_TO_OPTIONS, 3) },
    { name: 'Ethan Park', firmName: 'Blackstone', role: 'Associate', division: 'Private Equity', university: 'Harvard University', bio: 'PE Associate at Blackstone focusing on tech and media. Came from GS IBD. Can speak to the IB-to-PE path.', groups: pick(GROUPS_POOL, 3), speakTo: pick(SPEAK_TO_OPTIONS, 4) },
    { name: 'Natalie Rivera', firmName: 'Blackstone', role: 'Analyst', division: 'Real Estate', university: 'Wharton School', bio: 'Analyst in Blackstone Real Estate. Wharton undergrad. Excited to share insights on RE private equity recruiting.', groups: pick(GROUPS_POOL, 2), speakTo: pick(SPEAK_TO_OPTIONS, 3) },
    { name: 'Christopher Kim', firmName: 'KKR', role: 'Associate', division: 'Private Equity', university: 'Duke University', bio: 'PE Associate at KKR. Duke and HBS alum. Focused on industrials and healthcare. Love helping students prep for PE.', groups: pick(GROUPS_POOL, 3), speakTo: pick(SPEAK_TO_OPTIONS, 4) },
    { name: 'Amanda Foster', firmName: 'KKR', role: 'Analyst', division: 'Credit', university: 'Cornell University', bio: 'Analyst in KKR Credit. Cornell alum. Happy to discuss credit and alternative credit recruiting paths.', groups: pick(GROUPS_POOL, 2), speakTo: pick(SPEAK_TO_OPTIONS, 2) },
    { name: 'Daniel Reeves', firmName: 'McKinsey & Company', role: 'Engagement Manager', division: 'Strategy', university: 'Georgetown University', bio: 'EM at McKinsey focused on financial services clients. Georgetown and Columbia Business School alum. MBB recruiting expert.', groups: pick(GROUPS_POOL, 3), speakTo: pick(SPEAK_TO_OPTIONS, 4) },
    { name: 'Sarah Mitchell', firmName: 'McKinsey & Company', role: 'Business Analyst', division: 'Digital', university: 'University of Virginia', bio: 'BA at McKinsey Digital. UVA grad. Happy to chat about undergraduate consulting recruiting and case prep.', groups: pick(GROUPS_POOL, 3), speakTo: pick(SPEAK_TO_OPTIONS, 3) },
    { name: 'Kevin Zhao', firmName: 'BCG', role: 'Consultant', division: 'Technology', university: 'University of Michigan', bio: 'Consultant at BCG Technology practice. Michigan Ross alum. Big fan of case competitions and helping students land offers.', groups: pick(GROUPS_POOL, 4), speakTo: pick(SPEAK_TO_OPTIONS, 4) },
    { name: 'Jessica Williams', firmName: 'BCG', role: 'Business Analyst', division: 'Strategy', university: 'Notre Dame University', bio: 'Business Analyst at BCG. Notre Dame alum. Went through the full MBB recruiting cycle and happy to share everything.', groups: pick(GROUPS_POOL, 3), speakTo: pick(SPEAK_TO_OPTIONS, 3) },
    { name: 'Robert Tanaka', firmName: 'Bain & Company', role: 'Case Team Leader', division: 'Private Equity', university: 'Harvard University', bio: 'CTL at Bain, PE practice. Harvard and Bain veteran. Can speak to the case interview process in depth.', groups: pick(GROUPS_POOL, 2), speakTo: pick(SPEAK_TO_OPTIONS, 4) },
    { name: 'Emma Thompson', firmName: 'Bain & Company', role: 'Associate Consultant', division: 'Healthcare', university: 'Wharton School', bio: 'AC at Bain Healthcare. Wharton undergrad. Passionate about healthcare consulting and helping diverse candidates succeed.', groups: pick(GROUPS_POOL, 3), speakTo: pick(SPEAK_TO_OPTIONS, 3) },
    { name: 'Michael Davis', firmName: 'Lazard', role: 'Vice President', division: 'Financial Advisory', university: 'Duke University', bio: 'VP in Lazard M&A. Duke and Stern MBA. Restructuring and cross-border M&A specialist. Love mentoring analysts.', groups: pick(GROUPS_POOL, 2), speakTo: pick(SPEAK_TO_OPTIONS, 3) },
    { name: 'Lauren Scott', firmName: 'Lazard', role: 'Analyst', division: 'Restructuring', university: 'Cornell University', bio: 'Restructuring analyst at Lazard. Cornell ILR alum. Happy to discuss the restructuring path and what makes it unique.', groups: pick(GROUPS_POOL, 3), speakTo: pick(SPEAK_TO_OPTIONS, 3) },
    { name: 'Andrew Martinez', firmName: 'Evercore', role: 'Associate', division: 'Advisory', university: 'Georgetown University', bio: 'M&A Associate at Evercore. Georgetown and London Business School alum. Evercore is a great boutique story to tell.', groups: pick(GROUPS_POOL, 2), speakTo: pick(SPEAK_TO_OPTIONS, 4) },
    { name: 'Olivia Brown', firmName: 'Evercore', role: 'Analyst', division: 'Equity Capital Markets', university: 'University of Michigan', bio: 'ECM analyst at Evercore. Michigan Ross. Went through OCR and off-cycle recruiting — can help with both paths.', groups: pick(GROUPS_POOL, 3), speakTo: pick(SPEAK_TO_OPTIONS, 3) },
  ]

  const hashedPassword = await bcrypt.hash('Password123!', 10)

  for (const emp of employeeData) {
    const firm = firmMap[emp.firmName]
    if (!firm) continue

    const user = await prisma.user.create({
      data: {
        email: `${emp.name.toLowerCase().replace(/\s+/g, '.')}@brewmatch-demo.com`,
        password: hashedPassword,
        role: 'EMPLOYEE',
      },
    })

    await prisma.employeeProfile.create({
      data: {
        userId: user.id,
        name: emp.name,
        firmId: firm.id,
        role: emp.role,
        division: emp.division,
        university: emp.university,
        bio: emp.bio,
        openToChats: true,
        groups: JSON.stringify(emp.groups),
        speakTo: JSON.stringify(emp.speakTo),
        photoUrl: `https://ui-avatars.com/api/?name=${encodeURIComponent(emp.name)}&background=C9A84C&color=0A0F1E&size=200&bold=true`,
      },
    })
  }

  console.log(`✅ Created ${employeeData.length} employees`)

  // === DEMO STUDENT ===
  const studentUser = await prisma.user.create({
    data: {
      email: 'demo.student@brewmatch.com',
      password: hashedPassword,
      role: 'STUDENT',
    },
  })

  await prisma.studentProfile.create({
    data: {
      userId: studentUser.id,
      name: 'Alex Morgan',
      university: 'Duke University',
      gradYear: 2026,
      major: 'Finance & Statistics',
      gpa: '3.8',
      bio: 'Passionate about finance and data-driven investing. Looking to break into investment banking or private equity.',
      lookingFor: 'I\'m exploring summer analyst roles at bulge bracket banks and elite boutiques, particularly in TMT or financial sponsors groups.',
      interests: JSON.stringify(['Investment Banking', 'Private Equity', 'Venture Capital']),
      groups: JSON.stringify(['Finance Club', 'Investment Banking Club', 'Varsity Rowing']),
    },
  })

  // === DEMO EMPLOYEE ===
  const empUser = await prisma.user.create({
    data: {
      email: 'demo.employee@brewmatch.com',
      password: hashedPassword,
      role: 'EMPLOYEE',
    },
  })

  await prisma.employeeProfile.create({
    data: {
      userId: empUser.id,
      name: 'Demo Employee',
      firmId: firms[0].id,
      role: 'Associate',
      division: 'Investment Banking',
      university: 'Duke University',
      bio: 'Associate in Goldman IBD. Happy to help students navigate the recruiting process.',
      openToChats: true,
      groups: JSON.stringify(['Finance Club', 'Investment Banking Club', 'Varsity Rowing']),
      speakTo: JSON.stringify(['Recruiting Process', 'Day in the Life', 'Technical Prep']),
      photoUrl: `https://ui-avatars.com/api/?name=Demo+Employee&background=C9A84C&color=0A0F1E&size=200&bold=true`,
    },
  })

  console.log('✅ Created demo student and employee accounts')
  console.log('')
  console.log('🎉 Seed complete! Demo accounts:')
  console.log('   Student: demo.student@brewmatch.com / Password123!')
  console.log('   Employee: demo.employee@brewmatch.com / Password123!')
}

main()
  .catch(e => {
    console.error('Seed failed:', e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
