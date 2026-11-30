CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL DEFAULT 'Hero',
  avatar_initials text NOT NULL DEFAULT 'H',
  points integer NOT NULL DEFAULT 0,
  streak integer NOT NULL DEFAULT 0,
  daily_rewards integer NOT NULL DEFAULT 0,
  weekly_missions integer NOT NULL DEFAULT 0,
  joined_mission_ids text[] NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Heroes read own profile" ON public.profiles FOR SELECT TO authenticated USING (auth.uid() = id);

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  n text := coalesce(nullif(trim(new.raw_user_meta_data->>'name'), ''), nullif(trim(new.raw_user_meta_data->>'full_name'), ''), split_part(coalesce(new.email, 'Hero'), '@', 1), 'Hero');
BEGIN
  INSERT INTO public.profiles (id, name, avatar_initials)
  VALUES (new.id, left(n, 40), upper(left(n, 1)))
  ON CONFLICT (id) DO NOTHING;
  RETURN new;
END;
$$;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE OR REPLACE FUNCTION public.join_mission(p_mission_id text, p_points integer)
RETURNS public.profiles LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE r public.profiles;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'not signed in'; END IF;
  IF p_points < 1 OR p_points > 1000 OR length(p_mission_id) > 64 THEN RAISE EXCEPTION 'invalid mission'; END IF;
  UPDATE public.profiles
     SET points = points + p_points,
         streak = streak + 1,
         weekly_missions = weekly_missions + 1,
         joined_mission_ids = array_append(joined_mission_ids, p_mission_id),
         updated_at = now()
   WHERE id = auth.uid() AND NOT (p_mission_id = ANY(joined_mission_ids))
  RETURNING * INTO r;
  IF r.id IS NULL THEN SELECT * INTO r FROM public.profiles WHERE id = auth.uid(); END IF;
  RETURN r;
END;
$$;
REVOKE ALL ON FUNCTION public.join_mission(text, integer) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.join_mission(text, integer) TO authenticated;