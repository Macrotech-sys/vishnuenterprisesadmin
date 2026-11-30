import React, { useState, useEffect, useRef } from 'react';
import { Shop, ShopStyling } from '../types';
import { supabase } from '../lib/supabase';
import { uploadShopImage, uploadShopGallery, deleteStorageFile } from '../lib/storage';
import { useToast } from '../context/ToastContext';
import {
  DEFAULT_SHOP_STYLING,
  extractShopStyling,
  cleanShopDescription,
  encodeShopDescriptionWithStyle,
} from '../lib/cmsStyles';
import {
  getFontFamilyClass,
  getTextGradientClass,
  getAnimationClass,
} from '../lib/bannerStyles';
import { ImageAdjustModal, ImageAdjustResult, AspectRatioType } from './ImageAdjustModal';
import {
  X,
  Upload,
  Loader2,
  AlertCircle,
  Store,
  MapPin,
  Phone,
  Clock,
  Sparkles,
  Image as ImageIcon,
  CheckCircle2,
  ExternalLink,
  Plus,
  Palette,
  Type,
  Play,
  RotateCcw,
  Sliders,
  Monitor,
  Smartphone,
  Check,
  Eye,
  EyeOff,
  Layers,
  ChevronRight,
  Crop,
} from 'lucide-react';

interface ShopModalProps {
  isOpen: boolean;
  onClose: () => void;
  shopToEdit?: Shop | null;
  onSuccess: () => void;
}

const COMMON_SERVICES = [
  '3D Wheel Alignment',
  'Dynamic Wheel Balancing',
  'Automatic Tyre Mounting',
  'Nitrogen Air Inflation',
  'Tubeless Puncture Repair',
  'Rim Straightening & Repair',
  'Battery Testing & Replacement',
  'Air Conditioned Lounge',
  'Free High-Speed Wi-Fi',
  'Doorstep Tyre Fitting Van',
  'UPI & Credit Card Accepted',
  'OEM Certified Mechanics',
];

const WEEKLY_OFF_OPTIONS = [
  'None (Open 7 Days)',
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

export const ShopModal: React.FC<ShopModalProps> = ({
  isOpen,
  onClose,
  shopToEdit,
  onSuccess,
}) => {
  const { success, error: toastError } = useToast();

  const logoInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  // Form states
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [pincode, setPincode] = useState('');
  const [phone, setPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [googleMapsUrl, setGoogleMapsUrl] = useState('');
  const [openingTime, setOpeningTime] = useState('09:00 AM');
  const [closingTime, setClosingTime] = useState('08:30 PM');
  const [weeklyOff, setWeeklyOff] = useState('Sunday');
  const [description, setDescription] = useState('');
  const [isFeatured, setIsFeatured] = useState(false);
  const [displayOrder, setDisplayOrder] = useState<string>('0');
  const [status, setStatus] = useState(true);

  // Services tags
  const [services, setServices] = useState<string[]>([]);
  const [customService, setCustomService] = useState('');

  // Media files & existing URLs
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [existingLogoUrl, setExistingLogoUrl] = useState<string | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);

  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [existingCoverUrl, setExistingCoverUrl] = useState<string | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);

  const [existingGallery, setExistingGallery] = useState<string[]>([]);
  const [newGalleryFiles, setNewGalleryFiles] = useState<File[]>([]);
  const [newGalleryPreviews, setNewGalleryPreviews] = useState<string[]>([]);

  // Styling & Live Preview Controls
  const [styling, setStyling] = useState<ShopStyling>(DEFAULT_SHOP_STYLING);
  const [activePreviewViewport, setActivePreviewViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [animKey, setAnimKey] = useState<number>(0);
  const [activeStyleTab, setActiveStyleTab] = useState<'colors' | 'font' | 'animation' | 'hero'>('colors');
  const [showLivePreview, setShowLivePreview] = useState<boolean>(true);

  // Image adjust & crop modal state
  const [adjustModalOpen, setAdjustModalOpen] = useState(false);
  const [adjustTarget, setAdjustTarget] = useState<'cover' | 'logo' | { type: 'gallery'; index: number }>('cover');
  const [adjustImageUrl, setAdjustImageUrl] = useState<string | null>(null);
  const [adjustAspect, setAdjustAspect] = useState<AspectRatioType>('16:9');
  const [adjustTitle, setAdjustTitle] = useState('Adjust & Crop Cover Photo');

  const handleImageAdjusted = (result: ImageAdjustResult) => {
    if (adjustTarget === 'cover') {
      setCoverFile(result.file);
      setCoverPreview(result.previewUrl);
    } else if (adjustTarget === 'logo') {
      setLogoFile(result.file);
      setLogoPreview(result.previewUrl);
    } else if (typeof adjustTarget === 'object' && adjustTarget.type === 'gallery') {
      const idx = adjustTarget.index;
      setNewGalleryFiles((prev) => {
        const copy = [...prev];
        copy[idx] = result.file;
        return copy;
      });
      setNewGalleryPreviews((prev) => {
        const copy = [...prev];
        copy[idx] = result.previewUrl;
        return copy;
      });
    }
  };

  // UI status
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Auto slug generation helper
  const generateSlug = (val: string) => {
    return val
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');
  };

  useEffect(() => {
    if (shopToEdit) {
      setName(shopToEdit.name || '');
      setSlug(shopToEdit.slug || '');
      setAddress(shopToEdit.address || '');
      setCity(shopToEdit.city || '');
      setState(shopToEdit.state || '');
      setPincode(shopToEdit.pincode || '');
      setPhone(shopToEdit.phone || '');
      setWhatsapp(shopToEdit.whatsapp || '');
      setEmail(shopToEdit.email || '');
      setGoogleMapsUrl(shopToEdit.google_maps_url || '');
      setOpeningTime(shopToEdit.opening_time || '09:00 AM');
      setClosingTime(shopToEdit.closing_time || '08:30 PM');
      setWeeklyOff(shopToEdit.weekly_off || 'Sunday');
      setDescription(cleanShopDescription(shopToEdit.description));
      setStyling(extractShopStyling(shopToEdit));
      setServices(shopToEdit.services || []);
      setIsFeatured(shopToEdit.is_featured ?? false);
      setDisplayOrder(shopToEdit.display_order?.toString() || '0');
      setStatus(shopToEdit.status ?? true);

      setExistingLogoUrl(shopToEdit.logo_url || null);
      setLogoPreview(shopToEdit.logo_url || null);

      setExistingCoverUrl(shopToEdit.cover_image_url || null);
      setCoverPreview(shopToEdit.cover_image_url || null);

      setExistingGallery(shopToEdit.gallery_images || []);
      setNewGalleryFiles([]);
      setNewGalleryPreviews([]);
    } else {
      resetForm();
    }
  }, [shopToEdit, isOpen]);

  const resetForm = () => {
    setName('');
    setSlug('');
    setAddress('');
    setCity('');
    setState('');
    setPincode('');
    setPhone('');
    setWhatsapp('');
    setEmail('');
    setGoogleMapsUrl('');
    setOpeningTime('09:00 AM');
    setClosingTime('08:30 PM');
    setWeeklyOff('Sunday');
    setDescription('');
    setStyling(DEFAULT_SHOP_STYLING);
    setServices(['3D Wheel Alignment', 'Dynamic Wheel Balancing', 'Nitrogen Air Inflation']);
    setIsFeatured(false);
    setDisplayOrder('0');
    setStatus(true);

    setLogoFile(null);
    setExistingLogoUrl(null);
    setLogoPreview(null);

    setCoverFile(null);
    setExistingCoverUrl(null);
    setCoverPreview(null);

    setExistingGallery([]);
    setNewGalleryFiles([]);
    setNewGalleryPreviews([]);
    setErrorMessage(null);
  };

  // Logo selection
  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setLogoFile(file);
      setLogoPreview(URL.createObjectURL(file));
    }
  };

  // Cover selection
  const handleCoverChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setCoverFile(file);
      setCoverPreview(URL.createObjectURL(file));
    }
  };

  // Gallery images selection
  const handleGalleryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      setNewGalleryFiles((prev) => [...prev, ...files]);
      const previews = files.map((f) => URL.createObjectURL(f));
      setNewGalleryPreviews((prev) => [...prev, ...previews]);
    }
  };

  const removeExistingGalleryImage = (indexToRemove: number) => {
    setExistingGallery((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const removeNewGalleryImage = (indexToRemove: number) => {
    setNewGalleryFiles((prev) => prev.filter((_, idx) => idx !== indexToRemove));
    setNewGalleryPreviews((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  // Services tag management
  const toggleService = (srv: string) => {
    if (services.includes(srv)) {
      setServices((prev) => prev.filter((s) => s !== srv));
    } else {
      setServices((prev) => [...prev, srv]);
    }
  };

  const addCustomService = () => {
    const trimmed = customService.trim();
    if (trimmed && !services.includes(trimmed)) {
      setServices((prev) => [...prev, trimmed]);
      setCustomService('');
    }
  };

  // Form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const finalName = name.trim() || 'Store Location';
    const fallbackSlug = name.trim() ? generateSlug(name) : `store-${Date.now().toString(36)}`;
    let currentSlug = slug.trim() || fallbackSlug || `store-${Math.random().toString(36).slice(2, 8)}`;

    try {
      setSubmitting(true);

      // Check slug uniqueness
      let slugQuery = supabase
        .from('shops')
        .select('id')
        .eq('slug', currentSlug);

      if (shopToEdit) {
        slugQuery = slugQuery.neq('id', shopToEdit.id);
      }

      const { data: existingShop } = await slugQuery.maybeSingle();
      if (existingShop) {
        currentSlug = `${currentSlug}-${Math.random().toString(36).slice(2, 6)}`;
      }

      // 1. Upload Logo if changed
      let finalLogoUrl = existingLogoUrl;
      if (logoFile) {
        if (existingLogoUrl) {
          await deleteStorageFile(existingLogoUrl);
        }
        finalLogoUrl = await uploadShopImage(logoFile, currentSlug, 'logo');
      }

      // 2. Upload Cover if changed
      let finalCoverUrl = existingCoverUrl;
      if (coverFile) {
        if (existingCoverUrl) {
          await deleteStorageFile(existingCoverUrl);
        }
        finalCoverUrl = await uploadShopImage(coverFile, currentSlug, 'cover');
      }

      // 3. Upload New Gallery Files
      let finalGallery = [...existingGallery];
      if (newGalleryFiles.length > 0) {
        const uploadedGalleryUrls = await uploadShopGallery(newGalleryFiles, currentSlug);
        finalGallery = [...finalGallery, ...uploadedGalleryUrls];
      }

      const cleanDesc = cleanShopDescription(description);
      const encodedDescription = encodeShopDescriptionWithStyle(cleanDesc, styling);

      const baseShopPayload = {
        name: finalName,
        slug: currentSlug,
        logo_url: finalLogoUrl,
        cover_image_url: finalCoverUrl,
        gallery_images: finalGallery,
        address: address.trim() || '',
        city: city.trim() || '',
        state: state.trim() || '',
        pincode: pincode.trim() || null,
        phone: phone.trim() || '',
        whatsapp: whatsapp.trim() || phone.trim() || null,
        email: email.trim() || null,
        google_maps_url: googleMapsUrl.trim() || null,
        opening_time: openingTime.trim() || null,
        closing_time: closingTime.trim() || null,
        weekly_off: weeklyOff.trim() || null,
        description: encodedDescription || null,
        services: services,
        is_featured: isFeatured,
        display_order: parseInt(displayOrder, 10) || 0,
        status: status,
        updated_at: new Date().toISOString(),
      };

      const payloadWithStyling = {
        ...baseShopPayload,
        styling: styling,
      };

      if (shopToEdit) {
        try {
          const { error: updateError } = await supabase
            .from('shops')
            .update(payloadWithStyling)
            .eq('id', shopToEdit.id);

          if (updateError) {
            if (updateError.code === '42703' || updateError.message?.includes('styling')) {
              const { error: fallbackErr } = await supabase
                .from('shops')
                .update(baseShopPayload)
                .eq('id', shopToEdit.id);
              if (fallbackErr) throw fallbackErr;
            } else {
              throw updateError;
            }
          }
        } catch (err: any) {
          const { error: fallbackErr } = await supabase
            .from('shops')
            .update(baseShopPayload)
            .eq('id', shopToEdit.id);
          if (fallbackErr) throw fallbackErr;
        }
        success(`Shop location "${finalName}" updated successfully`);
      } else {
        try {
          const { error: insertError } = await supabase
            .from('shops')
            .insert([payloadWithStyling]);

          if (insertError) {
            if (insertError.code === '42703' || insertError.message?.includes('styling')) {
              const { error: fallbackErr } = await supabase
                .from('shops')
                .insert([baseShopPayload]);
              if (fallbackErr) throw fallbackErr;
            } else {
              throw insertError;
            }
          }
        } catch (err: any) {
          const { error: fallbackErr } = await supabase
            .from('shops')
            .insert([baseShopPayload]);
          if (fallbackErr) throw fallbackErr;
        }
        success(`Shop location "${finalName}" created successfully`);
      }

      onSuccess();
      onClose();
    } catch (err: any) {
      console.error('Error saving shop:', err);
      setErrorMessage(err.message || 'Failed to save shop location');
      toastError(err.message || 'Failed to save shop location');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative w-full max-w-4xl bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden my-8">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-red-50 text-red-600 border border-red-200">
              <Store className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 tracking-wide">
                {shopToEdit ? 'Edit Shop Location' : 'Add New Physical Shop Location'}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Manage retail tyre hubs, services, GPS coordinates, and operating hours.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[82vh] overflow-y-auto">
          {errorMessage && (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-3 animate-in fade-in">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Live Store Hero & Card View Preview */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Eye className="w-4 h-4 text-red-600" />
                <span className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  Live Storefront Hero & Card Preview
                </span>
                <span className="text-[10px] font-mono bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-semibold">
                  Interactive Mirror
                </span>
              </div>

              <div className="flex items-center gap-2">
                {/* Viewport switch */}
                <div className="flex items-center bg-white rounded-lg p-0.5 border border-slate-200 shadow-2xs">
                  <button
                    type="button"
                    onClick={() => setActivePreviewViewport('desktop')}
                    className={`px-2 py-1 rounded text-xs font-medium flex items-center gap-1 transition-colors ${
                      activePreviewViewport === 'desktop'
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Monitor className="w-3.5 h-3.5" /> Desktop
                  </button>
                  <button
                    type="button"
                    onClick={() => setActivePreviewViewport('mobile')}
                    className={`px-2 py-1 rounded text-xs font-medium flex items-center gap-1 transition-colors ${
                      activePreviewViewport === 'mobile'
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5" /> Mobile
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setAnimKey((k) => k + 1)}
                  className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-red-600 shadow-2xs transition-colors"
                  title="Replay Animation"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => setShowLivePreview(!showLivePreview)}
                  className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-slate-900 shadow-2xs transition-colors"
                  title={showLivePreview ? 'Collapse Preview' : 'Expand Preview'}
                >
                  {showLivePreview ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {showLivePreview && (
              <div
                className={`transition-all duration-300 mx-auto ${
                  activePreviewViewport === 'mobile' ? 'max-w-sm' : 'w-full'
                }`}
              >
                {/* Store Display Mockup */}
                <div
                  key={animKey}
                  style={{
                    backgroundColor: styling.card_bg_color || '#0F172A',
                  }}
                  className={`relative rounded-2xl overflow-hidden border border-slate-800 text-white shadow-xl ${getFontFamilyClass(
                    styling.font_family || 'sport'
                  )} ${
                    styling.animation_effect === 'slide-up'
                      ? 'animate-hero-slide-up'
                      : styling.animation_effect === 'slide-left'
                      ? 'animate-hero-slide-left'
                      : styling.animation_effect === 'zoom'
                      ? 'animate-hero-zoom'
                      : styling.animation_effect === 'pulse'
                      ? 'animate-hero-pulse'
                      : styling.animation_effect === 'fade'
                      ? 'animate-hero-fade'
                      : ''
                  }`}
                >
                  {/* Backdrop Cover Image */}
                  <div className="relative aspect-[16/7] w-full overflow-hidden bg-slate-950">
                    {coverPreview ? (
                      <img
                        src={coverPreview}
                        alt="Store Cover"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-950 text-slate-500">
                        <Store className="w-12 h-12 opacity-30" />
                      </div>
                    )}

                    {/* Overlay Dimming */}
                    <div
                      className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent"
                      style={{
                        opacity: (styling.overlay_opacity ?? 65) / 100,
                      }}
                    />

                    {/* Logo & City Tag */}
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                      {logoPreview ? (
                        <div className="w-11 h-11 rounded-xl bg-white p-1 shadow-lg border border-slate-200">
                          <img
                            src={logoPreview}
                            alt="Logo"
                            className="w-full h-full object-contain"
                          />
                        </div>
                      ) : (
                        <div className="w-10 h-10 rounded-xl bg-red-600 text-white flex items-center justify-center font-black shadow-lg">
                          VE
                        </div>
                      )}

                      <div className="flex items-center gap-1.5">
                        {isFeatured && (
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-500/90 text-white backdrop-blur shadow-sm">
                            ★ Featured Hub
                          </span>
                        )}
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-black/60 text-white backdrop-blur border border-white/10">
                          {city || 'Mumbai'}
                        </span>
                      </div>
                    </div>

                    {/* Title in Hero Layout */}
                    <div className="absolute bottom-3 left-4 right-4">
                      <h3
                        className={`text-xl sm:text-2xl font-black tracking-tight drop-shadow-md ${getTextGradientClass(
                          styling.name_gradient || 'none'
                        )} ${styling.text_transform === 'uppercase' ? 'uppercase' : ''}`}
                        style={
                          styling.name_gradient === 'none' || !styling.name_gradient
                            ? { color: styling.name_color || '#FFFFFF' }
                            : undefined
                        }
                      >
                        {name || 'Vishnu Enterprises Tyre & Fitment Hub'}
                      </h3>
                      <p className="text-xs text-slate-300 line-clamp-1 mt-0.5 flex items-center gap-1.5 drop-shadow">
                        <MapPin className="w-3 h-3 text-red-500 shrink-0" />
                        {address || 'Plot 42, Link Road, Andheri West, Mumbai'}
                      </p>
                    </div>
                  </div>

                  {/* Card Bottom Meta Bar */}
                  <div className="p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
                      <div className="flex items-center gap-3">
                        <span className="flex items-center gap-1 text-slate-300">
                          <Clock className="w-3.5 h-3.5" style={{ color: styling.accent_color || '#E11D48' }} />
                          {openingTime} - {closingTime}
                        </span>
                        <span className="text-[11px] text-emerald-400 font-medium">
                          • {weeklyOff === 'None (Open 7 Days)' ? 'Open 7 Days' : `Closed ${weeklyOff}`}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        {phone && (
                          <span className="flex items-center gap-1 text-xs font-mono text-slate-200">
                            <Phone className="w-3 h-3 text-emerald-400" />
                            {phone}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Services Chips */}
                    {services.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {services.slice(0, activePreviewViewport === 'mobile' ? 3 : 5).map((srv, idx) => (
                          <span
                            key={idx}
                            style={{
                              backgroundColor: styling.service_pill_bg || '#1E293B',
                              color: styling.service_pill_color || '#F8FAFC',
                            }}
                            className="px-2 py-0.5 rounded-md text-[10px] font-semibold border border-white/5 shadow-2xs"
                          >
                            ✓ {srv}
                          </span>
                        ))}
                        {services.length > (activePreviewViewport === 'mobile' ? 3 : 5) && (
                          <span className="text-[10px] text-slate-400 self-center">
                            +{services.length - (activePreviewViewport === 'mobile' ? 3 : 5)} more
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Section 1: Basic Information */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 border-b border-slate-200 pb-2">
              1. Shop Identity & Status
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                  Shop Name <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Vishnu Enterprises Hub - Andheri West"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (!shopToEdit) {
                      setSlug(generateSlug(e.target.value));
                    }
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:bg-white focus:outline-none focus:border-red-500 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                  URL Slug <span className="text-slate-400 font-normal">(Auto-generated if empty)</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. vishnu-andheri-west"
                  value={slug}
                  onChange={(e) => setSlug(generateSlug(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm font-mono focus:bg-white focus:outline-none focus:border-red-500 transition-colors"
                />
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                Shop Bio / Description (Optional)
              </label>
              <textarea
                rows={2}
                placeholder="State-of-the-art tyre fitment facility equipped with German Hunter 3D Hawkeye alignment and Italian Corghi tyre changers..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:bg-white focus:outline-none focus:border-red-500 transition-colors resize-none"
              />
            </div>

            {/* Status & Priority Toggles */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <div>
                  <span className="text-xs font-bold text-slate-800 block">Active Status</span>
                  <span className="text-[11px] text-slate-500">Show on public website</span>
                </div>
                <button
                  type="button"
                  onClick={() => setStatus(!status)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    status ? 'bg-emerald-500' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      status ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <div>
                  <span className="text-xs font-bold text-slate-800 block">Featured Shop</span>
                  <span className="text-[11px] text-slate-500">Showcase on Homepage</span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsFeatured(!isFeatured)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    isFeatured ? 'bg-amber-500' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      isFeatured ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                  Display Order
                </label>
                <input
                  type="number"
                  min="0"
                  value={displayOrder}
                  onChange={(e) => setDisplayOrder(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:bg-white focus:outline-none focus:border-red-500 transition-colors"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Photos & Media */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 border-b border-slate-200 pb-2">
              2. Shop Photos & Media (Storage Bucket: shop-images)
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Cover Photo */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                  Cover Photo (Hero Banner)
                </label>
                <input
                  ref={coverInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleCoverChange}
                  className="hidden"
                />
                {coverPreview ? (
                  <div className="relative aspect-video rounded-xl overflow-hidden border border-slate-200 bg-slate-100 group">
                    <img
                      src={coverPreview}
                      alt="Cover preview"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setAdjustTarget('cover');
                          setAdjustImageUrl(coverPreview);
                          setAdjustAspect('16:9');
                          setAdjustTitle('Adjust, Crop & Layout Cover Photo');
                          setAdjustModalOpen(true);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold flex items-center gap-1 shadow-md hover:bg-red-500"
                      >
                        <Crop className="w-3.5 h-3.5" /> Adjust & Crop
                      </button>
                      <button
                        type="button"
                        onClick={() => coverInputRef.current?.click()}
                        className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-black"
                      >
                        Replace
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCoverFile(null);
                          setExistingCoverUrl(null);
                          setCoverPreview(null);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white text-xs font-medium"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ) : (
                  <div
                    onClick={() => coverInputRef.current?.click()}
                    className="aspect-video rounded-xl border border-dashed border-slate-300 bg-slate-50/80 hover:bg-slate-100 hover:border-red-500/50 cursor-pointer flex flex-col items-center justify-center gap-2 p-4 text-center transition-all"
                  >
                    <Upload className="w-6 h-6 text-slate-400" />
                    <span className="text-xs font-medium text-slate-700">
                      Upload Shop Exterior / Storefront Cover
                    </span>
                    <span className="text-[11px] text-slate-500">
                      JPG, PNG, WEBP (Max 10MB)
                    </span>
                  </div>
                )}
              </div>

              {/* Logo / Badge Photo */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                  Shop Emblem / Store Logo (Optional)
                </label>
                <input
                  ref={logoInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleLogoChange}
                  className="hidden"
                />
                {logoPreview ? (
                  <div className="relative aspect-video rounded-xl overflow-hidden border border-slate-200 bg-white group flex items-center justify-center p-4">
                    <img
                      src={logoPreview}
                      alt="Logo preview"
                      className="max-h-full max-w-full object-contain"
                    />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setAdjustTarget('logo');
                          setAdjustImageUrl(logoPreview);
                          setAdjustAspect('1:1');
                          setAdjustTitle('Adjust & Crop Store Logo (1:1 Square)');
                          setAdjustModalOpen(true);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold flex items-center gap-1 shadow-md hover:bg-red-500"
                      >
                        <Crop className="w-3.5 h-3.5" /> Crop Logo
                      </button>
                      <button
                        type="button"
                        onClick={() => logoInputRef.current?.click()}
                        className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-black"
                      >
                        Replace
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setLogoFile(null);
                          setExistingLogoUrl(null);
                          setLogoPreview(null);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white text-xs font-medium"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ) : (
                  <div
                    onClick={() => logoInputRef.current?.click()}
                    className="aspect-video rounded-xl border border-dashed border-slate-300 bg-slate-50/80 hover:bg-slate-100 hover:border-red-500/50 cursor-pointer flex flex-col items-center justify-center gap-2 p-4 text-center transition-all"
                  >
                    <ImageIcon className="w-6 h-6 text-slate-400" />
                    <span className="text-xs font-medium text-slate-700">
                      Upload Store Logo / Badge
                    </span>
                    <span className="text-[11px] text-slate-500">
                      Square / Transparent PNG Recommended
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Multi-Photo Shop Gallery */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-700">
                  Shop Photo Gallery (Customer Lounge, Equipment, Bays)
                </label>
                <button
                  type="button"
                  onClick={() => galleryInputRef.current?.click()}
                  className="text-xs text-red-600 hover:text-red-700 font-medium flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Gallery Photos
                </button>
              </div>

              <input
                ref={galleryInputRef}
                type="file"
                multiple
                accept="image/png,image/jpeg,image/webp"
                onChange={handleGalleryChange}
                className="hidden"
              />

              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
                {/* Existing Gallery Photos */}
                {existingGallery.map((url, idx) => (
                  <div
                    key={`existing-${idx}`}
                    className="relative aspect-square rounded-xl bg-slate-100 border border-slate-200 overflow-hidden group"
                  >
                    <img src={url} alt={`Gallery ${idx}`} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeExistingGalleryImage(idx)}
                      className="absolute top-1 right-1 p-1 rounded-md bg-black/70 text-white hover:bg-red-600 transition-colors opacity-0 group-hover:opacity-100"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                    <span className="absolute bottom-1 left-1 px-1 rounded text-[9px] bg-black/60 text-white font-mono">
                      Saved
                    </span>
                  </div>
                ))}

                {/* Newly Added Gallery Photos */}
                {newGalleryPreviews.map((url, idx) => (
                  <div
                    key={`new-${idx}`}
                    className="relative aspect-square rounded-xl bg-slate-100 border border-red-500/50 overflow-hidden group"
                  >
                    <img src={url} alt={`New gallery ${idx}`} className="w-full h-full object-cover" />
                    <div className="absolute top-1 right-1 flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setAdjustTarget({ type: 'gallery', index: idx });
                          setAdjustImageUrl(url);
                          setAdjustAspect('4:3');
                          setAdjustTitle(`Adjust & Crop Gallery Photo #${idx + 1}`);
                          setAdjustModalOpen(true);
                        }}
                        className="p-1 rounded-md bg-black/70 text-white hover:bg-red-600 transition-colors"
                        title="Crop & Adjust Photo"
                      >
                        <Crop className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeNewGalleryImage(idx)}
                        className="p-1 rounded-md bg-black/70 text-white hover:bg-red-600 transition-colors"
                        title="Remove Photo"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <span className="absolute bottom-1 left-1 px-1 rounded text-[9px] bg-red-600 text-white font-mono">
                      New
                    </span>
                  </div>
                ))}

                {/* Upload Button Tile */}
                <div
                  onClick={() => galleryInputRef.current?.click()}
                  className="aspect-square rounded-xl border border-dashed border-slate-300 bg-slate-50 hover:bg-slate-100 hover:border-slate-400 cursor-pointer flex flex-col items-center justify-center gap-1 p-2 text-center transition-colors"
                >
                  <Plus className="w-5 h-5 text-slate-400" />
                  <span className="text-[11px] text-slate-500">Add Photo</span>
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: Physical Address & Map */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 border-b border-slate-200 pb-2 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-red-500" /> 3. Physical Address & Navigation
            </h4>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                Full Street Address / Landmark <span className="text-slate-400 font-normal">(Optional)</span>
              </label>
              <textarea
                rows={2}
                placeholder="Plot 42, Link Road, Opp. Infiniti Mall, Andheri West"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:bg-white focus:outline-none focus:border-red-500 transition-colors resize-none"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                  City <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Mumbai"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:bg-white focus:outline-none focus:border-red-500 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                  State <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Maharashtra"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:bg-white focus:outline-none focus:border-red-500 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                  PIN Code
                </label>
                <input
                  type="text"
                  placeholder="e.g. 400053"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:bg-white focus:outline-none focus:border-red-500 transition-colors"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-700">
                  Google Maps URL / Location Link
                </label>
                {googleMapsUrl && (
                  <a
                    href={googleMapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs text-red-600 hover:text-red-700 flex items-center gap-1 font-medium"
                  >
                    Test Map Link <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
              <input
                type="url"
                placeholder="https://maps.google.com/?q=..."
                value={googleMapsUrl}
                onChange={(e) => setGoogleMapsUrl(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:bg-white focus:outline-none focus:border-red-500 transition-colors"
              />
            </div>
          </div>

          {/* Section 4: Contact & Working Hours */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 border-b border-slate-200 pb-2 flex items-center gap-2">
              <Phone className="w-4 h-4 text-emerald-600" /> 4. Direct Contact & Operating Hours
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                  Phone Number <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <input
                  type="text"
                  placeholder="+91 98765 43210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:bg-white focus:outline-none focus:border-red-500 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                  WhatsApp Contact
                </label>
                <input
                  type="text"
                  placeholder="+91 98765 43210"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:bg-white focus:outline-none focus:border-red-500 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                  Store Email (Optional)
                </label>
                <input
                  type="email"
                  placeholder="andheri@vishnuenterprises.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:bg-white focus:outline-none focus:border-red-500 transition-colors"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-500" /> Opening Time
                </label>
                <input
                  type="text"
                  placeholder="09:00 AM"
                  value={openingTime}
                  onChange={(e) => setOpeningTime(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:bg-white focus:outline-none focus:border-red-500 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-500" /> Closing Time
                </label>
                <input
                  type="text"
                  placeholder="08:30 PM"
                  value={closingTime}
                  onChange={(e) => setClosingTime(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:bg-white focus:outline-none focus:border-red-500 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                  Weekly Closing Day
                </label>
                <select
                  value={weeklyOff}
                  onChange={(e) => setWeeklyOff(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:bg-white focus:outline-none focus:border-red-500 transition-colors"
                >
                  {WEEKLY_OFF_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Section 5: Services & Facilities */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 border-b border-slate-200 pb-2 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500" /> 5. Services & Facilities Available at this Store
            </h4>

            {/* Clickable service pills */}
            <div className="flex flex-wrap gap-2">
              {COMMON_SERVICES.map((srv) => {
                const active = services.includes(srv);
                return (
                  <button
                    key={srv}
                    type="button"
                    onClick={() => toggleService(srv)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                      active
                        ? 'bg-red-600 text-white shadow-md shadow-red-600/20'
                        : 'bg-slate-100 text-slate-700 border border-slate-200 hover:bg-slate-200'
                    }`}
                  >
                    {active ? '✓ ' : '+ '}
                    {srv}
                  </button>
                );
              })}
            </div>

            {/* Custom service adder */}
            <div className="flex gap-2 pt-2">
              <input
                type="text"
                placeholder="Type custom equipment or amenity (e.g. EV Charging Station) and click Add"
                value={customService}
                onChange={(e) => setCustomService(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addCustomService();
                  }
                }}
                className="flex-1 px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs focus:bg-white focus:outline-none focus:border-red-500 transition-colors"
              />
              <button
                type="button"
                onClick={addCustomService}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-medium transition-colors"
              >
                Add Service
              </button>
            </div>
          </div>

          {/* Section 6: Shop Styling & Theme Engine */}
          <div className="space-y-4 p-5 rounded-2xl bg-slate-50 border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
                <Palette className="w-4 h-4 text-red-600" /> 6. Store Styling & Theme Engine (Colors, Fonts, Animations)
              </h4>
              <span className="text-[10px] font-mono text-red-600 bg-red-50 border border-red-200 px-2 py-0.5 rounded font-semibold">
                Storefront Customizer
              </span>
            </div>

            {/* Styling Tabs */}
            <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
              <button
                type="button"
                onClick={() => setActiveStyleTab('colors')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  activeStyleTab === 'colors'
                    ? 'bg-red-600 text-white shadow-sm'
                    : 'bg-white text-slate-600 border border-slate-200 hover:text-slate-900'
                }`}
              >
                <Palette className="w-3.5 h-3.5" /> Colors & Gradients
              </button>
              <button
                type="button"
                onClick={() => setActiveStyleTab('font')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  activeStyleTab === 'font'
                    ? 'bg-red-600 text-white shadow-sm'
                    : 'bg-white text-slate-600 border border-slate-200 hover:text-slate-900'
                }`}
              >
                <Type className="w-3.5 h-3.5" /> Typography & Fonts
              </button>
              <button
                type="button"
                onClick={() => setActiveStyleTab('animation')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  activeStyleTab === 'animation'
                    ? 'bg-red-600 text-white shadow-sm'
                    : 'bg-white text-slate-600 border border-slate-200 hover:text-slate-900'
                }`}
              >
                <Play className="w-3.5 h-3.5" /> Animations
              </button>
              <button
                type="button"
                onClick={() => setActiveStyleTab('hero')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  activeStyleTab === 'hero'
                    ? 'bg-red-600 text-white shadow-sm'
                    : 'bg-white text-slate-600 border border-slate-200 hover:text-slate-900'
                }`}
              >
                <Sliders className="w-3.5 h-3.5" /> Hero Dimming
              </button>
            </div>

            {/* Tab 1: Colors & Gradients */}
            {activeStyleTab === 'colors' && (
              <div className="space-y-4 pt-1 animate-in fade-in duration-200">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Store Name Gradient */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                      Store Title Gradient / Color
                    </label>
                    <select
                      value={styling.name_gradient || 'none'}
                      onChange={(e) => setStyling({ ...styling, name_gradient: e.target.value as any })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 text-xs font-medium focus:outline-none focus:border-red-500"
                    >
                      <option value="none">Solid Color (No Gradient)</option>
                      <option value="flame">Racing Flame (Red to Orange)</option>
                      <option value="gold">Gold Luxury (Amber to Yellow)</option>
                      <option value="neon">Electric Neon (Cyan to Blue)</option>
                      <option value="sunset">Sunset Glow (Rose to Violet)</option>
                    </select>

                    <div className="mt-2 flex items-center gap-2">
                      <label className="text-[11px] text-slate-500">Solid Title Color:</label>
                      <input
                        type="color"
                        value={styling.name_color || '#FFFFFF'}
                        onChange={(e) => setStyling({ ...styling, name_color: e.target.value })}
                        className="w-7 h-7 p-0 rounded border border-slate-300 cursor-pointer"
                      />
                      <span className="text-[11px] font-mono text-slate-600">{styling.name_color || '#FFFFFF'}</span>
                    </div>
                  </div>

                  {/* Card Background Color */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                      Showcase Card Background
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={styling.card_bg_color || '#0F172A'}
                        onChange={(e) => setStyling({ ...styling, card_bg_color: e.target.value })}
                        className="w-10 h-10 p-0.5 rounded-lg border border-slate-300 cursor-pointer bg-transparent"
                      />
                      <input
                        type="text"
                        value={styling.card_bg_color || '#0F172A'}
                        onChange={(e) => setStyling({ ...styling, card_bg_color: e.target.value })}
                        className="flex-1 px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-mono text-slate-900 uppercase"
                      />
                    </div>
                    <div className="flex items-center gap-1.5 mt-2">
                      <span className="text-[10px] text-slate-400">Presets:</span>
                      {[
                        { name: 'Dark Slate', hex: '#0F172A' },
                        { name: 'Pitch Black', hex: '#070A12' },
                        { name: 'Zinc Black', hex: '#18181B' },
                        { name: 'Light Pure', hex: '#FFFFFF' },
                      ].map((p) => (
                        <button
                          key={p.hex}
                          type="button"
                          onClick={() => setStyling({ ...styling, card_bg_color: p.hex })}
                          className="px-2 py-0.5 rounded text-[10px] font-mono border border-slate-200 hover:border-red-500 bg-white"
                        >
                          {p.name}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
                  {/* Accent Color */}
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Accent / Highlight Color
                    </label>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="color"
                        value={styling.accent_color || '#E11D48'}
                        onChange={(e) => setStyling({ ...styling, accent_color: e.target.value })}
                        className="w-8 h-8 rounded border border-slate-300 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={styling.accent_color || '#E11D48'}
                        onChange={(e) => setStyling({ ...styling, accent_color: e.target.value })}
                        className="w-24 px-2 py-1 text-xs font-mono rounded border border-slate-200 bg-white"
                      />
                    </div>
                  </div>

                  {/* Services Pill Background */}
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Service Pill Background
                    </label>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="color"
                        value={styling.service_pill_bg || '#1E293B'}
                        onChange={(e) => setStyling({ ...styling, service_pill_bg: e.target.value })}
                        className="w-8 h-8 rounded border border-slate-300 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={styling.service_pill_bg || '#1E293B'}
                        onChange={(e) => setStyling({ ...styling, service_pill_bg: e.target.value })}
                        className="w-24 px-2 py-1 text-xs font-mono rounded border border-slate-200 bg-white"
                      />
                    </div>
                  </div>

                  {/* Services Pill Text */}
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Service Pill Text Color
                    </label>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="color"
                        value={styling.service_pill_color || '#F8FAFC'}
                        onChange={(e) => setStyling({ ...styling, service_pill_color: e.target.value })}
                        className="w-8 h-8 rounded border border-slate-300 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={styling.service_pill_color || '#F8FAFC'}
                        onChange={(e) => setStyling({ ...styling, service_pill_color: e.target.value })}
                        className="w-24 px-2 py-1 text-xs font-mono rounded border border-slate-200 bg-white"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 2: Typography & Fonts */}
            {activeStyleTab === 'font' && (
              <div className="space-y-4 pt-1 animate-in fade-in duration-200">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-2">
                    Store Typography Style
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {[
                      { id: 'sport', title: 'Racing Sport', sample: 'FAST & BOLD', desc: 'Athletic, high-energy automotive' },
                      { id: 'sans', title: 'Clean Modern', sample: 'Modern & Clean', desc: 'Crisp contemporary clarity' },
                      { id: 'heavy', title: 'Heavy Commercial', sample: 'IMPACT POWER', desc: 'Punchy commercial signage' },
                      { id: 'serif', title: 'Premium Luxury', sample: 'Timeless Luxury', desc: 'High-end prestigious salon' },
                      { id: 'mono', title: 'Tech Monospace', sample: 'ENGINEERED', desc: 'Precision workshop aesthetic' },
                    ].map((f) => {
                      const selected = (styling.font_family || 'sport') === f.id;
                      return (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setStyling({ ...styling, font_family: f.id as any })}
                          className={`p-3 rounded-xl border text-left transition-all ${
                            selected
                              ? 'bg-red-50 border-red-500 text-red-900 shadow-xs'
                              : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs font-bold">{f.title}</span>
                            {selected && <Check className="w-3.5 h-3.5 text-red-600" />}
                          </div>
                          <p className="text-sm font-semibold truncate text-slate-900">
                            {f.sample}
                          </p>
                          <span className="text-[10px] text-slate-500 block mt-1">{f.desc}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Text Transform
                    </label>
                    <select
                      value={styling.text_transform || 'uppercase'}
                      onChange={(e) => setStyling({ ...styling, text_transform: e.target.value as any })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 text-xs font-medium"
                    >
                      <option value="uppercase">UPPERCASE (Punchy Signboard)</option>
                      <option value="normal">Standard Title Case</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 3: Animations */}
            {activeStyleTab === 'animation' && (
              <div className="space-y-4 pt-1 animate-in fade-in duration-200">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Store Card Entrance Animation
                    </label>
                    <select
                      value={styling.animation_effect || 'slide-up'}
                      onChange={(e) => {
                        setStyling({ ...styling, animation_effect: e.target.value as any });
                        setAnimKey((prev) => prev + 1);
                      }}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 text-xs font-medium"
                    >
                      <option value="none">None (Static Clean)</option>
                      <option value="slide-up">Smooth Slide Up (Recommended)</option>
                      <option value="slide-left">Dynamic Slide Left</option>
                      <option value="zoom">Subtle Cinematic Zoom</option>
                      <option value="fade">Gentle Fade In</option>
                      <option value="pulse">Soft Ambient Pulse</option>
                    </select>
                  </div>

                  <div className="flex flex-col justify-end">
                    <button
                      type="button"
                      onClick={() => setAnimKey((prev) => prev + 1)}
                      className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-slate-800 text-xs font-semibold transition-colors"
                    >
                      <RotateCcw className="w-3.5 h-3.5 text-red-600" />
                      Replay Animation Effect
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 4: Hero Dimming */}
            {activeStyleTab === 'hero' && (
              <div className="space-y-4 pt-1 animate-in fade-in duration-200">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-semibold text-slate-700">
                      Cover Backdrop Dimming / Shadow Overlay ({styling.overlay_opacity ?? 65}%)
                    </label>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="90"
                    step="5"
                    value={styling.overlay_opacity ?? 65}
                    onChange={(e) => setStyling({ ...styling, overlay_opacity: parseInt(e.target.value, 10) })}
                    className="w-full accent-red-600 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 mt-1 font-mono">
                    <span>0% (No Shadow)</span>
                    <span>50% (Balanced)</span>
                    <span>90% (Deep Contrast)</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Form Actions */}
          <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
            <button
              type="button"
              disabled={submitting}
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 text-sm font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold transition-all shadow-md shadow-red-600/30"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              {submitting
                ? 'Saving Shop...'
                : shopToEdit
                ? 'Save Changes'
                : 'Publish Shop Location'}
            </button>
          </div>
        </form>
      </div>

      {/* Image Adjust, Crop & Layout Framing Modal */}
      <ImageAdjustModal
        isOpen={adjustModalOpen}
        onClose={() => setAdjustModalOpen(false)}
        imageUrl={adjustImageUrl}
        fileName="store-asset.webp"
        defaultAspect={adjustAspect}
        title={adjustTitle}
        onApply={handleImageAdjusted}
      />
    </div>
  );
};

