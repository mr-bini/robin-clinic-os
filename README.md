# Robin Clinic OS

**Robin Clinic OS** is a modern, multi-tenant Hospital Management System (HMS) and Electronic Medical Record (EMR) platform designed for medical clinics. It operates as a SaaS, allowing multiple clinics to securely run on a single database instance with total data isolation.

## Tech Stack

- **Framework:** Next.js (App Router, React Server Components)
- **Database ORM:** Prisma
- **Database:** PostgreSQL with Row Level Security (RLS) for multi-tenancy
- **Authentication:** NextAuth.js v5 (Auth.js) with bcrypt hashing
- **Styling:** Tailwind CSS & shadcn/ui (Lucide Icons)

## The State Machine Workflow

Robin Clinic OS is driven by an interconnected state machine that tracks the patient's care journey in real-time across various departments:

1. **Patient Registry & Registration:** Patients are registered at the reception.
2. **Billing (PENDING_PAYMENT):** A registration invoice is automatically generated. The Cashier must clear this invoice before the patient can proceed.
3. **Queue (WAITING):** Once paid, the patient drops into the active queue.
4. **Doctor (IN_CONSULTATION):** The doctor calls the patient, writes the SOAP clinical record, and issues Lab Orders and/or Prescriptions.
5. **Lab (LAB_PENDING):** If tests are ordered, the patient visits the lab. Technicians input results, which instantly sync back to the doctor's EMR view.
6. **Pharmacy (DISPENSING):** Prescriptions are routed to the Pharmacy where inventory is checked and medications are dispensed.
7. **Discharge (COMPLETED):** The visit concludes, and all actions are immutably logged in the Audit Ledger.

## Local Development Setup

1. **Install Dependencies:**
   ```bash
   pnpm install
   ```

2. **Database Setup:**
   Ensure PostgreSQL is running locally, and your `.env` is configured.
   ```bash
   npx prisma migrate dev
   npx prisma generate
   ```

3. **Seed Database:**
   Run the seed script to create the master system admin and mock data.
   ```bash
   pnpm tsx prisma/seed.ts
   ```

4. **Run the Development Server:**
   ```bash
   pnpm dev
   ```

5. **Access:** Navigate to `http://localhost:3000` to log in!
