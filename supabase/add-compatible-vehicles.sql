-- ==============================================================================
-- Migration: Add compatible_vehicles column to products table
-- Run this in your Supabase SQL Editor:
-- https://supabase.com/dashboard/project/uagmvwoywtzoxdkrfjto/sql
-- ==============================================================================

-- 1. Add compatible_vehicles column as JSONB (defaults to empty array)
ALTER TABLE public.products 
ADD COLUMN IF NOT EXISTS compatible_vehicles JSONB DEFAULT '[]'::jsonb;

-- 2. Add GIN index for high-performance vehicle model lookups & filtering
CREATE INDEX IF NOT EXISTS idx_products_compatible_vehicles 
ON public.products USING gin (compatible_vehicles);

-- 3. Reload PostgREST schema cache
NOTIFY pgrst, 'reload schema';

