import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Brand, Product } from '../types';
import { supabase } from '../lib/supabase';
import { formatCurrency, formatDate } from '../lib/utils';
import { useToast } from '../context/ToastContext';
import {
  Layers,
  Disc3,
  Plus,
  ArrowRight,
  TrendingUp,
  Image as ImageIcon,
  CheckCircle2,
  XCircle,
  Loader2,
  RefreshCw,
  Box,
  Building2,
  ShieldCheck,
} from 'lucide-react';

export const Dashboard: React.FC = () => {
  const { error } = useToast();
  const [totalBrands, setTotalBrands] = useState<number>(0);
  const [totalProducts, setTotalProducts] = useState<number>(0);
  const [recentBrands, setRecentBrands] = useState<Brand[]>([]);
  const [recentProducts, setRecentProducts] = useState<(Product & { brand?: Brand })[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    try {
      // 1. Fetch live count of brands
      const brandsCountRes = await supabase
        .from('brands')
        .select('*', { count: 'exact', head: true });

      // 2. Fetch live count of products
      const productsCountRes = await supabase
        .from('products')
        .select('*', { count: 'exact', head: true });

      // 3. Fetch 5 recently added brands
      const recentBrandsRes = await supabase
        .from('brands')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(5);

      // 4. Fetch 5 recently added products with brand join
      const recentProductsRes = await supabase
        .from('products')
        .select('*, brand:brands(*)')
        .order('created_at', { ascending: false })
        .limit(5);

      if (brandsCountRes.error) throw brandsCountRes.error;
      if (productsCountRes.error) throw productsCountRes.error;
      if (recentBrandsRes.error) throw recentBrandsRes.error;
      if (recentProductsRes.error) throw recentProductsRes.error;

      setTotalBrands(brandsCountRes.count ?? 0);
      setTotalProducts(productsCountRes.count ?? 0);
      setRecentBrands(recentBrandsRes.data || []);
      setRecentProducts(recentProductsRes.data || []);
    } catch (err: any) {
      error('Dashboard Load Error', err.message);
    } finally {
      setLoading(false);
    }
  }, [error]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="bg-white rounded-2xl p-6 sm:p-8 text-slate-900 border border-slate-200 shadow-sm relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-gradient-to-l from-red-600/5 to-transparent pointer-events-none" />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-white border border-slate-200 p-1.5 flex items-center justify-center shadow-sm shrink-0">
              <img src="/logo.jpg" alt="Vishnu Enterprises" className="w-full h-full object-contain" />
            </div>
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-red-600 mb-1">
                <ShieldCheck className="w-4 h-4" />
                <span>Vishnu Enterprises Control Center</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
                Tyre Administration Overview
              </h1>
              <p className="text-xs text-slate-500 mt-1 max-w-xl">
                Live statistics and catalog monitoring directly synced with your Supabase PostgreSQL database and image storage buckets.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              onClick={fetchDashboardData}
              className="p-2.5 bg-slate-50 hover:bg-slate-100 text-slate-600 hover:text-slate-900 rounded-xl border border-slate-200 transition-colors shadow-sm"
              title="Refresh Live Data"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <Link
              to="/brands"
              className="px-3.5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold uppercase tracking-wider rounded-xl border border-slate-200 transition-colors"
            >
              Manage Brands
            </Link>
            <Link
              to="/products"
              className="px-3.5 py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold uppercase tracking-wider rounded-xl shadow-md shadow-red-600/20 transition-colors"
            >
              Manage Products
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Statistic Cards (Strictly required: Total Brands & Total Products) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {/* Total Brands Card */}
        <div className="bg-white p-6 rounded-2xl border border-gray-200/80 shadow-sm relative overflow-hidden group hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-gray-500">
                Total Brands
              </p>
              <div className="mt-2 flex items-baseline gap-2">
                {loading ? (
                  <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
                ) : (
                  <span className="text-4xl font-black text-gray-900 tracking-tight">
                    {totalBrands}
                  </span>
                )}
                <span className="text-xs font-semibold text-gray-400">manufacturers</span>
              </div>
            </div>

            <div className="w-14 h-14 rounded-2xl bg-gray-900 text-white flex items-center justify-center shadow-lg shadow-gray-900/10 group-hover:scale-105 transition-transform">
              <Layers className="w-7 h-7 text-white" />
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-between text-xs">
            <span className="text-gray-500">Registered in PostgreSQL</span>
            <Link
              to="/brands"
              className="font-bold text-gray-900 hover:text-red-600 inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-all"
            >
              <span>View all brands</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Total Products Card */}
        <div className="bg-white p-6 rounded-2xl border border-gray-200/80 shadow-sm relative overflow-hidden group hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-gray-500">
                Total Products
              </p>
              <div className="mt-2 flex items-baseline gap-2">
                {loading ? (
                  <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
                ) : (
                  <span className="text-4xl font-black text-gray-900 tracking-tight">
                    {totalProducts}
                  </span>
                )}
                <span className="text-xs font-semibold text-gray-400">tyre models</span>
              </div>
            </div>

            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-red-600 to-rose-600 text-white flex items-center justify-center shadow-lg shadow-red-600/20 group-hover:scale-105 transition-transform">
              <Disc3 className="w-7 h-7 text-white" />
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-between text-xs">
            <span className="text-gray-500">Active catalogue items</span>
            <Link
              to="/products"
              className="font-bold text-gray-900 hover:text-red-600 inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-all"
            >
              <span>View all products</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Tables: Recently Added Brands & Recently Added Products */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recently Added Brands */}
        <div className="bg-white rounded-2xl border border-gray-200/80 shadow-sm overflow-hidden flex flex-col">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
            <div className="flex items-center gap-2.5">
              <div className="w-2 h-2 rounded-full bg-red-600" />
              <h2 className="text-sm font-black uppercase tracking-wider text-gray-900">
                Recently Added Brands
              </h2>
            </div>
            <Link
              to="/brands"
              className="text-xs font-bold text-gray-600 hover:text-red-600 transition-colors flex items-center gap-1"
            >
              <span>Manage</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="p-4 flex-1">
            {loading ? (
              <div className="py-12 flex flex-col items-center justify-center text-gray-400">
                <Loader2 className="w-6 h-6 animate-spin text-gray-600 mb-2" />
                <span className="text-xs">Fetching brands...</span>
              </div>
            ) : recentBrands.length === 0 ? (
              <div className="py-12 text-center text-gray-400">
                <Building2 className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                <p className="text-xs font-semibold text-gray-600">No brands created yet</p>
                <Link
                  to="/brands"
                  className="mt-3 inline-flex items-center gap-1 px-3 py-1.5 bg-gray-900 text-white rounded-lg text-xs font-bold uppercase tracking-wider hover:bg-black transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add First Brand</span>
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {recentBrands.map((brand) => (
                  <div
                    key={brand.id}
                    className="py-3 px-2 flex items-center justify-between hover:bg-gray-50 rounded-xl transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-lg bg-white border border-gray-200 flex items-center justify-center p-1 shrink-0 overflow-hidden shadow-sm">
                        {brand.logo_url ? (
                          <img
                            src={brand.logo_url}
                            alt={brand.name}
                            className="max-h-full max-w-full object-contain"
                          />
                        ) : (
                          <ImageIcon className="w-4 h-4 text-gray-300" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <span className="text-xs font-bold text-gray-900 truncate block">
                          {brand.name}
                        </span>
                        <span className="text-[11px] text-gray-400 font-mono">
                          {brand.slug}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 text-right shrink-0">
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                          brand.status
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-gray-100 text-gray-500'
                        }`}
                      >
                        {brand.status ? (
                          <>
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            <span>Active</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="w-3 h-3 text-gray-400" />
                            <span>Inactive</span>
                          </>
                        )}
                      </span>
                      <span className="text-[11px] text-gray-400 hidden sm:block">
                        {formatDate(brand.created_at)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Recently Added Products */}
        <div className="bg-white rounded-2xl border border-gray-200/80 shadow-sm overflow-hidden flex flex-col">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
            <div className="flex items-center gap-2.5">
              <div className="w-2 h-2 rounded-full bg-red-600" />
              <h2 className="text-sm font-black uppercase tracking-wider text-gray-900">
                Recently Added Products
              </h2>
            </div>
            <Link
              to="/products"
              className="text-xs font-bold text-gray-600 hover:text-red-600 transition-colors flex items-center gap-1"
            >
              <span>Manage</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="p-4 flex-1">
            {loading ? (
              <div className="py-12 flex flex-col items-center justify-center text-gray-400">
                <Loader2 className="w-6 h-6 animate-spin text-gray-600 mb-2" />
                <span className="text-xs">Fetching products...</span>
              </div>
            ) : recentProducts.length === 0 ? (
              <div className="py-12 text-center text-gray-400">
                <Box className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                <p className="text-xs font-semibold text-gray-600">No products added yet</p>
                <Link
                  to="/products"
                  className="mt-3 inline-flex items-center gap-1 px-3 py-1.5 bg-gray-900 text-white rounded-lg text-xs font-bold uppercase tracking-wider hover:bg-black transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add First Product</span>
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {recentProducts.map((product) => {
                  const imgs = Array.isArray(product.images) ? product.images : [];
                  const primaryImg = imgs.length > 0 ? imgs[0] : null;

                  return (
                    <div
                      key={product.id}
                      className="py-3 px-2 flex items-center justify-between hover:bg-gray-50 rounded-xl transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-lg bg-white border border-gray-200 flex items-center justify-center p-1 shrink-0 overflow-hidden shadow-sm">
                          {primaryImg ? (
                            <img
                              src={primaryImg}
                              alt={product.name}
                              className="max-h-full max-w-full object-contain"
                            />
                          ) : (
                            <ImageIcon className="w-4 h-4 text-gray-300" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <span className="text-xs font-bold text-gray-900 truncate block">
                            {product.name}
                          </span>
                          <span className="text-[11px] text-gray-500 font-medium flex items-center gap-1.5">
                            <span className="text-gray-700 font-bold">{product.brand?.name}</span>
                            <span>&bull;</span>
                            <span>{product.tyre_size}</span>
                          </span>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="text-xs font-black text-emerald-700 block">
                          {formatCurrency(product.selling_price)}
                        </span>
                        <span className="text-[11px] text-gray-400">
                          Stock: {product.stock_quantity}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

