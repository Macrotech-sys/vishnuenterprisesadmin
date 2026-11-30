-- ==============================================================================
-- Migration: Add Homepage Merchandising Toggles to Products
-- (Best Seller, Featured, New Arrival, On Sale)
-- Run this in your Supabase SQL Editor:
-- https://supabase.com/dashboard/project/uagmvwoywtzoxdkrfjto/sql
-- ==============================================================================

-- 1. Add promotional boolean toggles to products table
ALTER TABLE public.products 
ADD COLUMN IF NOT EXISTS is_best_seller BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN IF NOT EXISTS is_featured BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN IF NOT EXISTS is_new_arrival BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN IF NOT EXISTS is_on_sale BOOLEAN NOT NULL DEFAULT false;

-- 2. Add indexes for fast storefront queries on the homepage
CREATE INDEX IF NOT EXISTS idx_products_best_seller ON public.products (is_best_seller) WHERE is_best_seller = true;
CREATE INDEX IF NOT EXISTS idx_products_featured ON public.products (is_featured) WHERE is_featured = true;
CREATE INDEX IF NOT EXISTS idx_products_new_arrival ON public.products (is_new_arrival) WHERE is_new_arrival = true;
CREATE INDEX IF NOT EXISTS idx_products_on_sale ON public.products (is_on_sale) WHERE is_on_sale = true;

-- 3. Reload PostgREST schema cache
NOTIFY pgrst, 'reload schema';

