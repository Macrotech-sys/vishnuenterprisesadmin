# ApexTyre Premium Admin Portal

A modern, responsive, high-performance administration portal for tyre e-commerce platforms built with **React**, **Vite**, **TypeScript**, **Tailwind CSS**, and **Supabase** (PostgreSQL Database, Authentication, and Storage).

---

## Features

- **Executive Automotive UI/UX**: Minimalist dark sidebar, high-contrast typography, clean tables, modal workflows, and responsive design.
- **Admin Authentication**: Direct email and password login, session persistence, protected admin routes, and no public registration.
- **Live Supabase Dashboard**: Real-time KPI counts (`Total Brands`, `Total Products`) and recently added brands & products without any mock or dummy data.
- **Brand Management**:
  - Add, edit, delete, search, and toggle active/inactive status for tyre brands.
  - Upload brand logos directly to Supabase Storage (`brand-logos` bucket).
  - Instant logo preview, file validation (format & max 5MB size), and automatic storage cleanup upon deletion.
  - Unique brand names and slug management.
- **Product Management**:
  - Full tyre specification management: Tyre Size, Width, Aspect Ratio, Rim Diameter, Tyre Type (Tubeless / Tube Type), and Vehicle Type (Car, SUV, Bike, Truck, Other).
  - Dynamic brand selector.
  - Multi-image photo gallery upload to Supabase Storage (`product-images` bucket) with thumbnail previews, primary image designation, and file replacement/removal.
  - MRP, Selling Price, and real-time Stock Quantity tracking.
  - Instant search (by tyre name, SKU, tyre size, or brand).
  - Multi-criteria filtering by Brand, Vehicle Type, and Status (Active/Inactive).
  - Multi-criteria sorting by Price (Low/High), Date (Newest/Oldest), Stock (Low/High), and Name.
- **Robust Supabase Backend**:
  - PostgreSQL schema with foreign keys, indexes, and automatic `updated_at` triggers.
  - Row Level Security (RLS) policies on tables and storage objects.
  - Storage buckets for brand logos and product images.

---

## Quick Setup Instructions

### 1. Configure Environment Variables
Copy `.env.example` to `.env` and fill in your Supabase project credentials:
```bash
cp .env.example .env
```
In `.env`:
```env
VITE_SUPABASE_URL=https://<your-project-id>.supabase.co
VITE_SUPABASE_ANON_KEY=<your-anon-public-key>
```

### 2. Set Up Supabase Database & Storage
1. Open your project on [Supabase](https://supabase.com).
2. Navigate to **SQL Editor** -> **New Query**.
3. Copy and run the entire SQL script from [`supabase/schema.sql`](./supabase/schema.sql).
   - This sets up the `brands` table, `products` table, indexes, triggers, storage buckets (`brand-logos`, `product-images`), and Row Level Security (RLS) policies.

### 3. Create Your Admin User (Direct Email & Password)
Because public registration is disabled:
1. Go to **Authentication** -> **Users** in your Supabase dashboard.
2. Click **Add User** -> **Create User**.
3. Enter your admin email (e.g. `admin@apextyre.com`) and a secure password.
4. Check **"Auto Confirm User?"** to bypass email confirmation.
5. Click **Create User**.

### 4. Run Locally
```bash
npm install
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser and sign in with your admin credentials.

### 5. Build for Production
```bash
npm run build
```
The optimized bundle will be generated in `dist/`.

