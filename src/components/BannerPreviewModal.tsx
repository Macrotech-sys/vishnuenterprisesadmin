import React, { useState } from 'react';
import { Banner } from '../types';
import {
  extractBannerStyling,
  cleanBannerDescription,
  getFontFamilyClass,
  getFontSizeClass,
  getTextGradientClass,
  getAnimationClass,
  getAnimationDuration,
  getTextAlignmentClasses,
  getVerticalAlignClass,
  getCtaShapeClass,
  getOverlayOpacityStyle,
} from '../lib/bannerStyles';
import {
  X,
  Monitor,
  Smartphone,
  ExternalLink,
  Layers,
  CheckCircle2,
  Clock,
  RotateCcw,
  Sparkles,
} from 'lucide-react';

interface BannerPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  banner: Banner | null;
}

export const BannerPreviewModal: React.FC<BannerPreviewModalProps> = ({
  isOpen,
  onClose,
  banner,
}) => {
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [animKey, setAnimKey] = useState<number>(0);

  if (!isOpen || !banner) return null;

  const styling = extractBannerStyling(banner);
  const cleanDescription = cleanBannerDescription(banner.description);

  const activeMediaUrl =
    viewport === 'mobile' && banner.mobile_media_url
      ? banner.mobile_media_url
      : banner.desktop_media_url;

  const isVideo =
    banner.media_type === 'video' ||
    activeMediaUrl?.toLowerCase().endsWith('.mp4') ||
    activeMediaUrl?.toLowerCase().endsWith('.webm');

  const alignmentClasses = getTextAlignmentClasses(styling.text_alignment);
  const verticalAlignClass = getVerticalAlignClass(styling.vertical_align);
  const fontFamilyClass = getFontFamilyClass(styling.font_family);
  const fontSizeClass = getFontSizeClass(styling.font_size);
  const textGradientClass = getTextGradientClass(styling.title_gradient);
  const animClass = getAnimationClass(styling.animation_effect);
  const animDuration = getAnimationDuration(styling.animation_speed);
  const ctaShapeClass = getCtaShapeClass(styling.cta_shape);
  const overlayColor = getOverlayOpacityStyle(styling.overlay_opacity);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 animate-in fade-in duration-200">
      <div className="relative w-full max-w-5xl bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50/90">
          <div className="flex items-center gap-3">
            <span className="p-2 rounded-xl bg-red-50 text-red-600 border border-red-200">
              <Layers className="w-5 h-5" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-900 tracking-wide">
                  Banner Live Storefront & Hero View
                </h3>
                <span
                  className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold ${
                    banner.status
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-slate-100 text-slate-600 border border-slate-200'
                  }`}
                >
                  {banner.status ? 'Live / Active' : 'Draft / Inactive'}
                </span>
                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-50 text-red-700 border border-red-200">
                  {banner.placement}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5 font-mono truncate max-w-md">
                {banner.title || 'Untitled Banner'}
              </p>
            </div>
          </div>

          {/* Viewport Toggles, Replay Animation & Close */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setAnimKey((k) => k + 1)}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold border border-slate-200 transition-colors cursor-pointer"
              title="Replay entrance animation"
            >
              <RotateCcw className="w-3.5 h-3.5 text-red-500" />
              <span>Replay Animation</span>
            </button>

            <div className="inline-flex p-1 bg-slate-200/80 rounded-xl">
              <button
                type="button"
                onClick={() => setViewport('desktop')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  viewport === 'desktop'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Monitor className="w-3.5 h-3.5 text-slate-700" />
                Desktop
              </button>
              <button
                type="button"
                onClick={() => setViewport('mobile')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  viewport === 'mobile'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5 text-slate-700" />
                Mobile {banner.mobile_media_url ? '' : '(Adaptive)'}
              </button>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer"
              title="Close Preview"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Preview Viewport Canvas */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-100 flex items-center justify-center min-h-[460px]">
          {viewport === 'desktop' ? (
            /* Desktop Monitor Frame */
            <div className="w-full max-w-4xl rounded-xl border border-slate-300 bg-white shadow-xl overflow-hidden transition-all duration-300">
              {/* Browser Bar */}
              <div className="h-8 bg-slate-200/90 border-b border-slate-300 px-3 flex items-center gap-2">
                <div className="flex gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-400"></span>
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span>
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
                </div>
                <div className="flex-1 max-w-sm mx-auto text-[11px] font-mono text-slate-600 bg-white py-0.5 px-3 rounded-md text-center truncate border border-slate-300 shadow-xs">
                  vishnuenterprises.com/{banner.placement.toLowerCase().replace(/\s+/g, '-')}
                </div>
              </div>

              {/* Banner Surface */}
              <div
                className={`relative aspect-[21/9] min-h-[300px] w-full bg-slate-950 overflow-hidden flex flex-col ${verticalAlignClass}`}
              >
                {activeMediaUrl ? (
                  isVideo ? (
                    <video
                      src={activeMediaUrl}
                      autoPlay
                      loop
                      muted
                      playsInline
                      className={`absolute inset-0 w-full h-full object-cover pointer-events-none ${
                        styling.bg_animation === 'ken-burns' ? 'animate-ken-burns' : ''
                      }`}
                    />
                  ) : (
                    <img
                      src={activeMediaUrl}
                      alt={banner.title}
                      className={`absolute inset-0 w-full h-full object-cover pointer-events-none ${
                        styling.bg_animation === 'ken-burns' ? 'animate-ken-burns' : ''
                      }`}
                    />
                  )
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-800 to-red-950 flex items-center justify-center">
                    <span className="text-xs text-slate-500 font-mono">No creative media uploaded</span>
                  </div>
                )}

                {/* Dark Dim Overlay */}
                <div
                  className="absolute inset-0 pointer-events-none transition-colors"
                  style={{ backgroundColor: overlayColor }}
                />

                {/* Split Contrast Overlay */}
                {styling.hero_layout === 'split-contrast' && (
                  <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/60 to-transparent pointer-events-none" />
                )}

                {/* Banner Text Content */}
                <div className="relative z-10 w-full p-8 lg:p-12">
                  <div
                    key={animKey}
                    className={`max-w-xl flex flex-col ${alignmentClasses.container} ${animClass}`}
                    style={{
                      ['--hero-anim-duration' as any]: animDuration,
                    }}
                  >
                    <div
                      className={
                        styling.hero_layout === 'card-glass'
                          ? 'backdrop-blur-md bg-black/40 border border-white/15 p-6 rounded-2xl shadow-2xl flex flex-col ' +
                            alignmentClasses.container
                          : styling.hero_layout === 'sport-racing'
                          ? 'border-l-4 border-red-600 pl-5 flex flex-col ' + alignmentClasses.container
                          : 'flex flex-col ' + alignmentClasses.container
                      }
                    >
                      {banner.subtitle && (
                        <span
                          className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-3 shadow-md"
                          style={{
                            backgroundColor: styling.subtitle_bg || '#E11D48',
                            color: styling.subtitle_color || '#FFFFFF',
                          }}
                        >
                          {banner.subtitle}
                        </span>
                      )}

                      <h1
                        className={`${fontFamilyClass} ${fontSizeClass} ${
                          styling.font_weight === 'black'
                            ? 'font-black'
                            : styling.font_weight === 'bold'
                            ? 'font-bold'
                            : styling.font_weight === 'semibold'
                            ? 'font-semibold'
                            : 'font-extrabold'
                        } ${styling.text_transform === 'uppercase' ? 'uppercase' : 'normal-case'} ${
                          alignmentClasses.text
                        } ${textGradientClass} leading-tight drop-shadow-md`}
                        style={{
                          color: styling.title_gradient === 'none' ? styling.title_color : undefined,
                        }}
                      >
                        {banner.title || 'Untitled Banner'}
                      </h1>

                      {cleanDescription && (
                        <p
                          className={`mt-3 text-sm lg:text-base line-clamp-2 drop-shadow ${alignmentClasses.text}`}
                          style={{
                            color: styling.description_color || '#E2E8F0',
                          }}
                        >
                          {cleanDescription}
                        </p>
                      )}

                      {banner.cta_text && (
                        <div className={`mt-6 flex items-center ${styling.text_alignment === 'center' ? 'justify-center' : styling.text_alignment === 'right' ? 'justify-end' : 'justify-start'}`}>
                          <a
                            href={banner.cta_url || '#'}
                            target="_blank"
                            rel="noreferrer"
                            className={`inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold transition-all shadow-lg hover:brightness-110 ${ctaShapeClass}`}
                            style={{
                              backgroundColor: styling.cta_bg_color || '#E11D48',
                              color: styling.cta_text_color || '#FFFFFF',
                            }}
                          >
                            <span>{banner.cta_text}</span>
                            <ExternalLink className="w-4 h-4" />
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* Smartphone Viewport Frame */
            <div className="w-[340px] rounded-[36px] border-[6px] border-slate-800 bg-slate-900 shadow-2xl overflow-hidden p-1 transition-all duration-300">
              <div className="relative rounded-[30px] bg-slate-950 overflow-hidden border border-slate-800">
                {/* Mobile Camera Notch */}
                <div className="absolute top-2 left-1/2 -translate-x-1/2 w-28 h-4 bg-slate-900 rounded-full z-20" />

                {/* Mobile Canvas */}
                <div className={`relative aspect-[9/16] w-full overflow-hidden flex flex-col ${verticalAlignClass} p-5`}>
                  {activeMediaUrl ? (
                    isVideo ? (
                      <video
                        src={activeMediaUrl}
                        autoPlay
                        loop
                        muted
                        playsInline
                        className={`absolute inset-0 w-full h-full object-cover ${
                          styling.bg_animation === 'ken-burns' ? 'animate-ken-burns' : ''
                        }`}
                      />
                    ) : (
                      <img
                        src={activeMediaUrl}
                        alt={banner.title}
                        className={`absolute inset-0 w-full h-full object-cover ${
                          styling.bg_animation === 'ken-burns' ? 'animate-ken-burns' : ''
                        }`}
                      />
                    )
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-800 to-red-950" />
                  )}

                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{ backgroundColor: overlayColor }}
                  />

                  {/* Mobile Content */}
                  <div
                    key={animKey}
                    className={`relative z-10 flex flex-col ${alignmentClasses.container} ${animClass}`}
                    style={{
                      ['--hero-anim-duration' as any]: animDuration,
                    }}
                  >
                    <div
                      className={
                        styling.hero_layout === 'card-glass'
                          ? 'backdrop-blur-md bg-black/40 border border-white/15 p-4 rounded-xl flex flex-col ' +
                            alignmentClasses.container
                          : 'flex flex-col ' + alignmentClasses.container
                      }
                    >
                      {banner.subtitle && (
                        <span
                          className="inline-block px-2.5 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider mb-2 shadow"
                          style={{
                            backgroundColor: styling.subtitle_bg || '#E11D48',
                            color: styling.subtitle_color || '#FFFFFF',
                          }}
                        >
                          {banner.subtitle}
                        </span>
                      )}

                      <h2
                        className={`${fontFamilyClass} text-xl sm:text-2xl font-bold leading-snug drop-shadow ${alignmentClasses.text} ${textGradientClass}`}
                        style={{
                          color: styling.title_gradient === 'none' ? styling.title_color : undefined,
                        }}
                      >
                        {banner.title || 'Untitled Banner'}
                      </h2>

                      {cleanDescription && (
                        <p
                          className={`mt-1.5 text-xs line-clamp-3 ${alignmentClasses.text}`}
                          style={{
                            color: styling.description_color || '#E2E8F0',
                          }}
                        >
                          {cleanDescription}
                        </p>
                      )}

                      {banner.cta_text && (
                        <div className="pt-3 w-full">
                          <button
                            type="button"
                            className={`w-full flex items-center justify-center gap-2 py-2 px-4 font-semibold text-xs shadow ${ctaShapeClass}`}
                            style={{
                              backgroundColor: styling.cta_bg_color || '#E11D48',
                              color: styling.cta_text_color || '#FFFFFF',
                            }}
                          >
                            <span>{banner.cta_text}</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Meta Details */}
        <div className="px-6 py-3 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-600">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-slate-500" />
              Priority Order: <strong className="text-slate-800 font-semibold">#{banner.display_order}</strong>
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-slate-500" />
              Format: <strong className="text-slate-800 font-semibold uppercase">{banner.media_type}</strong>
            </span>
            <span className="flex items-center gap-1.5 font-medium text-slate-700">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              Font: <strong className="capitalize">{styling.font_family || 'sport'}</strong> &bull; Anim: <strong className="capitalize">{styling.animation_effect || 'slide-up'}</strong>
            </span>
            {banner.mobile_media_url && (
              <span className="flex items-center gap-1.5 text-emerald-600 font-medium">
                <Smartphone className="w-3.5 h-3.5" />
                Dedicated Mobile Creative Uploaded
              </span>
            )}
            {(banner.start_date || banner.end_date) && (
              <span className="flex items-center gap-1.5 text-slate-600">
                <Clock className="w-3.5 h-3.5 text-amber-600" />
                Schedule: {banner.start_date ? new Date(banner.start_date).toLocaleDateString() : 'Immediate'} →{' '}
                {banner.end_date ? new Date(banner.end_date).toLocaleDateString() : 'Indefinite'}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-800 font-semibold text-xs transition-colors cursor-pointer"
          >
            Close Preview
          </button>
        </div>
      </div>
    </div>
  );
};
