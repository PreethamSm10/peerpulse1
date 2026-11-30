DO $do$
DECLARE f text; d text;
BEGIN
  FOREACH f IN ARRAY ARRAY['pp_act','pp_claim','pp_create_request','pp_report','pp_review_report','pp_send_message','pp_set_approved','pp_set_leaderboard','pp_snapshot','pp_update_volunteer'] LOOP
    SELECT pg_get_functiondef(p.oid) INTO d FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace WHERE n.nspname = 'public' AND p.proname = f;
    d := regexp_replace(d, E'\nBEGIN\n', E'\nBEGIN\n  IF p_actor IS NULL OR p_actor IS DISTINCT FROM auth.uid() THEN RAISE EXCEPTION ''Please sign in again.''; END IF;\n');
    EXECUTE d;
  END LOOP;
END $do$;

CREATE OR REPLACE FUNCTION public.pp_mark_read(p_actor uuid)
 RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path TO 'public'
AS $$ UPDATE pp_notifications SET is_read = true WHERE user_id = p_actor AND p_actor = auth.uid() AND NOT is_read; $$;

-- First-time setup for a signed-in student: requester or volunteer only.
CREATE OR REPLACE FUNCTION public.pp_onboard(p_role text, p_name text, p_department text)
 RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Please sign in again.'; END IF;
  IF p_role NOT IN ('requester','volunteer') THEN RAISE EXCEPTION 'Choose requester or volunteer.'; END IF;
  IF length(trim(coalesce(p_name,''))) NOT BETWEEN 1 AND 60 THEN RAISE EXCEPTION 'Enter your name (up to 60 characters).'; END IF;
  IF p_department NOT IN ('Computer Science','Electronics','Mechanical','Civil') THEN RAISE EXCEPTION 'Choose a department.'; END IF;
  INSERT INTO pp_users(id, name, role, department, identity_status, approved)
  VALUES (auth.uid(), trim(p_name), p_role, p_department, 'account', false)
  ON CONFLICT (id) DO UPDATE SET name = excluded.name, role = excluded.role, department = excluded.department;
END $$;

-- Admin role is granted only by the server after it checks the admin password.
CREATE OR REPLACE FUNCTION public.pp_make_admin(p_user uuid, p_name text, p_department text)
 RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
BEGIN
  INSERT INTO pp_users(id, name, role, department, identity_status, approved)
  VALUES (p_user, left(trim(p_name), 60), 'admin', p_department, 'account', false)
  ON CONFLICT (id) DO UPDATE SET name = excluded.name, role = 'admin', department = excluded.department;
END $$;

-- Reset only touches seeded demo people, and only an admin may run it.
DO $do$
DECLARE d text;
BEGIN
  SELECT pg_get_functiondef('public.pp_reset_demo()'::regprocedure) INTO d;
  d := replace(d, 'IF pp_role(stu) = ''admin'' THEN NULL; END IF;', 'IF pp_role(auth.uid()) IS DISTINCT FROM ''admin'' THEN RAISE EXCEPTION ''Only admins can reset demo data''; END IF;');
  d := replace(d, 'DELETE FROM pp_users WHERE id IS NOT NULL;', 'DELETE FROM pp_users WHERE id::text LIKE ''00000000-0000-0000-0000-%'';');
  EXECUTE d;
END $do$;

REVOKE EXECUTE ON FUNCTION public.pp_make_admin(uuid, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.pp_make_admin(uuid, text, text) TO service_role;
REVOKE EXECUTE ON FUNCTION public.pp_notify(uuid, uuid, text, text) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.pp_notify_admins(uuid, text, text) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.pp_onboard(text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.pp_onboard(text, text, text) TO authenticated;