import { BannerStyling } from '../types';

export const DEFAULT_BANNER_STYLING: BannerStyling = {
  title_color: '#FFFFFF',
  title_gradient: 'none',
  subtitle_color: '#FFFFFF',
  subtitle_bg: '#E11D48', // Red automotive badge
  description_color: '#E2E8F0',
  cta_bg_color: '#E11D48',
  cta_text_color: '#FFFFFF',
  cta_shape: 'rounded',
  font_family: 'sport',
  font_size: 'large',
  font_weight: 'extrabold',
  text_transform: 'uppercase',
  animation_effect: 'slide-up',
  animation_speed: 'normal',
  bg_animation: 'ken-burns',
  text_alignment: 'left',
  vertical_align: 'center',
  hero_layout: 'full-overlay',
  overlay_opacity: 70,
};

const STYLE_COMMENT_REGEX = /<!--BANNER_STYLE:([\s\S]*?)-->/;

/**
 * Extracts BannerStyling from banner object or parses from description comment fallback.
 */
export function extractBannerStyling(banner?: {
  styling?: BannerStyling | null;
  description?: string | null;
} | null): BannerStyling {
  if (!banner) return { ...DEFAULT_BANNER_STYLING };

  if (banner.styling && typeof banner.styling === 'object' && Object.keys(banner.styling).length > 0) {
    return { ...DEFAULT_BANNER_STYLING, ...banner.styling };
  }

  if (banner.description) {
    const match = banner.description.match(STYLE_COMMENT_REGEX);
    if (match && match[1]) {
      try {
        const parsed = JSON.parse(match[1]);
        return { ...DEFAULT_BANNER_STYLING, ...parsed };
      } catch (e) {
        // fallback to default
      }
    }
  }

  return { ...DEFAULT_BANNER_STYLING };
}

/**
 * Strips the hidden styling payload comment from the description for clean public display.
 */
export function cleanBannerDescription(rawDesc?: string | null): string {
  if (!rawDesc) return '';
  return rawDesc.replace(STYLE_COMMENT_REGEX, '').trim();
}

/**
 * Appends the styling payload to the description string as an HTML comment.
 * This guarantees style persistence even if the Supabase database table hasn't added the styling column yet.
 */
export function encodeBannerDescriptionWithStyle(cleanDesc: string, style: BannerStyling): string {
  const stripped = cleanDesc.replace(STYLE_COMMENT_REGEX, '').trim();
  const serialized = JSON.stringify(style);
  return `${stripped}\n\n<!--BANNER_STYLE:${serialized}-->`.trim();
}

/**
 * CSS Class Helpers
 */
export function getFontFamilyClass(font?: string): string {
  switch (font) {
    case 'sport':
      return 'font-sport tracking-wide';
    case 'heavy':
      return 'font-heavy tracking-tight';
    case 'serif':
      return 'font-serif-lux';
    case 'mono':
      return 'font-mono-tech';
    case 'sans':
    default:
      return 'font-sans';
  }
}

export function getFontSizeClass(size?: string): string {
  switch (size) {
    case 'jumbo':
      return 'text-4xl sm:text-6xl lg:text-7xl';
    case 'large':
      return 'text-3xl sm:text-5xl lg:text-6xl';
    case 'medium':
    default:
      return 'text-2xl sm:text-4xl lg:text-5xl';
  }
}

export function getTextGradientClass(gradient?: string): string {
  switch (gradient) {
    case 'flame':
      return 'bg-gradient-to-r from-red-500 via-orange-400 to-amber-300 bg-clip-text text-transparent';
    case 'gold':
      return 'bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-400 bg-clip-text text-transparent';
    case 'neon':
      return 'bg-gradient-to-r from-cyan-400 via-sky-300 to-indigo-400 bg-clip-text text-transparent';
    case 'sunset':
      return 'bg-gradient-to-r from-rose-500 via-pink-400 to-purple-400 bg-clip-text text-transparent';
    case 'none':
    default:
      return '';
  }
}

export function getAnimationClass(anim?: string): string {
  switch (anim) {
    case 'fade':
      return 'animate-hero-fade';
    case 'slide-up':
      return 'animate-hero-slide-up';
    case 'slide-left':
      return 'animate-hero-slide-left';
    case 'zoom':
      return 'animate-hero-zoom';
    case 'pulse':
      return 'animate-hero-pulse';
    case 'none':
    default:
      return '';
  }
}

export function getAnimationDuration(speed?: string): string {
  switch (speed) {
    case 'fast':
      return '0.45s';
    case 'cinematic':
      return '1.4s';
    case 'normal':
    default:
      return '0.8s';
  }
}

export function getTextAlignmentClasses(align?: string): {
  container: string;
  text: string;
} {
  switch (align) {
    case 'center':
      return { container: 'items-center text-center mx-auto', text: 'text-center' };
    case 'right':
      return { container: 'items-end text-right ml-auto', text: 'text-right' };
    case 'left':
    default:
      return { container: 'items-start text-left mr-auto', text: 'text-left' };
  }
}

export function getVerticalAlignClass(vAlign?: string): string {
  switch (vAlign) {
    case 'top':
      return 'justify-start pt-8 sm:pt-14';
    case 'bottom':
      return 'justify-end pb-8 sm:pb-14';
    case 'center':
    default:
      return 'justify-center';
  }
}

export function getCtaShapeClass(shape?: string): string {
  switch (shape) {
    case 'pill':
      return 'rounded-full';
    case 'square':
      return 'rounded-none';
    case 'skew':
      return 'rounded -skew-x-6';
    case 'rounded':
    default:
      return 'rounded-xl';
  }
}

export function getOverlayOpacityStyle(opacity?: number): string {
  const val = typeof opacity === 'number' ? opacity : 70;
  return `rgba(0, 0, 0, ${val / 100})`;
}
