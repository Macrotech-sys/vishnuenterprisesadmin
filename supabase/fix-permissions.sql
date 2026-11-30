-- ==============================================================================
-- Quick Fix for 403 / 42501 "permission denied for table brands/products"
-- Run this in your Supabase SQL Editor: https://supabase.com/dashboard/project/uagmvwoywtzoxdkrfjto/sql
-- ==============================================================================

-- 1. Grant schema usage to API roles
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

-- 2. Grant table access to API roles
GRANT ALL ON TABLE public.brands TO anon, authenticated, service_role;
GRANT ALL ON TABLE public.products TO anon, authenticated, service_role;

-- 3. Grant privileges on all current and future objects
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL ROUTINES IN SCHEMA public TO anon, authenticated, service_role;

ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON ROUTINES TO anon, authenticated, service_role;

-- 4. Re-confirm Row Level Security (RLS) is active and configured
ALTER TABLE public.brands ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- Brands RLS
DROP POLICY IF EXISTS "Allow authenticated full access to brands" ON public.brands;
CREATE POLICY "Allow authenticated full access to brands"
ON public.brands
FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public read access to active brands" ON public.brands;
CREATE POLICY "Allow public read access to active brands"
ON public.brands
FOR SELECT
TO anon
USING (status = true);

-- Products RLS
DROP POLICY IF EXISTS "Allow authenticated full access to products" ON public.products;
CREATE POLICY "Allow authenticated full access to products"
ON public.products
FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public read access to active products" ON public.products;
CREATE POLICY "Allow public read access to active products"
ON public.products
FOR SELECT
TO anon
USING (status = true);

-- 5. Force schema cache reload in PostgREST
NOTIFY pgrst, 'reload schema';

