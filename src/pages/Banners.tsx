import React, { useState, useEffect, useMemo } from 'react';
import { Banner, BannerPlacement } from '../types';
import { supabase } from '../lib/supabase';
import { deleteStorageFile } from '../lib/storage';
import { useToast } from '../context/ToastContext';
import { BannerModal } from '../components/BannerModal';
import { BannerPreviewModal } from '../components/BannerPreviewModal';
import { extractBannerStyling, cleanBannerDescription } from '../lib/bannerStyles';
import {
  Plus,
  Search,
  Layers,
  Eye,
  Edit2,
  Trash2,
  Monitor,
  Smartphone,
  Video,
  Image as ImageIcon,
  Calendar,
  AlertTriangle,
  Loader2,
  Filter,
  CheckCircle2,
  XCircle,
  ExternalLink,
  Sparkles,
  RefreshCw,
} from 'lucide-react';

const PLACEMENT_OPTIONS: (BannerPlacement | 'All')[] = [
  'All',
  'Hero Section',
  'Middle Section',
  'Promotional Section',
  'Footer Banner',
  'Popup Banner',
  'Other',
];

export const Banners: React.FC = () => {
  const { success, error: toastError } = useToast();

  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPlacement, setSelectedPlacement] = useState<BannerPlacement | 'All'>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Active' | 'Inactive'>('All');

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState<Banner | null>(null);

  // Preview modal
  const [previewBanner, setPreviewBanner] = useState<Banner | null>(null);

  // Delete confirmation
  const [deletingBanner, setDeletingBanner] = useState<Banner | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Toggling status loading set
  const [togglingIds, setTogglingIds] = useState<Set<string>>(new Set());

  const fetchBanners = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('banners')
        .select('*')
        .order('display_order', { ascending: true })
        .order('created_at', { ascending: false });

      if (error) throw error;
      setBanners(data || []);
    } catch (err: any) {
      console.error('Error fetching banners:', err);
      toastError(err.message || 'Failed to load website banners');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBanners();
  }, []);

  // Filtered banners
  const filteredBanners = useMemo(() => {
    return banners.filter((banner) => {
      const matchesSearch =
        banner.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (banner.subtitle && banner.subtitle.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (banner.description && banner.description.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesPlacement =
        selectedPlacement === 'All' || banner.placement === selectedPlacement;

      const matchesStatus =
        statusFilter === 'All'
          ? true
          : statusFilter === 'Active'
          ? banner.status
          : !banner.status;

      return matchesSearch && matchesPlacement && matchesStatus;
    });
  }, [banners, searchQuery, selectedPlacement, statusFilter]);

  // Quick toggle status
  const handleToggleStatus = async (banner: Banner) => {
    const newStatus = !banner.status;
    setTogglingIds((prev) => new Set(prev).add(banner.id));

    try {
      const { error } = await supabase
        .from('banners')
        .update({ status: newStatus, updated_at: new Date().toISOString() })
        .eq('id', banner.id);

      if (error) throw error;

      setBanners((prev) =>
        prev.map((b) => (b.id === banner.id ? { ...b, status: newStatus } : b))
      );
      success(`Banner marked as ${newStatus ? 'Active' : 'Inactive'}`);
    } catch (err: any) {
      console.error('Error toggling banner status:', err);
      toastError(err.message || 'Could not update banner status');
    } finally {
      setTogglingIds((prev) => {
        const next = new Set(prev);
        next.delete(banner.id);
        return next;
      });
    }
  };

  // Delete banner
  const handleDeleteConfirm = async () => {
    if (!deletingBanner) return;

    try {
      setIsDeleting(true);

      // Clean up Supabase storage files if any
      if (deletingBanner.desktop_media_url) {
        await deleteStorageFile(deletingBanner.desktop_media_url);
      }
      if (deletingBanner.mobile_media_url) {
        await deleteStorageFile(deletingBanner.mobile_media_url);
      }

      // Delete database record
      const { error } = await supabase
        .from('banners')
        .delete()
        .eq('id', deletingBanner.id);

      if (error) throw error;

      setBanners((prev) => prev.filter((b) => b.id !== deletingBanner.id));
      success('Banner deleted successfully');
      setDeletingBanner(null);
    } catch (err: any) {
      console.error('Error deleting banner:', err);
      toastError(err.message || 'Failed to delete banner');
    } finally {
      setIsDeleting(false);
    }
  };

  // Metric counts
  const totalCount = banners.length;
  const activeCount = banners.filter((b) => b.status).length;
  const heroCount = banners.filter((b) => b.placement === 'Hero Section').length;
  const promoCount = banners.filter((b) => b.placement === 'Promotional Section').length;

  return (
    <div className="space-y-6">
      {/* Top Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Website Banners & Hero CMS
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-500/10 text-red-500 border border-red-500/20">
              Live Storefront
            </span>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage dynamic homepage sliders, high-resolution videos, promotional campaigns, and CTA redirects.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={fetchBanners}
            disabled={loading}
            className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0c101a] text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors shadow-sm"
            title="Refresh Banners"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={() => {
              setEditingBanner(null);
              setIsModalOpen(true);
            }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-medium text-sm shadow-md shadow-red-600/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <Plus className="w-4 h-4" />
            Add New Banner
          </button>
        </div>
      </div>

      {/* Summary Stat Counters */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-white dark:bg-[#0c101a] border border-slate-200 dark:border-slate-800/80 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Total Banners
            </span>
            <Layers className="w-4 h-4 text-slate-400" />
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
            {totalCount}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-[#0c101a] border border-slate-200 dark:border-slate-800/80 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
              Active / Live
            </span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
            {activeCount}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-[#0c101a] border border-slate-200 dark:border-slate-800/80 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-blue-600 dark:text-blue-400 uppercase tracking-wider">
              Hero Section
            </span>
            <Monitor className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-2xl font-bold text-blue-600 dark:text-blue-400 mt-1">
            {heroCount}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-[#0c101a] border border-slate-200 dark:border-slate-800/80 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-amber-600 dark:text-amber-400 uppercase tracking-wider">
              Promo Campaigns
            </span>
            <Sparkles className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-bold text-amber-600 dark:text-amber-400 mt-1">
            {promoCount}
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 p-4 rounded-xl bg-white dark:bg-[#0c101a] border border-slate-200 dark:border-slate-800 shadow-sm">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search banners by title, subtitle, or message..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-red-500 transition-colors"
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Placement Filter */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Placement:
            </span>
            <select
              value={selectedPlacement}
              onChange={(e) => setSelectedPlacement(e.target.value as BannerPlacement | 'All')}
              className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-red-500"
            >
              {PLACEMENT_OPTIONS.map((placement) => (
                <option key={placement} value={placement}>
                  {placement}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'All' | 'Active' | 'Inactive')}
              className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-red-500"
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active Only</option>
              <option value="Inactive">Inactive Only</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Banners Table */}
      <div className="bg-white dark:bg-[#0c101a] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-24 flex flex-col items-center justify-center gap-3 text-slate-400">
            <Loader2 className="w-8 h-8 animate-spin text-red-500" />
            <p className="text-sm font-medium">Loading website banners...</p>
          </div>
        ) : filteredBanners.length === 0 ? (
          <div className="py-20 flex flex-col items-center justify-center text-center px-4">
            <div className="w-14 h-14 rounded-2xl bg-red-500/10 text-red-500 flex items-center justify-center mb-3">
              <Layers className="w-7 h-7" />
            </div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              No banners found
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mt-1 mb-5">
              {searchQuery || selectedPlacement !== 'All' || statusFilter !== 'All'
                ? 'No banners match your active filter criteria. Try adjusting your search.'
                : 'You have not uploaded any homepage or promotional banners yet.'}
            </p>
            <button
              onClick={() => {
                setEditingBanner(null);
                setIsModalOpen(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-medium text-sm transition-all shadow-md"
            >
              <Plus className="w-4 h-4" />
              Create First Banner
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/40 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <th className="py-3.5 px-4">Media</th>
                  <th className="py-3.5 px-4">Banner Details</th>
                  <th className="py-3.5 px-4">Placement</th>
                  <th className="py-3.5 px-4 text-center">Priority</th>
                  <th className="py-3.5 px-4">Campaign Dates</th>
                  <th className="py-3.5 px-4 text-center">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-sm">
                {filteredBanners.map((banner) => {
                  const isVideo =
                    banner.media_type === 'video' ||
                    banner.desktop_media_url?.toLowerCase().endsWith('.mp4') ||
                    banner.desktop_media_url?.toLowerCase().endsWith('.webm');

                  const isToggling = togglingIds.has(banner.id);

                  return (
                    <tr
                      key={banner.id}
                      className="hover:bg-slate-50/50 dark:hover:bg-slate-900/30 transition-colors group"
                    >
                      {/* Media Thumbnail */}
                      <td className="py-3 px-4 w-36">
                        <div
                          onClick={() => setPreviewBanner(banner)}
                          className="relative aspect-video w-32 rounded-lg bg-slate-950 border border-slate-200 dark:border-slate-800 overflow-hidden cursor-pointer group/media shadow-sm"
                        >
                          {isVideo ? (
                            <video
                              src={banner.desktop_media_url}
                              muted
                              playsInline
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <img
                              src={banner.desktop_media_url}
                              alt={banner.title}
                              className="w-full h-full object-cover"
                            />
                          )}

                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/media:opacity-100 transition-opacity flex items-center justify-center">
                            <Eye className="w-5 h-5 text-white drop-shadow" />
                          </div>

                          {/* Media Type Badge */}
                          <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-black/70 text-white backdrop-blur">
                            {banner.media_type}
                          </span>

                          {banner.mobile_media_url && (
                            <span
                              className="absolute top-1 right-1 p-0.5 rounded bg-black/70 text-emerald-400"
                              title="Dedicated mobile media uploaded"
                            >
                              <Smartphone className="w-3 h-3" />
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Banner Details */}
                      <td className="py-3 px-4 max-w-sm">
                        {(() => {
                          const bannerStyle = extractBannerStyling(banner);
                          const cleanDesc = cleanBannerDescription(banner.description);
                          return (
                            <div className="space-y-1">
                              {banner.subtitle && (
                                <span className="inline-block text-[11px] font-semibold text-red-500 uppercase tracking-wider">
                                  {banner.subtitle}
                                </span>
                              )}
                              <div className="font-semibold text-slate-900 dark:text-white line-clamp-1">
                                {banner.title || 'Untitled Banner'}
                              </div>
                              {cleanDesc && (
                                <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                                  {cleanDesc}
                                </p>
                              )}
                              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                                  <Sparkles className="w-2.5 h-2.5 text-amber-500" />
                                  <span className="capitalize">{bannerStyle.font_family || 'sport'}</span> &bull; <span className="capitalize">{bannerStyle.animation_effect || 'slide-up'}</span>
                                </span>
                                {banner.cta_text && (
                                  <span className="text-[10px] text-slate-500 font-medium">
                                    CTA: {banner.cta_text}
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        })()}
                      </td>

                      {/* Placement */}
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700/60 whitespace-nowrap">
                          {banner.placement}
                        </span>
                      </td>

                      {/* Priority / Order */}
                      <td className="py-3 px-4 text-center">
                        <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-mono font-bold text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700/60">
                          #{banner.display_order}
                        </span>
                      </td>

                      {/* Dates */}
                      <td className="py-3 px-4 text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {banner.start_date || banner.end_date ? (
                          <div className="space-y-0.5">
                            <div className="flex items-center gap-1">
                              <span className="text-[10px] uppercase font-bold text-slate-400">Start:</span>
                              <span>
                                {banner.start_date
                                  ? new Date(banner.start_date).toLocaleDateString()
                                  : 'Immediate'}
                              </span>
                            </div>
                            <div className="flex items-center gap-1">
                              <span className="text-[10px] uppercase font-bold text-slate-400">End:</span>
                              <span>
                                {banner.end_date
                                  ? new Date(banner.end_date).toLocaleDateString()
                                  : 'Indefinite'}
                              </span>
                            </div>
                          </div>
                        ) : (
                          <span className="text-slate-400 italic">Always Active</span>
                        )}
                      </td>

                      {/* Status Toggle */}
                      <td className="py-3 px-4 text-center">
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(banner)}
                          disabled={isToggling}
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
                            banner.status ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-700'
                          }`}
                          title={`Click to mark ${banner.status ? 'Inactive' : 'Active'}`}
                        >
                          <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                              banner.status ? 'translate-x-6' : 'translate-x-1'
                            }`}
                          />
                        </button>
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setPreviewBanner(banner)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-white hover:bg-slate-800 transition-colors"
                            title="Interactive Preview"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setEditingBanner(banner);
                              setIsModalOpen(true);
                            }}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-white hover:bg-slate-800 transition-colors"
                            title="Edit Banner"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>

                          <button
                            type="button"
                            onClick={() => setDeletingBanner(banner)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                            title="Delete Banner"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Banner Create / Edit Modal */}
      <BannerModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingBanner(null);
        }}
        bannerToEdit={editingBanner}
        onSuccess={fetchBanners}
      />

      {/* Banner Preview Modal */}
      <BannerPreviewModal
        isOpen={Boolean(previewBanner)}
        onClose={() => setPreviewBanner(null)}
        banner={previewBanner}
      />

      {/* Delete Confirmation Modal */}
      {deletingBanner && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center border border-red-200">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Delete Banner</h3>
                <p className="text-xs text-slate-500">This action cannot be undone.</p>
              </div>
            </div>

            <p className="text-sm text-slate-600">
              Are you sure you want to delete banner{' '}
              <strong className="text-slate-900 font-semibold">"{deletingBanner.title}"</strong>?
              All associated stored media files will be deleted from Supabase Storage.
            </p>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setDeletingBanner(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 text-sm font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleDeleteConfirm}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold transition-all shadow-md shadow-red-600/30"
              >
                {isDeleting && <Loader2 className="w-4 h-4 animate-spin" />}
                {isDeleting ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

