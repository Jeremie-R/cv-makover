ALTER TABLE public.cvs DROP CONSTRAINT IF EXISTS cvs_user_id_key;
ALTER TABLE public.cvs ADD COLUMN IF NOT EXISTS name text NOT NULL DEFAULT 'My CV';
CREATE INDEX IF NOT EXISTS cvs_user_id_idx ON public.cvs(user_id, updated_at DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.cvs TO authenticated;
GRANT ALL ON public.cvs TO service_role;