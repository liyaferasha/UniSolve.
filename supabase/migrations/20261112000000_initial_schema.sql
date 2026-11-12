-- UniSolve: Production Schema & RLS Policies for CUSAT Campus Issue Resolution Platform

-- 1. Create custom types and sequences
CREATE SEQUENCE IF NOT EXISTS report_number_seq START WITH 1001;

-- 2. PROFILES TABLE
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 3. DEPARTMENTS TABLE
CREATE TABLE IF NOT EXISTS public.departments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- Seed initial CUSAT campus departments
INSERT INTO public.departments (name, description) VALUES
  ('Engineering & Maintenance', 'Civil structures, campus pathways, building repairs, masonry and plumbing infrastructure'),
  ('Electrical & Power Supply', 'Campus power distribution, street lighting, classroom power points and substation issues'),
  ('Hostel Administration', 'Hostel accommodation facilities, mess dining hall maintenance and residential quarters'),
  ('Sanitation & Waste Management', 'Campus cleanliness, waste segregation, washroom maintenance and green areas'),
  ('IT & Network Services', 'Campus WiFi, computer lab networking, intranet access and educational tech'),
  ('Campus Security', 'Main gate security, night patrols, CCTV coverage, vehicle parking and visitor control'),
  ('Academic Affairs & Library', 'Classroom acoustics, seminar halls, Central Library facilities and exam hall seating')
ON CONFLICT (name) DO NOTHING;

-- 4. ISSUES TABLE
CREATE TABLE IF NOT EXISTS public.issues (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  report_number TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL,
  location TEXT NOT NULL,
  image_url TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'under_review', 'assigned', 'in_progress', 'resolved', 'closed', 'rejected')),
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  assigned_department_id UUID REFERENCES public.departments(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_issues_student_id ON public.issues(student_id);
CREATE INDEX IF NOT EXISTS idx_issues_status ON public.issues(status);
CREATE INDEX IF NOT EXISTS idx_issues_category ON public.issues(category);
CREATE INDEX IF NOT EXISTS idx_issues_assigned_dept ON public.issues(assigned_department_id);
CREATE INDEX IF NOT EXISTS idx_issues_created_at ON public.issues(created_at DESC);

-- 5. ISSUE UPDATES TABLE (Audit trail / history)
CREATE TABLE IF NOT EXISTS public.issue_updates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  issue_id UUID NOT NULL REFERENCES public.issues(id) ON DELETE CASCADE,
  previous_status TEXT,
  new_status TEXT NOT NULL,
  remarks TEXT,
  updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_issue_updates_issue_id ON public.issue_updates(issue_id);

-- 6. NOTIFICATIONS TABLE
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  issue_id UUID REFERENCES public.issues(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON public.notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON public.notifications(user_id, is_read);

-- 7. SECURITY HELPER FUNCTION (Security Definer to prevent recursion)
CREATE OR REPLACE FUNCTION public.is_admin(user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = user_id AND role = 'admin'
  );
$$;

-- 8. TRIGGER FOR NEW USER SIGNUP (Auto creates profile)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    NEW.email,
    'student' -- Explicitly enforce student role upon registration. Admins cannot self-register.
  )
  ON CONFLICT (id) DO UPDATE
  SET full_name = EXCLUDED.full_name,
      email = EXCLUDED.email;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 9. TRIGGER FOR AUTOMATIC NOTIFICATIONS & UPDATED_AT ON ISSUES
CREATE OR REPLACE FUNCTION public.handle_issue_update()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = timezone('utc'::text, now());

  -- If status changed, create an update record and student notification
  IF (TG_OP = 'UPDATE' AND OLD.status IS DISTINCT FROM NEW.status) THEN
    -- Insert notification for the student
    INSERT INTO public.notifications (user_id, issue_id, title, message)
    VALUES (
      NEW.student_id,
      NEW.id,
      'Status Updated: ' || NEW.report_number,
      'Your report "' || NEW.title || '" status was changed to ' || upper(replace(NEW.status, '_', ' ')) || '.'
    );
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_issue_updated ON public.issues;
CREATE TRIGGER on_issue_updated
  BEFORE UPDATE ON public.issues
  FOR EACH ROW EXECUTE FUNCTION public.handle_issue_update();

-- 10. ENABLE ROW LEVEL SECURITY
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.issues ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.issue_updates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- 11. RLS POLICIES

-- PROFILES:
DROP POLICY IF EXISTS "Users can read own profile or admin can read all" ON public.profiles;
CREATE POLICY "Users can read own profile or admin can read all"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id OR public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "Users can update own profile name" ON public.profiles;
CREATE POLICY "Users can update own profile name"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (
    auth.uid() = id AND 
    (role = (SELECT role FROM public.profiles WHERE id = auth.uid()) OR public.is_admin(auth.uid()))
  );

-- DEPARTMENTS:
DROP POLICY IF EXISTS "All authenticated users can view departments" ON public.departments;
CREATE POLICY "All authenticated users can view departments"
  ON public.departments FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "Admins can manage departments" ON public.departments;
CREATE POLICY "Admins can manage departments"
  ON public.departments FOR ALL
  TO authenticated
  USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));

-- ISSUES:
DROP POLICY IF EXISTS "Students can view own issues and admins can view all" ON public.issues;
CREATE POLICY "Students can view own issues and admins can view all"
  ON public.issues FOR SELECT
  TO authenticated
  USING (student_id = auth.uid() OR public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "Students can insert their own issues" ON public.issues;
CREATE POLICY "Students can insert their own issues"
  ON public.issues FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = student_id);

DROP POLICY IF EXISTS "Admins can update any issue" ON public.issues;
CREATE POLICY "Admins can update any issue"
  ON public.issues FOR UPDATE
  TO authenticated
  USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));

-- ISSUE UPDATES:
DROP POLICY IF EXISTS "Users view updates for their issues or admin view all" ON public.issue_updates;
CREATE POLICY "Users view updates for their issues or admin view all"
  ON public.issue_updates FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.issues
      WHERE issues.id = issue_updates.issue_id
        AND (issues.student_id = auth.uid() OR public.is_admin(auth.uid()))
    )
  );

DROP POLICY IF EXISTS "Admins can insert issue updates" ON public.issue_updates;
CREATE POLICY "Admins can insert issue updates"
  ON public.issue_updates FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin(auth.uid()));

-- NOTIFICATIONS:
DROP POLICY IF EXISTS "Users can view their own notifications" ON public.notifications;
CREATE POLICY "Users can view their own notifications"
  ON public.notifications FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

DROP POLICY IF EXISTS "Users can update their own notifications" ON public.notifications;
CREATE POLICY "Users can update their own notifications"
  ON public.notifications FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "Admins or system can insert notifications" ON public.notifications;
CREATE POLICY "Admins or system can insert notifications"
  ON public.notifications FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid() OR public.is_admin(auth.uid()));

-- 12. STORAGE BUCKET CONFIGURATION FOR ISSUE IMAGES
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'issue-images',
  'issue-images',
  true,
  10485760, -- 10MB limit
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
ON CONFLICT (id) DO UPDATE SET
  public = true,
  file_size_limit = 10485760,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

-- Storage RLS
DROP POLICY IF EXISTS "Public can view issue images" ON storage.objects;
CREATE POLICY "Public can view issue images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'issue-images');

DROP POLICY IF EXISTS "Authenticated users can upload issue images" ON storage.objects;
CREATE POLICY "Authenticated users can upload issue images"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'issue-images');

DROP POLICY IF EXISTS "Admins or owners can delete issue images" ON storage.objects;
CREATE POLICY "Admins or owners can delete issue images"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'issue-images' AND (auth.uid() = owner OR public.is_admin(auth.uid())));
