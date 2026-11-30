import { ShopStyling, FooterStyling } from '../types';

export const DEFAULT_SHOP_STYLING: ShopStyling = {
  name_color: '#FFFFFF',
  name_gradient: 'none',
  accent_color: '#E11D48',
  card_bg_color: '#0F172A',
  service_pill_bg: '#1E293B',
  service_pill_color: '#F8FAFC',
  font_family: 'sport',
  font_size: 'large',
  font_weight: 'extrabold',
  text_transform: 'uppercase',
  animation_effect: 'slide-up',
  animation_speed: 'normal',
  hero_layout: 'hero-banner',
  overlay_opacity: 65,
};

export const DEFAULT_FOOTER_STYLING: FooterStyling = {
  bg_color: '#070A12',
  company_color: '#FFFFFF',
  company_gradient: 'none',
  heading_color: '#94A3B8',
  text_color: '#CBD5E1',
  link_color: '#E2E8F0',
  accent_color: '#E11D48',
  copyright_color: '#64748B',
  font_family: 'sport',
  animation_effect: 'slide-up',
  border_color: '#1E293B',
};

const SHOP_STYLE_REGEX = /<!--SHOP_STYLE:([\s\S]*?)-->/;
const FOOTER_STYLE_REGEX = /<!--FOOTER_STYLE:([\s\S]*?)-->/;

/**
 * SHOP STYLING HELPERS
 */
export function extractShopStyling(shop?: {
  styling?: ShopStyling | null;
  description?: string | null;
} | null): ShopStyling {
  if (!shop) return { ...DEFAULT_SHOP_STYLING };

  if (shop.styling && typeof shop.styling === 'object' && Object.keys(shop.styling).length > 0) {
    return { ...DEFAULT_SHOP_STYLING, ...shop.styling };
  }

  if (shop.description) {
    const match = shop.description.match(SHOP_STYLE_REGEX);
    if (match && match[1]) {
      try {
        const parsed = JSON.parse(match[1]);
        return { ...DEFAULT_SHOP_STYLING, ...parsed };
      } catch (e) {
        // ignore
      }
    }
  }

  return { ...DEFAULT_SHOP_STYLING };
}

export function cleanShopDescription(rawDesc?: string | null): string {
  if (!rawDesc) return '';
  return rawDesc.replace(SHOP_STYLE_REGEX, '').trim();
}

export function encodeShopDescriptionWithStyle(cleanDesc: string, style: ShopStyling): string {
  const stripped = cleanDesc.replace(SHOP_STYLE_REGEX, '').trim();
  const serialized = JSON.stringify(style);
  return `${stripped}\n\n<!--SHOP_STYLE:${serialized}-->`.trim();
}

/**
 * FOOTER STYLING HELPERS
 */
export function extractFooterStyling(footer?: {
  styling?: FooterStyling | null;
  copyright_text?: string | null;
} | null): FooterStyling {
  if (!footer) return { ...DEFAULT_FOOTER_STYLING };

  if (footer.styling && typeof footer.styling === 'object' && Object.keys(footer.styling).length > 0) {
    return { ...DEFAULT_FOOTER_STYLING, ...footer.styling };
  }

  if (footer.copyright_text) {
    const match = footer.copyright_text.match(FOOTER_STYLE_REGEX);
    if (match && match[1]) {
      try {
        const parsed = JSON.parse(match[1]);
        return { ...DEFAULT_FOOTER_STYLING, ...parsed };
      } catch (e) {
        // ignore
      }
    }
  }

  return { ...DEFAULT_FOOTER_STYLING };
}

export function cleanFooterCopyright(rawCopyright?: string | null): string {
  if (!rawCopyright) return '';
  return rawCopyright.replace(FOOTER_STYLE_REGEX, '').trim();
}

export function encodeFooterCopyrightWithStyle(cleanCopyright: string, style: FooterStyling): string {
  const stripped = cleanCopyright.replace(FOOTER_STYLE_REGEX, '').trim();
  const serialized = JSON.stringify(style);
  return `${stripped}\n\n<!--FOOTER_STYLE:${serialized}-->`.trim();
}
