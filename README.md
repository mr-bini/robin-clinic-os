# Robin Clinic OS

A professional, cloud-based, multi-tenant Clinic Management System designed for private clinics, polyclinics, and diagnostic centers in Ethiopia.

## Tech Stack

- **Framework:** Next.js 16 (App Router)
- **Language:** TypeScript
- **Database:** PostgreSQL + Prisma ORM
- **Auth:** NextAuth.js v5
- **Styling:** Tailwind CSS v4
- **State:** Zustand
- **Validation:** Zod

## Getting Started

1. Copy `.env.example` to `.env` and configure your database URL
2. Run `npx prisma db push` to sync the schema
3. Run `npm run dev` to start the development server

## Project Structure

```
src/
  app/
    (auth)/          # Login, Register pages
    (platform)/      # Platform admin pages
    (clinic)/        # Clinic-level pages (tenant-scoped)
    api/             # API routes
  components/
    ui/              # Base UI components
    layout/          # Navigation, sidebar
  lib/               # Utilities, Prisma, Auth, Tenant
  hooks/             # React hooks
  types/             # TypeScript types
prisma/
  schema.prisma      # Database schema
```
robin clinic os
