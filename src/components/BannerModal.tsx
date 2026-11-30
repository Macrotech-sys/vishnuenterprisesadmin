import React, { useState, useEffect, useRef } from 'react';
import { Banner, BannerMediaType, BannerPlacement, BannerStyling } from '../types';
import { supabase } from '../lib/supabase';
import { uploadBannerMedia, deleteStorageFile, detectMediaType, validateBannerMedia } from '../lib/storage';
import { useToast } from '../context/ToastContext';
import {
  DEFAULT_BANNER_STYLING,
  extractBannerStyling,
  cleanBannerDescription,
  encodeBannerDescriptionWithStyle,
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
import { ImageAdjustModal, ImageAdjustResult } from './ImageAdjustModal';
import {
  X,
  Upload,
  Loader2,
  AlertCircle,
  Video,
  Image as ImageIcon,
  Smartphone,
  Monitor,
  Calendar,
  Layers,
  Sparkles,
  ExternalLink,
  Palette,
  Type,
  Play,
  RotateCcw,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Eye,
  Sliders,
  Flame,
  Check,
  Crop,
} from 'lucide-react';

interface BannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  bannerToEdit?: Banner | null;
  onSuccess: () => void;
}

const PRESET_COLORS = [
  { name: 'Pure White', hex: '#FFFFFF', border: true },
  { name: 'Racing Red', hex: '#EF4444' },
  { name: 'Gold / Amber', hex: '#F59E0B' },
  { name: 'Electric Cyan', hex: '#06B6D4' },
  { name: 'Emerald Green', hex: '#10B981' },
  { name: 'Sunset Orange', hex: '#F97316' },
  { name: 'Purple Neon', hex: '#A855F7' },
  { name: 'Dark Slate', hex: '#0F172A' },
];

export const BannerModal: React.FC<BannerModalProps> = ({
  isOpen,
  onClose,
  bannerToEdit,
  onSuccess,
}) => {
  const { success, error } = useToast();
  const desktopInputRef = useRef<HTMLInputElement>(null);
  const mobileInputRef = useRef<HTMLInputElement>(null);

  // Form states
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [description, setDescription] = useState('');
  const [mediaType, setMediaType] = useState<BannerMediaType>('image');
  const [placement, setPlacement] = useState<BannerPlacement>('Hero Section');
  const [ctaText, setCtaText] = useState('');
  const [ctaUrl, setCtaUrl] = useState('');
  const [displayOrder, setDisplayOrder] = useState<string>('0');
  const [status, setStatus] = useState(true);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Styling states
  const [styling, setStyling] = useState<BannerStyling>(DEFAULT_BANNER_STYLING);
  const [activeStyleTab, setActiveStyleTab] = useState<'colors' | 'font' | 'animation' | 'layout'>('colors');
  const [activePreviewViewport, setActivePreviewViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [animKey, setAnimKey] = useState<number>(0);
  const [showLivePreview, setShowLivePreview] = useState<boolean>(true);

  // Media files & previews
  const [desktopFile, setDesktopFile] = useState<File | null>(null);
  const [desktopPreview, setDesktopPreview] = useState<string | null>(null);
  const [existingDesktopUrl, setExistingDesktopUrl] = useState<string | null>(null);

  const [mobileFile, setMobileFile] = useState<File | null>(null);
  const [mobilePreview, setMobilePreview] = useState<string | null>(null);
  const [existingMobileUrl, setExistingMobileUrl] = useState<string | null>(null);

  const [saving, setSaving] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  // Image adjust & crop modal state
  const [adjustModalOpen, setAdjustModalOpen] = useState(false);
  const [adjustTarget, setAdjustTarget] = useState<'desktop' | 'mobile'>('desktop');

  const handleImageAdjusted = (result: ImageAdjustResult) => {
    if (adjustTarget === 'desktop') {
      setDesktopFile(result.file);
      setDesktopPreview(result.previewUrl);
    } else {
      setMobileFile(result.file);
      setMobilePreview(result.previewUrl);
    }
  };

  const updateStyle = <K extends keyof BannerStyling>(key: K, value: BannerStyling[K]) => {
    setStyling((prev) => ({ ...prev, [key]: value }));
  };

  const triggerAnimationTest = () => {
    setAnimKey((prev) => prev + 1);
  };

  useEffect(() => {
    if (bannerToEdit) {
      setTitle(bannerToEdit.title);
      setSubtitle(bannerToEdit.subtitle || '');
      setDescription(cleanBannerDescription(bannerToEdit.description));
      setStyling(extractBannerStyling(bannerToEdit));
      setMediaType(bannerToEdit.media_type);
      setPlacement(bannerToEdit.placement);
      setCtaText(bannerToEdit.cta_text || '');
      setCtaUrl(bannerToEdit.cta_url || '');
      setDisplayOrder(bannerToEdit.display_order.toString());
      setStatus(bannerToEdit.status);

      setStartDate(bannerToEdit.start_date ? bannerToEdit.start_date.slice(0, 16) : '');
      setEndDate(bannerToEdit.end_date ? bannerToEdit.end_date.slice(0, 16) : '');

      setExistingDesktopUrl(bannerToEdit.desktop_media_url);
      setDesktopPreview(bannerToEdit.desktop_media_url);
      setDesktopFile(null);

      setExistingMobileUrl(bannerToEdit.mobile_media_url);
      setMobilePreview(bannerToEdit.mobile_media_url);
      setMobileFile(null);
    } else {
      setTitle('');
      setSubtitle('');
      setDescription('');
      setStyling(DEFAULT_BANNER_STYLING);
      setMediaType('image');
      setPlacement('Hero Section');
      setCtaText('Explore Tyres');
      setCtaUrl('/products');
      setDisplayOrder('0');
      setStatus(true);
      setStartDate('');
      setEndDate('');

      setDesktopFile(null);
      setDesktopPreview(null);
      setExistingDesktopUrl(null);

      setMobileFile(null);
      setMobilePreview(null);
      setExistingMobileUrl(null);
    }
    setValidationError(null);
    setAnimKey((k) => k + 1);
  }, [bannerToEdit, isOpen]);

  // Handle desktop media select
  const handleDesktopFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const check = validateBannerMedia(file);
    if (!check.valid) {
      setValidationError(check.error || 'Invalid media format.');
      return;
    }

    setValidationError(null);
    setDesktopFile(file);
    setDesktopPreview(URL.createObjectURL(file));

    // Auto-detect media type (video, gif, image)
    const detected = detectMediaType(file);
    setMediaType(detected);
  };

  // Handle mobile media select
  const handleMobileFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const check = validateBannerMedia(file);
    if (!check.valid) {
      setValidationError(check.error || 'Invalid mobile media format.');
      return;
    }

    setValidationError(null);
    setMobileFile(file);
    setMobilePreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    const orderNum = parseInt(displayOrder, 10);

    setSaving(true);
    try {
      let finalDesktopUrl = existingDesktopUrl || '';
      let finalMobileUrl = existingMobileUrl || null;

      // Upload Desktop Media if newly selected
      if (desktopFile) {
        finalDesktopUrl = await uploadBannerMedia(desktopFile, 'desktop');
        if (bannerToEdit && bannerToEdit.desktop_media_url && bannerToEdit.desktop_media_url !== finalDesktopUrl) {
          await deleteStorageFile(bannerToEdit.desktop_media_url, 'website-banners');
        }
      }

      // Upload Mobile Media if newly selected
      if (mobileFile) {
        finalMobileUrl = await uploadBannerMedia(mobileFile, 'mobile');
        if (bannerToEdit && bannerToEdit.mobile_media_url && bannerToEdit.mobile_media_url !== finalMobileUrl) {
          await deleteStorageFile(bannerToEdit.mobile_media_url, 'website-banners');
        }
      }

      const finalTitle = title.trim() || 'Untitled Banner';
      const cleanDesc = description.trim();
      const encodedDescription = encodeBannerDescriptionWithStyle(cleanDesc, styling);

      const basePayload: any = {
        title: finalTitle,
        subtitle: subtitle.trim() || null,
        description: encodedDescription || null,
        media_type: mediaType,
        desktop_media_url: finalDesktopUrl,
        mobile_media_url: finalMobileUrl,
        cta_text: ctaText.trim() || null,
        cta_url: ctaUrl.trim() || null,
        placement,
        display_order: isNaN(orderNum) ? 0 : orderNum,
        status,
        start_date: startDate ? new Date(startDate).toISOString() : null,
        end_date: endDate ? new Date(endDate).toISOString() : null,
      };

      const payloadWithStyling = { ...basePayload, styling };

      if (bannerToEdit) {
        let updateRes = await supabase
          .from('banners')
          .update(payloadWithStyling)
          .eq('id', bannerToEdit.id);

        if (updateRes.error && (updateRes.error.code === '42703' || updateRes.error.message?.includes('styling'))) {
          updateRes = await supabase
            .from('banners')
            .update(basePayload)
            .eq('id', bannerToEdit.id);
        }

        if (updateRes.error) {
          if (updateRes.error.code === '42P01') {
            throw new Error('Table "banners" not found. Please run "supabase/website-cms-schema.sql" in Supabase SQL Editor.');
          }
          throw updateRes.error;
        }

        success('Banner Updated', `"${finalTitle}" was updated successfully.`);
      } else {
        let insertRes = await supabase.from('banners').insert([payloadWithStyling]);

        if (insertRes.error && (insertRes.error.code === '42703' || insertRes.error.message?.includes('styling'))) {
          insertRes = await supabase.from('banners').insert([basePayload]);
        }

        if (insertRes.error) {
          if (insertRes.error.code === '42P01') {
            throw new Error('Table "banners" not found. Please run "supabase/website-cms-schema.sql" in Supabase SQL Editor.');
          }
          throw insertRes.error;
        }

        success('Banner Created', `"${finalTitle}" was added to ${placement}.`);
      }

      onSuccess();
      onClose();
    } catch (err: any) {
      setValidationError(err.message || 'Failed to save banner.');
      error('Operation Failed', err.message);
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  // Active preview image / video
  const activePreviewUrl =
    activePreviewViewport === 'mobile' && (mobilePreview || existingMobileUrl)
      ? mobilePreview || existingMobileUrl
      : desktopPreview || existingDesktopUrl;

  const isVideoPreview =
    mediaType === 'video' ||
    Boolean(activePreviewUrl?.toLowerCase().endsWith('.mp4') || activePreviewUrl?.toLowerCase().endsWith('.webm'));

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
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-5xl w-full max-h-[94vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 text-slate-900 flex items-center justify-between shrink-0">
          <div>
            <h3 className="text-base font-bold uppercase tracking-wider text-slate-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-red-600" />
              <span>{bannerToEdit ? 'Edit Website Banner & Hero View' : 'Create Website Banner & Hero View'}</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Customize typography, vibrant colors, animation effects, and live storefront hero preview
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowLivePreview(!showLivePreview)}
              className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                showLivePreview
                  ? 'bg-red-50 text-red-700 border-red-200'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>{showLivePreview ? 'Hide Hero Preview' : 'Show Hero Preview'}</span>
            </button>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-200/60 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {validationError && (
            <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{validationError}</span>
            </div>
          )}

          {/* ========================================================================= */}
          {/* LIVE HERO VIEW PREVIEW (Interactive Storefront Mockup) */}
          {/* ========================================================================= */}
          {showLivePreview && (
            <div className="rounded-2xl border-2 border-slate-900/10 bg-slate-950 p-3 sm:p-4 text-white shadow-xl overflow-hidden relative">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                    Live Hero View Preview
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono">
                    ({placement})
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {/* Replay animation button */}
                  <button
                    type="button"
                    onClick={triggerAnimationTest}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 transition-colors cursor-pointer"
                    title="Replay entrance animation"
                  >
                    <RotateCcw className="w-3 h-3 text-red-400" />
                    <span>Replay Animation</span>
                  </button>

                  {/* Viewport switch */}
                  <div className="inline-flex p-0.5 bg-slate-900 rounded-lg border border-slate-800">
                    <button
                      type="button"
                      onClick={() => setActivePreviewViewport('desktop')}
                      className={`px-2.5 py-1 rounded text-xs font-semibold flex items-center gap-1 transition-all ${
                        activePreviewViewport === 'desktop'
                          ? 'bg-red-600 text-white'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      <Monitor className="w-3 h-3" /> Desktop
                    </button>
                    <button
                      type="button"
                      onClick={() => setActivePreviewViewport('mobile')}
                      className={`px-2.5 py-1 rounded text-xs font-semibold flex items-center gap-1 transition-all ${
                        activePreviewViewport === 'mobile'
                          ? 'bg-red-600 text-white'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      <Smartphone className="w-3 h-3" /> Mobile
                    </button>
                  </div>
                </div>
              </div>

              {/* Viewport Frame */}
              <div className="mt-3 flex items-center justify-center overflow-hidden">
                <div
                  className={`relative overflow-hidden transition-all duration-300 rounded-xl border border-slate-800 shadow-2xl flex flex-col ${verticalAlignClass} ${
                    activePreviewViewport === 'desktop'
                      ? 'w-full aspect-[21/9] min-h-[260px]'
                      : 'w-[280px] sm:w-[320px] aspect-[9/16] min-h-[420px]'
                  }`}
                  style={{
                    backgroundColor: '#0f172a',
                  }}
                >
                  {/* Background Media */}
                  {activePreviewUrl ? (
                    isVideoPreview ? (
                      <video
                        src={activePreviewUrl}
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
                        src={activePreviewUrl}
                        alt="Hero background"
                        className={`absolute inset-0 w-full h-full object-cover pointer-events-none ${
                          styling.bg_animation === 'ken-burns' ? 'animate-ken-burns' : ''
                        }`}
                      />
                    )
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-800 to-red-950 pointer-events-none flex items-center justify-center">
                      <span className="text-xs text-slate-600 uppercase font-mono">
                        (Upload creative media below to see your image / video here)
                      </span>
                    </div>
                  )}

                  {/* Dark / Tint Overlay */}
                  <div
                    className="absolute inset-0 pointer-events-none transition-colors"
                    style={{ backgroundColor: overlayColor }}
                  />

                  {/* Split Contrast Overlay */}
                  {styling.hero_layout === 'split-contrast' && (
                    <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/60 to-transparent pointer-events-none" />
                  )}

                  {/* Live Hero Content Box */}
                  <div className="relative z-10 w-full p-6 sm:p-10 pointer-events-none">
                    <div
                      key={animKey}
                      className={`max-w-xl flex flex-col ${alignmentClasses.container} ${animClass}`}
                      style={{
                        ['--hero-anim-duration' as any]: animDuration,
                      }}
                    >
                      {/* Glass Card Container Wrapper */}
                      <div
                        className={
                          styling.hero_layout === 'card-glass'
                            ? 'backdrop-blur-md bg-black/40 border border-white/15 p-6 rounded-2xl shadow-2xl flex flex-col ' +
                              alignmentClasses.container
                            : styling.hero_layout === 'sport-racing'
                            ? 'border-l-4 border-red-600 pl-4 flex flex-col ' +
                              alignmentClasses.container
                            : 'flex flex-col ' + alignmentClasses.container
                        }
                      >
                        {/* Subtitle / Tagline Badge */}
                        {subtitle && (
                          <span
                            className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider mb-2.5 shadow-md"
                            style={{
                              backgroundColor: styling.subtitle_bg || '#E11D48',
                              color: styling.subtitle_color || '#FFFFFF',
                            }}
                          >
                            {subtitle}
                          </span>
                        )}

                        {/* Main Headline */}
                        <h2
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
                          } ${textGradientClass} leading-tight drop-shadow-lg`}
                          style={{
                            color: styling.title_gradient === 'none' ? styling.title_color : undefined,
                          }}
                        >
                          {title || 'Headline Text Preview'}
                        </h2>

                        {/* Description */}
                        {description && (
                          <p
                            className={`mt-2.5 text-xs sm:text-sm font-medium line-clamp-2 drop-shadow ${alignmentClasses.text}`}
                            style={{
                              color: styling.description_color || '#E2E8F0',
                            }}
                          >
                            {description}
                          </p>
                        )}

                        {/* CTA Button */}
                        {ctaText && (
                          <div className={`mt-4 sm:mt-5 flex items-center ${styling.text_alignment === 'center' ? 'justify-center' : styling.text_alignment === 'right' ? 'justify-end' : 'justify-start'}`}>
                            <span
                              className={`inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold uppercase tracking-wider shadow-xl transition-transform ${ctaShapeClass}`}
                              style={{
                                backgroundColor: styling.cta_bg_color || '#E11D48',
                                color: styling.cta_text_color || '#FFFFFF',
                              }}
                            >
                              <span>{ctaText}</span>
                              <ExternalLink className="w-3.5 h-3.5" />
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* SECTION 1: HERO VIEW & TYPOGRAPHY ENGINE (Colors, Fonts, Animations) */}
          {/* ========================================================================= */}
          <div className="space-y-4 rounded-2xl bg-slate-50 border border-slate-200 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-red-100 text-red-600">
                  <Palette className="w-4 h-4" />
                </span>
                <div>
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-900">
                    Hero View Styling, Colors & Animation Engine
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    Custom text colors, font styles, animations, and hero layout options
                  </p>
                </div>
              </div>

              {/* Style tabs switcher */}
              <div className="inline-flex p-1 bg-white rounded-xl border border-slate-200 shadow-xs">
                <button
                  type="button"
                  onClick={() => setActiveStyleTab('colors')}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    activeStyleTab === 'colors'
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Palette className="w-3.5 h-3.5" />
                  Colors
                </button>
                <button
                  type="button"
                  onClick={() => setActiveStyleTab('font')}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    activeStyleTab === 'font'
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Type className="w-3.5 h-3.5" />
                  Font & Typography
                </button>
                <button
                  type="button"
                  onClick={() => setActiveStyleTab('animation')}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    activeStyleTab === 'animation'
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Play className="w-3.5 h-3.5" />
                  Animation
                </button>
                <button
                  type="button"
                  onClick={() => setActiveStyleTab('layout')}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    activeStyleTab === 'layout'
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Sliders className="w-3.5 h-3.5" />
                  Hero Layout & Overlay
                </button>
              </div>
            </div>

            {/* TAB 1: COLORS & GRADIENTS */}
            {activeStyleTab === 'colors' && (
              <div className="space-y-4 pt-1 animate-in fade-in duration-150">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Headline Color */}
                  <div className="bg-white p-3.5 rounded-xl border border-slate-200 space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-800">
                        Headline Text Color
                      </label>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="color"
                          value={styling.title_color || '#FFFFFF'}
                          onChange={(e) => updateStyle('title_color', e.target.value)}
                          className="w-6 h-6 rounded cursor-pointer border border-slate-300"
                        />
                        <span className="text-[11px] font-mono text-slate-600">
                          {styling.title_color}
                        </span>
                      </div>
                    </div>
                    {/* Swatches */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      {PRESET_COLORS.map((c) => (
                        <button
                          key={c.name}
                          type="button"
                          onClick={() => updateStyle('title_color', c.hex)}
                          className="w-6 h-6 rounded-full border border-slate-300 flex items-center justify-center transition-transform hover:scale-110 cursor-pointer"
                          style={{ backgroundColor: c.hex }}
                          title={c.name}
                        >
                          {styling.title_color === c.hex && (
                            <Check className={`w-3 h-3 ${c.hex === '#FFFFFF' ? 'text-black' : 'text-white'}`} />
                          )}
                        </button>
                      ))}
                    </div>

                    {/* Gradient Headline Effects */}
                    <div className="pt-2 border-t border-slate-100">
                      <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                        Gradient Text Effect
                      </label>
                      <div className="grid grid-cols-3 gap-1.5">
                        {[
                          { id: 'none', label: 'Solid Color' },
                          { id: 'flame', label: '🔥 Flame Red-Orange' },
                          { id: 'gold', label: '✨ Golden Luxury' },
                          { id: 'neon', label: '⚡ Electric Neon' },
                          { id: 'sunset', label: '🌅 Sunset Pink' },
                        ].map((g) => (
                          <button
                            key={g.id}
                            type="button"
                            onClick={() => updateStyle('title_gradient', g.id as any)}
                            className={`px-2 py-1.5 rounded-lg text-[10px] font-bold border transition-all text-center cursor-pointer ${
                              styling.title_gradient === g.id
                                ? 'bg-red-50 text-red-700 border-red-300 ring-1 ring-red-300'
                                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                            }`}
                          >
                            {g.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* CTA Button Colors */}
                  <div className="bg-white p-3.5 rounded-xl border border-slate-200 space-y-3">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-800 block">
                      CTA Button Colors & Shape
                    </label>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <span className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                          Button Background
                        </span>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            value={styling.cta_bg_color || '#E11D48'}
                            onChange={(e) => updateStyle('cta_bg_color', e.target.value)}
                            className="w-7 h-7 rounded cursor-pointer border border-slate-300"
                          />
                          <input
                            type="text"
                            value={styling.cta_bg_color || '#E11D48'}
                            onChange={(e) => updateStyle('cta_bg_color', e.target.value)}
                            className="w-24 px-2 py-1 text-xs font-mono bg-slate-50 border border-slate-200 rounded"
                          />
                        </div>
                      </div>

                      <div>
                        <span className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                          Button Text
                        </span>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            value={styling.cta_text_color || '#FFFFFF'}
                            onChange={(e) => updateStyle('cta_text_color', e.target.value)}
                            className="w-7 h-7 rounded cursor-pointer border border-slate-300"
                          />
                          <input
                            type="text"
                            value={styling.cta_text_color || '#FFFFFF'}
                            onChange={(e) => updateStyle('cta_text_color', e.target.value)}
                            className="w-24 px-2 py-1 text-xs font-mono bg-slate-50 border border-slate-200 rounded"
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <span className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                        Button Shape Style
                      </span>
                      <div className="grid grid-cols-4 gap-1.5">
                        {[
                          { id: 'rounded', label: 'Rounded' },
                          { id: 'pill', label: 'Capsule Pill' },
                          { id: 'skew', label: 'Sport Skewed' },
                          { id: 'square', label: 'Sharp Box' },
                        ].map((s) => (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => updateStyle('cta_shape', s.id as any)}
                            className={`py-1.5 rounded-lg text-[10px] font-bold border transition-all text-center cursor-pointer ${
                              styling.cta_shape === s.id
                                ? 'bg-red-50 text-red-700 border-red-300 ring-1 ring-red-300'
                                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                            }`}
                          >
                            {s.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Subtitle & Description Colors */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-white p-3 rounded-xl border border-slate-200 flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold text-slate-800 block">Subtitle Badge Background</span>
                      <span className="text-[11px] text-slate-500">Highlight badge behind promo tagline</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="color"
                        value={styling.subtitle_bg || '#E11D48'}
                        onChange={(e) => updateStyle('subtitle_bg', e.target.value)}
                        className="w-6 h-6 rounded cursor-pointer border border-slate-300"
                      />
                      <span className="text-[11px] font-mono text-slate-600">{styling.subtitle_bg}</span>
                    </div>
                  </div>

                  <div className="bg-white p-3 rounded-xl border border-slate-200 flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold text-slate-800 block">Description Text Color</span>
                      <span className="text-[11px] text-slate-500">Color of body paragraph text</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="color"
                        value={styling.description_color || '#E2E8F0'}
                        onChange={(e) => updateStyle('description_color', e.target.value)}
                        className="w-6 h-6 rounded cursor-pointer border border-slate-300"
                      />
                      <span className="text-[11px] font-mono text-slate-600">{styling.description_color}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: FONT & TYPOGRAPHY */}
            {activeStyleTab === 'font' && (
              <div className="space-y-4 pt-1 animate-in fade-in duration-150">
                <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-3">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-800 block">
                    Select Font Family
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
                    {[
                      {
                        id: 'sport',
                        title: '🏎️ Sport & Racing',
                        preview: 'Impact Bold',
                        desc: 'Punchy automotive display',
                        fontClass: 'font-sport',
                      },
                      {
                        id: 'sans',
                        title: '🏢 Modern Clean',
                        preview: 'Inter Sans',
                        desc: 'Sleek contemporary style',
                        fontClass: 'font-sans font-bold',
                      },
                      {
                        id: 'heavy',
                        title: '⚡ Bold Heavy',
                        preview: 'Ultra Black',
                        desc: 'Maximum visual impact',
                        fontClass: 'font-heavy',
                      },
                      {
                        id: 'serif',
                        title: '👑 Luxury Heritage',
                        preview: 'Playfair Serif',
                        desc: 'Premium & sophisticated',
                        fontClass: 'font-serif-lux font-bold',
                      },
                      {
                        id: 'mono',
                        title: '⚙️ Tech Precision',
                        preview: 'JetBrains Mono',
                        desc: 'Engineered performance',
                        fontClass: 'font-mono-tech font-bold',
                      },
                    ].map((f) => (
                      <div
                        key={f.id}
                        onClick={() => updateStyle('font_family', f.id as any)}
                        className={`p-3 rounded-xl border-2 cursor-pointer transition-all ${
                          styling.font_family === f.id
                            ? 'border-red-600 bg-red-50/50 shadow-sm'
                            : 'border-slate-200 bg-slate-50 hover:bg-slate-100 hover:border-slate-300'
                        }`}
                      >
                        <div className="text-[11px] font-bold text-slate-700">{f.title}</div>
                        <div className={`text-base my-1 text-slate-900 ${f.fontClass}`}>
                          {f.preview}
                        </div>
                        <div className="text-[10px] text-slate-500">{f.desc}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* Headline Size */}
                  <div className="bg-white p-3.5 rounded-xl border border-slate-200 space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-800 block">
                      Headline Font Size
                    </label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {[
                        { id: 'medium', label: 'Medium' },
                        { id: 'large', label: 'Large (Hero)' },
                        { id: 'jumbo', label: 'Jumbo Impact' },
                      ].map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => updateStyle('font_size', s.id as any)}
                          className={`py-2 rounded-lg text-xs font-bold border transition-all text-center cursor-pointer ${
                            styling.font_size === s.id
                              ? 'bg-red-50 text-red-700 border-red-300 ring-1 ring-red-300'
                              : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          {s.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Font Weight */}
                  <div className="bg-white p-3.5 rounded-xl border border-slate-200 space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-800 block">
                      Font Weight
                    </label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {[
                        { id: 'semibold', label: 'Semi-Bold' },
                        { id: 'bold', label: 'Bold' },
                        { id: 'black', label: 'Ultra Heavy' },
                      ].map((w) => (
                        <button
                          key={w.id}
                          type="button"
                          onClick={() => updateStyle('font_weight', w.id as any)}
                          className={`py-2 rounded-lg text-xs font-bold border transition-all text-center cursor-pointer ${
                            styling.font_weight === w.id
                              ? 'bg-red-50 text-red-700 border-red-300 ring-1 ring-red-300'
                              : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          {w.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Text Transform */}
                  <div className="bg-white p-3.5 rounded-xl border border-slate-200 space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-800 block">
                      Text Lettercase
                    </label>
                    <div className="grid grid-cols-2 gap-1.5">
                      {[
                        { id: 'uppercase', label: 'UPPERCASE (ALL CAPS)' },
                        { id: 'normal', label: 'Normal / Sentence Case' },
                      ].map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => updateStyle('text_transform', t.id as any)}
                          className={`py-2 rounded-lg text-xs font-bold border transition-all text-center cursor-pointer ${
                            styling.text_transform === t.id
                              ? 'bg-red-50 text-red-700 border-red-300 ring-1 ring-red-300'
                              : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: ANIMATION & MOTION */}
            {activeStyleTab === 'animation' && (
              <div className="space-y-4 pt-1 animate-in fade-in duration-150">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Text Entrance Animation */}
                  <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-800">
                        Headline Entrance Animation
                      </label>
                      <button
                        type="button"
                        onClick={triggerAnimationTest}
                        className="text-xs text-red-600 hover:text-red-700 font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Play className="w-3 h-3" /> Test Animation
                      </button>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {[
                        { id: 'slide-up', label: '🚀 Slide Up (Bottom)', desc: 'Smooth vertical rise' },
                        { id: 'slide-left', label: '🏎️ Slide Left', desc: 'Punchy lateral entrance' },
                        { id: 'fade', label: '✨ Fade In', desc: 'Elegant opacity transition' },
                        { id: 'zoom', label: '🔍 Zoom Punch', desc: 'High energy scale in' },
                        { id: 'pulse', label: '💓 Pulse Glow', desc: 'Breathing neon glow' },
                        { id: 'none', label: '⏹️ None / Static', desc: 'No animation effect' },
                      ].map((a) => (
                        <div
                          key={a.id}
                          onClick={() => {
                            updateStyle('animation_effect', a.id as any);
                            triggerAnimationTest();
                          }}
                          className={`p-2.5 rounded-xl border-2 cursor-pointer transition-all ${
                            styling.animation_effect === a.id
                              ? 'border-red-600 bg-red-50/50 shadow-xs'
                              : 'border-slate-200 bg-slate-50 hover:bg-slate-100'
                          }`}
                        >
                          <div className="text-xs font-bold text-slate-900">{a.label}</div>
                          <div className="text-[10px] text-slate-500">{a.desc}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Motion Speed & Background Dynamics */}
                  <div className="space-y-4">
                    {/* Speed */}
                    <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-2">
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-800 block">
                        Animation Timing & Speed
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { id: 'fast', label: '⚡ Snappy Fast (0.45s)' },
                          { id: 'normal', label: '🎯 Balanced Normal (0.8s)' },
                          { id: 'cinematic', label: '🎬 Cinematic Smooth (1.4s)' },
                        ].map((sp) => (
                          <button
                            key={sp.id}
                            type="button"
                            onClick={() => {
                              updateStyle('animation_speed', sp.id as any);
                              triggerAnimationTest();
                            }}
                            className={`p-2 rounded-lg text-xs font-bold border transition-all text-center cursor-pointer ${
                              styling.animation_speed === sp.id
                                ? 'bg-red-50 text-red-700 border-red-300 ring-1 ring-red-300'
                                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                            }`}
                          >
                            {sp.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Background Animation */}
                    <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-2">
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-800 block">
                        Background Creative Motion
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        {[
                          { id: 'ken-burns', label: '🎥 Ken Burns Zoom & Pan', desc: 'Subtle slow-zoom camera pan' },
                          { id: 'none', label: '⏹️ Static Background', desc: 'No background motion' },
                        ].map((b) => (
                          <button
                            key={b.id}
                            type="button"
                            onClick={() => updateStyle('bg_animation', b.id as any)}
                            className={`p-2.5 rounded-xl border-2 text-left transition-all cursor-pointer ${
                              styling.bg_animation === b.id
                                ? 'border-red-600 bg-red-50/50'
                                : 'border-slate-200 bg-slate-50 hover:bg-slate-100'
                            }`}
                          >
                            <div className="text-xs font-bold text-slate-900">{b.label}</div>
                            <div className="text-[10px] text-slate-500">{b.desc}</div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: HERO LAYOUT & OVERLAY */}
            {activeStyleTab === 'layout' && (
              <div className="space-y-4 pt-1 animate-in fade-in duration-150">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Text Alignment */}
                  <div className="bg-white p-3.5 rounded-xl border border-slate-200 space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-800 block">
                      Text Alignment
                    </label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {[
                        { id: 'left', label: 'Left', icon: AlignLeft },
                        { id: 'center', label: 'Center', icon: AlignCenter },
                        { id: 'right', label: 'Right', icon: AlignRight },
                      ].map((al) => {
                        const Icon = al.icon;
                        return (
                          <button
                            key={al.id}
                            type="button"
                            onClick={() => updateStyle('text_alignment', al.id as any)}
                            className={`py-2 px-3 rounded-lg text-xs font-bold border transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                              styling.text_alignment === al.id
                                ? 'bg-red-50 text-red-700 border-red-300 ring-1 ring-red-300'
                                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                            }`}
                          >
                            <Icon className="w-3.5 h-3.5" />
                            <span>{al.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Vertical Placement */}
                  <div className="bg-white p-3.5 rounded-xl border border-slate-200 space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-800 block">
                      Vertical Content Position
                    </label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {[
                        { id: 'top', label: 'Top' },
                        { id: 'center', label: 'Center' },
                        { id: 'bottom', label: 'Bottom' },
                      ].map((v) => (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => updateStyle('vertical_align', v.id as any)}
                          className={`py-2 rounded-lg text-xs font-bold border transition-all text-center cursor-pointer ${
                            styling.vertical_align === v.id
                              ? 'bg-red-50 text-red-700 border-red-300 ring-1 ring-red-300'
                              : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          {v.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Hero Layout Style */}
                  <div className="bg-white p-3.5 rounded-xl border border-slate-200 space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-800 block">
                      Hero View Container Style
                    </label>
                    <select
                      value={styling.hero_layout || 'full-overlay'}
                      onChange={(e) => updateStyle('hero_layout', e.target.value as any)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
                    >
                      <option value="full-overlay">Full Cinema Overlay (Gradient across canvas)</option>
                      <option value="card-glass">Glassmorphism Card (Floating Frosted Glass)</option>
                      <option value="split-contrast">Split Half Gradient (Heavy Left Contrast)</option>
                      <option value="sport-racing">Sport Racing Stripe (Automotive Accent Bar)</option>
                    </select>
                  </div>
                </div>

                {/* Dark Overlay Opacity */}
                <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold text-slate-900 block">
                        Background Dark Overlay Dimming
                      </span>
                      <span className="text-[11px] text-slate-500">
                        Controls contrast between background image and hero text for maximum readability
                      </span>
                    </div>
                    <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-800 border border-slate-200">
                      {styling.overlay_opacity ?? 70}% Dim
                    </span>
                  </div>

                  <div className="grid grid-cols-5 gap-2 pt-1">
                    {[
                      { val: 0, label: '0% Clean' },
                      { val: 25, label: '25% Light' },
                      { val: 50, label: '50% Balanced' },
                      { val: 70, label: '70% Recommended' },
                      { val: 85, label: '85% Deep Cinema' },
                    ].map((op) => (
                      <button
                        key={op.val}
                        type="button"
                        onClick={() => updateStyle('overlay_opacity', op.val)}
                        className={`py-2 rounded-lg text-xs font-bold border transition-all text-center cursor-pointer ${
                          styling.overlay_opacity === op.val
                            ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {op.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* ========================================================================= */}
          {/* SECTION 2: PLACEMENT & MEDIA CREATIVE */}
          {/* ========================================================================= */}
          <div className="space-y-4">
            <h4 className="text-xs font-black uppercase tracking-wider text-gray-900 pb-2 border-b border-gray-200 flex items-center gap-2">
              <Layers className="w-4 h-4 text-red-600" />
              <span>Banner Placement & Media Assets</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                  Banner Placement
                </label>
                <select
                  value={placement}
                  onChange={(e) => setPlacement(e.target.value as BannerPlacement)}
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs font-bold text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gray-900"
                >
                  <option value="Hero Section">Hero Section (Main Top Slider)</option>
                  <option value="Middle Section">Middle Section (Promo Highlight)</option>
                  <option value="Promotional Section">Promotional Campaign Section</option>
                  <option value="Footer Banner">Pre-Footer Banner</option>
                  <option value="Popup Banner">Popup / Announcement Banner</option>
                  <option value="Other">Other Custom Placement</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                  Media Format Type
                </label>
                <select
                  value={mediaType}
                  onChange={(e) => setMediaType(e.target.value as BannerMediaType)}
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs font-bold text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gray-900"
                >
                  <option value="image">Standard Image (JPG, PNG, WEBP, AVIF)</option>
                  <option value="video">High-Res Video (MP4, WEBM)</option>
                  <option value="gif">Animated GIF</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Desktop Media */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-gray-800 flex items-center gap-1.5">
                    <Monitor className="w-3.5 h-3.5 text-blue-600" />
                    <span>Desktop Creative</span> <span className="text-gray-400 font-normal">(Optional)</span>
                  </label>
                  <span className="text-[10px] text-gray-400">1920x600 or 16:9 recommended</span>
                </div>

                <input
                  type="file"
                  ref={desktopInputRef}
                  onChange={handleDesktopFileSelect}
                  accept="image/jpeg,image/png,image/webp,image/avif,image/gif,video/mp4,video/webm"
                  className="hidden"
                />

                {desktopPreview ? (
                  <div className="relative group border border-gray-200 rounded-xl overflow-hidden bg-gray-900 aspect-video flex items-center justify-center">
                    {mediaType === 'video' ? (
                      <video
                        src={desktopPreview}
                        controls
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <img
                        src={desktopPreview}
                        alt="Desktop Preview"
                        className="w-full h-full object-cover"
                      />
                    )}
                    <div className="absolute top-2 right-2 flex items-center gap-1.5">
                      {mediaType !== 'video' && (
                        <button
                          type="button"
                          onClick={() => {
                            setAdjustTarget('desktop');
                            setAdjustModalOpen(true);
                          }}
                          className="px-2.5 py-1 bg-red-600 hover:bg-red-500 text-white text-[10px] font-bold uppercase rounded-lg shadow-md transition-all flex items-center gap-1 cursor-pointer"
                        >
                          <Crop className="w-3 h-3" /> Adjust & Crop
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => desktopInputRef.current?.click()}
                        className="px-2.5 py-1 bg-black/70 hover:bg-black text-white text-[10px] font-bold uppercase rounded-lg backdrop-blur-sm transition-all cursor-pointer"
                      >
                        Replace
                      </button>
                    </div>
                  </div>
                ) : (
                  <div
                    onClick={() => desktopInputRef.current?.click()}
                    className="border-2 border-dashed border-gray-300 hover:border-gray-900 rounded-xl p-6 text-center cursor-pointer bg-gray-50/60 hover:bg-gray-50 aspect-video flex flex-col items-center justify-center transition-all group"
                  >
                    <Upload className="w-6 h-6 text-gray-400 group-hover:text-gray-900 mb-1" />
                    <span className="text-xs font-bold text-gray-800">Upload Desktop Media</span>
                    <span className="text-[10px] text-gray-400 mt-0.5">JPG, PNG, WEBP, GIF, MP4 (Max 50MB)</span>
                  </div>
                )}
              </div>

              {/* Mobile Media */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-gray-800 flex items-center gap-1.5">
                    <Smartphone className="w-3.5 h-3.5 text-purple-600" />
                    <span>Mobile Creative</span> <span className="text-gray-400 font-normal">(Optional)</span>
                  </label>
                  <span className="text-[10px] text-gray-400">750x1000 or 1:1 / 4:5</span>
                </div>

                <input
                  type="file"
                  ref={mobileInputRef}
                  onChange={handleMobileFileSelect}
                  accept="image/jpeg,image/png,image/webp,image/avif,image/gif,video/mp4,video/webm"
                  className="hidden"
                />

                {mobilePreview ? (
                  <div className="relative group border border-gray-200 rounded-xl overflow-hidden bg-gray-900 aspect-video flex items-center justify-center">
                    {mediaType === 'video' ? (
                      <video
                        src={mobilePreview}
                        controls
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <img
                        src={mobilePreview}
                        alt="Mobile Preview"
                        className="w-full h-full object-contain"
                      />
                    )}
                    <div className="absolute top-2 right-2 flex items-center gap-1.5">
                      {mediaType !== 'video' && (
                        <button
                          type="button"
                          onClick={() => {
                            setAdjustTarget('mobile');
                            setAdjustModalOpen(true);
                          }}
                          className="px-2.5 py-1 bg-red-600 hover:bg-red-500 text-white text-[10px] font-bold uppercase rounded-lg shadow-md transition-all flex items-center gap-1 cursor-pointer"
                        >
                          <Crop className="w-3 h-3" /> Adjust & Crop
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => mobileInputRef.current?.click()}
                        className="px-2.5 py-1 bg-black/70 hover:bg-black text-white text-[10px] font-bold uppercase rounded-lg backdrop-blur-sm transition-all cursor-pointer"
                      >
                        Replace
                      </button>
                    </div>
                  </div>
                ) : (
                  <div
                    onClick={() => mobileInputRef.current?.click()}
                    className="border-2 border-dashed border-gray-300 hover:border-gray-900 rounded-xl p-6 text-center cursor-pointer bg-gray-50/60 hover:bg-gray-50 aspect-video flex flex-col items-center justify-center transition-all group"
                  >
                    <Smartphone className="w-6 h-6 text-gray-400 group-hover:text-purple-600 mb-1" />
                    <span className="text-xs font-bold text-gray-800">Upload Mobile Version</span>
                    <span className="text-[10px] text-gray-400 mt-0.5">Optimized for phones & portrait screens</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ========================================================================= */}
          {/* SECTION 3: COPYWRITING & HEADLINES */}
          {/* ========================================================================= */}
          <div className="space-y-4">
            <h4 className="text-xs font-black uppercase tracking-wider text-gray-900 pb-2 border-b border-gray-200 flex items-center gap-2">
              <Type className="w-4 h-4 text-red-600" />
              <span>Headlines, Copywriting & Action Buttons</span>
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
                  Main Headline / Title <span className="text-gray-400 font-normal">(Optional)</span>
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Monsoon Tyre Upgrade Festival"
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-sm font-semibold text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gray-900"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
                  Subtitle / Promo Tagline
                </label>
                <input
                  type="text"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="e.g. Up to 25% Off + Free Wheel Balancing"
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-sm text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gray-900"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
                  Description / Paragraph
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Detailed offer details, terms or campaign highlight..."
                  className="w-full px-3.5 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gray-900"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
                  CTA Button Label
                </label>
                <input
                  type="text"
                  value={ctaText}
                  onChange={(e) => setCtaText(e.target.value)}
                  placeholder="e.g. Shop Best Sellers Now"
                  className="w-full px-3.5 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs font-semibold text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gray-900"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
                  CTA Button Destination URL
                </label>
                <input
                  type="text"
                  value={ctaUrl}
                  onChange={(e) => setCtaUrl(e.target.value)}
                  placeholder="e.g. /products or https://..."
                  className="w-full px-3.5 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs font-mono text-gray-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gray-900"
                />
              </div>
            </div>
          </div>

          {/* ========================================================================= */}
          {/* SECTION 4: SCHEDULING & PRIORITY ORDER */}
          {/* ========================================================================= */}
          <div className="space-y-4">
            <h4 className="text-xs font-black uppercase tracking-wider text-gray-900 pb-2 border-b border-gray-200 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-red-600" />
              <span>Display Order & Campaign Schedule</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
                  Display Order Priority
                </label>
                <input
                  type="number"
                  min="0"
                  value={displayOrder}
                  onChange={(e) => setDisplayOrder(e.target.value)}
                  placeholder="0"
                  className="w-full px-3.5 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs font-bold text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gray-900"
                />
                <span className="text-[10px] text-gray-400">Lower numbers appear first</span>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
                  Start Date (Optional)
                </label>
                <input
                  type="datetime-local"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs text-gray-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gray-900"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
                  End Date (Optional)
                </label>
                <input
                  type="datetime-local"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs text-gray-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gray-900"
                />
              </div>
            </div>
          </div>

          {/* ========================================================================= */}
          {/* SECTION 5: PUBLISHED STATUS */}
          {/* ========================================================================= */}
          <div className="flex items-center justify-between p-3.5 bg-gray-50 border border-gray-200 rounded-xl">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-gray-800 block">
                Publish Status
              </span>
              <span className="text-xs text-gray-500">
                {status ? 'Published — live and visible on public website' : 'Draft / Disabled'}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setStatus(!status)}
              className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                status ? 'bg-emerald-600' : 'bg-gray-300'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  status ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-100 shrink-0">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-gray-600 hover:text-gray-900 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white bg-gray-900 hover:bg-black rounded-xl shadow-lg transition-all flex items-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Saving Banner...</span>
                </>
              ) : (
                <span>{bannerToEdit ? 'Save Banner Changes' : 'Publish Banner'}</span>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Image Adjust, Crop & Layout Framing Modal */}
      <ImageAdjustModal
        isOpen={adjustModalOpen}
        onClose={() => setAdjustModalOpen(false)}
        imageUrl={adjustTarget === 'desktop' ? desktopPreview : mobilePreview}
        fileName={adjustTarget === 'desktop' ? (desktopFile?.name || 'desktop-banner.webp') : (mobileFile?.name || 'mobile-banner.webp')}
        defaultAspect={adjustTarget === 'desktop' ? '16:9' : '9:16'}
        title={`Adjust & Crop ${adjustTarget === 'desktop' ? 'Desktop Creative' : 'Mobile Creative'}`}
        onApply={handleImageAdjusted}
      />
    </div>
  );
};


