# UniSolve — Campus Issue Management Platform

UniSolve is a modern, production-grade campus issue reporting and resolution platform engineered for university campuses such as Cochin University of Science and Technology (**CUSAT**).

The application follows a minimal, premium SaaS dashboard aesthetic inspired by modern cryptocurrency interfaces, built with real Supabase authentication, PostgreSQL Row Level Security (RLS), file storage, and role-based access control.

---

## 🎨 Design System & Visual Language

- **Outer Backdrop**: Light icy-blue (`#E8F3FC`) with subtle abstract radial meshes.
- **Main Dashboard**: Crisp white workspace (`#FFFFFF`) with generous `rounded-3xl` corners and soft drop shadows (`shadow-workspace`).
- **Sidebar**: Dark charcoal rounded column (`#171717`) with minimal vertical icon navigation and clean tooltips.
- **Wordmark Branding**: The logo consists strictly of the text wordmark **`UniSolve`** in bold modern typography.
- **Pastel Status Palette**:
  - Light Blue (`#DCEBFA`) — Overview and Water categories
  - Lavender (`#E9E1F4`) — Pending tickets & Infrastructure
  - Mint Green (`#D8EBDD`) — Resolved tickets & Cleanliness
  - Pale Yellow (`#F5EFD8`) — In-Progress tickets & Electricity
  - Light Grey (`#F5F6F8`) — Subtle card backgrounds
  - Primary Accent (`#8CB8E8`)
  - Status Indicators: Success (`#78B99B`), Warning (`#D8AE68`), Error (`#D9828B`)

---

## 👥 User Roles & Access Control

1. **Student**:
   - Register an account, log in, log out, reset password.
   - Submit campus maintenance issues with photographic evidence.
   - Track live ticket resolution timelines and audit logs.
   - Receive notifications when staff or administrators update ticket status.
   - View campus announcements.
2. **Staff**:
   - Dedicated Staff Dashboard (`/staff`).
   - Review issues assigned to their department.
   - Update ticket status (*Pending*, *In Progress*, *Resolved*) and attach progress remarks.
   - View department metrics and turnaround times.
3. **Administrator**:
   - Comprehensive Administrator Console (`/admin`).
   - View all campus tickets with search and multi-filtering.
   - Assign tickets to maintenance wings (*Electrical, Plumbing, Sanitation, Civil, IT*).
   - Publish campus public announcements and urgent alerts.
   - Manage departments and resolution metrics.

---

## 🗄️ Database Setup (Supabase)

The platform is integrated with Supabase. Follow these quick steps to execute the database migration:

1. Open your [Supabase Dashboard](https://supabase.com/dashboard).
2. Select your project and navigate to the **SQL Editor** tab.
3. Open the file [`supabase/migrations/20261114000000_complete_platform_schema.sql`](supabase/migrations/20261114000000_complete_platform_schema.sql).
4. Copy its contents, paste into the SQL Editor, and click **Run**.

### What this migration creates:
- Tables: `profiles`, `departments`, `issues`, `issue_attachments`, `issue_updates`, `announcements`, `notifications`.
- Triggers: Automatic profile creation upon user signup, automated status change logging & student notifications.
- Row Level Security (RLS) policies protecting user data, student reports, staff departmental boundaries, and administrator actions.
- Storage bucket: `issue-attachments` with public read and authenticated upload policies.

### Setting up an Administrator Account:
To grant administrator privileges to an authenticated user, run this simple query in your Supabase SQL Editor:

```sql
UPDATE public.profiles
SET role = 'admin'
WHERE email = 'your-email@cusat.ac.in';
```

---

## 🚀 Local Development

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure Environment Variables**:
   Copy `.env.example` to `.env` and fill in your Supabase credentials:
   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-publishable-anon-key
   ```

3. **Start the local dev server**:
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173` in your browser.

4. **Verify production build & lint**:
   ```bash
   npm run lint
   npm run build
   ```

---

## 🌐 Deployment to Vercel

1. Push your repository to GitHub.
2. In the [Vercel Dashboard](https://vercel.com), click **Add New Project** and import the repository.
3. In **Environment Variables**, add:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. The project includes [`vercel.json`](vercel.json) to handle Single Page Application (SPA) client-side routing.
5. Deploy.
