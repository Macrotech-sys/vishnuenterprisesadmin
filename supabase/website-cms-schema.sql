-- ==============================================================================
-- ApexTyre Website CMS Schema Migration
-- Banners & Hero Section, Store Locations (Shops), Dynamic Footer Management
-- Run this in your Supabase SQL Editor:
-- https://supabase.com/dashboard/project/uagmvwoywtzoxdkrfjto/sql
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. BANNERS & HERO SECTIONS TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.banners (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT,
    subtitle TEXT,
    description TEXT,
    media_type TEXT NOT NULL DEFAULT 'image' CHECK (media_type IN ('image', 'video', 'gif')),
    desktop_media_url TEXT,
    mobile_media_url TEXT,
    cta_text TEXT,
    cta_url TEXT,
    placement TEXT NOT NULL DEFAULT 'Hero Section' CHECK (placement IN ('Hero Section', 'Middle Section', 'Promotional Section', 'Footer Banner', 'Popup Banner', 'Other')),
    display_order INTEGER NOT NULL DEFAULT 0,
    status BOOLEAN NOT NULL DEFAULT true,
    start_date TIMESTAMPTZ,
    end_date TIMESTAMPTZ,
    styling JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_banners_placement ON public.banners (placement);
CREATE INDEX IF NOT EXISTS idx_banners_status ON public.banners (status);
CREATE INDEX IF NOT EXISTS idx_banners_display_order ON public.banners (display_order ASC);
CREATE INDEX IF NOT EXISTS idx_banners_created_at ON public.banners (created_at DESC);

-- ------------------------------------------------------------------------------
-- 2. SHOPS / STORE LOCATIONS TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.shops (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT,
    slug TEXT NOT NULL UNIQUE,
    logo_url TEXT,
    cover_image_url TEXT,
    gallery_images JSONB NOT NULL DEFAULT '[]'::jsonb,
    address TEXT,
    city TEXT,
    state TEXT,
    pincode TEXT,
    phone TEXT,
    whatsapp TEXT,
    email TEXT,
    google_maps_url TEXT,
    opening_time TEXT DEFAULT '09:00 AM',
    closing_time TEXT DEFAULT '08:00 PM',
    weekly_off TEXT DEFAULT 'Open 7 Days',
    description TEXT,
    services JSONB NOT NULL DEFAULT '[]'::jsonb,
    is_featured BOOLEAN NOT NULL DEFAULT false,
    display_order INTEGER NOT NULL DEFAULT 0,
    status BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_shops_city ON public.shops (city);
CREATE INDEX IF NOT EXISTS idx_shops_state ON public.shops (state);
CREATE INDEX IF NOT EXISTS idx_shops_status ON public.shops (status);
CREATE INDEX IF NOT EXISTS idx_shops_is_featured ON public.shops (is_featured);
CREATE INDEX IF NOT EXISTS idx_shops_display_order ON public.shops (display_order ASC);

-- ------------------------------------------------------------------------------
-- 3. FOOTER SETTINGS TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.footer_settings (
    id UUID PRIMARY KEY DEFAULT '00000000-0000-0000-0000-000000000001',
    company_name TEXT DEFAULT 'Vishnu Enterprises',
    logo_url TEXT,
    description TEXT DEFAULT 'Leading online tyre retail, wheel alignment, and door-step tyre fitment network.',
    phone TEXT DEFAULT '+91 98765 43210',
    email TEXT DEFAULT 'support@vishnuenterprises.com',
    address TEXT DEFAULT 'Vishnu Enterprises Corporate Plaza, Link Road, Mumbai, Maharashtra 400051',
    whatsapp TEXT DEFAULT '+91 98765 43210',
    copyright_text TEXT DEFAULT '© 2026 Vishnu Enterprises. All rights reserved.',
    quick_links JSONB NOT NULL DEFAULT '[
      {"id": "ql-1", "label": "Find Tyres by Size", "url": "/tyres/search-by-size", "enabled": true},
      {"id": "ql-2", "label": "Search by Car Model", "url": "/tyres/search-by-car", "enabled": true},
      {"id": "ql-3", "label": "Wheel Alignment & Balancing", "url": "/services/wheel-alignment", "enabled": true},
      {"id": "ql-4", "label": "Tyre Warranty Claims", "url": "/warranty-registration", "enabled": true},
      {"id": "ql-5", "label": "Locate Physical Store", "url": "/shops", "enabled": true}
    ]'::jsonb,
    legal_links JSONB NOT NULL DEFAULT '[
      {"id": "ll-1", "label": "Privacy Policy", "url": "/privacy-policy", "enabled": true},
      {"id": "ll-2", "label": "Terms & Conditions", "url": "/terms-and-conditions", "enabled": true},
      {"id": "ll-3", "label": "Return & Refund Policy", "url": "/refund-policy", "enabled": true},
      {"id": "ll-4", "label": "Warranty Terms", "url": "/warranty-terms", "enabled": true}
    ]'::jsonb,
    social_links JSONB NOT NULL DEFAULT '[
      {"id": "sl-1", "platform": "Instagram", "url": "https://instagram.com/vishnuenterprises", "enabled": true},
      {"id": "sl-2", "platform": "Facebook", "url": "https://facebook.com/vishnuenterprises", "enabled": true},
      {"id": "sl-3", "platform": "YouTube", "url": "https://youtube.com/@vishnuenterprises", "enabled": true},
      {"id": "sl-4", "platform": "LinkedIn", "url": "https://linkedin.com/company/vishnuenterprises", "enabled": true},
      {"id": "sl-5", "platform": "Twitter", "url": "https://x.com/vishnuenterprises", "enabled": true}
    ]'::jsonb,
    payment_badges JSONB NOT NULL DEFAULT '["Visa", "Mastercard", "RuPay", "UPI", "Net Banking", "EMI Available"]'::jsonb,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- Insert default single record if not present
INSERT INTO public.footer_settings (id, company_name)
VALUES ('00000000-0000-0000-0000-000000000001', 'Vishnu Enterprises')
ON CONFLICT (id) DO NOTHING;

-- ------------------------------------------------------------------------------
-- 4. MAKE ALL FIELDS OPTIONAL (DROP NOT NULL ON EXISTING TABLES)
-- ------------------------------------------------------------------------------
DO $$
BEGIN
    -- Banners
    ALTER TABLE public.banners ALTER COLUMN title DROP NOT NULL;
    ALTER TABLE public.banners ALTER COLUMN desktop_media_url DROP NOT NULL;
    ALTER TABLE public.banners ADD COLUMN IF NOT EXISTS styling JSONB DEFAULT '{}'::jsonb;

    -- Shops
    ALTER TABLE public.shops ALTER COLUMN name DROP NOT NULL;
    ALTER TABLE public.shops ALTER COLUMN address DROP NOT NULL;
    ALTER TABLE public.shops ALTER COLUMN city DROP NOT NULL;
    ALTER TABLE public.shops ALTER COLUMN state DROP NOT NULL;
    ALTER TABLE public.shops ALTER COLUMN phone DROP NOT NULL;

    -- Footer Settings
    ALTER TABLE public.footer_settings ALTER COLUMN company_name DROP NOT NULL;
EXCEPTION
    WHEN OTHERS THEN NULL;
END $$;

-- ------------------------------------------------------------------------------
-- 5. GRANTS FOR POSTGREST API
-- ------------------------------------------------------------------------------
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON TABLE public.banners TO anon, authenticated, service_role;
GRANT ALL ON TABLE public.shops TO anon, authenticated, service_role;
GRANT ALL ON TABLE public.footer_settings TO anon, authenticated, service_role;

GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL ROUTINES IN SCHEMA public TO anon, authenticated, service_role;

ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON ROUTINES TO anon, authenticated, service_role;

-- ------------------------------------------------------------------------------
-- 5. ROW LEVEL SECURITY (RLS) POLICIES
-- ------------------------------------------------------------------------------
ALTER TABLE public.banners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shops ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.footer_settings ENABLE ROW LEVEL SECURITY;

-- BANNERS RLS
DROP POLICY IF EXISTS "Allow authenticated full access to banners" ON public.banners;
CREATE POLICY "Allow authenticated full access to banners"
ON public.banners FOR ALL TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public read access to active banners" ON public.banners;
CREATE POLICY "Allow public read access to active banners"
ON public.banners FOR SELECT TO anon USING (status = true);

-- SHOPS RLS
DROP POLICY IF EXISTS "Allow authenticated full access to shops" ON public.shops;
CREATE POLICY "Allow authenticated full access to shops"
ON public.shops FOR ALL TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public read access to active shops" ON public.shops;
CREATE POLICY "Allow public read access to active shops"
ON public.shops FOR SELECT TO anon USING (status = true);

-- FOOTER SETTINGS RLS
DROP POLICY IF EXISTS "Allow authenticated full access to footer_settings" ON public.footer_settings;
CREATE POLICY "Allow authenticated full access to footer_settings"
ON public.footer_settings FOR ALL TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public read access to footer_settings" ON public.footer_settings;
CREATE POLICY "Allow public read access to footer_settings"
ON public.footer_settings FOR SELECT TO anon USING (true);

-- ------------------------------------------------------------------------------
-- 6. STORAGE BUCKETS SETUP
-- ------------------------------------------------------------------------------
-- Insert website-banners bucket (images, videos, gifs up to 50MB)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'website-banners',
    'website-banners',
    true,
    52428800, -- 50MB
    ARRAY['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/avif', 'image/gif', 'video/mp4', 'video/webm']
)
ON CONFLICT (id) DO UPDATE SET
    public = true,
    file_size_limit = 52428800,
    allowed_mime_types = ARRAY['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/avif', 'image/gif', 'video/mp4', 'video/webm'];

-- Insert shop-images bucket (logos, cover photos, shop galleries up to 10MB)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'shop-images',
    'shop-images',
    true,
    10485760, -- 10MB
    ARRAY['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/svg+xml']
)
ON CONFLICT (id) DO UPDATE SET
    public = true,
    file_size_limit = 10485760,
    allowed_mime_types = ARRAY['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/svg+xml'];

-- Storage Policies for website-banners
DROP POLICY IF EXISTS "Public can view website banners" ON storage.objects;
CREATE POLICY "Public can view website banners"
ON storage.objects FOR SELECT USING (bucket_id = 'website-banners');

DROP POLICY IF EXISTS "Authenticated can upload website banners" ON storage.objects;
CREATE POLICY "Authenticated can upload website banners"
ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'website-banners');

DROP POLICY IF EXISTS "Authenticated can update website banners" ON storage.objects;
CREATE POLICY "Authenticated can update website banners"
ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'website-banners');

DROP POLICY IF EXISTS "Authenticated can delete website banners" ON storage.objects;
CREATE POLICY "Authenticated can delete website banners"
ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'website-banners');

-- Storage Policies for shop-images
DROP POLICY IF EXISTS "Public can view shop images" ON storage.objects;
CREATE POLICY "Public can view shop images"
ON storage.objects FOR SELECT USING (bucket_id = 'shop-images');

DROP POLICY IF EXISTS "Authenticated can upload shop images" ON storage.objects;
CREATE POLICY "Authenticated can upload shop images"
ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'shop-images');

DROP POLICY IF EXISTS "Authenticated can update shop images" ON storage.objects;
CREATE POLICY "Authenticated can update shop images"
ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'shop-images');

DROP POLICY IF EXISTS "Authenticated can delete shop images" ON storage.objects;
CREATE POLICY "Authenticated can delete shop images"
ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'shop-images');

-- ------------------------------------------------------------------------------
-- 7. CUSTOMER ENQUIRIES TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.enquiries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reference_no TEXT NOT NULL UNIQUE,
    customer_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT,
    product_id UUID,
    product_name TEXT,
    vehicle_manufacturer TEXT,
    vehicle_model TEXT,
    vehicle_variant TEXT,
    tyre_size TEXT,
    quantity INTEGER NOT NULL DEFAULT 4,
    message TEXT,
    status TEXT NOT NULL DEFAULT 'New',
    source TEXT NOT NULL DEFAULT 'Website Modal',
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

GRANT ALL ON TABLE public.enquiries TO anon, authenticated, service_role;
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public insert enquiries" ON public.enquiries;
CREATE POLICY "Allow public insert enquiries"
ON public.enquiries FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated manage enquiries" ON public.enquiries;
CREATE POLICY "Allow authenticated manage enquiries"
ON public.enquiries FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Notify PostgREST to reload schema
NOTIFY pgrst, 'reload schema';

