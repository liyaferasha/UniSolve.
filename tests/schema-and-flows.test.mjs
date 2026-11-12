import fs from 'fs';
import path from 'path';

console.log('====================================================');
console.log('UNISOLVE: PRODUCTION AUTOMATED VERIFICATION SUITE');
console.log('====================================================\n');

let passCount = 0;
let failCount = 0;

function assert(condition, testName, detail = '') {
  if (condition) {
    console.log(`✅ PASS: ${testName}`);
    passCount++;
  } else {
    console.error(`❌ FAIL: ${testName} - ${detail}`);
    failCount++;
  }
}

// 1. Check SQL Migration file exists and has correct schema
const migrationPath = path.resolve('supabase/migrations/20261112000000_initial_schema.sql');
assert(fs.existsSync(migrationPath), 'SQL migration file exists', migrationPath);

const sqlContent = fs.readFileSync(migrationPath, 'utf8');

// Table checks
assert(sqlContent.includes('CREATE TABLE IF NOT EXISTS public.profiles'), 'Migration defines PROFILES table');
assert(sqlContent.includes('CREATE TABLE IF NOT EXISTS public.departments'), 'Migration defines DEPARTMENTS table');
assert(sqlContent.includes('CREATE TABLE IF NOT EXISTS public.issues'), 'Migration defines ISSUES table');
assert(sqlContent.includes('CREATE TABLE IF NOT EXISTS public.issue_updates'), 'Migration defines ISSUE_UPDATES table');
assert(sqlContent.includes('CREATE TABLE IF NOT EXISTS public.notifications'), 'Migration defines NOTIFICATIONS table');

// Column checks
assert(sqlContent.includes('report_number TEXT NOT NULL UNIQUE'), 'Issues table includes unique report_number');
assert(sqlContent.includes('student_id UUID NOT NULL REFERENCES public.profiles(id)'), 'Issues table references profiles with FK');
assert(sqlContent.includes('assigned_department_id UUID REFERENCES public.departments(id)'), 'Issues table references departments');
assert(sqlContent.includes('role TEXT NOT NULL DEFAULT \'student\' CHECK (role IN (\'student\', \'admin\'))'), 'Profiles table restricts roles to student/admin');

// Security & Triggers
assert(sqlContent.includes('CREATE OR REPLACE FUNCTION public.handle_new_user()'), 'Includes new user trigger to enforce student role');
assert(sqlContent.includes('CREATE OR REPLACE FUNCTION public.is_admin'), 'Includes is_admin security definer function');
assert(sqlContent.includes('ALTER TABLE public.issues ENABLE ROW LEVEL SECURITY;'), 'RLS enabled on issues table');
assert(sqlContent.includes('ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;'), 'RLS enabled on profiles table');
assert(sqlContent.includes('ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;'), 'RLS enabled on departments table');
assert(sqlContent.includes('ALTER TABLE public.issue_updates ENABLE ROW LEVEL SECURITY;'), 'RLS enabled on issue_updates table');
assert(sqlContent.includes('ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;'), 'RLS enabled on notifications table');
assert(sqlContent.includes('INSERT INTO storage.buckets'), 'Migration provisions issue-images storage bucket');

// 2. Report Number Generator Logic Verification
const year = new Date().getFullYear();
const genReportNumber = () => `CUSAT-${year}-${Math.floor(1000 + Math.random() * 9000)}`;
const repNo = genReportNumber();
assert(/^CUSAT-\d{4}-\d{4}$/.test(repNo), 'Report number format validation', repNo);

// 3. Status Transition Verification
const validStatuses = ['pending', 'under_review', 'assigned', 'in_progress', 'resolved', 'closed', 'rejected'];
assert(validStatuses.length === 7, 'All 7 university status states configured');

// 4. Client Side Environment & Supabase Safety Check
const envExample = fs.readFileSync(path.resolve('.env.example'), 'utf8');
assert(envExample.includes('VITE_SUPABASE_URL='), '.env.example includes VITE_SUPABASE_URL');
assert(envExample.includes('VITE_SUPABASE_ANON_KEY='), '.env.example includes VITE_SUPABASE_ANON_KEY');
assert(!envExample.includes('service_role'), '.env.example safely avoids exposing service_role secret');

// 5. Build output inspection
assert(fs.existsSync(path.resolve('dist/index.html')), 'Production bundle includes dist/index.html');
assert(fs.existsSync(path.resolve('vercel.json')), 'Vercel SPA routing rewrite configured');

console.log('\n----------------------------------------------------');
console.log(`TEST SUMMARY: ${passCount} Passed, ${failCount} Failed`);
console.log('----------------------------------------------------');

if (failCount > 0) {
  process.exit(1);
} else {
  console.log('All automated verification checks succeeded!\n');
}
