# Supabase Setup Guide for ApexTyre Admin Panel

Follow these steps to set up your Supabase project in under 2 minutes:

## 1. Create a Supabase Project
1. Go to [https://supabase.com](https://supabase.com) and create or open your project.
2. Go to **Project Settings** -> **API**.
3. Copy your **Project URL** (`https://<project-ref>.supabase.co`) and **anon public key** (`eyJhb...`).

## 2. Configure Environment Variables
In your local project directory, create or update `.env`:
```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-key
```

## 3. Run the Database Schema
1. In your Supabase Dashboard, click on **SQL Editor** on the left menu.
2. Click **New Query**.
3. Copy the entire contents of [`supabase/schema.sql`](./schema.sql) and paste it into the query editor.
4. Click **Run** (Ctrl/Cmd + Enter).
   - This creates:
     - `brands` table with indexes and constraints
     - `products` table with indexes, constraints, and auto `updated_at` trigger
     - Storage buckets: `brand-logos` and `product-images` (public read, authenticated write/delete)
     - Row Level Security (RLS) policies for tables and storage

## 4. Create Your Admin Account (Direct Password Login, No Email Confirmation)
Because public registration is disabled for security:
1. Go to **Authentication** -> **Users** in your Supabase dashboard.
2. Click **Add User** -> **Create User**.
3. Enter your admin email (e.g., `admin@apextyre.com`) and a secure password.
4. Make sure **"Auto Confirm User?"** is **checked / toggled ON** (this bypasses email confirmation completely).
5. Click **Create User**.

You can now log into your Tyre Admin Panel immediately with this email and password!

