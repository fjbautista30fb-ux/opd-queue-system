# OPD Queue Management System

A web-based queuing system for a hospital outpatient department (OPD). Patients move through the entrance, triage, vital signs, registration, and clinic consultation stages, and each station sees a live queue. Built with Next.js and Supabase as my capstone project.

## Features
- **Queue by stage:** entrance guard, initial triage, vital signs, final triage, OPD HIS registration, PhilHealth registration, online validation, and clinic consultation. Each stage has its own serve-next workflow.
- **Live queue displays** that update from the database through Supabase realtime channels.
- **Role-based access.** Permissions: manage system, entrance queue, initial triage queue, final triage queue, OPD HIS queue, vital sign queue, clinic queue.
- **Admin management pages** for users, roles, clinics and their services, screening tools, health declarations, triage settings, warning signs, patient types and statuses, and file management.
- **Dashboard** page (Recharts is used for charts).

## Tech stack
Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Radix UI / shadcn-style components · Supabase (Auth, PostgreSQL, realtime) · TanStack Query and Table · React Hook Form + Zod · Zustand · Recharts · dnd-kit

## Run locally
```bash
npm install
npm run dev
```
Create `.env.local` with your own Supabase project values:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- the server-only service role key (the variable name is in `src/utils/supabase/server-admin.ts`)

Never commit `.env.local`. The database schema is not included in this repository.

## Status and limitations
- Nearly complete, but on hold, and it has never been tested.
- No automated tests.
- No patient data is stored in this repository.
