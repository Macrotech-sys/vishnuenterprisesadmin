import React, { useState, useEffect, useRef } from 'react';
import { FooterSettings, FooterLink, SocialLink, FooterStyling } from '../types';
import { supabase } from '../lib/supabase';
import { uploadFooterLogo, deleteStorageFile } from '../lib/storage';
import { useToast } from '../context/ToastContext';
import {
  DEFAULT_FOOTER_STYLING,
  extractFooterStyling,
  cleanFooterCopyright,
  encodeFooterCopyrightWithStyle,
} from '../lib/cmsStyles';
import {
  getFontFamilyClass,
  getTextGradientClass,
  getAnimationClass,
} from '../lib/bannerStyles';
import { ImageAdjustModal, ImageAdjustResult } from '../components/ImageAdjustModal';
import {
  Settings,
  Save,
  Upload,
  Plus,
  Trash2,
  ExternalLink,
  Loader2,
  AlertCircle,
  Building2,
  Phone,
  Mail,
  MapPin,
  Globe,
  ShieldCheck,
  CreditCard,
  Eye,
  CheckCircle2,
  Sparkles,
  RefreshCw,
  X,
  MessageCircle,
  Palette,
  Type,
  Play,
  RotateCcw,
  Sliders,
  Monitor,
  Smartphone,
  Check,
  Crop,
} from 'lucide-react';

const FIXED_FOOTER_ID = '00000000-0000-0000-0000-000000000001';

const DEFAULT_QUICK_LINKS: FooterLink[] = [
  { id: '1', label: 'Home', url: '/', enabled: true },
  { id: '2', label: 'All Tyres', url: '/tyres', enabled: true },
  { id: '3', label: 'Shop by Brand', url: '/brands', enabled: true },
  { id: '4', label: 'Car Model Finder', url: '/car-finder', enabled: true },
  { id: '5', label: 'Store Locations', url: '/locations', enabled: true },
  { id: '6', label: 'Offers & Discounts', url: '/offers', enabled: true },
];

const DEFAULT_LEGAL_LINKS: FooterLink[] = [
  { id: '1', label: 'Privacy Policy', url: '/privacy-policy', enabled: true },
  { id: '2', label: 'Terms & Conditions', url: '/terms', enabled: true },
  { id: '3', label: 'Tyre Warranty Policy', url: '/warranty', enabled: true },
  { id: '4', label: 'Return & Refund Policy', url: '/refund-policy', enabled: true },
  { id: '5', label: 'Shipping Policy', url: '/shipping', enabled: true },
];

const DEFAULT_SOCIAL_LINKS: SocialLink[] = [
  { id: '1', platform: 'Instagram', url: 'https://instagram.com/vishnuenterprises', enabled: true },
  { id: '2', platform: 'Facebook', url: 'https://facebook.com/vishnuenterprises', enabled: true },
  { id: '3', platform: 'YouTube', url: 'https://youtube.com/@vishnuenterprises', enabled: true },
  { id: '4', platform: 'LinkedIn', url: 'https://linkedin.com/company/vishnuenterprises', enabled: true },
  { id: '5', platform: 'X (Twitter)', url: 'https://x.com/vishnuenterprises', enabled: true },
];

const AVAILABLE_PAYMENT_BADGES = [
  'Visa',
  'Mastercard',
  'RuPay',
  'UPI / GPay / PhonePe',
  'NetBanking',
  'Cash on Delivery',
  '100% Genuine Tyres',
  'Free Store Fitment',
  'Doorstep Installation',
];

export const FooterSettingsPage: React.FC = () => {
  const { success, error: toastError } = useToast();
  const logoInputRef = useRef<HTMLInputElement>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Form states
  const [companyName, setCompanyName] = useState('Vishnu Enterprises');
  const [description, setDescription] = useState(
    "India's premier destination for high-performance tyres, wheel balancing, and professional automotive care."
  );
  const [phone, setPhone] = useState('+91 98765 43210');
  const [email, setEmail] = useState('support@vishnuenterprises.com');
  const [address, setAddress] = useState(
    'Vishnu Enterprises Corporate Plaza, Link Road, Mumbai, Maharashtra 400051'
  );
  const [whatsapp, setWhatsapp] = useState('+91 98765 43210');
  const [copyrightText, setCopyrightText] = useState(
    '© 2026 Vishnu Enterprises. All rights reserved.'
  );

  // Logo file / preview (defaults to brand logo)
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [existingLogoUrl, setExistingLogoUrl] = useState<string | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>('/logo.jpg');

  // Dynamic Lists
  const [quickLinks, setQuickLinks] = useState<FooterLink[]>(DEFAULT_QUICK_LINKS);
  const [legalLinks, setLegalLinks] = useState<FooterLink[]>(DEFAULT_LEGAL_LINKS);
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>(DEFAULT_SOCIAL_LINKS);
  const [paymentBadges, setPaymentBadges] = useState<string[]>([
    'Visa',
    'Mastercard',
    'RuPay',
    'UPI / GPay / PhonePe',
    '100% Genuine Tyres',
    'Free Store Fitment',
  ]);

  // Temporary inputs for new items
  const [newQuickLabel, setNewQuickLabel] = useState('');
  const [newQuickUrl, setNewQuickUrl] = useState('');

  const [newLegalLabel, setNewLegalLabel] = useState('');
  const [newLegalUrl, setNewLegalUrl] = useState('');

  const [newSocialPlatform, setNewSocialPlatform] = useState('');
  const [newSocialUrl, setNewSocialUrl] = useState('');

  // Styling & Live Preview Controls
  const [styling, setStyling] = useState<FooterStyling>(DEFAULT_FOOTER_STYLING);
  const [activePreviewViewport, setActivePreviewViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [animKey, setAnimKey] = useState<number>(0);
  const [activeStyleTab, setActiveStyleTab] = useState<'colors' | 'font' | 'animation'>('colors');
  const [adjustModalOpen, setAdjustModalOpen] = useState(false);

  const handleLogoAdjusted = (result: ImageAdjustResult) => {
    setLogoFile(result.file);
    setLogoPreview(result.previewUrl);
  };

  // Fetch settings from Supabase
  const fetchSettings = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('footer_settings')
        .select('*')
        .limit(1)
        .maybeSingle();

      if (error && error.code !== 'PGRST116') {
        throw error;
      }

      if (data) {
        setCompanyName(data.company_name || 'Vishnu Enterprises');
        setDescription(data.description || '');
        setPhone(data.phone || '');
        setEmail(data.email || '');
        setAddress(data.address || '');
        setWhatsapp(data.whatsapp || '');
        setCopyrightText(cleanFooterCopyright(data.copyright_text) || '© 2026 Vishnu Enterprises. All rights reserved.');
        setExistingLogoUrl(data.logo_url || null);
        setLogoPreview(data.logo_url || '/logo.jpg');
        setStyling(extractFooterStyling(data));

        if (Array.isArray(data.quick_links) && data.quick_links.length > 0) {
          setQuickLinks(
            data.quick_links.map((link: any, index: number) => ({
              id: link.id || `ql-${index}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
              label: link.label || '',
              url: link.url || '',
              enabled: link.enabled ?? true,
            }))
          );
        }
        if (Array.isArray(data.legal_links) && data.legal_links.length > 0) {
          setLegalLinks(
            data.legal_links.map((link: any, index: number) => ({
              id: link.id || `ll-${index}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
              label: link.label || '',
              url: link.url || '',
              enabled: link.enabled ?? true,
            }))
          );
        }
        if (Array.isArray(data.social_links) && data.social_links.length > 0) {
          setSocialLinks(
            data.social_links.map((link: any, index: number) => ({
              id: link.id || `sl-${index}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
              platform: link.platform || '',
              url: link.url || '',
              enabled: link.enabled ?? true,
            }))
          );
        }
        if (Array.isArray(data.payment_badges) && data.payment_badges.length > 0) {
          setPaymentBadges(data.payment_badges);
        }
      }
    } catch (err: any) {
      console.error('Error fetching footer settings:', err);
      toastError(err.message || 'Failed to load footer settings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  // Handle logo change
  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setLogoFile(file);
      setLogoPreview(URL.createObjectURL(file));
    }
  };

  // Quick link management
  const addQuickLink = () => {
    if (!newQuickLabel.trim() || !newQuickUrl.trim()) return;
    setQuickLinks((prev) => [
      ...prev,
      {
        id: `ql-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        label: newQuickLabel.trim(),
        url: newQuickUrl.trim(),
        enabled: true,
      },
    ]);
    setNewQuickLabel('');
    setNewQuickUrl('');
  };

  const removeQuickLink = (index: number) => {
    setQuickLinks((prev) => prev.filter((_, i) => i !== index));
  };

  const toggleQuickLink = (index: number) => {
    setQuickLinks((prev) =>
      prev.map((l, i) => (i === index ? { ...l, enabled: !l.enabled } : l))
    );
  };

  // Legal link management
  const addLegalLink = () => {
    if (!newLegalLabel.trim() || !newLegalUrl.trim()) return;
    setLegalLinks((prev) => [
      ...prev,
      {
        id: `ll-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        label: newLegalLabel.trim(),
        url: newLegalUrl.trim(),
        enabled: true,
      },
    ]);
    setNewLegalLabel('');
    setNewLegalUrl('');
  };

  const removeLegalLink = (index: number) => {
    setLegalLinks((prev) => prev.filter((_, i) => i !== index));
  };

  const toggleLegalLink = (index: number) => {
    setLegalLinks((prev) =>
      prev.map((l, i) => (i === index ? { ...l, enabled: !l.enabled } : l))
    );
  };

  // Social link management
  const addSocialLink = () => {
    if (!newSocialPlatform.trim() || !newSocialUrl.trim()) return;
    setSocialLinks((prev) => [
      ...prev,
      {
        id: `sl-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        platform: newSocialPlatform.trim(),
        url: newSocialUrl.trim(),
        enabled: true,
      },
    ]);
    setNewSocialPlatform('');
    setNewSocialUrl('');
  };

  const removeSocialLink = (index: number) => {
    setSocialLinks((prev) => prev.filter((_, i) => i !== index));
  };

  const toggleSocialLink = (index: number) => {
    setSocialLinks((prev) =>
      prev.map((s, i) => (i === index ? { ...s, enabled: !s.enabled } : s))
    );
  };

  // Badge toggle
  const toggleBadge = (badge: string) => {
    if (paymentBadges.includes(badge)) {
      setPaymentBadges((prev) => prev.filter((b) => b !== badge));
    } else {
      setPaymentBadges((prev) => [...prev, badge]);
    }
  };

  // Save all settings to Supabase
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setSaving(true);

      let finalLogoUrl = existingLogoUrl;
      if (logoFile) {
        if (existingLogoUrl) {
          await deleteStorageFile(existingLogoUrl);
        }
        finalLogoUrl = await uploadFooterLogo(logoFile);
      }

      const normalizedQuickLinks = quickLinks.map((link, idx) => ({
        id: link.id || `ql-${idx}-${Date.now()}`,
        label: link.label.trim(),
        url: link.url.trim(),
        enabled: Boolean(link.enabled),
      }));

      const normalizedLegalLinks = legalLinks.map((link, idx) => ({
        id: link.id || `ll-${idx}-${Date.now()}`,
        label: link.label.trim(),
        url: link.url.trim(),
        enabled: Boolean(link.enabled),
      }));

      const normalizedSocialLinks = socialLinks.map((link, idx) => ({
        id: link.id || `sl-${idx}-${Date.now()}`,
        platform: link.platform.trim(),
        url: link.url.trim(),
        enabled: Boolean(link.enabled),
      }));

      const cleanCopyright = cleanFooterCopyright(copyrightText);
      const encodedCopyright = encodeFooterCopyrightWithStyle(cleanCopyright, styling);

      const basePayload = {
        id: FIXED_FOOTER_ID,
        company_name: companyName.trim() || 'Vishnu Enterprises',
        logo_url: finalLogoUrl,
        description: description.trim(),
        phone: phone.trim(),
        email: email.trim(),
        address: address.trim(),
        whatsapp: whatsapp.trim(),
        copyright_text: encodedCopyright,
        quick_links: normalizedQuickLinks,
        legal_links: normalizedLegalLinks,
        social_links: normalizedSocialLinks,
        payment_badges: paymentBadges,
        updated_at: new Date().toISOString(),
      };

      try {
        const { error: upsertError } = await supabase
          .from('footer_settings')
          .upsert({ ...basePayload, styling });

        if (upsertError) {
          if (upsertError.code === '42703' || upsertError.message?.includes('styling')) {
            const { error: fallbackErr } = await supabase
              .from('footer_settings')
              .upsert(basePayload);
            if (fallbackErr) throw fallbackErr;
          } else {
            throw upsertError;
          }
        }
      } catch (err: any) {
        const { error: fallbackErr } = await supabase
          .from('footer_settings')
          .upsert(basePayload);
        if (fallbackErr) throw fallbackErr;
      }

      setQuickLinks(normalizedQuickLinks);
      setLegalLinks(normalizedLegalLinks);
      setSocialLinks(normalizedSocialLinks);
      setExistingLogoUrl(finalLogoUrl);
      setLogoFile(null);
      success('Website footer settings and styling saved successfully!');
    } catch (err: any) {
      console.error('Error saving footer settings:', err);
      toastError(err.message || 'Failed to save footer settings');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Dynamic Website Footer CMS
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-500/10 text-blue-500 border border-blue-500/20">
              Global Footer
            </span>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Customize branding, quick links, legal policies, social media, and security certifications live.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={fetchSettings}
            disabled={loading}
            className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0c101a] text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors shadow-sm"
            title="Reload from Supabase"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={handleSaveSettings}
            disabled={saving || loading}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-medium text-sm shadow-md shadow-red-600/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {saving ? 'Publishing...' : 'Publish Footer'}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="py-24 flex flex-col items-center justify-center gap-3 text-slate-400">
          <Loader2 className="w-8 h-8 animate-spin text-red-500" />
          <p className="text-sm font-medium">Loading footer settings from database...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Form Editor: 7 Columns */}
          <form onSubmit={handleSaveSettings} className="lg:col-span-7 space-y-6">
            {/* 1. Brand Identity */}
            <div className="p-6 rounded-2xl bg-white dark:bg-[#0c101a] border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800/80 pb-3">
                <Building2 className="w-4 h-4 text-red-500" /> 1. Brand Identity & Bio
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                    Company Name <span className="text-slate-400 font-normal lowercase">(optional)</span>
                  </label>
                  <input
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-red-500"
                  />
                </div>

                {/* Footer Logo */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                    Footer Logo (Storage Bucket: brand-logos)
                  </label>
                  <input
                    ref={logoInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/svg+xml"
                    onChange={handleLogoChange}
                    className="hidden"
                  />
                  <div className="flex items-center gap-3">
                    {logoPreview ? (
                      <div className="relative h-11 w-28 rounded-lg bg-slate-950 border border-slate-700 p-1 flex items-center justify-center">
                        <img
                          src={logoPreview}
                          alt="Footer Logo"
                          className="max-h-full max-w-full object-contain"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setLogoFile(null);
                            setExistingLogoUrl(null);
                            setLogoPreview(null);
                          }}
                          className="absolute -top-1 -right-1 p-0.5 rounded-full bg-red-600 text-white"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ) : null}

                    <button
                      type="button"
                      onClick={() => logoInputRef.current?.click()}
                      className="px-3.5 py-2.5 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/40 text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-red-500 transition-colors flex items-center gap-2"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      {logoPreview ? 'Change Logo' : 'Upload Logo'}
                    </button>

                    {logoPreview && (
                      <button
                        type="button"
                        onClick={() => setAdjustModalOpen(true)}
                        className="px-3.5 py-2.5 rounded-xl border border-red-500/40 bg-red-50 dark:bg-red-950/40 text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-100 transition-colors flex items-center gap-1.5 shadow-2xs"
                      >
                        <Crop className="w-3.5 h-3.5" />
                        Crop & Adjust Logo
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                  Footer Tagline / Short Company Description
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-red-500 resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                  Copyright Text
                </label>
                <input
                  type="text"
                  value={copyrightText}
                  onChange={(e) => setCopyrightText(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-red-500"
                />
              </div>
            </div>

            {/* 2. Direct Contact Details */}
            <div className="p-6 rounded-2xl bg-white dark:bg-[#0c101a] border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800/80 pb-3">
                <Phone className="w-4 h-4 text-emerald-500" /> 2. Head Office Contact Details
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                    Customer Care Phone
                  </label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-red-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                    WhatsApp Helpline Number
                  </label>
                  <input
                    type="text"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-red-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                    Official Support Email
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-red-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                    Registered Office Address
                  </label>
                  <textarea
                    rows={2}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-red-500 resize-none"
                  />
                </div>
              </div>
            </div>

            {/* 3. Footer Styling & Theme Engine (Colors, Fonts, Animations) */}
            <div className="p-6 rounded-2xl bg-white dark:bg-[#0c101a] border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800/80 pb-3">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
                  <Palette className="w-4 h-4 text-rose-500" /> 3. Footer Theme, Typography & Animation Engine
                </h3>
                <span className="text-[11px] font-mono text-rose-600 bg-rose-50 dark:bg-rose-950/40 px-2 py-0.5 rounded border border-rose-200 dark:border-rose-900/50">
                  Storefront Styling
                </span>
              </div>

              {/* Tabs for Styling */}
              <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
                <button
                  type="button"
                  onClick={() => setActiveStyleTab('colors')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                    activeStyleTab === 'colors'
                      ? 'bg-rose-600 text-white shadow-sm'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Palette className="w-3.5 h-3.5" /> Colors & Palette
                </button>
                <button
                  type="button"
                  onClick={() => setActiveStyleTab('font')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                    activeStyleTab === 'font'
                      ? 'bg-rose-600 text-white shadow-sm'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Type className="w-3.5 h-3.5" /> Font & Typography
                </button>
                <button
                  type="button"
                  onClick={() => setActiveStyleTab('animation')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                    activeStyleTab === 'animation'
                      ? 'bg-rose-600 text-white shadow-sm'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Play className="w-3.5 h-3.5" /> Animation & Motion
                </button>
              </div>

              {/* Tab 1: Colors & Palette */}
              {activeStyleTab === 'colors' && (
                <div className="space-y-4 pt-1 animate-in fade-in duration-200">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Background Color */}
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                        Footer Background Color
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={styling.bg_color || '#070A12'}
                          onChange={(e) => setStyling({ ...styling, bg_color: e.target.value })}
                          className="w-10 h-10 p-0.5 rounded-lg border border-slate-300 dark:border-slate-700 cursor-pointer bg-transparent"
                        />
                        <input
                          type="text"
                          value={styling.bg_color || '#070A12'}
                          onChange={(e) => setStyling({ ...styling, bg_color: e.target.value })}
                          className="flex-1 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-xs font-mono text-slate-900 dark:text-white uppercase"
                        />
                      </div>
                      <div className="flex items-center gap-1.5 mt-2">
                        <span className="text-[10px] text-slate-400">Presets:</span>
                        {[
                          { name: 'Night', hex: '#070A12' },
                          { name: 'Slate', hex: '#0F172A' },
                          { name: 'Zinc', hex: '#18181B' },
                          { name: 'Pitch', hex: '#030712' },
                          { name: 'Pure White', hex: '#FFFFFF' },
                        ].map((p) => (
                          <button
                            key={p.hex}
                            type="button"
                            onClick={() => setStyling({ ...styling, bg_color: p.hex })}
                            className="px-2 py-0.5 rounded text-[10px] font-mono border border-slate-200 dark:border-slate-800 hover:border-rose-500 transition-colors"
                          >
                            {p.name}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Company Name Gradient */}
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                        Brand Text Gradient
                      </label>
                      <select
                        value={styling.company_gradient || 'none'}
                        onChange={(e) => setStyling({ ...styling, company_gradient: e.target.value as any })}
                        className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white font-medium"
                      >
                        <option value="none">Solid Color (No Gradient)</option>
                        <option value="flame">Racing Flame (Red to Orange)</option>
                        <option value="gold">Gold Luxury (Amber to Yellow)</option>
                        <option value="neon">Electric Neon (Cyan to Blue)</option>
                        <option value="sunset">Sunset Glow (Rose to Violet)</option>
                      </select>
                      <div className="mt-2 flex items-center gap-2">
                        <label className="text-[11px] text-slate-400">Solid Fallback Color:</label>
                        <input
                          type="color"
                          value={styling.company_color || '#FFFFFF'}
                          onChange={(e) => setStyling({ ...styling, company_color: e.target.value })}
                          className="w-6 h-6 p-0 rounded border border-slate-300 cursor-pointer"
                        />
                        <span className="text-[11px] font-mono text-slate-500">{styling.company_color || '#FFFFFF'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                    {/* Headings Color */}
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                        Headings Color
                      </label>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="color"
                          value={styling.heading_color || '#94A3B8'}
                          onChange={(e) => setStyling({ ...styling, heading_color: e.target.value })}
                          className="w-8 h-8 rounded border border-slate-300 cursor-pointer"
                        />
                        <input
                          type="text"
                          value={styling.heading_color || '#94A3B8'}
                          onChange={(e) => setStyling({ ...styling, heading_color: e.target.value })}
                          className="w-20 px-2 py-1 text-[11px] font-mono rounded border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900"
                        />
                      </div>
                    </div>

                    {/* Text / Body Color */}
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                        Body / Bio Color
                      </label>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="color"
                          value={styling.text_color || '#CBD5E1'}
                          onChange={(e) => setStyling({ ...styling, text_color: e.target.value })}
                          className="w-8 h-8 rounded border border-slate-300 cursor-pointer"
                        />
                        <input
                          type="text"
                          value={styling.text_color || '#CBD5E1'}
                          onChange={(e) => setStyling({ ...styling, text_color: e.target.value })}
                          className="w-20 px-2 py-1 text-[11px] font-mono rounded border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900"
                        />
                      </div>
                    </div>

                    {/* Navigation Link Color */}
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                        Link Text Color
                      </label>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="color"
                          value={styling.link_color || '#E2E8F0'}
                          onChange={(e) => setStyling({ ...styling, link_color: e.target.value })}
                          className="w-8 h-8 rounded border border-slate-300 cursor-pointer"
                        />
                        <input
                          type="text"
                          value={styling.link_color || '#E2E8F0'}
                          onChange={(e) => setStyling({ ...styling, link_color: e.target.value })}
                          className="w-20 px-2 py-1 text-[11px] font-mono rounded border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900"
                        />
                      </div>
                    </div>

                    {/* Accent / Icons Color */}
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                        Accent / Icon Color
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
                          className="w-20 px-2 py-1 text-[11px] font-mono rounded border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Tab 2: Font & Typography */}
              {activeStyleTab === 'font' && (
                <div className="space-y-4 pt-1 animate-in fade-in duration-200">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                      Footer Typography Style
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {[
                        { id: 'sport', title: 'Racing Sport', sample: 'FAST & BOLD', desc: 'Athletic, high-energy automotive' },
                        { id: 'sans', title: 'Clean Modern', sample: 'Modern & Clean', desc: 'Contemporary crisp sans-serif' },
                        { id: 'heavy', title: 'Heavy Commercial', sample: 'IMPACT POWER', desc: 'Heavy bold promotional' },
                        { id: 'serif', title: 'Premium Luxury', sample: 'Timeless Luxury', desc: 'Refined, high-end editorial' },
                        { id: 'mono', title: 'Tech Monospace', sample: 'ENGINEERED', desc: 'Precision industrial look' },
                      ].map((f) => {
                        const selected = (styling.font_family || 'sport') === f.id;
                        return (
                          <button
                            key={f.id}
                            type="button"
                            onClick={() => setStyling({ ...styling, font_family: f.id as any })}
                            className={`p-3 rounded-xl border text-left transition-all ${
                              selected
                                ? 'bg-rose-50 dark:bg-rose-950/30 border-rose-500 text-rose-900 dark:text-rose-200 shadow-sm'
                                : 'bg-slate-50 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                            }`}
                          >
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-xs font-bold">{f.title}</span>
                              {selected && <Check className="w-3.5 h-3.5 text-rose-500" />}
                            </div>
                            <p className="text-sm font-semibold truncate text-slate-900 dark:text-white">
                              {f.sample}
                            </p>
                            <span className="text-[10px] text-slate-400 block mt-1">{f.desc}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* Tab 3: Animation & Motion */}
              {activeStyleTab === 'animation' && (
                <div className="space-y-4 pt-1 animate-in fade-in duration-200">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                        Entrance / Visual Effect
                      </label>
                      <select
                        value={styling.animation_effect || 'slide-up'}
                        onChange={(e) => {
                          setStyling({ ...styling, animation_effect: e.target.value as any });
                          setAnimKey((prev) => prev + 1);
                        }}
                        className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white font-medium"
                      >
                        <option value="none">None (Static Clean)</option>
                        <option value="slide-up">Smooth Slide Up (Recommended)</option>
                        <option value="fade">Gentle Fade In</option>
                        <option value="glow">Subtle Neon Glow Shimmer</option>
                        <option value="pulse">Soft Ambient Pulse</option>
                      </select>
                    </div>

                    <div className="flex flex-col justify-end">
                      <button
                        type="button"
                        onClick={() => setAnimKey((prev) => prev + 1)}
                        className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold transition-colors"
                      >
                        <RotateCcw className="w-3.5 h-3.5 text-rose-500" />
                        Replay Animation Effect
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 4. Quick Navigation Links */}
            <div className="p-6 rounded-2xl bg-white dark:bg-[#0c101a] border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800/80 pb-3">
                <Globe className="w-4 h-4 text-blue-500" /> 4. Quick Navigation Links
              </h3>

              <div className="space-y-2">
                {quickLinks.map((item, index) => (
                  <div
                    key={item.id || `ql-${index}`}
                    className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800"
                  >
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => toggleQuickLink(index)}
                        className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${
                          item.enabled
                            ? 'bg-red-600 border-red-600 text-white'
                            : 'border-slate-400 text-transparent'
                        }`}
                      >
                        ✓
                      </button>
                      <span
                        className={`text-sm font-medium ${
                          item.enabled ? 'text-slate-900 dark:text-white' : 'text-slate-400 line-through'
                        }`}
                      >
                        {item.label}
                      </span>
                      <span className="text-xs font-mono text-slate-400">({item.url})</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeQuickLink(index)}
                      className="text-slate-400 hover:text-red-500 transition-colors p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Add Quick Link */}
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 pt-2">
                <input
                  type="text"
                  placeholder="Link Title (e.g. FAQ)"
                  value={newQuickLabel}
                  onChange={(e) => setNewQuickLabel(e.target.value)}
                  className="sm:col-span-2 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white"
                />
                <input
                  type="text"
                  placeholder="Path / URL (e.g. /faq)"
                  value={newQuickUrl}
                  onChange={(e) => setNewQuickUrl(e.target.value)}
                  className="sm:col-span-2 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white font-mono"
                />
                <button
                  type="button"
                  onClick={addQuickLink}
                  className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-medium flex items-center justify-center gap-1 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
              </div>
            </div>

            {/* 5. Legal & Policy Links */}
            <div className="p-6 rounded-2xl bg-white dark:bg-[#0c101a] border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800/80 pb-3">
                <ShieldCheck className="w-4 h-4 text-purple-500" /> 5. Legal & Consumer Policies
              </h3>

              <div className="space-y-2">
                {legalLinks.map((item, index) => (
                  <div
                    key={item.id || `ll-${index}`}
                    className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800"
                  >
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => toggleLegalLink(index)}
                        className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${
                          item.enabled
                            ? 'bg-purple-600 border-purple-600 text-white'
                            : 'border-slate-400 text-transparent'
                        }`}
                      >
                        ✓
                      </button>
                      <span
                        className={`text-sm font-medium ${
                          item.enabled ? 'text-slate-900 dark:text-white' : 'text-slate-400 line-through'
                        }`}
                      >
                        {item.label}
                      </span>
                      <span className="text-xs font-mono text-slate-400">({item.url})</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeLegalLink(index)}
                      className="text-slate-400 hover:text-red-500 transition-colors p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Add Legal Link */}
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 pt-2">
                <input
                  type="text"
                  placeholder="Policy Title (e.g. Cookie Policy)"
                  value={newLegalLabel}
                  onChange={(e) => setNewLegalLabel(e.target.value)}
                  className="sm:col-span-2 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white"
                />
                <input
                  type="text"
                  placeholder="URL (e.g. /cookies)"
                  value={newLegalUrl}
                  onChange={(e) => setNewLegalUrl(e.target.value)}
                  className="sm:col-span-2 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white font-mono"
                />
                <button
                  type="button"
                  onClick={addLegalLink}
                  className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-medium flex items-center justify-center gap-1 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
              </div>
            </div>

            {/* 6. Social Media Channels */}
            <div className="p-6 rounded-2xl bg-white dark:bg-[#0c101a] border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800/80 pb-3">
                <Sparkles className="w-4 h-4 text-amber-500" /> 6. Social Media Handles
              </h3>

              <div className="space-y-2">
                {socialLinks.map((item, index) => (
                  <div
                    key={item.id || `sl-${index}`}
                    className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800"
                  >
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => toggleSocialLink(index)}
                        className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${
                          item.enabled
                            ? 'bg-amber-600 border-amber-600 text-white'
                            : 'border-slate-400 text-transparent'
                        }`}
                      >
                        ✓
                      </button>
                      <span
                        className={`text-sm font-medium ${
                          item.enabled ? 'text-slate-900 dark:text-white' : 'text-slate-400 line-through'
                        }`}
                      >
                        {item.platform}
                      </span>
                      <span className="text-xs font-mono text-slate-400 truncate max-w-xs">
                        ({item.url})
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeSocialLink(index)}
                      className="text-slate-400 hover:text-red-500 transition-colors p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Add Social Link */}
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 pt-2">
                <input
                  type="text"
                  placeholder="Platform (e.g. WhatsApp Channel)"
                  value={newSocialPlatform}
                  onChange={(e) => setNewSocialPlatform(e.target.value)}
                  className="sm:col-span-2 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white"
                />
                <input
                  type="url"
                  placeholder="Profile URL"
                  value={newSocialUrl}
                  onChange={(e) => setNewSocialUrl(e.target.value)}
                  className="sm:col-span-2 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white font-mono"
                />
                <button
                  type="button"
                  onClick={addSocialLink}
                  className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-medium flex items-center justify-center gap-1 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
              </div>
            </div>

            {/* 7. Payment & Trust Badges */}
            <div className="p-6 rounded-2xl bg-white dark:bg-[#0c101a] border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800/80 pb-3">
                <CreditCard className="w-4 h-4 text-emerald-500" /> 7. Trust & Payment Security Badges
              </h3>

              <div className="flex flex-wrap gap-2">
                {AVAILABLE_PAYMENT_BADGES.map((badge) => {
                  const active = paymentBadges.includes(badge);
                  return (
                    <button
                      key={badge}
                      type="button"
                      onClick={() => toggleBadge(badge)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                        active
                          ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                          : 'bg-slate-50 dark:bg-slate-900/80 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {active ? '✓ ' : '+ '}
                      {badge}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Bottom Save Bar */}
            <div className="flex items-center justify-end pt-2">
              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 px-8 py-3 rounded-xl bg-red-600 hover:bg-red-500 text-white font-semibold text-sm shadow-lg shadow-red-600/30 transition-all hover:scale-[1.02]"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                {saving ? 'Saving...' : 'Save & Publish Footer Changes'}
              </button>
            </div>
          </form>

          {/* Right Live Preview: 5 Columns */}
          <div className="lg:col-span-5 space-y-4">
            <div className="sticky top-6">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Eye className="w-4 h-4 text-red-500" />
                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                    Live Storefront Footer Preview
                  </h3>
                </div>

                <div className="flex items-center gap-1.5">
                  {/* Viewport Toggle */}
                  <div className="flex items-center bg-slate-100 dark:bg-slate-800 rounded-lg p-0.5 border border-slate-200 dark:border-slate-700">
                    <button
                      type="button"
                      onClick={() => setActivePreviewViewport('desktop')}
                      className={`px-2 py-1 rounded text-xs font-medium flex items-center gap-1 transition-colors ${
                        activePreviewViewport === 'desktop'
                          ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                          : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                      }`}
                      title="Desktop Wide View"
                    >
                      <Monitor className="w-3.5 h-3.5" /> Desktop
                    </button>
                    <button
                      type="button"
                      onClick={() => setActivePreviewViewport('mobile')}
                      className={`px-2 py-1 rounded text-xs font-medium flex items-center gap-1 transition-colors ${
                        activePreviewViewport === 'mobile'
                          ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                          : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                      }`}
                      title="Mobile Device View"
                    >
                      <Smartphone className="w-3.5 h-3.5" /> Mobile
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setAnimKey((k) => k + 1)}
                    className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-rose-600 transition-colors"
                    title="Replay Animation"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Rendered Footer Mockup */}
              <div
                key={animKey}
                style={{
                  backgroundColor: styling.bg_color || '#070A12',
                  borderColor: styling.border_color || '#1E293B',
                }}
                className={`rounded-2xl border text-white p-6 shadow-2xl space-y-7 overflow-hidden transition-all duration-300 ${getFontFamilyClass(
                  styling.font_family || 'sport'
                )} ${
                  styling.animation_effect === 'slide-up'
                    ? 'animate-hero-slide-up'
                    : styling.animation_effect === 'fade'
                    ? 'animate-hero-fade'
                    : styling.animation_effect === 'glow'
                    ? 'animate-hero-pulse'
                    : styling.animation_effect === 'pulse'
                    ? 'animate-hero-pulse'
                    : ''
                } ${activePreviewViewport === 'mobile' ? 'max-w-[340px] mx-auto border-4 border-slate-700 rounded-3xl' : ''}`}
              >
                {/* Brand Column */}
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    {logoPreview ? (
                      <div className="bg-white px-2 py-1 rounded-lg border border-slate-700/60 inline-flex items-center justify-center shadow-sm">
                        <img src={logoPreview} alt="Logo" className="h-8 max-w-[120px] object-contain" />
                      </div>
                    ) : (
                      <span
                        className={`text-xl font-black tracking-tight ${getTextGradientClass(
                          styling.company_gradient || 'none'
                        )}`}
                        style={
                          styling.company_gradient === 'none' || !styling.company_gradient
                            ? { color: styling.company_color || '#FFFFFF' }
                            : undefined
                        }
                      >
                        {companyName}
                        <span className="text-red-500">.</span>
                      </span>
                    )}
                  </div>
                  <p
                    className="text-xs leading-relaxed"
                    style={{ color: styling.text_color || '#CBD5E1' }}
                  >
                    {description || 'Leading tyre sales, fitment, and laser alignment network.'}
                  </p>
                </div>

                {/* Contact Preview */}
                <div className="space-y-2 text-xs">
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 shrink-0" style={{ color: styling.accent_color || '#E11D48' }} />
                    <span style={{ color: styling.text_color || '#CBD5E1' }}>{phone}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 shrink-0" style={{ color: styling.accent_color || '#E11D48' }} />
                    <span style={{ color: styling.text_color || '#CBD5E1' }}>{email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: styling.accent_color || '#E11D48' }} />
                    <span className="line-clamp-2" style={{ color: styling.text_color || '#CBD5E1' }}>
                      {address}
                    </span>
                  </div>
                  {whatsapp && (
                    <div className="flex items-center gap-2 text-emerald-400 font-semibold">
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>WhatsApp: {whatsapp}</span>
                    </div>
                  )}
                </div>

                {/* Quick Navigation Links */}
                <div>
                  <h5
                    className="text-[11px] font-bold uppercase tracking-wider mb-2"
                    style={{ color: styling.heading_color || '#94A3B8' }}
                  >
                    Quick Navigation
                  </h5>
                  <div className={`grid ${activePreviewViewport === 'mobile' ? 'grid-cols-1' : 'grid-cols-2'} gap-1.5 text-xs`}>
                    {quickLinks
                      .filter((l) => l.enabled)
                      .map((l) => (
                        <span
                          key={l.id}
                          className="hover:underline transition-colors cursor-pointer"
                          style={{ color: styling.link_color || '#E2E8F0' }}
                        >
                          • {l.label}
                        </span>
                      ))}
                  </div>
                </div>

                {/* Legal Policy Links */}
                <div>
                  <h5
                    className="text-[11px] font-bold uppercase tracking-wider mb-2"
                    style={{ color: styling.heading_color || '#94A3B8' }}
                  >
                    Policies & Trust
                  </h5>
                  <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs">
                    {legalLinks
                      .filter((l) => l.enabled)
                      .map((l) => (
                        <span
                          key={l.id}
                          className="hover:underline cursor-pointer"
                          style={{ color: styling.link_color || '#E2E8F0' }}
                        >
                          {l.label}
                        </span>
                      ))}
                  </div>
                </div>

                {/* Social Media Preview */}
                <div>
                  <h5
                    className="text-[11px] font-bold uppercase tracking-wider mb-2"
                    style={{ color: styling.heading_color || '#94A3B8' }}
                  >
                    Connect With Us
                  </h5>
                  <div className="flex flex-wrap gap-2">
                    {socialLinks
                      .filter((s) => s.enabled)
                      .map((s) => (
                        <span
                          key={s.id}
                          className="px-2 py-1 rounded bg-slate-900/90 border border-slate-800 text-[11px]"
                          style={{ color: styling.link_color || '#E2E8F0' }}
                        >
                          {s.platform}
                        </span>
                      ))}
                  </div>
                </div>

                {/* Payment Badges */}
                {paymentBadges.length > 0 && (
                  <div className="pt-2 border-t border-slate-800/80">
                    <div className="flex flex-wrap gap-1.5">
                      {paymentBadges.map((badge) => (
                        <span
                          key={badge}
                          className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-900/90 text-slate-400 border border-slate-800"
                        >
                          {badge}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Copyright Bar */}
                <div
                  className="pt-4 border-t border-slate-800/80 text-[11px] text-center font-mono"
                  style={{ color: styling.copyright_color || '#64748B' }}
                >
                  {copyrightText}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer Logo Adjust & Crop Modal */}
      <ImageAdjustModal
        isOpen={adjustModalOpen}
        onClose={() => setAdjustModalOpen(false)}
        imageUrl={logoPreview}
        fileName="footer-logo.webp"
        defaultAspect="1:1"
        title="Adjust & Crop Footer Brand Logo"
        onApply={handleLogoAdjusted}
      />
    </div>
  );
};

