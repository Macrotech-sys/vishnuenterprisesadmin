export interface Brand {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  description: string | null;
  status: boolean;
  created_at: string;
}

export type TyreType = 'Tubeless' | 'Tube Type' | 'Other';
export type VehicleType = 'Car' | 'SUV' | 'Bike' | 'Truck' | 'Other';

export interface Product {
  id: string;
  brand_id: string;
  name: string;
  slug: string;
  sku: string;
  description: string | null;
  images: string[]; // JSONB stored array of image URLs
  tyre_size: string | null;
  width: string | null;
  aspect_ratio: string | null;
  rim_diameter: string | null;
  tyre_type: TyreType;
  vehicle_type: VehicleType;
  mrp: number;
  selling_price: number;
  stock_quantity: number;
  status: boolean;
  is_best_seller?: boolean;
  is_featured?: boolean;
  is_new_arrival?: boolean;
  is_on_sale?: boolean;
  compatible_vehicles?: string[]; // e.g. ["Hyundai - Creta", "Hyundai - i20", "Hyundai - Alcazar"]
  created_at: string;
  updated_at: string;
  // Joined relation:
  brand?: Brand;
}

export interface BrandFormData {
  name: string;
  slug: string;
  description: string;
  status: boolean;
  logo_file?: File | null;
  existing_logo_url?: string | null;
}

export interface ProductFormData {
  name: string;
  brand_id: string;
  sku: string;
  description: string;
  tyre_size: string;
  width: string;
  aspect_ratio: string;
  rim_diameter: string;
  tyre_type: TyreType;
  vehicle_type: VehicleType;
  mrp: number | '';
  selling_price: number | '';
  stock_quantity: number | '';
  status: boolean;
  images: string[]; // existing images
  new_files: File[]; // newly added files to upload
}

export interface DashboardStats {
  totalBrands: number;
  totalProducts: number;
  recentBrands: Brand[];
  recentProducts: (Product & { brand?: Brand })[];
}


export type BannerMediaType = 'image' | 'video' | 'gif';
export type BannerPlacement =
  | 'Hero Section'
  | 'Middle Section'
  | 'Promotional Section'
  | 'Footer Banner'
  | 'Popup Banner'
  | 'Other';

export interface BannerStyling {
  title_color?: string;
  title_gradient?: 'none' | 'flame' | 'gold' | 'neon' | 'sunset';
  subtitle_color?: string;
  subtitle_bg?: string;
  description_color?: string;
  cta_bg_color?: string;
  cta_text_color?: string;
  cta_shape?: 'rounded' | 'pill' | 'square' | 'skew';
  font_family?: 'sans' | 'sport' | 'serif' | 'mono' | 'heavy';
  font_size?: 'medium' | 'large' | 'jumbo';
  font_weight?: 'semibold' | 'bold' | 'extrabold' | 'black';
  text_transform?: 'uppercase' | 'normal';
  animation_effect?: 'none' | 'fade' | 'slide-up' | 'slide-left' | 'zoom' | 'pulse';
  animation_speed?: 'fast' | 'normal' | 'cinematic';
  bg_animation?: 'none' | 'ken-burns' | 'float';
  text_alignment?: 'left' | 'center' | 'right';
  vertical_align?: 'top' | 'center' | 'bottom';
  hero_layout?: 'full-overlay' | 'card-glass' | 'split-contrast' | 'sport-racing';
  overlay_opacity?: number; // 0, 25, 50, 70, 85
}

export interface Banner {
  id: string;
  title: string;
  subtitle: string | null;
  description: string | null;
  media_type: BannerMediaType;
  desktop_media_url: string;
  mobile_media_url: string | null;
  cta_text: string | null;
  cta_url: string | null;
  placement: BannerPlacement;
  display_order: number;
  status: boolean;
  start_date: string | null;
  end_date: string | null;
  created_at: string;
  updated_at: string;
  styling?: BannerStyling | null;
}

export interface ShopStyling {
  name_color?: string;
  name_gradient?: 'none' | 'flame' | 'gold' | 'neon' | 'sunset';
  accent_color?: string;
  card_bg_color?: string;
  service_pill_bg?: string;
  service_pill_color?: string;
  font_family?: 'sans' | 'sport' | 'serif' | 'mono' | 'heavy';
  font_size?: 'medium' | 'large' | 'jumbo';
  font_weight?: 'semibold' | 'bold' | 'extrabold' | 'black';
  text_transform?: 'uppercase' | 'normal';
  animation_effect?: 'none' | 'fade' | 'slide-up' | 'slide-left' | 'zoom' | 'pulse';
  animation_speed?: 'fast' | 'normal' | 'cinematic';
  hero_layout?: 'hero-banner' | 'card-glass' | 'split-visual' | 'racing-stripe';
  overlay_opacity?: number;
}

export interface Shop {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  cover_image_url: string | null;
  gallery_images: string[];
  address: string;
  city: string;
  state: string;
  pincode: string | null;
  phone: string;
  whatsapp: string | null;
  email: string | null;
  google_maps_url: string | null;
  opening_time: string | null;
  closing_time: string | null;
  weekly_off: string | null;
  description: string | null;
  services: string[];
  is_featured: boolean;
  display_order: number;
  status: boolean;
  created_at: string;
  updated_at: string;
  styling?: ShopStyling | null;
}

export interface FooterLink {
  id: string;
  label: string;
  url: string;
  enabled: boolean;
}

export interface SocialLink {
  id: string;
  platform: string;
  url: string;
  enabled: boolean;
}

export interface FooterStyling {
  bg_color?: string;
  company_color?: string;
  company_gradient?: 'none' | 'flame' | 'gold' | 'neon' | 'sunset';
  heading_color?: string;
  text_color?: string;
  link_color?: string;
  accent_color?: string;
  copyright_color?: string;
  font_family?: 'sans' | 'sport' | 'serif' | 'mono' | 'heavy';
  animation_effect?: 'none' | 'fade' | 'slide-up' | 'glow' | 'pulse';
  border_color?: string;
}

export interface FooterSettings {
  id: string;
  company_name: string;
  logo_url: string | null;
  description: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  whatsapp: string | null;
  copyright_text: string | null;
  quick_links: FooterLink[];
  legal_links: FooterLink[];
  social_links: SocialLink[];
  payment_badges: string[];
  updated_at: string;
  styling?: FooterStyling | null;
}

export interface ProductCardDesign {
  // Section Header
  section_tag?: string; // e.g. "TOP SELLING FITMENTS"
  section_title?: string; // e.g. "Best Selling Tyre Models"
  section_subtitle?: string; // e.g. "Our most popular road-tested tyres..."
  
  // Card Container & Shape
  card_bg?: string; // e.g. "#FFFFFF" or dark
  card_corner?: 'rounded-xl' | 'rounded-2xl' | 'rounded-3xl' | 'rounded-none';
  card_border_color?: string; // e.g. "#E2E8F0"
  card_shadow?: 'none' | 'sm' | 'md' | 'xl' | 'glow';
  card_hover_lift?: boolean;

  // Best Seller / Promo Badge
  badge_text?: string; // e.g. "★ BEST SELLER"
  badge_style?: 'pill' | 'ribbon' | 'chamfer' | 'flag';
  badge_color?: string; // e.g. "#EF4444"
  badge_text_color?: string; // e.g. "#FFFFFF"
  badge_gradient?: 'none' | 'flame' | 'gold' | 'neon';

  // Tyre Image Framing & Cut
  image_presentation?: 'half-rim' | 'full-wheel' | 'dynamic-cut' | 'flush';
  image_aspect?: '1:1' | '4:3' | '16:9';
  image_zoom?: number; // 90 to 140 (%)
  image_bg_color?: string; // e.g. "#F8FAFC" or transparent
  image_padding?: 'none' | 'compact' | 'standard' | 'spacious';

  // Stock Tag
  stock_tag_text?: string; // e.g. "In stock"
  stock_tag_style?: 'pill' | 'subtle' | 'dot' | 'none';
  stock_tag_color?: string;

  // Typography & Content
  font_family?: 'sans' | 'sport' | 'heavy' | 'serif' | 'mono';
  title_color?: string; // e.g. "#0F172A"
  title_case?: 'uppercase' | 'normal';
  subtitle_color?: string; // e.g. "#94A3B8"
  price_color?: string; // e.g. "#0F172A"
  price_font_size?: 'normal' | 'large' | 'extralarge';
  show_mrp_strikethrough?: boolean;

  // CTA Button
  cta_text?: string; // e.g. "Enquire on WhatsApp"
  cta_color?: string; // e.g. "#10B981" or "#25D366" (WhatsApp green)
  cta_text_color?: string; // e.g. "#FFFFFF"
  cta_shape?: 'pill' | 'rounded' | 'square';
  cta_icon?: 'whatsapp' | 'shopping-cart' | 'phone' | 'none';
  cta_animation?: 'none' | 'pulse' | 'glow';
}

export interface BrandCardDesign {
  // Section Header
  section_title?: string; // e.g. "SHOP BY BRAND"
  section_subtitle?: string; // e.g. "Discover world-class performance..."
  header_accent_word?: string; // e.g. "BRAND"
  header_accent_color?: string; // e.g. "#EF4444"

  // Card Container & Shape
  card_corner?: 'rounded-xl' | 'rounded-2xl' | 'rounded-3xl' | 'rounded-none';
  card_bg?: string; // e.g. "#FFFFFF" or soft tint
  card_border_color?: string; // e.g. "#E2E8F0"
  card_shadow?: 'none' | 'sm' | 'md' | 'xl';
  card_height?: 'compact' | 'standard' | 'tall';

  // Highlight / Selected / Hover Accent
  highlight_border_color?: string; // e.g. "#EF4444"
  highlight_bg_tint?: string; // e.g. "#FEF2F2"
  highlight_glow?: 'subtle' | 'vibrant' | 'none';

  // Brand Logo Container Box
  logo_box_style?: 'nested-light' | 'white-boxed' | 'transparent' | 'bordered';
  logo_box_bg?: string; // e.g. "#F8FAFC"
  logo_box_corner?: 'rounded-lg' | 'rounded-xl' | 'rounded-2xl' | 'rounded-none';
  logo_padding?: 'compact' | 'standard' | 'spacious';
  logo_size?: 'small' | 'medium' | 'large';

  // Typography & Links
  font_family?: 'sans' | 'sport' | 'heavy' | 'serif' | 'mono';
  brand_name_color?: string; // e.g. "#0F172A"
  brand_name_hover_color?: string; // e.g. "#EF4444"
  brand_name_case?: 'uppercase' | 'titlecase';
  brand_name_size?: 'small' | 'medium' | 'large';

  // "View Tyres ->" CTA Link
  link_text?: string; // e.g. "View Tyres →"
  link_color?: string; // e.g. "#64748B"
  link_hover_color?: string; // e.g. "#EF4444"
  show_link_arrow?: boolean;

  // Layout & Presentation
  layout_mode?: 'grid' | 'carousel';
  grid_columns?: 3 | 4 | 5 | 6;
  card_gap?: 'compact' | 'standard' | 'spacious';
}

export interface CardDesignsSettings {
  id?: string;
  product_card: ProductCardDesign;
  brand_card: BrandCardDesign;
  updated_at?: string;
}

export type EnquiryStatus = 'New' | 'Contacted' | 'Quoted' | 'Converted' | 'Closed';

export interface Enquiry {
  id: string;
  reference_no: string;
  customer_name: string;
  phone: string;
  email: string | null;
  product_id: string | null;
  product_name: string | null;
  vehicle_manufacturer: string | null;
  vehicle_model: string | null;
  vehicle_variant: string | null;
  tyre_size: string | null;
  quantity: number;
  message: string | null;
  status: string;
  source: string;
  created_at: string;
  updated_at: string;
}
