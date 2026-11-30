import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Brand } from '../types';
import { supabase } from '../lib/supabase';
import { deleteStorageFile } from '../lib/storage';
import { formatDate } from '../lib/utils';
import { useToast } from '../context/ToastContext';
import { BrandModal } from '../components/BrandModal';
import {
  Layers,
  Plus,
  Search,
  Edit,
  Trash2,
  CheckCircle2,
  XCircle,
  Loader2,
  AlertTriangle,
  Image as ImageIcon,
  Building2,
  RefreshCw,
  Palette,
} from 'lucide-react';

export const Brands: React.FC = () => {
  const { success, error, info } = useToast();
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [brandToEdit, setBrandToEdit] = useState<Brand | null>(null);

  // Delete confirmation modal state
  const [brandToDelete, setBrandToDelete] = useState<Brand | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Fetch all brands from Supabase
  const fetchBrands = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error: fetchError } = await supabase
        .from('brands')
        .select('*')
        .order('created_at', { ascending: false });

      if (fetchError) {
        throw fetchError;
      }

      setBrands(data || []);
    } catch (err: any) {
      error('Failed to Load Brands', err.message);
    } finally {
      setLoading(false);
    }
  }, [error]);

  useEffect(() => {
    fetchBrands();
  }, [fetchBrands]);

  // Toggle brand status (Active / Inactive) directly
  const handleToggleStatus = async (brand: Brand) => {
    try {
      const newStatus = !brand.status;
      const { error: updateError } = await supabase
        .from('brands')
        .update({ status: newStatus })
        .eq('id', brand.id);

      if (updateError) throw updateError;

      setBrands((prev) =>
        prev.map((b) => (b.id === brand.id ? { ...b, status: newStatus } : b))
      );

      info(
        'Status Changed',
        `"${brand.name}" is now ${newStatus ? 'Active' : 'Inactive'}.`
      );
    } catch (err: any) {
      error('Status Update Failed', err.message);
    }
  };

  // Delete brand
  const confirmDelete = async () => {
    if (!brandToDelete) return;
    setDeleting(true);

    try {
      // 1. Delete from database
      const { error: deleteError } = await supabase
        .from('brands')
        .delete()
        .eq('id', brandToDelete.id);

      if (deleteError) {
        if (deleteError.code === '23503') {
          throw new Error(
            'Cannot delete this brand because it has products associated with it. Delete or reassign those products first.'
          );
        }
        throw deleteError;
      }

      // 2. Clean up logo from Supabase Storage
      if (brandToDelete.logo_url) {
        await deleteStorageFile(brandToDelete.logo_url, 'brand-logos');
      }

      success('Brand Deleted', `"${brandToDelete.name}" was successfully removed.`);
      setBrands((prev) => prev.filter((b) => b.id !== brandToDelete.id));
      setBrandToDelete(null);
    } catch (err: any) {
      error('Delete Failed', err.message);
    } finally {
      setDeleting(false);
    }
  };

  // Filtered brands based on search
  const filteredBrands = brands.filter((brand) =>
    brand.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    brand.slug.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (brand.description && brand.description.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      {/* Top Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight flex items-center gap-2.5">
            <Layers className="w-7 h-7 text-gray-800" />
            <span>Brand Management</span>
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Configure tyre manufacturers, manage logos in Supabase storage, and toggle live status.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            to="/card-designs?tab=brand"
            className="flex items-center gap-1.5 px-3.5 py-2.5 bg-white border border-slate-200 hover:border-red-300 hover:text-red-600 text-slate-700 text-xs font-bold rounded-xl transition-all shadow-sm"
            title="Design and customize brand cards and logo layout"
          >
            <Palette className="w-4 h-4 text-red-600" />
            <span className="hidden sm:inline">Customize Layout</span>
          </Link>

          <button
            onClick={fetchBrands}
            className="p-2.5 bg-white border border-gray-200 hover:bg-gray-50 text-gray-600 rounded-xl transition-colors shadow-sm"
            title="Refresh Brands"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={() => {
              setBrandToEdit(null);
              setIsModalOpen(true);
            }}
            className="flex items-center gap-2 px-4 py-2.5 bg-gray-900 hover:bg-black text-white text-xs font-bold uppercase tracking-wider rounded-xl shadow-lg transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Brand</span>
          </button>
        </div>
      </div>

      {/* Search and Filters Bar */}
      <div className="bg-white p-4 rounded-2xl border border-gray-200/80 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:max-w-md">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search brands by name, slug or description..."
            className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-900 placeholder-gray-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gray-900 transition-all font-medium"
          />
        </div>

        <div className="text-xs font-semibold text-gray-500 w-full sm:w-auto text-right">
          Total Brands: <span className="text-gray-900 font-bold">{filteredBrands.length}</span>
          {searchQuery && ` of ${brands.length}`}
        </div>
      </div>

      {/* Brands Table View */}
      <div className="bg-white rounded-2xl border border-gray-200/80 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center text-gray-400">
            <Loader2 className="w-8 h-8 animate-spin text-gray-800 mb-3" />
            <span className="text-xs font-semibold tracking-wider uppercase text-gray-500">
              Loading Tyre Brands from Supabase...
            </span>
          </div>
        ) : filteredBrands.length === 0 ? (
          <div className="py-20 px-4 text-center">
            <div className="w-14 h-14 rounded-2xl bg-gray-100 flex items-center justify-center mx-auto mb-3 text-gray-400">
              <Building2 className="w-7 h-7" />
            </div>
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider">
              No Brands Found
            </h3>
            <p className="text-xs text-gray-500 max-w-sm mx-auto mt-1 mb-5">
              {searchQuery
                ? `No tyre brands matching "${searchQuery}". Try a different keyword.`
                : 'No tyre brands created yet in your Supabase database. Add your first brand to get started.'}
            </p>
            {!searchQuery && (
              <button
                onClick={() => {
                  setBrandToEdit(null);
                  setIsModalOpen(true);
                }}
                className="inline-flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-black transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Create First Brand</span>
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50/80 border-b border-gray-200 text-[11px] font-extrabold uppercase tracking-wider text-gray-600">
                  <th className="py-3.5 px-6">Brand Details</th>
                  <th className="py-3.5 px-6">Slug</th>
                  <th className="py-3.5 px-6">Status</th>
                  <th className="py-3.5 px-6">Created</th>
                  <th className="py-3.5 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {filteredBrands.map((brand) => (
                  <tr key={brand.id} className="hover:bg-gray-50/60 transition-colors group">
                    {/* Brand Logo & Name */}
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3.5">
                        <div className="w-12 h-12 rounded-xl bg-white border border-gray-200 flex items-center justify-center p-1.5 shadow-sm overflow-hidden shrink-0">
                          {brand.logo_url ? (
                            <img
                              src={brand.logo_url}
                              alt={brand.name}
                              className="max-h-full max-w-full object-contain"
                            />
                          ) : (
                            <ImageIcon className="w-5 h-5 text-gray-300" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <span className="font-bold text-gray-900 block truncate group-hover:text-red-600 transition-colors">
                            {brand.name}
                          </span>
                          {brand.description ? (
                            <span className="text-xs text-gray-500 line-clamp-1 max-w-xs">
                              {brand.description}
                            </span>
                          ) : (
                            <span className="text-[11px] text-gray-400 italic">No description</span>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Slug */}
                    <td className="py-4 px-6">
                      <span className="font-mono text-xs text-gray-600 bg-gray-100 px-2 py-0.5 rounded-md border border-gray-200">
                        {brand.slug}
                      </span>
                    </td>

                    {/* Status Toggle Badge */}
                    <td className="py-4 px-6">
                      <button
                        onClick={() => handleToggleStatus(brand)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold cursor-pointer transition-all ${
                          brand.status
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                            : 'bg-gray-100 text-gray-600 border border-gray-300 hover:bg-gray-200'
                        }`}
                        title="Click to toggle status"
                      >
                        {brand.status ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Active</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="w-3.5 h-3.5 text-gray-400" />
                            <span>Inactive</span>
                          </>
                        )}
                      </button>
                    </td>

                    {/* Created Date */}
                    <td className="py-4 px-6 text-xs text-gray-500">
                      {formatDate(brand.created_at)}
                    </td>

                    {/* Action Buttons */}
                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => {
                            setBrandToEdit(brand);
                            setIsModalOpen(true);
                          }}
                          className="p-2 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                          title="Edit Brand"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setBrandToDelete(brand)}
                          className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete Brand"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Brand Modal */}
      <BrandModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setBrandToEdit(null);
        }}
        brandToEdit={brandToEdit}
        onSuccess={fetchBrands}
      />

      {/* Delete Confirmation Modal */}
      {brandToDelete && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 max-w-md w-full p-6 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center gap-3 text-red-600 mb-4">
              <div className="w-10 h-10 rounded-xl bg-red-50 border border-red-100 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-gray-900">Delete Brand</h3>
                <p className="text-xs text-gray-500">This action cannot be undone</p>
              </div>
            </div>

            <p className="text-xs text-gray-600 leading-relaxed mb-6">
              Are you sure you want to delete <strong className="text-gray-900 font-bold">{brandToDelete.name}</strong>?
              Its logo will be removed from Supabase storage. If any tyres reference this brand, the database will prevent deletion.
            </p>

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setBrandToDelete(null)}
                className="px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-gray-600 hover:text-gray-900 bg-gray-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={confirmDelete}
                className="px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white bg-red-600 hover:bg-red-700 rounded-xl shadow-lg transition-all flex items-center gap-2"
              >
                {deleting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Confirm Delete</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

