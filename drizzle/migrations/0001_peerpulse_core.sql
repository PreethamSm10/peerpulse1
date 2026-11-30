CREATE TABLE public.pp_users (
  id uuid PRIMARY KEY,
  name text NOT NULL,
  role text NOT NULL CHECK (role IN ('requester','volunteer','admin')),
  department text NOT NULL,
  block text,
  identity_status text NOT NULL DEFAULT 'demo',
  availability text NOT NULL DEFAULT 'available' CHECK (availability IN ('available','unavailable')),
  interests text[] NOT NULL DEFAULT '{}',
  approved boolean NOT NULL DEFAULT false
);
CREATE TABLE public.pp_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  number bigint GENERATED ALWAYS AS IDENTITY,
  requester_id uuid NOT NULL REFERENCES public.pp_users(id) ON DELETE CASCADE,
  category text NOT NULL CHECK (category IN ('Academic Assistance','Equipment and Resources','Health and First Aid','Campus Navigation','General Assistance')),
  priority text NOT NULL CHECK (priority IN ('normal','high','critical')),
  description text NOT NULL CHECK (char_length(description) BETWEEN 1 AND 280),
  block text NOT NULL,
  department text NOT NULL,
  deadline timestamptz,
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open','matched','in_progress','completed','cancelled','expired','escalated')),
  created_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz,
  confirmed_by_requester boolean NOT NULL DEFAULT false,
  confirmed_at timestamptz
);
CREATE TABLE public.pp_claims (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id uuid NOT NULL UNIQUE REFERENCES public.pp_requests(id) ON DELETE CASCADE,
  volunteer_id uuid NOT NULL REFERENCES public.pp_users(id) ON DELETE CASCADE,
  claimed_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.pp_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id uuid NOT NULL REFERENCES public.pp_requests(id) ON DELETE CASCADE,
  sender_id uuid NOT NULL REFERENCES public.pp_users(id) ON DELETE CASCADE,
  text text NOT NULL CHECK (char_length(text) BETWEEN 1 AND 500),
  sent_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.pp_notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.pp_users(id) ON DELETE CASCADE,
  request_id uuid REFERENCES public.pp_requests(id) ON DELETE CASCADE,
  type text NOT NULL,
  message text NOT NULL,
  is_read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.pp_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id uuid NOT NULL REFERENCES public.pp_users(id) ON DELETE CASCADE,
  request_id uuid NOT NULL REFERENCES public.pp_requests(id) ON DELETE CASCADE,
  reason text NOT NULL CHECK (char_length(reason) BETWEEN 1 AND 500),
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open','reviewed')),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.pp_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id uuid NOT NULL REFERENCES public.pp_requests(id) ON DELETE CASCADE,
  label text NOT NULL,
  actor_id uuid,
  at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.pp_settings (
  id int PRIMARY KEY CHECK (id = 1),
  public_leaderboard boolean NOT NULL DEFAULT true
);

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['pp_users','pp_requests','pp_claims','pp_messages','pp_notifications','pp_reports','pp_events','pp_settings'] LOOP
    EXECUTE format('GRANT SELECT ON public.%I TO anon, authenticated', t);
    EXECUTE format('GRANT ALL ON public.%I TO service_role', t);
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('CREATE POLICY "Demo data is readable" ON public.%I FOR SELECT TO anon, authenticated USING (true)', t);
  END LOOP;
END $$;

CREATE FUNCTION public.pp_notify(p_user uuid, p_request uuid, p_type text, p_msg text) RETURNS void
LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  INSERT INTO pp_notifications(user_id, request_id, type, message) VALUES (p_user, p_request, p_type, p_msg);
$$;
CREATE FUNCTION public.pp_notify_admins(p_request uuid, p_type text, p_msg text) RETURNS void
LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  INSERT INTO pp_notifications(user_id, request_id, type, message) SELECT id, p_request, p_type, p_msg FROM pp_users WHERE role = 'admin';
$$;
CREATE FUNCTION public.pp_role(p_actor uuid) RETURNS text
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$ SELECT role FROM pp_users WHERE id = p_actor $$;

CREATE FUNCTION public.pp_expire_overdue() RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE r record;
BEGIN
  FOR r IN UPDATE pp_requests SET status = 'expired' WHERE status = 'open' AND deadline IS NOT NULL AND deadline < now() RETURNING id, requester_id LOOP
    INSERT INTO pp_events(request_id, label) VALUES (r.id, 'Expired');
    PERFORM pp_notify(r.requester_id, r.id, 'expired', 'Your request expired before anyone claimed it.');
  END LOOP;
END $$;

CREATE FUNCTION public.pp_create_request(p_actor uuid, p_category text, p_priority text, p_description text, p_block text, p_deadline timestamptz, p_ack boolean) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE u pp_users; new_id uuid;
BEGIN
  SELECT * INTO u FROM pp_users WHERE id = p_actor;
  IF u.id IS NULL OR u.role <> 'requester' THEN RAISE EXCEPTION 'Only requesters can create requests'; END IF;
  IF NOT coalesce(p_ack, false) THEN RAISE EXCEPTION 'Please confirm you understand PeerPulse is not an emergency service.'; END IF;
  IF p_deadline IS NOT NULL AND p_deadline <= now() THEN RAISE EXCEPTION 'The deadline must be in the future.'; END IF;
  IF (SELECT count(*) FROM pp_requests WHERE requester_id = p_actor AND created_at > now() - interval '1 hour') >= 5 THEN
    RAISE EXCEPTION 'You can create up to 5 requests per hour. Please try again later.';
  END IF;
  INSERT INTO pp_requests(requester_id, category, priority, description, block, department, deadline)
  VALUES (p_actor, p_category, p_priority, trim(p_description), p_block, u.department, p_deadline) RETURNING id INTO new_id;
  INSERT INTO pp_events(request_id, label, actor_id) VALUES (new_id, 'Request submitted', p_actor);
  PERFORM pp_notify(p_actor, new_id, 'submitted', 'Your request was submitted.');
  RETURN new_id;
END $$;

CREATE FUNCTION public.pp_claim(p_actor uuid, p_request uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE r pp_requests; v pp_users;
BEGIN
  SELECT * INTO v FROM pp_users WHERE id = p_actor;
  IF v.id IS NULL OR v.role <> 'volunteer' THEN RAISE EXCEPTION 'Only volunteers can claim requests'; END IF;
  IF v.availability <> 'available' THEN RAISE EXCEPTION 'Set yourself as available before claiming.'; END IF;
  PERFORM pp_expire_overdue();
  IF EXISTS (SELECT 1 FROM pp_requests WHERE id = p_request AND priority = 'critical') THEN
    RAISE EXCEPTION 'Critical requests cannot be claimed. Contact campus emergency services.';
  END IF;
  IF EXISTS (SELECT 1 FROM pp_requests WHERE id = p_request AND status = 'expired') THEN
    RAISE EXCEPTION 'This request has expired and cannot be claimed.';
  END IF;
  UPDATE pp_requests SET status = 'matched'
  WHERE id = p_request AND status = 'open' AND priority <> 'critical'
    AND (deadline IS NULL OR deadline > now())
    AND NOT EXISTS (SELECT 1 FROM pp_claims WHERE request_id = p_request)
  RETURNING * INTO r;
  IF r.id IS NULL THEN RAISE EXCEPTION 'This request has just been claimed by another volunteer'; END IF;
  INSERT INTO pp_claims(request_id, volunteer_id) VALUES (p_request, p_actor);
  INSERT INTO pp_events(request_id, label, actor_id) VALUES (p_request, 'Matched with a volunteer', p_actor);
  PERFORM pp_notify(r.requester_id, p_request, 'matched', 'Your request was matched with a volunteer.');
END $$;

CREATE FUNCTION public.pp_act(p_actor uuid, p_request uuid, p_action text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE r pp_requests; vol uuid; role_ text;
BEGIN
  SELECT * INTO r FROM pp_requests WHERE id = p_request FOR UPDATE;
  IF r.id IS NULL THEN RAISE EXCEPTION 'Request not found'; END IF;
  SELECT volunteer_id INTO vol FROM pp_claims WHERE request_id = p_request;
  role_ := pp_role(p_actor);
  IF p_action = 'start' THEN
    IF vol IS DISTINCT FROM p_actor OR r.status <> 'matched' THEN RAISE EXCEPTION 'Only the assigned volunteer can start a matched request'; END IF;
    UPDATE pp_requests SET status = 'in_progress' WHERE id = p_request;
    INSERT INTO pp_events(request_id, label, actor_id) VALUES (p_request, 'Volunteer started helping', p_actor);
    PERFORM pp_notify(r.requester_id, p_request, 'started', 'Your volunteer has started helping.');
  ELSIF p_action = 'complete' THEN
    IF vol IS DISTINCT FROM p_actor OR r.status <> 'in_progress' THEN RAISE EXCEPTION 'Only the assigned volunteer can complete a request in progress'; END IF;
    UPDATE pp_requests SET status = 'completed', completed_at = now() WHERE id = p_request;
    INSERT INTO pp_events(request_id, label, actor_id) VALUES (p_request, 'Marked completed by volunteer', p_actor);
    PERFORM pp_notify(r.requester_id, p_request, 'completed', 'Your request was marked completed. Please confirm help received.');
  ELSIF p_action = 'confirm' THEN
    IF r.requester_id <> p_actor OR r.status <> 'completed' OR r.confirmed_by_requester THEN RAISE EXCEPTION 'Only the requester can confirm a completed request'; END IF;
    UPDATE pp_requests SET confirmed_by_requester = true, confirmed_at = now() WHERE id = p_request;
    INSERT INTO pp_events(request_id, label, actor_id) VALUES (p_request, 'Help received, confirmed by requester', p_actor);
    IF vol IS NOT NULL THEN PERFORM pp_notify(vol, p_request, 'confirmed', 'The requester confirmed your help. Thank you!'); END IF;
  ELSIF p_action = 'not_resolved' THEN
    IF r.requester_id <> p_actor OR r.status <> 'completed' OR r.confirmed_by_requester THEN RAISE EXCEPTION 'Only the requester can reopen a completed request'; END IF;
    DELETE FROM pp_claims WHERE request_id = p_request;
    UPDATE pp_requests SET status = 'open', completed_at = NULL WHERE id = p_request;
    INSERT INTO pp_events(request_id, label, actor_id) VALUES (p_request, 'Not resolved, reopened for another volunteer', p_actor);
    IF vol IS NOT NULL THEN PERFORM pp_notify(vol, p_request, 'reopened', 'The requester said the request was not resolved.'); END IF;
  ELSIF p_action = 'cancel' THEN
    IF r.requester_id <> p_actor OR r.status NOT IN ('open','matched') THEN RAISE EXCEPTION 'Only the requester can cancel an open or matched request'; END IF;
    UPDATE pp_requests SET status = 'cancelled' WHERE id = p_request;
    INSERT INTO pp_events(request_id, label, actor_id) VALUES (p_request, 'Cancelled by requester', p_actor);
    IF vol IS NOT NULL THEN PERFORM pp_notify(vol, p_request, 'cancelled', 'A request you claimed was cancelled.'); END IF;
  ELSIF p_action = 'escalate' THEN
    IF role_ IS NULL OR r.status IN ('completed','cancelled','escalated') THEN RAISE EXCEPTION 'This request cannot be escalated'; END IF;
    IF role_ <> 'admin' AND r.requester_id <> p_actor AND r.priority <> 'critical' THEN RAISE EXCEPTION 'Only the requester or an admin can escalate'; END IF;
    UPDATE pp_requests SET status = 'escalated' WHERE id = p_request;
    INSERT INTO pp_events(request_id, label, actor_id) VALUES (p_request, 'Escalated to campus support', p_actor);
    PERFORM pp_notify_admins(p_request, 'escalated', 'A request was escalated to campus support.');
  ELSE
    RAISE EXCEPTION 'Unknown action';
  END IF;
END $$;

CREATE FUNCTION public.pp_send_message(p_actor uuid, p_request uuid, p_text text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE r pp_requests; vol uuid;
BEGIN
  SELECT * INTO r FROM pp_requests WHERE id = p_request;
  SELECT volunteer_id INTO vol FROM pp_claims WHERE request_id = p_request;
  IF r.id IS NULL OR (p_actor <> r.requester_id AND p_actor IS DISTINCT FROM vol) THEN RAISE EXCEPTION 'Only the requester and assigned volunteer can chat'; END IF;
  INSERT INTO pp_messages(request_id, sender_id, text) VALUES (p_request, p_actor, trim(p_text));
  IF p_actor = r.requester_id THEN
    IF vol IS NOT NULL THEN PERFORM pp_notify(vol, p_request, 'message', 'New chat message on a request you are helping with.'); END IF;
  ELSE
    PERFORM pp_notify(r.requester_id, p_request, 'message', 'New chat message from your volunteer.');
  END IF;
END $$;

CREATE FUNCTION public.pp_report(p_actor uuid, p_request uuid, p_reason text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF pp_role(p_actor) IS NULL THEN RAISE EXCEPTION 'Unknown demo user'; END IF;
  INSERT INTO pp_reports(reporter_id, request_id, reason) VALUES (p_actor, p_request, trim(p_reason));
  PERFORM pp_notify_admins(p_request, 'report', 'A report was received on a request.');
END $$;

CREATE FUNCTION public.pp_review_report(p_actor uuid, p_report uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF pp_role(p_actor) IS DISTINCT FROM 'admin' THEN RAISE EXCEPTION 'Only admins can review reports'; END IF;
  UPDATE pp_reports SET status = 'reviewed' WHERE id = p_report;
END $$;

CREATE FUNCTION public.pp_mark_read(p_actor uuid) RETURNS void
LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  UPDATE pp_notifications SET is_read = true WHERE user_id = p_actor AND NOT is_read;
$$;

CREATE FUNCTION public.pp_update_volunteer(p_actor uuid, p_availability text, p_interests text[]) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF pp_role(p_actor) IS DISTINCT FROM 'volunteer' THEN RAISE EXCEPTION 'Only volunteers have availability'; END IF;
  UPDATE pp_users SET availability = p_availability, interests = p_interests WHERE id = p_actor;
END $$;

CREATE FUNCTION public.pp_set_approved(p_actor uuid, p_user uuid, p_approved boolean) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF pp_role(p_actor) IS DISTINCT FROM 'admin' THEN RAISE EXCEPTION 'Only admins can approve volunteers'; END IF;
  UPDATE pp_users SET approved = p_approved WHERE id = p_user AND role = 'volunteer';
END $$;

CREATE FUNCTION public.pp_set_leaderboard(p_actor uuid, p_public boolean) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF pp_role(p_actor) IS DISTINCT FROM 'admin' THEN RAISE EXCEPTION 'Only admins can change this setting'; END IF;
  UPDATE pp_settings SET public_leaderboard = p_public WHERE id = 1;
END $$;

CREATE FUNCTION public.pp_reset_demo() RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  stu uuid := '00000000-0000-0000-0000-000000000001';
  va uuid := '00000000-0000-0000-0000-000000000002';
  vb uuid := '00000000-0000-0000-0000-000000000003';
  vc uuid := '00000000-0000-0000-0000-000000000004';
  adm uuid := '00000000-0000-0000-0000-000000000005';
  rid uuid; i int; created timestamptz; vol uuid;
  cats text[] := ARRAY['Academic Assistance','Equipment and Resources','Campus Navigation','General Assistance','Equipment and Resources','Academic Assistance','Health and First Aid','Equipment and Resources','General Assistance','Academic Assistance','Equipment and Resources','Campus Navigation','Equipment and Resources'];
  blocks text[] := ARRAY['Main Block','Lab Block','Library','Hostel A','Lab Block','Library','Sports Ground','Hostel B','Hostel A','Main Block','Lab Block','Library','Main Block'];
  descs text[] := ARRAY['Need notes from the data structures lecture.','Need a spare lab coat for chemistry practical.','Where is the placement cell office?','Need help moving books to the library.','Need a USB-C charger for a presentation.','Need help with an exam revision plan.','Need a basic first aid kit for a scraped knee.','Need a multimeter for the circuits lab.','Need help printing an assignment.','Need help with a thermodynamics problem.','Need a spare calculator for a quiz.','Looking for the robotics club room.','Need a breadboard for a mini project.'];
  depts text[] := ARRAY['Computer Science','Electronics','Mechanical','Civil'];
  vols uuid[] := ARRAY[va, vb, vc];
BEGIN
  IF pp_role(stu) = 'admin' THEN NULL; END IF;
  DELETE FROM pp_notifications WHERE id IS NOT NULL;
  DELETE FROM pp_reports WHERE id IS NOT NULL;
  DELETE FROM pp_messages WHERE id IS NOT NULL;
  DELETE FROM pp_events WHERE id IS NOT NULL;
  DELETE FROM pp_claims WHERE id IS NOT NULL;
  DELETE FROM pp_requests WHERE id IS NOT NULL;
  DELETE FROM pp_users WHERE id IS NOT NULL;
  DELETE FROM pp_settings WHERE id IS NOT NULL;
  INSERT INTO pp_settings(id, public_leaderboard) VALUES (1, true);
  INSERT INTO pp_users(id, name, role, department, block, interests, approved) VALUES
    (stu, 'Demo Student', 'requester', 'Computer Science', 'Hostel A', '{}', false),
    (va, 'Demo Volunteer A', 'volunteer', 'Electronics', NULL, ARRAY['Equipment and Resources'], true),
    (vb, 'Demo Volunteer B', 'volunteer', 'Computer Science', NULL, ARRAY['Academic Assistance'], true),
    (vc, 'Demo Volunteer C', 'volunteer', 'Mechanical', NULL, ARRAY['Campus Navigation','General Assistance'], false),
    (adm, 'Demo Coordinator', 'admin', 'Civil', NULL, '{}', false);

  INSERT INTO pp_requests(requester_id, category, priority, description, block, department, deadline, created_at) VALUES
    (stu, 'Academic Assistance', 'high', 'Need the lab manual notes for today''s 2 PM practical.', 'Lab Block', 'Computer Science', now() + interval '3 hours', now() - interval '20 minutes'),
    (stu, 'Equipment and Resources', 'high', 'Need a spare calculator for my 2 PM laboratory session.', 'Lab Block', 'Computer Science', now() + interval '2 hours', now() - interval '15 minutes'),
    (stu, 'Campus Navigation', 'normal', 'Looking for the seminar hall on the second floor.', 'Library', 'Computer Science', NULL, now() - interval '10 minutes'),
    (stu, 'Health and First Aid', 'critical', 'A student twisted an ankle during practice.', 'Sports Ground', 'Computer Science', NULL, now() - interval '5 minutes');
  INSERT INTO pp_events(request_id, label, actor_id, at) SELECT id, 'Request submitted', stu, created_at FROM pp_requests;

  INSERT INTO pp_requests(requester_id, category, priority, description, block, department, status, created_at)
  VALUES (stu, 'General Assistance', 'normal', 'Need help carrying a small desk to Block A.', 'Hostel B', 'Computer Science', 'matched', now() - interval '40 minutes') RETURNING id INTO rid;
  INSERT INTO pp_claims(request_id, volunteer_id, claimed_at) VALUES (rid, vc, now() - interval '30 minutes');
  INSERT INTO pp_events(request_id, label, actor_id, at) VALUES (rid, 'Request submitted', stu, now() - interval '40 minutes'), (rid, 'Matched with a volunteer', vc, now() - interval '30 minutes');
  INSERT INTO pp_messages(request_id, sender_id, text, sent_at) VALUES (rid, vc, 'Hi! I can help in 15 minutes. Is the desk heavy?', now() - interval '28 minutes'), (rid, stu, 'Thanks! It is light, just awkward to carry alone.', now() - interval '26 minutes');

  INSERT INTO pp_requests(requester_id, category, priority, description, block, department, status, created_at, completed_at, confirmed_by_requester, confirmed_at)
  VALUES (stu, 'Academic Assistance', 'normal', 'Need help understanding the last lecture on signals.', 'Main Block', 'Computer Science', 'completed', now() - interval '1 day 3 hours', now() - interval '1 day 1 hour', true, now() - interval '1 day 50 minutes') RETURNING id INTO rid;
  INSERT INTO pp_claims(request_id, volunteer_id, claimed_at) VALUES (rid, vb, now() - interval '1 day 2 hours 45 minutes');
  INSERT INTO pp_events(request_id, label, actor_id, at) VALUES
    (rid, 'Request submitted', stu, now() - interval '1 day 3 hours'), (rid, 'Matched with a volunteer', vb, now() - interval '1 day 2 hours 45 minutes'),
    (rid, 'Volunteer started helping', vb, now() - interval '1 day 2 hours'), (rid, 'Marked completed by volunteer', vb, now() - interval '1 day 1 hour'),
    (rid, 'Help received, confirmed by requester', stu, now() - interval '1 day 50 minutes');

  FOR i IN 1..13 LOOP
    created := now() - make_interval(days => (i % 7), hours => 2 + (i % 5));
    vol := vols[1 + (i % 3)];
    INSERT INTO pp_requests(requester_id, category, priority, description, block, department, status, created_at, completed_at, confirmed_by_requester, confirmed_at)
    VALUES (stu, cats[i], CASE WHEN i % 4 = 0 THEN 'high' ELSE 'normal' END, descs[i], blocks[i], depts[1 + (i % 4)], 'completed', created, created + interval '70 minutes', true, created + interval '90 minutes')
    RETURNING id INTO rid;
    INSERT INTO pp_claims(request_id, volunteer_id, claimed_at) VALUES (rid, vol, created + make_interval(mins => 5 + i * 3));
    INSERT INTO pp_events(request_id, label, actor_id, at) VALUES
      (rid, 'Request submitted', stu, created), (rid, 'Matched with a volunteer', vol, created + make_interval(mins => 5 + i * 3)),
      (rid, 'Marked completed by volunteer', vol, created + interval '70 minutes'), (rid, 'Help received, confirmed by requester', stu, created + interval '90 minutes');
  END LOOP;
END $$;

SELECT public.pp_reset_demo();

DO $$
DECLARE f text;
BEGIN
  FOREACH f IN ARRAY ARRAY['pp_notify(uuid,uuid,text,text)','pp_notify_admins(uuid,text,text)','pp_role(uuid)'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon, authenticated', f);
  END LOOP;
END $$;
GRANT EXECUTE ON FUNCTION public.pp_expire_overdue(), public.pp_create_request(uuid,text,text,text,text,timestamptz,boolean), public.pp_claim(uuid,uuid), public.pp_act(uuid,uuid,text), public.pp_send_message(uuid,uuid,text), public.pp_report(uuid,uuid,text), public.pp_review_report(uuid,uuid), public.pp_mark_read(uuid), public.pp_update_volunteer(uuid,text,text[]), public.pp_set_approved(uuid,uuid,boolean), public.pp_set_leaderboard(uuid,boolean), public.pp_reset_demo() TO anon, authenticated;