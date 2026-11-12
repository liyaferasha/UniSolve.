# UniSolve — CUSAT Campus Issue Reporting & Resolution Platform

Production campus issue tracking, triage, and governance resolution platform for **Cochin University of Science and Technology (CUSAT)**.

---

## 🏛️ System Architecture

- **Frontend**: React 18, Vite 5, Tailwind CSS, React Router 6, Lucide React
- **Backend & Database**: Supabase (PostgreSQL 15+)
- **Authentication**: Supabase Auth (Email & Password, RBAC)
- **Object Storage**: Supabase Storage (`issue-images` bucket)
- **Hosting & Deployment**: Vercel

---

## 🎨 Visual Design Palette

- **Burgundy**: `#48152F`
- **Wine Plum**: `#641B45`
- **Dark Plum**: `#32152D`
- **Mustard**: `#D2A62E`
- **Golden Yellow**: `#E6BD48`
- **Burnt Orange**: `#C96735`
- **Olive**: `#454516`
- **Muted Olive**: `#68612B`
- **Dark Brown**: `#38241F`
- **Cream**: `#F5E8CF`
- **Near Black**: `#171316`

---

## 🗄️ Database Tables & Schema

All SQL migrations are organized in `supabase/migrations/20261112000000_initial_schema.sql`:

1. **`profiles`**: User profiles tied to `auth.users(id)`.
   - `id` (UUID, PK)
   - `full_name` (TEXT)
   - `email` (TEXT)
   - `role` (TEXT, check in `('student', 'admin')`, default `'student'`)
   - `created_at` (TIMESTAMPTZ)
2. **`departments`**: CUSAT campus departments/cells (Engineering, Electrical, Hostel, Sanitation, IT, Security, Academic Affairs).
   - `id` (UUID, PK)
   - `name` (TEXT, UNIQUE)
   - `description` (TEXT)
   - `created_at` (TIMESTAMPTZ)
3. **`issues`**: Registered campus issues.
   - `id` (UUID, PK)
   - `report_number` (TEXT, UNIQUE, format: `CUSAT-YYYY-XXXX`)
   - `title` (TEXT)
   - `description` (TEXT)
   - `category` (TEXT)
   - `location` (TEXT)
   - `image_url` (TEXT)
   - `status` (TEXT: `pending`, `under_review`, `assigned`, `in_progress`, `resolved`, `closed`, `rejected`)
   - `student_id` (UUID, FK -> `profiles.id`)
   - `assigned_department_id` (UUID, FK -> `departments.id`)
   - `created_at`, `updated_at` (TIMESTAMPTZ)
4. **`issue_updates`**: Permanent audit trail of status changes, remarks, and administrator notes.
   - `id` (UUID, PK)
   - `issue_id` (UUID, FK -> `issues.id`)
   - `previous_status`, `new_status` (TEXT)
   - `remarks` (TEXT)
   - `updated_by` (UUID, FK -> `profiles.id`)
   - `created_at` (TIMESTAMPTZ)
5. **`notifications`**: Live alerts dispatched to students on status updates.
   - `id` (UUID, PK)
   - `user_id` (UUID, FK -> `profiles.id`)
   - `issue_id` (UUID, FK -> `issues.id`)
   - `title`, `message` (TEXT)
   - `is_read` (BOOLEAN)
   - `created_at` (TIMESTAMPTZ)

---

## 🔐 Security & RLS Policies

- **Student Role Enforcement**: Handled via PostgreSQL security definer trigger `handle_new_user()`. Users cannot register as admins through client signups.
- **Row-Level Security (RLS)**:
  - Students can only view and insert their own submitted issues.
  - Students can only view their own notifications.
  - Administrators (`role = 'admin'`) have full authority across all campus reports, department assignments, and audit logging.
- **Storage Security**:
  - Authenticated students can upload issue photos up to 5MB.
  - Public read enabled for verified evidence images.

---

## ⚙️ Setup & Local Development

### 1. Configure Environment Variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Populate `.env` with your Supabase credentials:
```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

### 2. Apply Database Migration
Open your Supabase Project Dashboard -> **SQL Editor**, and run the SQL contents from:
`supabase/migrations/20261112000000_initial_schema.sql`

### 3. Grant Administrator Role to an Account
To make any registered student an administrator:
```sql
UPDATE public.profiles
SET role = 'admin'
WHERE email = 'admin@cusat.ac.in';
```

### 4. Install Dependencies & Run
```bash
npm install
npm run dev
```

### 5. Run Verification Test Suite
```bash
npm test
```

### 6. Production Build
```bash
npm run build
```

---

## 🚀 Vercel Deployment

1. Push your repository to GitHub.
2. In Vercel, import the repository.
3. Configure Environment Variables:
   - `VITE_SUPABASE_URL`: Your Supabase Project URL
   - `VITE_SUPABASE_ANON_KEY`: Your Supabase Anon Key
4. Deploy! The included `vercel.json` ensures full client-side SPA routing.
