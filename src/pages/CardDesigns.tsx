import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ProductCardDesign,
  BrandCardDesign,
  CardDesignsSettings,
} from '../types';
import {
  DEFAULT_PRODUCT_CARD_DESIGN,
  DEFAULT_BRAND_CARD_DESIGN,
  loadCardDesigns,
  saveCardDesigns,
} from '../lib/cardDesignStyles';
import { getFontFamilyClass, getTextGradientClass } from '../lib/bannerStyles';
import { useToast } from '../context/ToastContext';
import { ImageAdjustModal, ImageAdjustResult } from '../components/ImageAdjustModal';
import {
  Sparkles,
  Save,
  RotateCcw,
  RefreshCw,
  Eye,
  Disc3,
  Layers,
  Palette,
  Type,
  Sliders,
  Check,
  Monitor,
  Smartphone,
  ExternalLink,
  MessageCircle,
  Flame,
  ArrowRight,
  Crop,
  ShieldCheck,
  Grid,
  Maximize2,
  Box,
} from 'lucide-react';

export const CardDesignsPage: React.FC = () => {
  const { success, error: toastError } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Active designer tab: 'product' | 'brand'
  const tabParam = searchParams.get('tab');
  const [activeTab, setActiveTab] = useState<'product' | 'brand'>(
    tabParam === 'brand' ? 'brand' : 'product'
  );

  useEffect(() => {
    if (tabParam === 'brand' || tabParam === 'product') {
      setActiveTab(tabParam);
    }
  }, [tabParam]);

  // Preview controls
  const [previewViewport, setPreviewViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [previewMode, setPreviewMode] = useState<'both' | 'product' | 'brand'>('both');
  const [selectedBrandIndex, setSelectedBrandIndex] = useState<number>(3); // MRF selected by default

  // Designs state
  const [productCard, setProductCard] = useState<ProductCardDesign>(DEFAULT_PRODUCT_CARD_DESIGN);
  const [brandCard, setBrandCard] = useState<BrandCardDesign>(DEFAULT_BRAND_CARD_DESIGN);

  // Optional image adjust modal
  const [adjustModalOpen, setAdjustModalOpen] = useState(false);
  const [customTyreImage, setCustomTyreImage] = useState<string>(
    'https://images.unsplash.com/photo-1578844251758-2f71da64c96f?auto=format&fit=crop&w=600&q=80'
  );

  const fetchDesigns = async () => {
    try {
      setLoading(true);
      const settings = await loadCardDesigns();
      setProductCard(settings.product_card);
      setBrandCard(settings.brand_card);
    } catch (err: any) {
      console.error('Error loading card designs:', err);
      toastError('Could not load card designs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDesigns();
  }, []);

  const handleSave = async () => {
    try {
      setSaving(true);
      await saveCardDesigns({ product_card: productCard, brand_card: brandCard });
      success('Card & Section Designs saved and published live successfully!');
    } catch (err: any) {
      console.error('Error saving designs:', err);
      toastError(err.message || 'Failed to save card designs');
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefaults = () => {
    if (activeTab === 'product') {
      setProductCard({ ...DEFAULT_PRODUCT_CARD_DESIGN });
    } else {
      setBrandCard({ ...DEFAULT_BRAND_CARD_DESIGN });
    }
  };

  // Sample brands for preview
  const SAMPLE_BRANDS = [
    { name: 'Apollo', logo: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=200&q=80', text: 'Apollo' },
    { name: 'Bridgestone', logo: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=200&q=80', text: 'Bridgestone' },
    { name: 'JK TYRE', logo: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=200&q=80', text: 'JK TYRE' },
    { name: 'MRF', logo: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=200&q=80', text: 'MRF' },
    { name: 'Yokohama', logo: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=200&q=80', text: 'Yokohama' },
  ];

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Storefront Card & Section Designer
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-50 text-red-600 border border-red-200">
              Visual CMS
            </span>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Design and customize the Product Card (Best Seller fitments) and Brand Card logo layouts live.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={fetchDesigns}
            disabled={loading}
            className="p-2.5 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 transition-colors shadow-xs"
            title="Reload from Database"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={handleResetDefaults}
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 text-xs font-semibold transition-colors shadow-xs"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
            Reset Defaults
          </button>

          <button
            onClick={handleSave}
            disabled={saving || loading}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-semibold text-sm shadow-md shadow-red-600/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Publishing...' : 'Save & Publish Designs'}
          </button>
        </div>
      </div>

      {/* Main 2-Column Studio */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Control Panel: 7 Columns */}
        <div className="lg:col-span-7 space-y-5">
          {/* Main Mode Tabs */}
          <div className="flex items-center gap-2 p-1.5 bg-slate-100 rounded-2xl border border-slate-200 shadow-2xs">
            <button
              type="button"
              onClick={() => setActiveTab('product')}
              className={`flex-1 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                activeTab === 'product'
                  ? 'bg-white text-slate-900 shadow-sm border border-slate-200/80'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Disc3 className="w-4 h-4 text-red-600" />
              Product Card & Best Seller Layout
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('brand')}
              className={`flex-1 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                activeTab === 'brand'
                  ? 'bg-white text-slate-900 shadow-sm border border-slate-200/80'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Layers className="w-4 h-4 text-red-600" />
              Shop by Brand Cards & Logo Grid
            </button>
          </div>

          {/* ========================================================================= */}
          {/* TAB 1: PRODUCT CARD DESIGNER */}
          {/* ========================================================================= */}
          {activeTab === 'product' && (
            <div className="space-y-5 animate-in fade-in duration-200">
              {/* 1. Header & Section Copywriting */}
              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
                  <Type className="w-4 h-4 text-red-600" /> 1. Section Header & Copywriting
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Top Pill Tagline
                    </label>
                    <input
                      type="text"
                      value={productCard.section_tag || ''}
                      onChange={(e) => setProductCard({ ...productCard, section_tag: e.target.value })}
                      placeholder="e.g. TOP SELLING FITMENTS"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-900 focus:bg-white focus:outline-none focus:border-red-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Section Title
                    </label>
                    <input
                      type="text"
                      value={productCard.section_title || ''}
                      onChange={(e) => setProductCard({ ...productCard, section_title: e.target.value })}
                      placeholder="e.g. Best Selling Tyre Models"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-900 focus:bg-white focus:outline-none focus:border-red-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Section Subtitle / Description
                  </label>
                  <textarea
                    rows={2}
                    value={productCard.section_subtitle || ''}
                    onChange={(e) => setProductCard({ ...productCard, section_subtitle: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-red-500 resize-none"
                  />
                </div>
              </div>

              {/* 2. Best Seller Badge Styling */}
              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
                  <Flame className="w-4 h-4 text-red-600" /> 2. "Best Seller" Badge Styling
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Badge Label Text
                    </label>
                    <input
                      type="text"
                      value={productCard.badge_text || '★ BEST SELLER'}
                      onChange={(e) => setProductCard({ ...productCard, badge_text: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-900 focus:bg-white focus:outline-none focus:border-red-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Badge Shape
                    </label>
                    <select
                      value={productCard.badge_style || 'pill'}
                      onChange={(e) => setProductCard({ ...productCard, badge_style: e.target.value as any })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-900 focus:bg-white focus:outline-none focus:border-red-500"
                    >
                      <option value="pill">Pill Rounded (As In Screenshot)</option>
                      <option value="ribbon">Ribbon Tag</option>
                      <option value="chamfer">Angled Chamfer</option>
                      <option value="flag">Corner Flag</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Badge Color
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={productCard.badge_color || '#EF4444'}
                        onChange={(e) => setProductCard({ ...productCard, badge_color: e.target.value })}
                        className="w-9 h-9 p-0.5 rounded-lg border border-slate-300 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={productCard.badge_color || '#EF4444'}
                        onChange={(e) => setProductCard({ ...productCard, badge_color: e.target.value })}
                        className="flex-1 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* 3. Tyre Image Framing & Wheel Presentation */}
              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-2">
                    <Disc3 className="w-4 h-4 text-red-600" /> 3. Tyre Image Framing & Wheel Cut
                  </h3>
                  <button
                    type="button"
                    onClick={() => setAdjustModalOpen(true)}
                    className="text-xs text-red-600 hover:text-red-700 font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Crop className="w-3.5 h-3.5" /> Adjust Demo Image
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Wheel Presentation Mode
                    </label>
                    <select
                      value={productCard.image_presentation || 'half-rim'}
                      onChange={(e) => setProductCard({ ...productCard, image_presentation: e.target.value as any })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-900 focus:bg-white focus:outline-none focus:border-red-500"
                    >
                      <option value="half-rim">Dynamic Half-Rim Cut (As In Screenshot)</option>
                      <option value="full-wheel">Full Wheel (Centered)</option>
                      <option value="flush">Flush Fill</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Stock Tag Text
                    </label>
                    <input
                      type="text"
                      value={productCard.stock_tag_text || 'In stock'}
                      onChange={(e) => setProductCard({ ...productCard, stock_tag_text: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-900 focus:bg-white focus:outline-none focus:border-red-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Image Zoom Scale ({productCard.image_zoom ?? 100}%)
                    </label>
                    <input
                      type="range"
                      min="90"
                      max="140"
                      step="5"
                      value={productCard.image_zoom ?? 100}
                      onChange={(e) => setProductCard({ ...productCard, image_zoom: parseInt(e.target.value, 10) })}
                      className="w-full accent-red-600 cursor-pointer mt-2"
                    />
                  </div>
                </div>
              </div>

              {/* 4. Card Container, Shape & Shadows */}
              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
                  <Box className="w-4 h-4 text-red-600" /> 4. Card Container, Corners & Shadow
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Corner Radius
                    </label>
                    <select
                      value={productCard.card_corner || 'rounded-3xl'}
                      onChange={(e) => setProductCard({ ...productCard, card_corner: e.target.value as any })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-900 focus:bg-white focus:outline-none focus:border-red-500"
                    >
                      <option value="rounded-3xl">Deep Rounded-3xl (Screenshot Style)</option>
                      <option value="rounded-2xl">Modern Rounded-2xl</option>
                      <option value="rounded-xl">Sleek Rounded-xl</option>
                      <option value="rounded-none">Sharp Modern Edge</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Card Border Color
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={productCard.card_border_color || '#E2E8F0'}
                        onChange={(e) => setProductCard({ ...productCard, card_border_color: e.target.value })}
                        className="w-9 h-9 p-0.5 rounded-lg border border-slate-300 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={productCard.card_border_color || '#E2E8F0'}
                        onChange={(e) => setProductCard({ ...productCard, card_border_color: e.target.value })}
                        className="flex-1 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Shadow Elevation
                    </label>
                    <select
                      value={productCard.card_shadow || 'sm'}
                      onChange={(e) => setProductCard({ ...productCard, card_shadow: e.target.value as any })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-900 focus:bg-white focus:outline-none focus:border-red-500"
                    >
                      <option value="none">Flat Border (No Shadow)</option>
                      <option value="sm">Soft Elevation (sm)</option>
                      <option value="md">Medium Shadow (md)</option>
                      <option value="xl">Floating Card (xl)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* 5. WhatsApp / CTA Button Design */}
              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
                  <MessageCircle className="w-4 h-4 text-emerald-500" /> 5. WhatsApp Enquiry CTA Button
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Button Label
                    </label>
                    <input
                      type="text"
                      value={productCard.cta_text || 'Enquire on WhatsApp'}
                      onChange={(e) => setProductCard({ ...productCard, cta_text: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-900 focus:bg-white focus:outline-none focus:border-red-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Button Color
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={productCard.cta_color || '#10B981'}
                        onChange={(e) => setProductCard({ ...productCard, cta_color: e.target.value })}
                        className="w-9 h-9 p-0.5 rounded-lg border border-slate-300 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={productCard.cta_color || '#10B981'}
                        onChange={(e) => setProductCard({ ...productCard, cta_color: e.target.value })}
                        className="flex-1 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Button Shape
                    </label>
                    <select
                      value={productCard.cta_shape || 'pill'}
                      onChange={(e) => setProductCard({ ...productCard, cta_shape: e.target.value as any })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-900 focus:bg-white focus:outline-none focus:border-red-500"
                    >
                      <option value="pill">Full Pill (As in Screenshot)</option>
                      <option value="rounded">Rounded-xl</option>
                      <option value="square">Square Corners</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 2: BRAND CARD & LOGO GRID DESIGNER */}
          {/* ========================================================================= */}
          {activeTab === 'brand' && (
            <div className="space-y-5 animate-in fade-in duration-200">
              {/* 1. Header & Section Copywriting */}
              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
                  <Type className="w-4 h-4 text-red-600" /> 1. Section Header & Copywriting
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Section Title
                    </label>
                    <input
                      type="text"
                      value={brandCard.section_title || 'SHOP BY BRAND'}
                      onChange={(e) => setBrandCard({ ...brandCard, section_title: e.target.value })}
                      placeholder="e.g. SHOP BY BRAND"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-900 focus:bg-white focus:outline-none focus:border-red-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Accent Highlight Word
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={brandCard.header_accent_word || 'BRAND'}
                        onChange={(e) => setBrandCard({ ...brandCard, header_accent_word: e.target.value })}
                        placeholder="e.g. BRAND"
                        className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-900 focus:bg-white focus:outline-none focus:border-red-500"
                      />
                      <input
                        type="color"
                        value={brandCard.header_accent_color || '#EF4444'}
                        onChange={(e) => setBrandCard({ ...brandCard, header_accent_color: e.target.value })}
                        className="w-9 h-9 p-0.5 rounded-lg border border-slate-300 cursor-pointer"
                        title="Accent Color"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Section Subtitle
                  </label>
                  <textarea
                    rows={2}
                    value={brandCard.section_subtitle || ''}
                    onChange={(e) => setBrandCard({ ...brandCard, section_subtitle: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-red-500 resize-none"
                  />
                </div>
              </div>

              {/* 2. Brand Card Shape & Container */}
              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
                  <Box className="w-4 h-4 text-red-600" /> 2. Brand Card Shape & Container
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Card Corner Radius
                    </label>
                    <select
                      value={brandCard.card_corner || 'rounded-2xl'}
                      onChange={(e) => setBrandCard({ ...brandCard, card_corner: e.target.value as any })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-900 focus:bg-white focus:outline-none focus:border-red-500"
                    >
                      <option value="rounded-2xl">Modern Rounded-2xl (Screenshot Style)</option>
                      <option value="rounded-3xl">Deep Rounded-3xl</option>
                      <option value="rounded-xl">Sleek Rounded-xl</option>
                      <option value="rounded-none">Sharp Corners</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Standard Border Color
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={brandCard.card_border_color || '#E2E8F0'}
                        onChange={(e) => setBrandCard({ ...brandCard, card_border_color: e.target.value })}
                        className="w-9 h-9 p-0.5 rounded-lg border border-slate-300 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={brandCard.card_border_color || '#E2E8F0'}
                        onChange={(e) => setBrandCard({ ...brandCard, card_border_color: e.target.value })}
                        className="flex-1 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Card Background
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={brandCard.card_bg || '#FFFFFF'}
                        onChange={(e) => setBrandCard({ ...brandCard, card_bg: e.target.value })}
                        className="w-9 h-9 p-0.5 rounded-lg border border-slate-300 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={brandCard.card_bg || '#FFFFFF'}
                        onChange={(e) => setBrandCard({ ...brandCard, card_bg: e.target.value })}
                        className="flex-1 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* 3. Highlight Accent Border & Tint (Screenshot MRF style) */}
              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
                  <Flame className="w-4 h-4 text-red-600" /> 3. Selected / Hover Highlight Outline & Glow
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Active Highlight Border
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={brandCard.highlight_border_color || '#EF4444'}
                        onChange={(e) => setBrandCard({ ...brandCard, highlight_border_color: e.target.value })}
                        className="w-9 h-9 p-0.5 rounded-lg border border-slate-300 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={brandCard.highlight_border_color || '#EF4444'}
                        onChange={(e) => setBrandCard({ ...brandCard, highlight_border_color: e.target.value })}
                        className="flex-1 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Active Background Tint
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={brandCard.highlight_bg_tint || '#FFF1F2'}
                        onChange={(e) => setBrandCard({ ...brandCard, highlight_bg_tint: e.target.value })}
                        className="w-9 h-9 p-0.5 rounded-lg border border-slate-300 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={brandCard.highlight_bg_tint || '#FFF1F2'}
                        onChange={(e) => setBrandCard({ ...brandCard, highlight_bg_tint: e.target.value })}
                        className="flex-1 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Highlight Glow Effect
                    </label>
                    <select
                      value={brandCard.highlight_glow || 'subtle'}
                      onChange={(e) => setBrandCard({ ...brandCard, highlight_glow: e.target.value as any })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-900 focus:bg-white focus:outline-none focus:border-red-500"
                    >
                      <option value="subtle">Subtle Soft Glow (Screenshot Style)</option>
                      <option value="vibrant">Vibrant Automotive Aura</option>
                      <option value="none">Border Only (No Glow)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* 4. Logo Box & "View Tyres ->" Link */}
              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
                  <Sliders className="w-4 h-4 text-red-600" /> 4. Inner Logo Box & Link Style
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Inner Logo Box Style
                    </label>
                    <select
                      value={brandCard.logo_box_style || 'nested-light'}
                      onChange={(e) => setBrandCard({ ...brandCard, logo_box_style: e.target.value as any })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-900 focus:bg-white focus:outline-none focus:border-red-500"
                    >
                      <option value="nested-light">Nested Soft Gray (Screenshot Style)</option>
                      <option value="white-boxed">Clean White Box</option>
                      <option value="transparent">Transparent (Flush)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Link Text
                    </label>
                    <input
                      type="text"
                      value={brandCard.link_text || 'View Tyres →'}
                      onChange={(e) => setBrandCard({ ...brandCard, link_text: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-900 focus:bg-white focus:outline-none focus:border-red-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Grid Columns
                    </label>
                    <select
                      value={brandCard.grid_columns || 5}
                      onChange={(e) => setBrandCard({ ...brandCard, grid_columns: parseInt(e.target.value, 10) as any })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-900 focus:bg-white focus:outline-none focus:border-red-500"
                    >
                      <option value={3}>3 Columns per row</option>
                      <option value={4}>4 Columns per row</option>
                      <option value={5}>5 Columns (Screenshot Standard)</option>
                      <option value={6}>6 Columns (Compact)</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Studio Mockup: 5 Columns */}
        <div className="lg:col-span-5 space-y-4">
          <div className="sticky top-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Eye className="w-4 h-4 text-red-600" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                  Live Storefront Mirror
                </h3>
              </div>

              <div className="flex items-center gap-1.5">
                {/* Desktop / Mobile toggle */}
                <div className="flex items-center bg-slate-100 rounded-lg p-0.5 border border-slate-200 shadow-2xs">
                  <button
                    type="button"
                    onClick={() => setPreviewViewport('desktop')}
                    className={`px-2 py-1 rounded text-xs font-medium flex items-center gap-1 transition-colors ${
                      previewViewport === 'desktop'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    <Monitor className="w-3.5 h-3.5" /> Desktop
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewViewport('mobile')}
                    className={`px-2 py-1 rounded text-xs font-medium flex items-center gap-1 transition-colors ${
                      previewViewport === 'mobile'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5" /> Mobile
                  </button>
                </div>
              </div>
            </div>

            {/* Live Rendered Canvas Frame */}
            <div
              className={`rounded-3xl border border-slate-200 bg-[#FAFAFA] p-5 sm:p-6 shadow-xl space-y-8 overflow-hidden transition-all duration-300 ${
                previewViewport === 'mobile' ? 'max-w-[340px] mx-auto border-4 border-slate-700' : 'w-full'
              }`}
            >
              {/* SECTION PREVIEW 1: BEST SELLER PRODUCT CARD */}
              {(previewMode === 'both' || previewMode === 'product' || activeTab === 'product') && (
                <div className="space-y-4">
                  {/* Top section tag & title */}
                  <div className="space-y-2">
                    {productCard.section_tag && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-red-50 text-red-600 border border-red-200 shadow-2xs">
                        <Flame className="w-3.5 h-3.5 fill-red-500" />
                        {productCard.section_tag}
                      </span>
                    )}

                    <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                      {productCard.section_title || 'Best Selling Tyre Models'}
                    </h2>
                    <p className="text-xs text-slate-500 leading-relaxed max-w-md">
                      {productCard.section_subtitle ||
                        'Our most popular road-tested tyres with certified OEM vehicle fitment, long tread life, and verified highway mileage.'}
                    </p>
                  </div>

                  {/* Product Card Component */}
                  <div className="pt-2 flex justify-start">
                    <div
                      style={{
                        backgroundColor: productCard.card_bg || '#FFFFFF',
                        borderColor: productCard.card_border_color || '#E2E8F0',
                      }}
                      className={`relative w-full max-w-[290px] border p-4 transition-all duration-200 ${
                        productCard.card_corner || 'rounded-3xl'
                      } ${
                        productCard.card_shadow === 'xl'
                          ? 'shadow-xl'
                          : productCard.card_shadow === 'md'
                          ? 'shadow-md'
                          : productCard.card_shadow === 'none'
                          ? 'shadow-none'
                          : 'shadow-sm'
                      } ${productCard.card_hover_lift ? 'hover:-translate-y-1 hover:shadow-lg' : ''}`}
                    >
                      {/* Image Showcase Box */}
                      <div className="relative aspect-square w-full rounded-2xl bg-[#F8FAFC] overflow-hidden flex items-center justify-center p-3 mb-3">
                        {/* Best Seller Ribbon / Pill Badge */}
                        {productCard.badge_text && (
                          <div className="absolute top-2.5 left-2.5 z-10">
                            <span
                              style={{
                                backgroundColor: productCard.badge_color || '#EF4444',
                                color: productCard.badge_text_color || '#FFFFFF',
                              }}
                              className={`inline-flex items-center px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider shadow-sm ${
                                productCard.badge_style === 'ribbon'
                                  ? 'rounded-md'
                                  : productCard.badge_style === 'chamfer'
                                  ? 'rounded-none [clip-path:polygon(0_0,100%_0,90%_100%,0_100%)]'
                                  : 'rounded-full'
                              }`}
                            >
                              {productCard.badge_text}
                            </span>
                          </div>
                        )}

                        {/* Tyre Image with dynamic cut / half-rim style */}
                        <div
                          className={`w-full h-full flex items-center ${
                            productCard.image_presentation === 'half-rim'
                              ? 'justify-start -ml-6'
                              : 'justify-center'
                          }`}
                        >
                          <img
                            src={customTyreImage}
                            alt="Tyre Showcase"
                            style={{
                              transform: `scale(${((productCard.image_zoom ?? 100) / 100)})`,
                            }}
                            className={`max-h-full object-contain drop-shadow-md transition-transform ${
                              productCard.image_presentation === 'half-rim' ? 'scale-125' : ''
                            }`}
                          />
                        </div>

                        {/* In Stock Pill */}
                        {productCard.stock_tag_text && (
                          <div className="absolute bottom-2.5 right-2.5 z-10">
                            <span className="px-2 py-0.5 rounded-lg bg-white/95 border border-slate-200 text-[10px] font-medium text-slate-600 shadow-2xs">
                              {productCard.stock_tag_text}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Product Content Details */}
                      <div className="space-y-1">
                        <h4
                          style={{ color: productCard.title_color || '#0F172A' }}
                          className={`font-black text-sm tracking-tight ${
                            productCard.title_case === 'uppercase' ? 'uppercase' : ''
                          }`}
                        >
                          jktyre (155/80 R13)
                        </h4>

                        <p
                          style={{ color: productCard.subtitle_color || '#94A3B8' }}
                          className="text-[10px] font-bold uppercase tracking-wider"
                        >
                          VISHNU ENTERPRISES • JK TYRE
                        </p>

                        <div className="pt-1.5 flex items-baseline gap-2">
                          <span
                            style={{ color: productCard.price_color || '#0F172A' }}
                            className="font-black text-base"
                          >
                            Rs. 123.00
                          </span>
                        </div>

                        {/* WhatsApp CTA Button */}
                        <div className="pt-3">
                          <button
                            type="button"
                            style={{
                              backgroundColor: productCard.cta_color || '#10B981',
                              color: productCard.cta_text_color || '#FFFFFF',
                            }}
                            className={`w-full py-2.5 px-4 text-xs font-bold shadow-md transition-all flex items-center justify-center gap-2 hover:brightness-105 active:scale-[0.98] ${
                              productCard.cta_shape === 'rounded'
                                ? 'rounded-xl'
                                : productCard.cta_shape === 'square'
                                ? 'rounded-md'
                                : 'rounded-full'
                            }`}
                          >
                            <MessageCircle className="w-3.5 h-3.5 fill-white" />
                            <span>{productCard.cta_text || 'Enquire on WhatsApp'}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* SECTION PREVIEW 2: SHOP BY BRAND CARDS */}
              {(previewMode === 'both' || previewMode === 'brand' || activeTab === 'brand') && (
                <div className="pt-6 border-t border-slate-200 space-y-4">
                  {/* Shop by Brand Header */}
                  <div className="text-center space-y-1">
                    <h3 className="text-lg font-black tracking-tight text-slate-900 uppercase">
                      SHOP BY{' '}
                      <span style={{ color: brandCard.header_accent_color || '#EF4444' }}>
                        {brandCard.header_accent_word || 'BRAND'}
                      </span>
                    </h3>
                    <p className="text-[11px] text-slate-500 max-w-sm mx-auto">
                      {brandCard.section_subtitle ||
                        'Discover world-class performance and genuine manufacturer warranty from the finest tyre makers.'}
                    </p>
                  </div>

                  {/* Brand Cards Grid Mockup */}
                  <div
                    className={`grid ${
                      previewViewport === 'mobile'
                        ? 'grid-cols-2 gap-2'
                        : brandCard.grid_columns === 3
                        ? 'grid-cols-3 gap-3'
                        : brandCard.grid_columns === 4
                        ? 'grid-cols-4 gap-2.5'
                        : 'grid-cols-5 gap-2'
                    }`}
                  >
                    {SAMPLE_BRANDS.map((b, idx) => {
                      const isSelected = selectedBrandIndex === idx;
                      return (
                        <div
                          key={b.name}
                          onClick={() => setSelectedBrandIndex(idx)}
                          style={{
                            backgroundColor: isSelected
                              ? brandCard.highlight_bg_tint || '#FFF1F2'
                              : brandCard.card_bg || '#FFFFFF',
                            borderColor: isSelected
                              ? brandCard.highlight_border_color || '#EF4444'
                              : brandCard.card_border_color || '#E2E8F0',
                          }}
                          className={`border p-2.5 text-center flex flex-col items-center justify-between cursor-pointer transition-all duration-200 ${
                            brandCard.card_corner || 'rounded-2xl'
                          } ${
                            isSelected && brandCard.highlight_glow === 'vibrant'
                              ? 'ring-2 ring-red-500/50 shadow-lg shadow-red-500/20'
                              : isSelected
                              ? 'ring-1 ring-red-400 shadow-sm'
                              : 'hover:border-slate-300'
                          }`}
                        >
                          {/* Inner Logo Box */}
                          <div
                            style={{
                              backgroundColor:
                                brandCard.logo_box_style === 'nested-light'
                                  ? brandCard.logo_box_bg || '#F8FAFC'
                                  : brandCard.logo_box_style === 'white-boxed'
                                  ? '#FFFFFF'
                                  : 'transparent',
                            }}
                            className={`w-full aspect-[16/10] flex items-center justify-center p-2 mb-2 ${
                              brandCard.logo_box_corner || 'rounded-xl'
                            } border border-slate-200/50`}
                          >
                            <span className="text-xs font-black tracking-tight text-slate-800">
                              {b.text}
                            </span>
                          </div>

                          {/* Brand Name */}
                          <span
                            style={{
                              color: isSelected
                                ? brandCard.brand_name_hover_color || '#EF4444'
                                : brandCard.brand_name_color || '#0F172A',
                            }}
                            className={`text-[11px] font-black truncate block ${
                              brandCard.brand_name_case === 'uppercase' ? 'uppercase' : ''
                            }`}
                          >
                            {b.name}
                          </span>

                          {/* Link Text */}
                          <span
                            style={{
                              color: isSelected
                                ? brandCard.link_hover_color || '#EF4444'
                                : brandCard.link_color || '#64748B',
                            }}
                            className="text-[9px] font-bold flex items-center gap-0.5 mt-0.5"
                          >
                            {brandCard.link_text || 'View Tyres →'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                  <p className="text-[10px] text-center text-slate-400 font-mono">
                    Click any brand card to preview active highlight state
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Image Adjust Modal for Demo Image */}
      <ImageAdjustModal
        isOpen={adjustModalOpen}
        onClose={() => setAdjustModalOpen(false)}
        imageUrl={customTyreImage}
        fileName="demo-tyre.webp"
        defaultAspect="1:1"
        title="Adjust & Crop Product Showcase Tyre"
        onApply={(result) => setCustomTyreImage(result.previewUrl)}
      />
    </div>
  );
};
