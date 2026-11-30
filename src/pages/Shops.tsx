import React, { useState, useEffect, useMemo } from 'react';
import { Shop } from '../types';
import { supabase } from '../lib/supabase';
import { deleteStorageFile } from '../lib/storage';
import { useToast } from '../context/ToastContext';
import { ShopModal } from '../components/ShopModal';
import { extractShopStyling, cleanShopDescription } from '../lib/cmsStyles';
import {
  Plus,
  Search,
  Store,
  MapPin,
  Phone,
  Clock,
  Sparkles,
  Edit2,
  Trash2,
  ExternalLink,
  Loader2,
  AlertTriangle,
  RefreshCw,
  CheckCircle2,
  Star,
  Compass,
  Palette,
} from 'lucide-react';

export const Shops: React.FC = () => {
  const { success, error: toastError } = useToast();

  const [shops, setShops] = useState<Shop[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Active' | 'Inactive'>('All');
  const [featuredFilter, setFeaturedFilter] = useState<'All' | 'Featured' | 'Standard'>('All');

  // Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingShop, setEditingShop] = useState<Shop | null>(null);

  // Delete
  const [deletingShop, setDeletingShop] = useState<Shop | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Toggling states
  const [togglingStatusIds, setTogglingStatusIds] = useState<Set<string>>(new Set());
  const [togglingFeaturedIds, setTogglingFeaturedIds] = useState<Set<string>>(new Set());

  const fetchShops = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('shops')
        .select('*')
        .order('display_order', { ascending: true })
        .order('created_at', { ascending: false });

      if (error) throw error;
      setShops(data || []);
    } catch (err: any) {
      console.error('Error fetching shops:', err);
      toastError(err.message || 'Failed to load shop locations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShops();
  }, []);

  // Unique cities list for filter
  const uniqueCities = useMemo(() => {
    const set = new Set<string>();
    shops.forEach((s) => {
      if (s.city) set.add(s.city.trim());
    });
    return Array.from(set).sort();
  }, [shops]);

  // Filtered shops
  const filteredShops = useMemo(() => {
    return shops.filter((shop) => {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        shop.name.toLowerCase().includes(q) ||
        shop.city.toLowerCase().includes(q) ||
        shop.state.toLowerCase().includes(q) ||
        shop.address.toLowerCase().includes(q) ||
        shop.phone.toLowerCase().includes(q);

      const matchesCity = selectedCity === 'All' || shop.city === selectedCity;

      const matchesStatus =
        statusFilter === 'All'
          ? true
          : statusFilter === 'Active'
          ? shop.status
          : !shop.status;

      const matchesFeatured =
        featuredFilter === 'All'
          ? true
          : featuredFilter === 'Featured'
          ? shop.is_featured
          : !shop.is_featured;

      return matchesSearch && matchesCity && matchesStatus && matchesFeatured;
    });
  }, [shops, searchQuery, selectedCity, statusFilter, featuredFilter]);

  // Quick toggle status
  const handleToggleStatus = async (shop: Shop) => {
    const newStatus = !shop.status;
    setTogglingStatusIds((prev) => new Set(prev).add(shop.id));

    try {
      const { error } = await supabase
        .from('shops')
        .update({ status: newStatus, updated_at: new Date().toISOString() })
        .eq('id', shop.id);

      if (error) throw error;

      setShops((prev) =>
        prev.map((s) => (s.id === shop.id ? { ...s, status: newStatus } : s))
      );
      success(`Shop marked as ${newStatus ? 'Active' : 'Inactive'}`);
    } catch (err: any) {
      console.error('Error toggling status:', err);
      toastError(err.message || 'Could not update status');
    } finally {
      setTogglingStatusIds((prev) => {
        const next = new Set(prev);
        next.delete(shop.id);
        return next;
      });
    }
  };

  // Quick toggle featured on homepage
  const handleToggleFeatured = async (shop: Shop) => {
    const newFeatured = !shop.is_featured;
    setTogglingFeaturedIds((prev) => new Set(prev).add(shop.id));

    try {
      const { error } = await supabase
        .from('shops')
        .update({ is_featured: newFeatured, updated_at: new Date().toISOString() })
        .eq('id', shop.id);

      if (error) throw error;

      setShops((prev) =>
        prev.map((s) => (s.id === shop.id ? { ...s, is_featured: newFeatured } : s))
      );
      success(`Shop ${newFeatured ? 'featured on homepage' : 'removed from featured'}`);
    } catch (err: any) {
      console.error('Error toggling featured:', err);
      toastError(err.message || 'Could not update featured setting');
    } finally {
      setTogglingFeaturedIds((prev) => {
        const next = new Set(prev);
        next.delete(shop.id);
        return next;
      });
    }
  };

  // Delete shop
  const handleDeleteConfirm = async () => {
    if (!deletingShop) return;

    try {
      setIsDeleting(true);

      // Clean up images from storage if available
      if (deletingShop.logo_url) {
        await deleteStorageFile(deletingShop.logo_url);
      }
      if (deletingShop.cover_image_url) {
        await deleteStorageFile(deletingShop.cover_image_url);
      }
      if (deletingShop.gallery_images && deletingShop.gallery_images.length > 0) {
        for (const url of deletingShop.gallery_images) {
          await deleteStorageFile(url);
        }
      }

      // Delete record from Supabase
      const { error } = await supabase
        .from('shops')
        .delete()
        .eq('id', deletingShop.id);

      if (error) throw error;

      setShops((prev) => prev.filter((s) => s.id !== deletingShop.id));
      success('Shop location deleted successfully');
      setDeletingShop(null);
    } catch (err: any) {
      console.error('Error deleting shop:', err);
      toastError(err.message || 'Failed to delete shop');
    } finally {
      setIsDeleting(false);
    }
  };

  // Counters
  const totalShops = shops.length;
  const activeShops = shops.filter((s) => s.status).length;
  const featuredShops = shops.filter((s) => s.is_featured).length;
  const citiesCount = uniqueCities.length;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Physical Shop Locations CMS
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
              Multi-Store Network
            </span>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage your physical tyre fitment stores, GPS coordinates, facilities, and contact details.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={fetchShops}
            disabled={loading}
            className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0c101a] text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors shadow-sm"
            title="Refresh Locations"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={() => {
              setEditingShop(null);
              setIsModalOpen(true);
            }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-medium text-sm shadow-md shadow-red-600/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <Plus className="w-4 h-4" />
            Add New Shop
          </button>
        </div>
      </div>

      {/* Metric Counters */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-white dark:bg-[#0c101a] border border-slate-200 dark:border-slate-800/80 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Total Locations
            </span>
            <Store className="w-4 h-4 text-slate-400" />
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
            {totalShops}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-[#0c101a] border border-slate-200 dark:border-slate-800/80 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
              Active Stores
            </span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
            {activeShops}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-[#0c101a] border border-slate-200 dark:border-slate-800/80 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-amber-600 dark:text-amber-400 uppercase tracking-wider">
              Homepage Featured
            </span>
            <Star className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-bold text-amber-600 dark:text-amber-400 mt-1">
            {featuredShops}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-[#0c101a] border border-slate-200 dark:border-slate-800/80 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-blue-600 dark:text-blue-400 uppercase tracking-wider">
              Cities Covered
            </span>
            <Compass className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-2xl font-bold text-blue-600 dark:text-blue-400 mt-1">
            {citiesCount}
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 p-4 rounded-xl bg-white dark:bg-[#0c101a] border border-slate-200 dark:border-slate-800 shadow-sm">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search stores by name, city, state, or phone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-red-500 transition-colors"
          />
        </div>

        {/* Filter Selects */}
        <div className="flex flex-wrap items-center gap-3">
          {/* City Filter */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">City:</span>
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-red-500"
            >
              <option value="All">All Cities</option>
              {uniqueCities.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </div>

          {/* Featured Filter */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Showcase:</span>
            <select
              value={featuredFilter}
              onChange={(e) => setFeaturedFilter(e.target.value as any)}
              className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-red-500"
            >
              <option value="All">All Locations</option>
              <option value="Featured">Featured Only</option>
              <option value="Standard">Standard</option>
            </select>
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-red-500"
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active Only</option>
              <option value="Inactive">Inactive Only</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Shops Table */}
      <div className="bg-white dark:bg-[#0c101a] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-24 flex flex-col items-center justify-center gap-3 text-slate-400">
            <Loader2 className="w-8 h-8 animate-spin text-red-500" />
            <p className="text-sm font-medium">Loading physical shop locations...</p>
          </div>
        ) : filteredShops.length === 0 ? (
          <div className="py-20 flex flex-col items-center justify-center text-center px-4">
            <div className="w-14 h-14 rounded-2xl bg-red-500/10 text-red-500 flex items-center justify-center mb-3">
              <Store className="w-7 h-7" />
            </div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              No shop locations found
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mt-1 mb-5">
              {searchQuery || selectedCity !== 'All' || statusFilter !== 'All' || featuredFilter !== 'All'
                ? 'No shops match your active filter criteria. Try adjusting your search query.'
                : 'You have not added any physical tyre hubs or fitment centers yet.'}
            </p>
            <button
              onClick={() => {
                setEditingShop(null);
                setIsModalOpen(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-medium text-sm transition-all shadow-md"
            >
              <Plus className="w-4 h-4" />
              Add First Store Location
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/40 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <th className="py-3.5 px-4">Storefront</th>
                  <th className="py-3.5 px-4">Location Details</th>
                  <th className="py-3.5 px-4">Direct Contact</th>
                  <th className="py-3.5 px-4">Operating Hours</th>
                  <th className="py-3.5 px-4 text-center">Featured</th>
                  <th className="py-3.5 px-4 text-center">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-sm">
                {filteredShops.map((shop) => {
                  const isTogglingStatus = togglingStatusIds.has(shop.id);
                  const isTogglingFeatured = togglingFeaturedIds.has(shop.id);

                  return (
                    <tr
                      key={shop.id}
                      className="hover:bg-slate-50/50 dark:hover:bg-slate-900/30 transition-colors group"
                    >
                      {/* Storefront Visual */}
                      <td className="py-3.5 px-4 w-36">
                        <div className="relative aspect-[16/10] w-32 rounded-xl bg-slate-950 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
                          {shop.cover_image_url ? (
                            <img
                              src={shop.cover_image_url}
                              alt={shop.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex flex-col items-center justify-center bg-slate-900 text-slate-500">
                              <Store className="w-6 h-6" />
                              <span className="text-[10px] mt-1 font-mono">No Image</span>
                            </div>
                          )}

                          {shop.logo_url && (
                            <div className="absolute bottom-1 left-1 w-7 h-7 rounded-md bg-white p-0.5 shadow">
                              <img
                                src={shop.logo_url}
                                alt="Shop logo"
                                className="w-full h-full object-contain"
                              />
                            </div>
                          )}

                          {shop.gallery_images && shop.gallery_images.length > 0 && (
                            <span className="absolute top-1 right-1 px-1.5 py-0.5 rounded text-[9px] font-bold bg-black/75 text-white backdrop-blur">
                              +{shop.gallery_images.length} photos
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Location Details */}
                      <td className="py-3.5 px-4 max-w-sm">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-semibold text-slate-900 dark:text-white">
                              {shop.name}
                            </span>
                            {shop.is_featured && (
                              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-500/15 text-amber-500 border border-amber-500/20">
                                <Star className="w-2.5 h-2.5 fill-amber-500" /> Featured
                              </span>
                            )}
                            {(() => {
                              const style = extractShopStyling(shop);
                              return (
                                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-mono font-medium bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/40">
                                  <Palette className="w-2.5 h-2.5" />
                                  {style.font_family || 'sport'} • {style.animation_effect || 'slide-up'}
                                </span>
                              );
                            })()}
                          </div>

                          <div className="flex items-start gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                            <MapPin className="w-3.5 h-3.5 text-red-500 shrink-0 mt-0.5" />
                            <span className="line-clamp-2">
                              {shop.address}, {shop.city}, {shop.state}{' '}
                              {shop.pincode ? `- ${shop.pincode}` : ''}
                            </span>
                          </div>

                          {shop.description && (
                            <p className="text-[11px] text-slate-400 dark:text-slate-500 line-clamp-1 italic">
                              {cleanShopDescription(shop.description)}
                            </p>
                          )}

                          {shop.services && shop.services.length > 0 && (
                            <div className="flex flex-wrap gap-1 pt-1">
                              {shop.services.slice(0, 3).map((srv, idx) => (
                                <span
                                  key={idx}
                                  className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                                >
                                  {srv}
                                </span>
                              ))}
                              {shop.services.length > 3 && (
                                <span className="text-[10px] text-slate-400 self-center">
                                  +{shop.services.length - 3} more
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Contact Info */}
                      <td className="py-3.5 px-4 text-xs space-y-1 whitespace-nowrap">
                        <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-200">
                          <Phone className="w-3.5 h-3.5 text-emerald-500" />
                          <span className="font-mono">{shop.phone}</span>
                        </div>

                        {shop.google_maps_url && (
                          <div>
                            <a
                              href={shop.google_maps_url}
                              target="_blank"
                              rel="noreferrer"
                              className="text-red-500 hover:text-red-400 hover:underline flex items-center gap-1"
                            >
                              <MapPin className="w-3 h-3" />
                              View on Map
                              <ExternalLink className="w-2.5 h-2.5" />
                            </a>
                          </div>
                        )}
                      </td>

                      {/* Operating Hours */}
                      <td className="py-3.5 px-4 text-xs whitespace-nowrap">
                        <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          <span>
                            {shop.opening_time || '09:00 AM'} - {shop.closing_time || '08:30 PM'}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          Weekly Off:{' '}
                          <strong className="text-slate-300">
                            {shop.weekly_off || 'None (7 Days)'}
                          </strong>
                        </div>
                      </td>

                      {/* Featured Toggle */}
                      <td className="py-3.5 px-4 text-center">
                        <button
                          type="button"
                          onClick={() => handleToggleFeatured(shop)}
                          disabled={isTogglingFeatured}
                          className={`p-2 rounded-xl border transition-all ${
                            shop.is_featured
                              ? 'bg-amber-500/10 border-amber-500/30 text-amber-500'
                              : 'bg-slate-100 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700/60 text-slate-400 hover:text-amber-500'
                          }`}
                          title={shop.is_featured ? 'Featured on Homepage' : 'Click to feature on homepage'}
                        >
                          <Star className={`w-4 h-4 ${shop.is_featured ? 'fill-amber-500' : ''}`} />
                        </button>
                      </td>

                      {/* Status Toggle */}
                      <td className="py-3.5 px-4 text-center">
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(shop)}
                          disabled={isTogglingStatus}
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
                            shop.status ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-700'
                          }`}
                          title={`Click to mark ${shop.status ? 'Inactive' : 'Active'}`}
                        >
                          <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                              shop.status ? 'translate-x-6' : 'translate-x-1'
                            }`}
                          />
                        </button>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingShop(shop);
                              setIsModalOpen(true);
                            }}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-white hover:bg-slate-800 transition-colors"
                            title="Edit Store Location"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>

                          <button
                            type="button"
                            onClick={() => setDeletingShop(shop)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                            title="Delete Store Location"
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

      {/* Shop Create / Edit Modal */}
      <ShopModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingShop(null);
        }}
        shopToEdit={editingShop}
        onSuccess={fetchShops}
      />

      {/* Delete Confirmation Modal */}
      {deletingShop && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center border border-red-200">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Delete Shop Location</h3>
                <p className="text-xs text-slate-500">This action cannot be undone.</p>
              </div>
            </div>

            <p className="text-sm text-slate-600">
              Are you sure you want to delete store{' '}
              <strong className="text-slate-900 font-semibold">"{deletingShop.name}"</strong>?
              All associated gallery photos will be removed from Supabase Storage.
            </p>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setDeletingShop(null)}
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

