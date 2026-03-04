# BrewMatch ☕

A premium coffee chat networking platform connecting college students with finance & consulting professionals.

## Quick Start

```bash
cd brewmatch
npm run dev
```

Open http://localhost:3000

## Demo Accounts

| Role     | Email                         | Password      |
|----------|-------------------------------|---------------|
| Student  | demo.student@brewmatch.com    | Password123!  |
| Employee | demo.employee@brewmatch.com   | Password123!  |

## Tech Stack

- **Framework**: Next.js 14 (App Router) + TypeScript
- **Database**: SQLite + Prisma ORM
- **Auth**: NextAuth.js (credentials provider)
- **Styling**: Tailwind CSS + Framer Motion
- **Forms**: React Hook Form + Zod

## Database Commands

```bash
npm run db:push      # Sync schema to DB
npm run db:seed      # Re-seed with demo data
npm run db:studio    # Open Prisma Studio
```

## Project Structure

```
app/
├── (auth)/           # Login + Signup pages
├── (app)/            # Protected pages with Navbar
│   ├── firms/        # Firm browser + detail
│   ├── dashboard/    # Student & Employee dashboards
│   └── profile/      # Profile editor
├── onboarding/       # Multi-step onboarding
└── api/              # REST API routes

components/
├── layout/           # Navbar
├── modals/           # Employee Profile + Coffee Chat modals
└── ui/               # Reusable components

lib/
├── auth.ts           # NextAuth config
├── prisma.ts         # Prisma client singleton
└── utils.ts          # Helpers (composeMessage, etc.)

prisma/
├── schema.prisma     # Database schema
└── seed.ts           # Seed script (10 firms, 20 employees)
```
