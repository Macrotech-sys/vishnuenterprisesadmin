import { ProductCardDesign, BrandCardDesign, CardDesignsSettings } from '../types';
import { supabase } from './supabase';

export const FIXED_CARD_DESIGNS_ID = '00000000-0000-0000-0000-000000000002';
export const LOCAL_STORAGE_CARD_DESIGNS_KEY = 'vishnu_website_card_designs';

export const DEFAULT_PRODUCT_CARD_DESIGN: ProductCardDesign = {
  section_tag: 'TOP SELLING FITMENTS',
  section_title: 'Best Selling Tyre Models',
  section_subtitle: 'Our most popular road-tested tyres with certified OEM vehicle fitment, long tread life, and verified highway mileage.',
  card_bg: '#FFFFFF',
  card_corner: 'rounded-3xl',
  card_border_color: '#E2E8F0',
  card_shadow: 'sm',
  card_hover_lift: true,

  badge_text: '★ BEST SELLER',
  badge_style: 'pill',
  badge_color: '#EF4444',
  badge_text_color: '#FFFFFF',
  badge_gradient: 'none',

  image_presentation: 'half-rim',
  image_aspect: '1:1',
  image_zoom: 100,
  image_bg_color: 'transparent',
  image_padding: 'standard',

  stock_tag_text: 'In stock',
  stock_tag_style: 'pill',
  stock_tag_color: '#64748B',

  font_family: 'sans',
  title_color: '#0F172A',
  title_case: 'normal',
  subtitle_color: '#94A3B8',
  price_color: '#0F172A',
  price_font_size: 'large',
  show_mrp_strikethrough: false,

  cta_text: 'Enquire on WhatsApp',
  cta_color: '#10B981',
  cta_text_color: '#FFFFFF',
  cta_shape: 'pill',
  cta_icon: 'whatsapp',
  cta_animation: 'none',
};

export const DEFAULT_BRAND_CARD_DESIGN: BrandCardDesign = {
  section_title: 'SHOP BY BRAND',
  section_subtitle: 'Discover world-class performance and genuine manufacturer warranty from the finest tyre makers.',
  header_accent_word: 'BRAND',
  header_accent_color: '#EF4444',

  card_corner: 'rounded-2xl',
  card_bg: '#FFFFFF',
  card_border_color: '#E2E8F0',
  card_shadow: 'none',
  card_height: 'standard',

  highlight_border_color: '#EF4444',
  highlight_bg_tint: '#FFF1F2',
  highlight_glow: 'subtle',

  logo_box_style: 'nested-light',
  logo_box_bg: '#F8FAFC',
  logo_box_corner: 'rounded-xl',
  logo_padding: 'standard',
  logo_size: 'medium',

  font_family: 'sans',
  brand_name_color: '#0F172A',
  brand_name_hover_color: '#EF4444',
  brand_name_case: 'uppercase',
  brand_name_size: 'medium',

  link_text: 'View Tyres →',
  link_color: '#64748B',
  link_hover_color: '#EF4444',
  show_link_arrow: true,

  layout_mode: 'grid',
  grid_columns: 5,
  card_gap: 'standard',
};

export const DEFAULT_CARD_DESIGNS_SETTINGS: CardDesignsSettings = {
  id: FIXED_CARD_DESIGNS_ID,
  product_card: DEFAULT_PRODUCT_CARD_DESIGN,
  brand_card: DEFAULT_BRAND_CARD_DESIGN,
};

/**
 * Load card design settings from Supabase (with fallback to localStorage/defaults)
 */
export async function loadCardDesigns(): Promise<CardDesignsSettings> {
  try {
    // 1. Try from card_designs table
    const { data, error } = await supabase
      .from('card_designs')
      .select('*')
      .limit(1)
      .maybeSingle();

    if (!error && data) {
      const merged: CardDesignsSettings = {
        id: data.id || FIXED_CARD_DESIGNS_ID,
        product_card: { ...DEFAULT_PRODUCT_CARD_DESIGN, ...(data.product_card || {}) },
        brand_card: { ...DEFAULT_BRAND_CARD_DESIGN, ...(data.brand_card || {}) },
        updated_at: data.updated_at,
      };
      // Cache locally
      localStorage.setItem(LOCAL_STORAGE_CARD_DESIGNS_KEY, JSON.stringify(merged));
      return merged;
    }

    // 2. Fallback: check localStorage
    const cached = localStorage.getItem(LOCAL_STORAGE_CARD_DESIGNS_KEY);
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        return {
          id: FIXED_CARD_DESIGNS_ID,
          product_card: { ...DEFAULT_PRODUCT_CARD_DESIGN, ...(parsed.product_card || {}) },
          brand_card: { ...DEFAULT_BRAND_CARD_DESIGN, ...(parsed.brand_card || {}) },
        };
      } catch (e) {
        // ignore
      }
    }
  } catch (err) {
    console.warn('Could not fetch card_designs from remote, using defaults/cached', err);
  }

  return { ...DEFAULT_CARD_DESIGNS_SETTINGS };
}

/**
 * Save card design settings to Supabase and cache locally
 */
export async function saveCardDesigns(settings: {
  product_card: ProductCardDesign;
  brand_card: BrandCardDesign;
}): Promise<void> {
  const payload = {
    id: FIXED_CARD_DESIGNS_ID,
    product_card: settings.product_card,
    brand_card: settings.brand_card,
    updated_at: new Date().toISOString(),
  };

  // Cache locally immediately
  try {
    localStorage.setItem(LOCAL_STORAGE_CARD_DESIGNS_KEY, JSON.stringify(payload));
  } catch (e) {
    // ignore
  }

  try {
    // Upsert into card_designs table
    const { error } = await supabase
      .from('card_designs')
      .upsert(payload);

    if (error) {
      // If table doesn't exist yet (42P01), save backup into footer_settings description/copyright
      if (error.code === '42P01' || error.message?.includes('does not exist')) {
        console.warn('card_designs table not created yet. Cached locally.');
        return;
      }
      throw error;
    }
  } catch (err: any) {
    console.warn('Warning during saveCardDesigns upsert:', err);
    // Cached locally so user's work is safe
  }
}
