DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['pp_users','pp_requests','pp_claims','pp_messages','pp_notifications','pp_reports','pp_events','pp_settings'] LOOP
    EXECUTE format('DROP POLICY IF EXISTS "Demo data is readable" ON public.%I', t);
    EXECUTE format('REVOKE SELECT ON public.%I FROM anon, authenticated', t);
  END LOOP;
END $$;

CREATE FUNCTION public.pp_snapshot(p_actor uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE role_ text;
BEGIN
  PERFORM pp_expire_overdue();
  role_ := pp_role(p_actor);
  RETURN jsonb_build_object(
    'users', coalesce((SELECT jsonb_agg(to_jsonb(u) ORDER BY u.name) FROM pp_users u), '[]'),
    'requests', coalesce((SELECT jsonb_agg(to_jsonb(r) ORDER BY r.created_at DESC) FROM pp_requests r), '[]'),
    'claims', coalesce((SELECT jsonb_agg(to_jsonb(c)) FROM pp_claims c), '[]'),
    'events', coalesce((SELECT jsonb_agg(to_jsonb(e) ORDER BY e.at) FROM pp_events e), '[]'),
    'messages', coalesce((SELECT jsonb_agg(to_jsonb(m) ORDER BY m.sent_at) FROM pp_messages m
        JOIN pp_requests r ON r.id = m.request_id LEFT JOIN pp_claims c ON c.request_id = m.request_id
        WHERE role_ = 'admin' OR r.requester_id = p_actor OR c.volunteer_id = p_actor), '[]'),
    'notifications', coalesce((SELECT jsonb_agg(to_jsonb(n) ORDER BY n.created_at DESC) FROM pp_notifications n WHERE n.user_id = p_actor), '[]'),
    'reports', coalesce((SELECT jsonb_agg(to_jsonb(x) ORDER BY x.created_at DESC) FROM pp_reports x WHERE role_ = 'admin'), '[]'),
    'publicLeaderboard', coalesce((SELECT public_leaderboard FROM pp_settings WHERE id = 1), true)
  );
END $$;
GRANT EXECUTE ON FUNCTION public.pp_snapshot(uuid) TO anon, authenticated;