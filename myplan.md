# Robin Clinic OS — Master Development Plan

## Product Overview

Robin Clinic OS is a multi-tenant SaaS clinic management system for Ethiopian private clinics, polyclinics, and diagnostic centers.

## Tech Stack

- **Framework:** Next.js 16 (App Router, TypeScript)
- **Database:** PostgreSQL + Prisma ORM
- **Auth:** NextAuth.js v5 (Credentials provider)
- **Styling:** Tailwind CSS v4 (Coinbase design system)
- **State:** Zustand (client state)
- **Validation:** Zod
- **Icons:** Lucide React

## Architecture

- Multi-tenant via subdomain resolution
- Row Level Security at database level
- JWT-based authentication
- Server-side tenant context from headers

## Development Phases

### Phase 1 — Foundation ✅
1. Next.js project setup
2. Prisma schema (full)
3. Design system (Coinbase-inspired)
4. Base UI components (Button, Input, Card, Badge, Avatar)
5. Layout (TopNav, Sidebar)
6. Middleware (tenant resolution)
7. Auth (NextAuth + login/register)
8. Registration API (creates tenant + user + roles + departments)
9. Marketing homepage
10. Dashboard (static demo)

### Phase 2 — Patient Management
1. Patient registration form
2. Patient list with search/filter
3. Patient profile page
4. Duplicate detection (phone-based)
5. MRN generation

### Phase 3 — Appointments
1. Appointment creation
2. Calendar view
3. Doctor schedule
4. Status management

### Phase 4 — Queue Management
1. Queue entry creation
2. Real-time queue board
3. Token generation
4. Queue status updates

### Phase 5 — Doctor Module
1. Doctor dashboard
2. Consultation workflow
3. EMR (SOAP)
4. Prescriptions

### Phase 6 — Laboratory
1. Test catalog
2. Order workflow
3. Result entry
4. Verification

### Phase 7 — Pharmacy & Inventory
1. Medicine catalog
2. Stock management
3. Dispensing workflow
4. Expiry tracking

### Phase 8 — Billing & Finance
1. Invoice generation
2. Payment collection
3. Receipt printing
4. Expense tracking
5. Financial reports

### Phase 9 — Analytics & Reports
1. Dashboard analytics
2. Report generation
3. Export (PDF/CSV)

### Phase 10 — Security & Testing
1. Comprehensive RBAC
2. Audit logging
3. Security hardening
4. Testing
5. Deployment prep
