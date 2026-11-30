import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Product, Brand, VehicleType } from '../types';
import { supabase } from '../lib/supabase';
import { deleteMultipleStorageFiles } from '../lib/storage';
import { formatCurrency, formatDate } from '../lib/utils';
import { useToast } from '../context/ToastContext';
import { ProductModal } from '../components/ProductModal';
import { POPULAR_VEHICLE_DATABASE } from '../data/vehicleModels';
import {
  Disc3,
  Plus,
  Search,
  Filter,
  ArrowUpDown,
  Edit,
  Trash2,
  CheckCircle2,
  XCircle,
  Loader2,
  AlertTriangle,
  Image as ImageIcon,
  Layers,
  RefreshCw,
  Boxes,
  ArrowUp,
  ArrowDown,
  Car,
  Flame,
  Star,
  Sparkles,
  BadgePercent,
  Palette,
} from 'lucide-react';

export const Products: React.FC = () => {
  const { success, error, info } = useToast();

  const [products, setProducts] = useState<(Product & { brand?: Brand })[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBrand, setSelectedBrand] = useState<string>('ALL');
  const [selectedCarBrand, setSelectedCarBrand] = useState<string>('ALL');
  const [selectedTyreSize, setSelectedTyreSize] = useState<string>('ALL');
  const [selectedShowcase, setSelectedShowcase] = useState<string>('ALL');
  const [selectedVehicleType, setSelectedVehicleType] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<string>('created_at_desc');

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [productToEdit, setProductToEdit] = useState<Product | null>(null);

  // Delete confirmation
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Fetch Brands and Products in parallel from Supabase
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [brandsRes, productsRes] = await Promise.all([
        supabase.from('brands').select('*').order('name', { ascending: true }),
        supabase
          .from('products')
          .select('*, brand:brands(*)')
          .order('created_at', { ascending: false }),
      ]);

      if (brandsRes.error) throw brandsRes.error;
      if (productsRes.error) throw productsRes.error;

      setBrands(brandsRes.data || []);
      setProducts(productsRes.data || []);
    } catch (err: any) {
      error('Failed to Load Products', err.message);
    } finally {
      setLoading(false);
    }
  }, [error]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Unique tyre sizes present in the catalogue
  const availableTyreSizes = useMemo(() => {
    const sizeSet = new Set<string>();
    products.forEach((p) => {
      if (p.tyre_size) {
        sizeSet.add(p.tyre_size.trim());
      }
    });
    return Array.from(sizeSet).sort();
  }, [products]);

  // Toggle active/inactive status directly
  const handleToggleStatus = async (product: Product) => {
    try {
      const newStatus = !product.status;
      const { error: updateError } = await supabase
        .from('products')
        .update({ status: newStatus })
        .eq('id', product.id);

      if (updateError) throw updateError;

      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? { ...p, status: newStatus } : p))
      );

      info(
        'Product Status Updated',
        `"${product.name}" is now ${newStatus ? 'Active' : 'Inactive'}.`
      );
    } catch (err: any) {
      error('Status Update Failed', err.message);
    }
  };

  // Toggle Best Seller status directly from the table
  const handleToggleBestSeller = async (product: Product, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const newBestSeller = !product.is_best_seller;
      const { error: updateError } = await supabase
        .from('products')
        .update({ is_best_seller: newBestSeller })
        .eq('id', product.id);

      if (updateError) {
        if (updateError.code === '42703') {
          throw new Error(
            'Column "is_best_seller" missing. Run "supabase/add-merchandising-toggles.sql" in Supabase SQL editor.'
          );
        }
        throw updateError;
      }

      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? { ...p, is_best_seller: newBestSeller } : p))
      );

      success(
        'Best Seller Updated',
        `"${product.name}" is ${newBestSeller ? 'now marked as Best Seller 🔥' : 'removed from Best Sellers'}.`
      );
    } catch (err: any) {
      error('Update Failed', err.message);
    }
  };

  // Delete product
  const confirmDelete = async () => {
    if (!productToDelete) return;
    setDeleting(true);

    try {
      // 1. Delete product row from database
      const { error: deleteError } = await supabase
        .from('products')
        .delete()
        .eq('id', productToDelete.id);

      if (deleteError) throw deleteError;

      // 2. Delete all stored product images from Supabase Storage
      const images = Array.isArray(productToDelete.images) ? productToDelete.images : [];
      if (images.length > 0) {
        await deleteMultipleStorageFiles(images, 'product-images');
      }

      success('Product Deleted', `"${productToDelete.name}" was successfully removed.`);
      setProducts((prev) => prev.filter((p) => p.id !== productToDelete.id));
      setProductToDelete(null);
    } catch (err: any) {
      error('Delete Failed', err.message);
    } finally {
      setDeleting(false);
    }
  };

  // Filtered and Sorted products
  const filteredAndSortedProducts = useMemo(() => {
    let result = products.filter((p) => {
      // Search filter
      const q = searchQuery.toLowerCase();
      const compatibleMatch =
        Array.isArray(p.compatible_vehicles) &&
        p.compatible_vehicles.some((v) => v.toLowerCase().includes(q));

      const matchesSearch =
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        (p.tyre_size && p.tyre_size.toLowerCase().includes(q)) ||
        (p.brand?.name && p.brand.name.toLowerCase().includes(q)) ||
        compatibleMatch;

      if (!matchesSearch) return false;

      // Tyre Brand filter
      if (selectedBrand !== 'ALL' && p.brand_id !== selectedBrand) {
        return false;
      }

      // Car / Vehicle Brand compatibility filter
      if (selectedCarBrand !== 'ALL') {
        const matchesCar =
          Array.isArray(p.compatible_vehicles) &&
          p.compatible_vehicles.some((cv) =>
            cv.toLowerCase().startsWith(selectedCarBrand.toLowerCase())
          );
        if (!matchesCar) return false;
      }

      // Tyre Size filter
      if (selectedTyreSize !== 'ALL' && p.tyre_size !== selectedTyreSize) {
        return false;
      }

      // Showcase / Tag filter
      if (selectedShowcase === 'BEST_SELLER' && !p.is_best_seller) return false;
      if (selectedShowcase === 'FEATURED' && !p.is_featured) return false;
      if (selectedShowcase === 'NEW_ARRIVAL' && !p.is_new_arrival) return false;
      if (selectedShowcase === 'ON_SALE' && !p.is_on_sale) return false;

      // Vehicle Type category filter
      if (selectedVehicleType !== 'ALL' && p.vehicle_type !== selectedVehicleType) {
        return false;
      }

      // Status filter
      if (selectedStatus === 'ACTIVE' && !p.status) return false;
      if (selectedStatus === 'INACTIVE' && p.status) return false;

      return true;
    });

    // Sorting
    result.sort((a, b) => {
      switch (sortBy) {
        case 'price_asc':
          return a.selling_price - b.selling_price;
        case 'price_desc':
          return b.selling_price - a.selling_price;
        case 'created_at_asc':
          return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        case 'created_at_desc':
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        case 'name_asc':
          return a.name.localeCompare(b.name);
        case 'stock_asc':
          return a.stock_quantity - b.stock_quantity;
        case 'stock_desc':
          return b.stock_quantity - a.stock_quantity;
        default:
          return 0;
      }
    });

    return result;
  }, [
    products,
    searchQuery,
    selectedBrand,
    selectedCarBrand,
    selectedTyreSize,
    selectedShowcase,
    selectedVehicleType,
    selectedStatus,
    sortBy,
  ]);

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight flex items-center gap-2.5">
            <Disc3 className="w-7 h-7 text-gray-800" />
            <span>Product Management</span>
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Manage tyre catalogue, car models compatibility, best sellers, technical specifications, and galleries.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            to="/card-designs?tab=product"
            className="flex items-center gap-1.5 px-3.5 py-2.5 bg-white border border-slate-200 hover:border-red-300 hover:text-red-600 text-slate-700 text-xs font-bold rounded-xl transition-all shadow-sm"
            title="Design and customize product cards, badges, and layout"
          >
            <Palette className="w-4 h-4 text-red-600" />
            <span className="hidden sm:inline">Customize Card</span>
          </Link>

          <button
            onClick={fetchData}
            className="p-2.5 bg-white border border-gray-200 hover:bg-gray-50 text-gray-600 rounded-xl transition-colors shadow-sm cursor-pointer"
            title="Refresh Products"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={() => {
              setProductToEdit(null);
              setIsModalOpen(true);
            }}
            className="flex items-center gap-2 px-4 py-2.5 bg-gray-900 hover:bg-black text-white text-xs font-bold uppercase tracking-wider rounded-xl shadow-lg transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Tyre Product</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-gray-200/80 shadow-sm space-y-3.5">
        <div className="flex flex-col md:flex-row items-center gap-3">
          {/* Search Input */}
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by tyre name, SKU, size (e.g. 205/55 R16), car model (e.g. Creta, i20), or brand..."
              className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-900 placeholder-gray-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gray-900 transition-all font-medium"
            />
          </div>

          {/* Quick Clear */}
          {(searchQuery ||
            selectedBrand !== 'ALL' ||
            selectedCarBrand !== 'ALL' ||
            selectedTyreSize !== 'ALL' ||
            selectedShowcase !== 'ALL' ||
            selectedVehicleType !== 'ALL' ||
            selectedStatus !== 'ALL') && (
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedBrand('ALL');
                setSelectedCarBrand('ALL');
                setSelectedTyreSize('ALL');
                setSelectedShowcase('ALL');
                setSelectedVehicleType('ALL');
                setSelectedStatus('ALL');
              }}
              className="text-xs text-gray-500 hover:text-red-600 font-bold px-2 py-1 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>

        {/* Filter dropdowns */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-2.5 pt-2 border-t border-gray-100 text-xs">
          {/* Tyre Brand Filter */}
          <div>
            <label className="block text-[10px] font-extrabold uppercase tracking-wider text-gray-500 mb-1">
              Tyre Manufacturer
            </label>
            <select
              value={selectedBrand}
              onChange={(e) => setSelectedBrand(e.target.value)}
              className="w-full px-2 py-1.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gray-900 font-medium"
            >
              <option value="ALL">All Tyre Brands ({brands.length})</option>
              {brands.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          {/* Compatible Car Brand Filter */}
          <div>
            <label className="block text-[10px] font-extrabold uppercase tracking-wider text-gray-500 mb-1">
              Car / Vehicle Make
            </label>
            <select
              value={selectedCarBrand}
              onChange={(e) => setSelectedCarBrand(e.target.value)}
              className="w-full px-2 py-1.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gray-900 font-medium"
            >
              <option value="ALL">All Car Makes</option>
              {POPULAR_VEHICLE_DATABASE.map((item) => (
                <option key={item.make} value={item.make}>
                  {item.make}
                </option>
              ))}
            </select>
          </div>

          {/* Tyre Size Filter */}
          <div>
            <label className="block text-[10px] font-extrabold uppercase tracking-wider text-gray-500 mb-1">
              Tyre Size
            </label>
            <select
              value={selectedTyreSize}
              onChange={(e) => setSelectedTyreSize(e.target.value)}
              className="w-full px-2 py-1.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gray-900 font-bold"
            >
              <option value="ALL">All Tyre Sizes</option>
              {availableTyreSizes.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </div>

          {/* Showcase / Merchandising Filter */}
          <div>
            <label className="block text-[10px] font-extrabold uppercase tracking-wider text-gray-500 mb-1">
              Showcase Tag
            </label>
            <select
              value={selectedShowcase}
              onChange={(e) => setSelectedShowcase(e.target.value)}
              className="w-full px-2 py-1.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold text-gray-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gray-900"
            >
              <option value="ALL">All Showcase Tags</option>
              <option value="BEST_SELLER">🔥 Best Sellers Only</option>
              <option value="FEATURED">⭐ Featured Only</option>
              <option value="NEW_ARRIVAL">🚀 New Launches</option>
              <option value="ON_SALE">🏷️ Special Deals</option>
            </select>
          </div>

          {/* Vehicle Category Filter */}
          <div>
            <label className="block text-[10px] font-extrabold uppercase tracking-wider text-gray-500 mb-1">
              Category
            </label>
            <select
              value={selectedVehicleType}
              onChange={(e) => setSelectedVehicleType(e.target.value)}
              className="w-full px-2 py-1.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gray-900 font-medium"
            >
              <option value="ALL">All Categories</option>
              <option value="Car">Car</option>
              <option value="SUV">SUV</option>
              <option value="Bike">Bike</option>
              <option value="Truck">Truck</option>
              <option value="Other">Other</option>
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <label className="block text-[10px] font-extrabold uppercase tracking-wider text-gray-500 mb-1">
              Status
            </label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full px-2 py-1.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gray-900 font-medium"
            >
              <option value="ALL">All Status</option>
              <option value="ACTIVE">Active Only</option>
              <option value="INACTIVE">Inactive Only</option>
            </select>
          </div>

          {/* Sort By */}
          <div>
            <label className="block text-[10px] font-extrabold uppercase tracking-wider text-gray-500 mb-1">
              Sort By
            </label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full px-2 py-1.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gray-900 font-medium"
            >
              <option value="created_at_desc">Date: Newest First</option>
              <option value="created_at_asc">Date: Oldest First</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="stock_desc">Stock: High to Low</option>
              <option value="stock_asc">Stock: Low to High</option>
              <option value="name_asc">Name: A to Z</option>
            </select>
          </div>
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-2xl border border-gray-200/80 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center text-gray-400">
            <Loader2 className="w-8 h-8 animate-spin text-gray-800 mb-3" />
            <span className="text-xs font-semibold tracking-wider uppercase text-gray-500">
              Loading Products from Supabase...
            </span>
          </div>
        ) : filteredAndSortedProducts.length === 0 ? (
          <div className="py-20 px-4 text-center">
            <div className="w-14 h-14 rounded-2xl bg-gray-100 flex items-center justify-center mx-auto mb-3 text-gray-400">
              <Boxes className="w-7 h-7" />
            </div>
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider">
              No Products Found
            </h3>
            <p className="text-xs text-gray-500 max-w-sm mx-auto mt-1 mb-5">
              {searchQuery ||
              selectedBrand !== 'ALL' ||
              selectedCarBrand !== 'ALL' ||
              selectedTyreSize !== 'ALL' ||
              selectedShowcase !== 'ALL' ||
              selectedVehicleType !== 'ALL' ||
              selectedStatus !== 'ALL'
                ? 'No products matched your active filters and search query.'
                : 'No tyre products registered in your Supabase database yet.'}
            </p>
            {brands.length === 0 ? (
              <p className="text-xs font-semibold text-red-600">
                You must add at least one Brand first before creating products.
              </p>
            ) : (
              <button
                onClick={() => {
                  setProductToEdit(null);
                  setIsModalOpen(true);
                }}
                className="inline-flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-black transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add First Product</span>
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50/80 border-b border-gray-200 text-[11px] font-extrabold uppercase tracking-wider text-gray-600">
                  <th className="py-3.5 px-6">Product, SKU & Badges</th>
                  <th className="py-3.5 px-6">Tyre Brand</th>
                  <th className="py-3.5 px-6">Tyre Size & Dimensions</th>
                  <th className="py-3.5 px-6">Car / Vehicle Compatibility</th>
                  <th className="py-3.5 px-6">Pricing</th>
                  <th className="py-3.5 px-6">Stock</th>
                  <th className="py-3.5 px-6">Status</th>
                  <th className="py-3.5 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {filteredAndSortedProducts.map((product) => {
                  const images = Array.isArray(product.images) ? product.images : [];
                  const primaryImage = images.length > 0 ? images[0] : null;
                  const compatibleVehicles = Array.isArray(product.compatible_vehicles)
                    ? product.compatible_vehicles
                    : [];

                  return (
                    <tr key={product.id} className="hover:bg-gray-50/60 transition-colors group">
                      {/* Product Name, SKU & Homepage Showcase Badges */}
                      <td className="py-3 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-11 h-11 rounded-lg bg-white border border-gray-200 flex items-center justify-center p-1 shadow-xs overflow-hidden shrink-0 relative">
                            {primaryImage ? (
                              <img
                                src={primaryImage}
                                alt={product.name}
                                className="max-h-full max-w-full object-contain"
                              />
                            ) : (
                              <ImageIcon className="w-4 h-4 text-gray-300" />
                            )}
                            {images.length > 1 && (
                              <span className="absolute bottom-0 right-0 bg-gray-900 text-[8px] text-white font-bold px-1 rounded-tl">
                                +{images.length - 1}
                              </span>
                            )}
                          </div>
                          <div className="min-w-0">
                            <span className="font-bold text-gray-900 block truncate group-hover:text-red-600 transition-colors text-xs">
                              {product.name}
                            </span>
                            <span className="font-mono text-[10px] text-gray-500 uppercase tracking-wider block">
                              SKU: {product.sku}
                            </span>

                            {/* Homepage Merchandising Badges with 1-click Best Seller Toggle */}
                            <div className="flex flex-wrap items-center gap-1 mt-1">
                              {/* Best Seller Pill Toggle - Compact & Single-line */}
                              <button
                                type="button"
                                onClick={(e) => handleToggleBestSeller(product, e)}
                                className={`inline-flex items-center gap-1 text-[9px] font-bold px-1.5 py-0.5 rounded-full whitespace-nowrap shrink-0 transition-all cursor-pointer leading-tight ${
                                  product.is_best_seller
                                    ? 'bg-amber-100 text-amber-900 border border-amber-300 shadow-2xs hover:bg-amber-200'
                                    : 'bg-gray-100 text-gray-500 hover:text-gray-800 hover:bg-gray-200 border border-gray-200'
                                }`}
                                title={
                                  product.is_best_seller
                                    ? 'Click to remove from Best Sellers'
                                    : 'Click to mark as Best Seller on homepage'
                                }
                              >
                                <Flame
                                  className={`w-2.5 h-2.5 shrink-0 ${
                                    product.is_best_seller
                                      ? 'text-amber-600 fill-amber-500'
                                      : 'text-gray-400'
                                  }`}
                                />
                                <span className="whitespace-nowrap">{product.is_best_seller ? 'Best Seller' : '+ Best Seller'}</span>
                              </button>

                              {product.is_featured && (
                                <span className="inline-flex items-center gap-0.5 text-[9px] font-bold px-1.5 py-0.5 rounded-full whitespace-nowrap shrink-0 leading-tight bg-blue-50 text-blue-700 border border-blue-200">
                                  <Star className="w-2 h-2 text-blue-500 fill-blue-500 shrink-0" />
                                  <span>Featured</span>
                                </span>
                              )}

                              {product.is_new_arrival && (
                                <span className="inline-flex items-center gap-0.5 text-[9px] font-bold px-1.5 py-0.5 rounded-full whitespace-nowrap shrink-0 leading-tight bg-purple-50 text-purple-700 border border-purple-200">
                                  <Sparkles className="w-2 h-2 text-purple-500 shrink-0" />
                                  <span>New</span>
                                </span>
                              )}

                              {product.is_on_sale && (
                                <span className="inline-flex items-center gap-0.5 text-[9px] font-bold px-1.5 py-0.5 rounded-full whitespace-nowrap shrink-0 leading-tight bg-rose-50 text-rose-700 border border-rose-200">
                                  <BadgePercent className="w-2 h-2 text-rose-500 shrink-0" />
                                  <span>Sale</span>
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Brand */}
                      <td className="py-3 px-6">
                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-gray-100 text-gray-800 text-xs font-semibold whitespace-nowrap">
                          {product.brand?.name || 'Unknown'}
                        </span>
                      </td>

                      {/* Specifications */}
                      <td className="py-3 px-6">
                        <div>
                          <span className="font-bold text-gray-900 text-xs block font-mono">
                            {product.tyre_size ||
                              `${product.width}/${product.aspect_ratio} R${product.rim_diameter}`}
                          </span>
                          <span className="text-[10px] text-gray-500 font-medium">
                            {product.tyre_type} &bull; {product.vehicle_type}
                          </span>
                        </div>
                      </td>

                      {/* Car / Vehicle Compatibility - Small & Compact Badges */}
                      <td className="py-3 px-6 max-w-[240px]">
                        {compatibleVehicles.length > 0 ? (
                          <div className="flex flex-wrap items-center gap-1">
                            {compatibleVehicles.slice(0, 2).map((v) => (
                              <span
                                key={v}
                                className="inline-flex items-center gap-1 text-[9px] font-medium bg-red-50 text-red-700 border border-red-200/70 px-1.5 py-0.5 rounded whitespace-nowrap shrink-0 leading-tight"
                                title={v}
                              >
                                <Car className="w-2 h-2 text-red-500 shrink-0" />
                                <span className="truncate max-w-[130px]">{v}</span>
                              </span>
                            ))}
                            {compatibleVehicles.length > 2 && (
                              <span
                                className="inline-flex items-center text-[9px] font-bold text-gray-600 bg-gray-100 px-1.5 py-0.5 rounded cursor-help border border-gray-200 whitespace-nowrap shrink-0 leading-tight"
                                title={compatibleVehicles.join(', ')}
                              >
                                +{compatibleVehicles.length - 2} more
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-[10px] text-gray-400 italic">Universal fit</span>
                        )}
                      </td>

                      {/* Pricing */}
                      <td className="py-3 px-6">
                        <div>
                          <span className="font-extrabold text-emerald-700 text-sm block">
                            {formatCurrency(product.selling_price)}
                          </span>
                          <span className="text-[10px] text-gray-400 line-through">
                            MRP: {formatCurrency(product.mrp)}
                          </span>
                        </div>
                      </td>

                      {/* Stock */}
                      <td className="py-3 px-6">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`w-2 h-2 rounded-full ${
                              product.stock_quantity > 10
                                ? 'bg-emerald-500'
                                : product.stock_quantity > 0
                                ? 'bg-amber-500'
                                : 'bg-red-500'
                            }`}
                          />
                          <span
                            className={`text-xs font-bold ${
                              product.stock_quantity === 0
                                ? 'text-red-600'
                                : product.stock_quantity <= 10
                                ? 'text-amber-700'
                                : 'text-gray-800'
                            }`}
                          >
                            {product.stock_quantity} units
                          </span>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="py-3 px-6">
                        <button
                          onClick={() => handleToggleStatus(product)}
                          className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-semibold cursor-pointer transition-all ${
                            product.status
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                              : 'bg-gray-100 text-gray-600 border border-gray-300 hover:bg-gray-200'
                          }`}
                          title="Click to toggle status"
                        >
                          {product.status ? (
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

                      {/* Actions */}
                      <td className="py-3 px-6 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => {
                              setProductToEdit(product);
                              setIsModalOpen(true);
                            }}
                            className="p-2 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
                            title="Edit Product"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setProductToDelete(product)}
                            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                            title="Delete Product"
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

      {/* Add / Edit Product Modal */}
      <ProductModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setProductToEdit(null);
        }}
        productToEdit={productToEdit}
        brands={brands}
        onSuccess={fetchData}
      />

      {/* Delete Confirmation Modal */}
      {productToDelete && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 max-w-md w-full p-6 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center gap-3 text-red-600 mb-4">
              <div className="w-10 h-10 rounded-xl bg-red-50 border border-red-100 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-gray-900">Delete Product</h3>
                <p className="text-xs text-gray-500">This action cannot be undone</p>
              </div>
            </div>

            <p className="text-xs text-gray-600 leading-relaxed mb-6">
              Are you sure you want to delete <strong className="text-gray-900 font-bold">{productToDelete.name}</strong> (SKU: {productToDelete.sku})?
              All associated gallery images will also be purged from Supabase Storage.
            </p>

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setProductToDelete(null)}
                className="px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-gray-600 hover:text-gray-900 bg-gray-100 rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={confirmDelete}
                className="px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white bg-red-600 hover:bg-red-700 rounded-xl shadow-lg transition-all flex items-center gap-2 cursor-pointer"
              >
                {deleting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Purging...</span>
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
