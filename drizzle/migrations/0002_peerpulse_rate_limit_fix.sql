CREATE OR REPLACE FUNCTION public.pp_create_request(p_actor uuid, p_category text, p_priority text, p_description text, p_block text, p_deadline timestamptz, p_ack boolean) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE u pp_users; new_id uuid;
BEGIN
  SELECT * INTO u FROM pp_users WHERE id = p_actor;
  IF u.id IS NULL OR u.role <> 'requester' THEN RAISE EXCEPTION 'Only requesters can create requests'; END IF;
  IF NOT coalesce(p_ack, false) THEN RAISE EXCEPTION 'Please confirm you understand PeerPulse is not an emergency service.'; END IF;
  IF p_deadline IS NOT NULL AND p_deadline <= now() THEN RAISE EXCEPTION 'The deadline must be in the future.'; END IF;
  -- Count submissions made through the app (each one leaves a "submitted" notification); seeded demo rows don't.
  IF (SELECT count(*) FROM pp_notifications WHERE user_id = p_actor AND type = 'submitted' AND created_at > now() - interval '1 hour') >= 5 THEN
    RAISE EXCEPTION 'You can create up to 5 requests per hour. Please try again later.';
  END IF;
  INSERT INTO pp_requests(requester_id, category, priority, description, block, department, deadline)
  VALUES (p_actor, p_category, p_priority, trim(p_description), p_block, u.department, p_deadline) RETURNING id INTO new_id;
  INSERT INTO pp_events(request_id, label, actor_id) VALUES (new_id, 'Request submitted', p_actor);
  PERFORM pp_notify(p_actor, new_id, 'submitted', 'Your request was submitted.');
  RETURN new_id;
END $$;