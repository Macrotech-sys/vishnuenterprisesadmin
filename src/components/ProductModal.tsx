import React, { useState, useEffect, useRef } from 'react';
import { Product, Brand, TyreType, VehicleType } from '../types';
import { supabase } from '../lib/supabase';
import { uploadProductImages, deleteMultipleStorageFiles, validateImageFile } from '../lib/storage';
import { slugify } from '../lib/utils';
import { useToast } from '../context/ToastContext';
import { POPULAR_VEHICLE_DATABASE } from '../data/vehicleModels';
import {
  STANDARD_WIDTHS,
  STANDARD_ASPECT_RATIOS,
  STANDARD_RIMS,
} from '../data/tyreSizes';
import {
  X,
  Upload,
  Loader2,
  Image as ImageIcon,
  AlertCircle,
  Plus,
  Trash2,
  Tag,
  DollarSign,
  Package,
  Car,
  Check,
  CheckCheck,
  Sparkles,
  Flame,
  Star,
  BadgePercent,
  Search,
  Minus,
  Eye,
  EyeOff,
} from 'lucide-react';

interface ProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  productToEdit?: Product | null;
  brands: Brand[];
  onSuccess: () => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({
  isOpen,
  onClose,
  productToEdit,
  brands,
  onSuccess,
}) => {
  const { success, error } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form states
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [brandId, setBrandId] = useState('');
  const [sku, setSku] = useState('');
  const [description, setDescription] = useState('');

  // Tyre specs
  const [width, setWidth] = useState('');
  const [aspectRatio, setAspectRatio] = useState('');
  const [rimDiameter, setRimDiameter] = useState('');
  const [tyreSize, setTyreSize] = useState('');
  const [tyreType, setTyreType] = useState<TyreType>('Tubeless');
  const [vehicleType, setVehicleType] = useState<VehicleType>('Car');

  // Manual custom toggles for dimensions
  const [isCustomWidth, setIsCustomWidth] = useState(false);
  const [isCustomRatio, setIsCustomRatio] = useState(false);
  const [isCustomRim, setIsCustomRim] = useState(false);

  // Compatible vehicles state (e.g. ["Hyundai - Creta", "Hyundai - i20", "Hyundai - Alcazar"])
  const [compatibleVehicles, setCompatibleVehicles] = useState<string[]>([]);
  const [activeMake, setActiveMake] = useState<string>('Hyundai');
  const [vehicleSearch, setVehicleSearch] = useState('');
  const [vehicleCategoryFilter, setVehicleCategoryFilter] = useState<'ALL' | 'Car' | 'Bike'>('ALL');
  const [customMake, setCustomMake] = useState('');
  const [customModel, setCustomModel] = useState('');

  // Merchandising & Showcase toggles
  const [isBestSeller, setIsBestSeller] = useState(false);
  const [isFeatured, setIsFeatured] = useState(false);
  const [isNewArrival, setIsNewArrival] = useState(false);
  const [isOnSale, setIsOnSale] = useState(false);

  // Pricing & Stock (Optional & Collapsible)
  const [showPricingStock, setShowPricingStock] = useState(false);
  const [mrp, setMrp] = useState<string>('');
  const [sellingPrice, setSellingPrice] = useState<string>('');
  const [stockQuantity, setStockQuantity] = useState<string>('0');
  const [status, setStatus] = useState(true);

  // Images state
  const [existingImages, setExistingImages] = useState<string[]>([]);
  const [removedImages, setRemovedImages] = useState<string[]>([]);
  const [newFiles, setNewFiles] = useState<File[]>([]);
  const [newPreviews, setNewPreviews] = useState<{ file: File; preview: string }[]>([]);

  const [saving, setSaving] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (productToEdit) {
      setName(productToEdit.name);
      setSlug(productToEdit.slug);
      setBrandId(productToEdit.brand_id);
      setSku(productToEdit.sku);
      setDescription(productToEdit.description || '');

      const initialWidth = productToEdit.width || '';
      const initialRatio = productToEdit.aspect_ratio || '';
      const cleanRim = (productToEdit.rim_diameter || '').replace(/^R/i, '');

      setWidth(initialWidth);
      setAspectRatio(initialRatio);
      setRimDiameter(cleanRim);
      setTyreSize(productToEdit.tyre_size || '');
      setTyreType(productToEdit.tyre_type || 'Tubeless');
      setVehicleType(productToEdit.vehicle_type || 'Car');

      setIsCustomWidth(initialWidth !== '' && !STANDARD_WIDTHS.includes(initialWidth));
      setIsCustomRatio(initialRatio !== '' && !STANDARD_ASPECT_RATIOS.includes(initialRatio));
      setIsCustomRim(cleanRim !== '' && !STANDARD_RIMS.includes(cleanRim));

      setIsBestSeller(Boolean(productToEdit.is_best_seller));
      setIsFeatured(Boolean(productToEdit.is_featured));
      setIsNewArrival(Boolean(productToEdit.is_new_arrival));
      setIsOnSale(Boolean(productToEdit.is_on_sale));

      setMrp(productToEdit.mrp ? productToEdit.mrp.toString() : '');
      setSellingPrice(productToEdit.selling_price ? productToEdit.selling_price.toString() : '');
      setStockQuantity(productToEdit.stock_quantity.toString());
      setShowPricingStock(Boolean(productToEdit.mrp || productToEdit.selling_price));
      setStatus(productToEdit.status);

      // Compatible vehicles
      const vehicles = Array.isArray(productToEdit.compatible_vehicles)
        ? productToEdit.compatible_vehicles
        : [];
      setCompatibleVehicles(vehicles);

      // Focus first brand that already has compatible models
      const firstMatchedMake = POPULAR_VEHICLE_DATABASE.find((item) =>
        vehicles.some((v) => v.startsWith(`${item.make} - `))
      );
      setActiveMake(firstMatchedMake ? firstMatchedMake.make : 'Hyundai');
      setVehicleSearch('');

      // Parse images safely
      const imgs = Array.isArray(productToEdit.images) ? productToEdit.images : [];
      setExistingImages(imgs);
      setRemovedImages([]);
      setNewFiles([]);
      setNewPreviews([]);
    } else {
      setName('');
      setSlug('');
      setBrandId(brands.length > 0 ? brands[0].id : '');
      setSku('');
      setDescription('');
      setWidth('');
      setAspectRatio('');
      setRimDiameter('');
      setTyreSize('');
      setTyreType('Tubeless');
      setVehicleType('Car');
      setIsCustomWidth(false);
      setIsCustomRatio(false);
      setIsCustomRim(false);
      setIsBestSeller(false);
      setIsFeatured(false);
      setIsNewArrival(false);
      setIsOnSale(false);
      setMrp('');
      setSellingPrice('');
      setStockQuantity('0');
      setShowPricingStock(false);
      setStatus(true);
      setCompatibleVehicles([]);
      setExistingImages([]);
      setRemovedImages([]);
      setNewFiles([]);
      setNewPreviews([]);
    }
    setValidationError(null);
  }, [productToEdit, isOpen, brands]);

  // Auto-compose tyre size when width, aspect ratio, rim diameter change
  const handleDimensionChange = (newWidth: string, newRatio: string, newRim: string) => {
    setWidth(newWidth);
    setAspectRatio(newRatio);
    setRimDiameter(newRim);

    if (newWidth && newRatio && newRim) {
      const formattedRim = newRim.toUpperCase().startsWith('R') ? newRim : `R${newRim}`;
      setTyreSize(`${newWidth}/${newRatio} ${formattedRim}`);
    }
  };

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setName(val);
    if (!productToEdit) {
      setSlug(slugify(val));
    }
  };

  // Toggle compatible model
  const toggleModel = (make: string, model: string) => {
    const item = `${make} - ${model}`;
    setCompatibleVehicles((prev) =>
      prev.includes(item) ? prev.filter((v) => v !== item) : [...prev, item]
    );
  };

  // Toggle all models for current make
  const toggleAllForMake = (make: string, models: string[]) => {
    const makeItems = models.map((m) => `${make} - ${m}`);
    const allSelected = makeItems.every((item) => compatibleVehicles.includes(item));

    if (allSelected) {
      // Remove all
      setCompatibleVehicles((prev) => prev.filter((v) => !makeItems.includes(v)));
    } else {
      // Add all missing
      setCompatibleVehicles((prev) => Array.from(new Set([...prev, ...makeItems])));
    }
  };

  // Add custom make and model
  const handleAddCustomVehicle = () => {
    if (!customMake.trim() || !customModel.trim()) return;
    const formatted = `${customMake.trim()} - ${customModel.trim()}`;
    if (!compatibleVehicles.includes(formatted)) {
      setCompatibleVehicles((prev) => [...prev, formatted]);
    }
    setCustomModel('');
  };

  const handleRemoveVehicle = (vehicleStr: string) => {
    setCompatibleVehicles((prev) => prev.filter((v) => v !== vehicleStr));
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    if (files.length === 0) return;

    const validNewFiles: File[] = [];
    const validPreviews: { file: File; preview: string }[] = [];

    for (const file of files) {
      const check = validateImageFile(file, false);
      if (!check.valid) {
        setValidationError(check.error || 'Invalid product image.');
        return;
      }
      validNewFiles.push(file);
      validPreviews.push({ file, preview: URL.createObjectURL(file) });
    }

    setValidationError(null);
    setNewFiles((prev) => [...prev, ...validNewFiles]);
    setNewPreviews((prev) => [...prev, ...validPreviews]);
  };

  const handleRemoveExistingImage = (url: string) => {
    setExistingImages((prev) => prev.filter((u) => u !== url));
    setRemovedImages((prev) => [...prev, url]);
  };

  const handleRemoveNewFile = (index: number) => {
    setNewFiles((prev) => prev.filter((_, i) => i !== index));
    setNewPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    // Basic Validations
    if (!name.trim()) {
      setValidationError('Product name is required.');
      return;
    }
    if (!brandId) {
      setValidationError('Please select a brand.');
      return;
    }

    const numMrp = mrp.trim() === '' ? 0 : parseFloat(mrp);
    const numSelling = sellingPrice.trim() === '' ? 0 : parseFloat(sellingPrice);
    const numStock = stockQuantity.trim() === '' ? 0 : parseInt(stockQuantity, 10);

    if (isNaN(numMrp) || numMrp < 0) {
      setValidationError('Please enter a valid MRP (maximum retail price).');
      return;
    }
    if (isNaN(numSelling) || numSelling < 0) {
      setValidationError('Please enter a valid Selling Price.');
      return;
    }
    if (numMrp > 0 && numSelling > numMrp) {
      setValidationError('Selling Price cannot exceed the Maximum Retail Price (MRP).');
      return;
    }
    if (isNaN(numStock) || numStock < 0) {
      setValidationError('Please enter a valid stock quantity (0 or greater).');
      return;
    }

    const effectiveSku = (
      sku.trim() ||
      productToEdit?.sku ||
      `${slugify(name).slice(0, 12) || 'TYRE'}-${Date.now().toString(36)}`
    ).toUpperCase();
    const finalSlug = slug.trim() || `${slugify(name)}-${slugify(effectiveSku)}`;

    setSaving(true);
    try {
      // 1. Upload any newly selected product images
      let uploadedUrls: string[] = [];
      if (newFiles.length > 0) {
        uploadedUrls = await uploadProductImages(newFiles, effectiveSku);
      }

      // Combine existing images with newly uploaded ones
      const finalImages = [...existingImages, ...uploadedUrls];

      // Clean up deleted images from storage if editing
      if (removedImages.length > 0) {
        await deleteMultipleStorageFiles(removedImages, 'product-images');
      }

      const productPayload: any = {
        name: name.trim(),
        brand_id: brandId,
        slug: finalSlug,
        sku: effectiveSku,
        description: description.trim() || null,
        images: finalImages,
        tyre_size: tyreSize.trim() || null,
        width: width.trim() || null,
        aspect_ratio: aspectRatio.trim() || null,
        rim_diameter: rimDiameter.trim() || null,
        tyre_type: tyreType,
        vehicle_type: vehicleType,
        compatible_vehicles: compatibleVehicles,
        is_best_seller: isBestSeller,
        is_featured: isFeatured,
        is_new_arrival: isNewArrival,
        is_on_sale: isOnSale,
        mrp: numMrp,
        selling_price: numSelling,
        stock_quantity: numStock,
        status,
      };

      if (productToEdit) {
        // UPDATE Product
        const { error: updateError } = await supabase
          .from('products')
          .update(productPayload)
          .eq('id', productToEdit.id);

        if (updateError) {
          if (updateError.code === '42703') {
            throw new Error(
              'Database column missing. Please run "supabase/add-merchandising-toggles.sql" in your Supabase SQL Editor.'
            );
          }
          if (updateError.code === '23505') {
            if (updateError.message.includes('sku')) {
              throw new Error(`SKU "${sku}" is already in use by another product.`);
            }
            throw new Error('A product with this name or slug already exists.');
          }
          throw updateError;
        }

        success('Product Updated', `"${name}" was updated successfully.`);
      } else {
        // INSERT Product
        const { error: insertError } = await supabase
          .from('products')
          .insert([productPayload]);

        if (insertError) {
          if (insertError.code === '42703') {
            throw new Error(
              'Database column missing. Please run "supabase/add-merchandising-toggles.sql" in your Supabase SQL Editor.'
            );
          }
          if (insertError.code === '23505') {
            if (insertError.message.includes('sku')) {
              throw new Error(`SKU "${sku}" is already in use by another product.`);
            }
            throw new Error('A product with this name or slug already exists.');
          }
          throw insertError;
        }

        success('Product Created', `"${name}" was added to product catalog.`);
      }

      onSuccess();
      onClose();
    } catch (err: any) {
      setValidationError(err.message || 'Failed to save product.');
      error('Operation Failed', err.message);
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 max-w-3xl w-full max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 text-slate-900 flex items-center justify-between shrink-0">
          <div>
            <h3 className="text-base font-bold uppercase tracking-wider text-slate-900">
              {productToEdit ? 'Edit Tyre Product' : 'Add New Tyre Product'}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {productToEdit
                ? 'Update tyre specifications, vehicle models compatibility, merchandising, and pricing'
                : 'Enter technical specifications, car models compatibility, merchandising, and pricing'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body / Scrollable Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          {validationError && (
            <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{validationError}</span>
            </div>
          )}

          {/* Section 1: Core Details */}
          <div>
            <h4 className="text-xs font-black uppercase tracking-wider text-gray-900 pb-2 border-b border-gray-200 mb-4 flex items-center gap-2">
              <Tag className="w-4 h-4 text-red-600" />
              <span>General Information</span>
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Product Name */}
              <div className="md:col-span-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                  Product Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={handleNameChange}
                  placeholder="e.g. Michelin Pilot Sport 4"
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-sm text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gray-900 transition-all font-medium"
                />
              </div>

              {/* Brand Select */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                  Tyre Brand <span className="text-red-500">*</span>
                </label>
                <select
                  required
                  value={brandId}
                  onChange={(e) => setBrandId(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-sm text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gray-900 transition-all font-medium"
                >
                  <option value="" disabled>
                    -- Select Tyre Brand --
                  </option>
                  {brands.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name} {!b.status ? '(Inactive)' : ''}
                    </option>
                  ))}
                </select>
                {brands.length === 0 && (
                  <p className="text-[11px] text-red-500 mt-1">
                    No brands available. Please create a brand first in Brand Management.
                  </p>
                )}
              </div>

              {/* Slug */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                  Slug (Auto-generated or custom)
                </label>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(slugify(e.target.value))}
                  placeholder="e.g. michelin-pilot-sport-4"
                  className="w-full px-3.5 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs text-gray-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gray-900 transition-all font-mono"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Technical Tyre Specifications with Dropdowns */}
          <div>
            <h4 className="text-xs font-black uppercase tracking-wider text-gray-900 pb-2 border-b border-gray-200 mb-4 flex items-center gap-2">
              <Package className="w-4 h-4 text-red-600" />
              <span>Tyre Size Dimensions & Dropdown Selectors</span>
            </h4>

            {/* 4 Dimension Inputs with Dropdowns */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
              {/* Width Dropdown */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-700">
                    Width (mm)
                  </label>
                  {isCustomWidth ? (
                    <button
                      type="button"
                      onClick={() => setIsCustomWidth(false)}
                      className="text-[10px] text-red-600 font-bold hover:underline cursor-pointer"
                    >
                      Use Dropdown
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setIsCustomWidth(true)}
                      className="text-[10px] text-gray-400 hover:text-gray-700 font-medium cursor-pointer"
                    >
                      Custom
                    </button>
                  )}
                </div>

                {isCustomWidth ? (
                  <input
                    type="text"
                    value={width}
                    onChange={(e) => handleDimensionChange(e.target.value, aspectRatio, rimDiameter)}
                    placeholder="e.g. 205"
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gray-900 font-bold"
                  />
                ) : (
                  <select
                    value={width}
                    onChange={(e) => {
                      if (e.target.value === 'CUSTOM') {
                        setIsCustomWidth(true);
                      } else {
                        handleDimensionChange(e.target.value, aspectRatio, rimDiameter);
                      }
                    }}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gray-900 font-bold cursor-pointer"
                  >
                    <option value="">Select Width</option>
                    {STANDARD_WIDTHS.map((w) => (
                      <option key={w} value={w}>
                        {w} mm
                      </option>
                    ))}
                    <option value="CUSTOM">+ Custom Width...</option>
                  </select>
                )}
              </div>

              {/* Aspect Ratio Dropdown */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-700">
                    Aspect Ratio (%)
                  </label>
                  {isCustomRatio ? (
                    <button
                      type="button"
                      onClick={() => setIsCustomRatio(false)}
                      className="text-[10px] text-red-600 font-bold hover:underline cursor-pointer"
                    >
                      Use Dropdown
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setIsCustomRatio(true)}
                      className="text-[10px] text-gray-400 hover:text-gray-700 font-medium cursor-pointer"
                    >
                      Custom
                    </button>
                  )}
                </div>

                {isCustomRatio ? (
                  <input
                    type="text"
                    value={aspectRatio}
                    onChange={(e) => handleDimensionChange(width, e.target.value, rimDiameter)}
                    placeholder="e.g. 55"
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gray-900 font-bold"
                  />
                ) : (
                  <select
                    value={aspectRatio}
                    onChange={(e) => {
                      if (e.target.value === 'CUSTOM') {
                        setIsCustomRatio(true);
                      } else {
                        handleDimensionChange(width, e.target.value, rimDiameter);
                      }
                    }}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gray-900 font-bold cursor-pointer"
                  >
                    <option value="">Select Ratio</option>
                    {STANDARD_ASPECT_RATIOS.map((r) => (
                      <option key={r} value={r}>
                        {r}%
                      </option>
                    ))}
                    <option value="CUSTOM">+ Custom Ratio...</option>
                  </select>
                )}
              </div>

              {/* Rim Diameter Dropdown */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-700">
                    Rim Diameter (in)
                  </label>
                  {isCustomRim ? (
                    <button
                      type="button"
                      onClick={() => setIsCustomRim(false)}
                      className="text-[10px] text-red-600 font-bold hover:underline cursor-pointer"
                    >
                      Use Dropdown
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setIsCustomRim(true)}
                      className="text-[10px] text-gray-400 hover:text-gray-700 font-medium cursor-pointer"
                    >
                      Custom
                    </button>
                  )}
                </div>

                {isCustomRim ? (
                  <input
                    type="text"
                    value={rimDiameter}
                    onChange={(e) => handleDimensionChange(width, aspectRatio, e.target.value)}
                    placeholder="e.g. 16 or R16"
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gray-900 font-bold"
                  />
                ) : (
                  <select
                    value={rimDiameter}
                    onChange={(e) => {
                      if (e.target.value === 'CUSTOM') {
                        setIsCustomRim(true);
                      } else {
                        handleDimensionChange(width, aspectRatio, e.target.value);
                      }
                    }}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gray-900 font-bold cursor-pointer"
                  >
                    <option value="">Select Rim</option>
                    {STANDARD_RIMS.map((rim) => (
                      <option key={rim} value={rim}>
                        {rim}" (R{rim})
                      </option>
                    ))}
                    <option value="CUSTOM">+ Custom Rim...</option>
                  </select>
                )}
              </div>

              {/* Overall Tyre Size full string */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-700">
                    Overall Tyre Size
                  </label>
                  <span className="text-[9px] text-emerald-600 font-bold uppercase tracking-wider">
                    Auto-Synced
                  </span>
                </div>
                <input
                  type="text"
                  value={tyreSize}
                  onChange={(e) => setTyreSize(e.target.value)}
                  placeholder="e.g. 205/55 R16"
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gray-900 font-black text-red-600 tracking-wider font-mono"
                />
              </div>

              {/* Tyre Type */}
              <div className="col-span-2">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-700 mb-1">
                  Tyre Type
                </label>
                <select
                  value={tyreType}
                  onChange={(e) => setTyreType(e.target.value as TyreType)}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gray-900 font-medium"
                >
                  <option value="Tubeless">Tubeless (TL)</option>
                  <option value="Tube Type">Tube Type (TT)</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              {/* Vehicle Category */}
              <div className="col-span-2">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-700 mb-1">
                  Vehicle Category
                </label>
                <select
                  value={vehicleType}
                  onChange={(e) => setVehicleType(e.target.value as VehicleType)}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gray-900 font-medium"
                >
                  <option value="Car">Passenger Car</option>
                  <option value="SUV">SUV / 4x4</option>
                  <option value="Bike">Motorcycle / Bike</option>
                  <option value="Truck">Commercial / Truck</option>
                  <option value="Other">Other Specialty</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 3: Car Brands & Models Compatibility */}
          <div className="bg-slate-50/80 p-4 rounded-2xl border border-gray-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-gray-200 mb-4">
              <div>
                <h4 className="text-xs font-black uppercase tracking-wider text-gray-900 flex items-center gap-2">
                  <Car className="w-4 h-4 text-red-600" />
                  <span>Compatible Car Brands & Models</span>
                </h4>
                <p className="text-[11px] text-gray-500 mt-0.5">
                  Select compatible vehicles (e.g. Hyundai Creta, i20, Alcazar) so users can find tyres by vehicle.
                </p>
              </div>

              {compatibleVehicles.length > 0 && (
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold text-gray-700 bg-white px-2.5 py-1 rounded-lg border border-gray-200">
                    {compatibleVehicles.length} {compatibleVehicles.length === 1 ? 'model' : 'models'} selected
                  </span>
                  <button
                    type="button"
                    onClick={() => setCompatibleVehicles([])}
                    className="text-[11px] text-red-600 hover:text-red-700 font-semibold cursor-pointer"
                  >
                    Clear All
                  </button>
                </div>
              )}
            </div>

            {/* Selected Vehicle Badges */}
            {compatibleVehicles.length > 0 && (
              <div className="mb-4 p-3 bg-white rounded-xl border border-gray-200">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-gray-400 block mb-2">
                  Selected Compatible Models:
                </span>
                <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto">
                  {compatibleVehicles.map((v) => (
                    <span
                      key={v}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-gray-900 text-white text-xs font-medium shadow-sm animate-in fade-in"
                    >
                      <span>{v}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveVehicle(v)}
                        className="text-gray-400 hover:text-red-400 p-0.5 transition-colors cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Convenient 2-Column Brand & Model Selector */}
            <div className="space-y-3">
              {/* Search + Category Filter Bar */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <div className="relative flex-1">
                  <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={vehicleSearch}
                    onChange={(e) => setVehicleSearch(e.target.value)}
                    placeholder="Quick search brand or model (e.g. Creta, Swift, Nexon)..."
                    className="w-full pl-8 pr-8 py-2 bg-white border border-gray-300 rounded-xl text-xs text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500/30 focus:border-red-500"
                  />
                  {vehicleSearch && (
                    <button
                      type="button"
                      onClick={() => setVehicleSearch('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-gray-200 shrink-0">
                  {(['ALL', 'Car', 'Bike'] as const).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setVehicleCategoryFilter(cat)}
                      className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                        vehicleCategoryFilter === cat
                          ? 'bg-gray-900 text-white shadow-xs'
                          : 'text-gray-600 hover:bg-gray-100'
                      }`}
                    >
                      {cat === 'ALL' ? 'All' : `${cat}s`}
                    </button>
                  ))}
                </div>
              </div>

              {/* Search Mode: Instant matching models across ALL brands */}
              {vehicleSearch.trim() ? (
                <div className="bg-white rounded-xl border border-gray-200 p-3 space-y-2.5 max-h-64 overflow-y-auto">
                  {(() => {
                    const q = vehicleSearch.trim().toLowerCase();
                    const matchedBrands = POPULAR_VEHICLE_DATABASE.filter(
                      (b) =>
                        vehicleCategoryFilter === 'ALL' || b.category === vehicleCategoryFilter
                    )
                      .map((b) => {
                        const makeMatches = b.make.toLowerCase().includes(q);
                        const models = makeMatches
                          ? b.models
                          : b.models.filter((m) => m.toLowerCase().includes(q));
                        return { ...b, models };
                      })
                      .filter((b) => b.models.length > 0);

                    if (matchedBrands.length === 0) {
                      return (
                        <div className="py-6 text-center text-xs text-gray-500">
                          No brands or models match "{vehicleSearch}". You can add a custom model below.
                        </div>
                      );
                    }

                    return matchedBrands.map((b) => (
                      <div key={b.make} className="space-y-1.5 pb-2 border-b border-gray-100 last:border-b-0 last:pb-0">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-black uppercase tracking-wider text-gray-700">
                            {b.make} <span className="text-gray-400 font-semibold">({b.category})</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleAllForMake(b.make, b.models)}
                            className="text-[10px] font-bold text-red-600 hover:underline cursor-pointer"
                          >
                            Toggle All Matching
                          </button>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {b.models.map((model) => {
                            const fullName = `${b.make} - ${model}`;
                            const isSelected = compatibleVehicles.includes(fullName);
                            return (
                              <button
                                key={fullName}
                                type="button"
                                onClick={() => toggleModel(b.make, model)}
                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                                  isSelected
                                    ? 'bg-red-600 text-white shadow-xs'
                                    : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                                }`}
                              >
                                {isSelected && <Check className="w-3 h-3 text-white" />}
                                <span>{model}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ));
                  })()}
                </div>
              ) : (
                /* Split 2-Column Brand & Model Browser */
                <div className="grid grid-cols-1 md:grid-cols-12 bg-white rounded-xl border border-gray-200 overflow-hidden">
                  {/* Left Pane: Multi-Select Brands List */}
                  <div className="md:col-span-5 border-b md:border-b-0 md:border-r border-gray-200 flex flex-col">
                    <div className="px-3 py-2 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-gray-500">
                        1. Brands (Tick to Select All)
                      </span>
                      <span className="text-[10px] font-semibold text-gray-400">
                        Click row to pick models
                      </span>
                    </div>
                    <div className="max-h-60 overflow-y-auto divide-y divide-gray-100">
                      {POPULAR_VEHICLE_DATABASE.filter(
                        (item) =>
                          vehicleCategoryFilter === 'ALL' ||
                          item.category === vehicleCategoryFilter
                      ).map((item) => {
                        const selectedCount = item.models.filter((m) =>
                          compatibleVehicles.includes(`${item.make} - ${m}`)
                        ).length;
                        const allSelected =
                          selectedCount === item.models.length && item.models.length > 0;
                        const someSelected = selectedCount > 0 && !allSelected;
                        const isActive = activeMake === item.make;

                        return (
                          <div
                            key={item.make}
                            onClick={() => setActiveMake(item.make)}
                            className={`flex items-center justify-between gap-2 px-3 py-2 cursor-pointer transition-colors ${
                              isActive
                                ? 'bg-red-50/80 border-l-3 border-l-red-600'
                                : 'hover:bg-gray-50'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleAllForMake(item.make, item.models);
                                  setActiveMake(item.make);
                                }}
                                title={
                                  allSelected
                                    ? `Deselect all ${item.make} models`
                                    : `Select all ${item.make} models`
                                }
                                className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 transition-colors cursor-pointer ${
                                  allSelected
                                    ? 'bg-red-600 border-red-600 text-white'
                                    : someSelected
                                    ? 'bg-red-100 border-red-400 text-red-700'
                                    : 'bg-white border-gray-300 hover:border-gray-400'
                                }`}
                              >
                                {allSelected && <Check className="w-3 h-3 stroke-[3]" />}
                                {someSelected && <Minus className="w-3 h-3 stroke-[3]" />}
                              </button>
                              <div className="truncate">
                                <span
                                  className={`text-xs font-bold ${
                                    isActive ? 'text-red-900' : 'text-gray-800'
                                  }`}
                                >
                                  {item.make}
                                </span>
                                <span className="text-[10px] text-gray-400 ml-1">
                                  ({item.category})
                                </span>
                              </div>
                            </div>

                            <span
                              className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md shrink-0 ${
                                selectedCount > 0
                                  ? 'bg-red-600 text-white'
                                  : 'bg-gray-100 text-gray-500'
                              }`}
                            >
                              {selectedCount}/{item.models.length}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Right Pane: Models for Focused Brand */}
                  <div className="md:col-span-7 flex flex-col bg-white">
                    {(() => {
                      const focusedBrand =
                        POPULAR_VEHICLE_DATABASE.find((b) => b.make === activeMake) ||
                        POPULAR_VEHICLE_DATABASE[0];
                      const selectedCount = focusedBrand.models.filter((m) =>
                        compatibleVehicles.includes(`${focusedBrand.make} - ${m}`)
                      ).length;
                      const allSelected =
                        selectedCount === focusedBrand.models.length &&
                        focusedBrand.models.length > 0;

                      return (
                        <>
                          <div className="px-3.5 py-2 bg-gray-50 border-b border-gray-200 flex items-center justify-between gap-2">
                            <div className="text-xs font-extrabold text-gray-900">
                              2. {focusedBrand.make} Models
                              <span className="ml-1.5 text-[10px] font-semibold text-gray-500">
                                ({selectedCount} selected)
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                toggleAllForMake(focusedBrand.make, focusedBrand.models)
                              }
                              className="inline-flex items-center gap-1 px-2.5 py-1 bg-white border border-gray-300 hover:bg-gray-100 text-gray-700 text-[11px] font-semibold rounded-lg transition-colors cursor-pointer"
                            >
                              <CheckCheck className="w-3.5 h-3.5 text-emerald-600" />
                              <span>{allSelected ? 'Deselect All' : 'Select All'}</span>
                            </button>
                          </div>

                          <div className="p-3 max-h-60 overflow-y-auto">
                            <div className="flex flex-wrap gap-1.5">
                              {focusedBrand.models.map((model) => {
                                const fullName = `${focusedBrand.make} - ${model}`;
                                const isSelected = compatibleVehicles.includes(fullName);

                                return (
                                  <button
                                    key={model}
                                    type="button"
                                    onClick={() => toggleModel(focusedBrand.make, model)}
                                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                                      isSelected
                                        ? 'bg-red-600 text-white shadow-xs ring-1 ring-red-700'
                                        : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                                    }`}
                                  >
                                    {isSelected && <Check className="w-3 h-3 text-white" />}
                                    <span>{model}</span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        </>
                      );
                    })()}
                  </div>
                </div>
              )}

              {/* Custom Model Input */}
              <div className="pt-2 flex flex-col sm:flex-row items-center gap-2">
                <input
                  type="text"
                  placeholder="Custom Brand (e.g. Isuzu)"
                  value={customMake}
                  onChange={(e) => setCustomMake(e.target.value)}
                  className="w-full sm:w-1/3 px-3 py-1.5 bg-white border border-gray-300 rounded-xl text-xs text-gray-800 placeholder-gray-400"
                />
                <input
                  type="text"
                  placeholder="Custom Model (e.g. D-Max V-Cross)"
                  value={customModel}
                  onChange={(e) => setCustomModel(e.target.value)}
                  className="w-full sm:w-1/2 px-3 py-1.5 bg-white border border-gray-300 rounded-xl text-xs text-gray-800 placeholder-gray-400"
                />
                <button
                  type="button"
                  onClick={handleAddCustomVehicle}
                  className="w-full sm:w-auto px-4 py-1.5 bg-gray-900 hover:bg-black text-white text-xs font-bold rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                >
                  + Add Custom Model
                </button>
              </div>
            </div>
          </div>

          {/* Section 4: Homepage Merchandising & Showcase Badges (New Feature) */}
          <div className="bg-slate-50/80 p-4 rounded-2xl border border-gray-200 space-y-3">
            <div>
              <h4 className="text-xs font-black uppercase tracking-wider text-gray-900 flex items-center gap-2">
                <Flame className="w-4 h-4 text-amber-500" />
                <span>Homepage Merchandising & Showcase Toggles</span>
              </h4>
              <p className="text-[11px] text-gray-500 mt-0.5">
                Enable these toggles to feature this tyre in specific curated sections on your main website.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              {/* Best Seller Toggle */}
              <div className="flex items-center justify-between p-3 bg-white border border-gray-200 rounded-xl hover:border-amber-400 transition-colors">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600">
                    <Flame className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-gray-900 block">
                      Best Seller Tyre
                    </span>
                    <span className="text-[10px] text-gray-500">
                      Display in "Best Sellers" on homepage
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsBestSeller(!isBestSeller)}
                  className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    isBestSeller ? 'bg-amber-500' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      isBestSeller ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Featured Product Toggle */}
              <div className="flex items-center justify-between p-3 bg-white border border-gray-200 rounded-xl hover:border-blue-400 transition-colors">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600">
                    <Star className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-gray-900 block">
                      Featured Showcase
                    </span>
                    <span className="text-[10px] text-gray-500">
                      Display in "Featured Tyres" hero
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsFeatured(!isFeatured)}
                  className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    isFeatured ? 'bg-blue-600' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      isFeatured ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* New Arrival Toggle */}
              <div className="flex items-center justify-between p-3 bg-white border border-gray-200 rounded-xl hover:border-purple-400 transition-colors">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-purple-50 border border-purple-200 flex items-center justify-center text-purple-600">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-gray-900 block">
                      New Arrival
                    </span>
                    <span className="text-[10px] text-gray-500">
                      Display in "Latest Releases"
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsNewArrival(!isNewArrival)}
                  className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    isNewArrival ? 'bg-purple-600' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      isNewArrival ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* On Sale Toggle */}
              <div className="flex items-center justify-between p-3 bg-white border border-gray-200 rounded-xl hover:border-rose-400 transition-colors">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600">
                    <BadgePercent className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-gray-900 block">
                      Special Offer / Sale
                    </span>
                    <span className="text-[10px] text-gray-500">
                      Display promotional discount tag
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsOnSale(!isOnSale)}
                  className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    isOnSale ? 'bg-rose-600' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      isOnSale ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>

          {/* Section 5: Pricing & Inventory (Optional, Hide/Show) */}
          <div className="bg-slate-50/70 rounded-2xl border border-slate-200 p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-red-600" />
                <h4 className="text-xs font-black uppercase tracking-wider text-gray-900">
                  Pricing & Stock Management
                </h4>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 bg-white border border-slate-200 px-2 py-0.5 rounded-full">
                  Optional
                </span>
              </div>

              <button
                type="button"
                onClick={() => setShowPricingStock((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 hover:border-red-300 hover:text-red-600 text-slate-700 text-xs font-bold rounded-xl transition-all cursor-pointer shadow-xs"
              >
                {showPricingStock ? (
                  <>
                    <EyeOff className="w-3.5 h-3.5" />
                    <span>Hide</span>
                  </>
                ) : (
                  <>
                    <Eye className="w-3.5 h-3.5" />
                    <span>Show</span>
                  </>
                )}
              </button>
            </div>

            {showPricingStock && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4 pt-4 border-t border-slate-200/80">
                {/* MRP */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                    MRP (Optional)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-bold text-xs">
                      ₹
                    </span>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={mrp}
                      onChange={(e) => setMrp(e.target.value)}
                      placeholder="0.00"
                      className="w-full pl-7 pr-3 py-2.5 bg-white border border-gray-300 rounded-xl text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900 font-bold"
                    />
                  </div>
                </div>

                {/* Selling Price */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                    Selling Price (Optional)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-emerald-600 font-bold text-xs">
                      ₹
                    </span>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={sellingPrice}
                      onChange={(e) => setSellingPrice(e.target.value)}
                      placeholder="0.00"
                      className="w-full pl-7 pr-3 py-2.5 bg-white border border-gray-300 rounded-xl text-sm text-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-600 font-extrabold"
                    />
                  </div>
                </div>

                {/* Stock Quantity */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                    Stock Units (Optional)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={stockQuantity}
                    onChange={(e) => setStockQuantity(e.target.value)}
                    placeholder="0"
                    className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-xl text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900 font-semibold"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Section 6: Product Images (Multiple Supported) */}
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-gray-200 mb-4">
              <h4 className="text-xs font-black uppercase tracking-wider text-gray-900 flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-red-600" />
                <span>Product Images ({existingImages.length + newFiles.length})</span>
              </h4>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1 bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold rounded-lg transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Upload Photos</span>
              </button>
            </div>

            <input
              type="file"
              ref={fileInputRef}
              multiple
              onChange={handleFileSelect}
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
            />

            {existingImages.length === 0 && newFiles.length === 0 ? (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-gray-300 hover:border-gray-900 rounded-2xl p-8 text-center cursor-pointer bg-gray-50/50 hover:bg-gray-50 transition-all group"
              >
                <div className="w-12 h-12 rounded-full bg-gray-100 group-hover:bg-gray-200 flex items-center justify-center mx-auto mb-2 text-gray-500 group-hover:text-gray-900 transition-colors">
                  <Upload className="w-6 h-6" />
                </div>
                <p className="text-xs font-bold text-gray-800 uppercase tracking-wider">
                  Upload Product Tyre Photos
                </p>
                <p className="text-[11px] text-gray-400 mt-1">
                  Multiple images supported &bull; High resolution JPG, PNG, WEBP (Max 10MB each)
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {/* Existing Images */}
                {existingImages.map((url, idx) => (
                  <div
                    key={`exist-${idx}`}
                    className="relative group rounded-xl border border-gray-200 overflow-hidden bg-gray-50 aspect-square shadow-sm flex items-center justify-center p-2"
                  >
                    <img
                      src={url}
                      alt="Product"
                      className="max-h-full max-w-full object-contain"
                    />
                    {idx === 0 && (
                      <span className="absolute top-1.5 left-1.5 bg-gray-900 text-white text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded shadow">
                        Primary
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => handleRemoveExistingImage(url)}
                      className="absolute top-1.5 right-1.5 p-1 bg-red-600 text-white rounded-lg shadow opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-700 cursor-pointer"
                      title="Remove image"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}

                {/* New Previews */}
                {newPreviews.map((item, idx) => (
                  <div
                    key={`new-${idx}`}
                    className="relative group rounded-xl border border-emerald-300 overflow-hidden bg-emerald-50/30 aspect-square shadow-sm flex items-center justify-center p-2"
                  >
                    <img
                      src={item.preview}
                      alt="New preview"
                      className="max-h-full max-w-full object-contain"
                    />
                    <span className="absolute top-1.5 left-1.5 bg-emerald-600 text-white text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded shadow">
                      New
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveNewFile(idx)}
                      className="absolute top-1.5 right-1.5 p-1 bg-red-600 text-white rounded-lg shadow opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-700 cursor-pointer"
                      title="Remove image"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}

                {/* Add more button */}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-gray-300 hover:border-gray-900 rounded-xl aspect-square flex flex-col items-center justify-center text-gray-400 hover:text-gray-900 transition-colors bg-gray-50/50 cursor-pointer"
                >
                  <Plus className="w-6 h-6 mb-1" />
                  <span className="text-[10px] font-bold uppercase tracking-wider">Add More</span>
                </button>
              </div>
            )}
          </div>

          {/* Section 7: Description & Status */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
              Product Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Highlight key tread features, wet grip ratings, mileage warranty, compound details..."
              className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-sm text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gray-900 transition-all"
            />
          </div>

          {/* Overall Active Catalog Status */}
          <div className="flex items-center justify-between p-3.5 bg-gray-50 border border-gray-200 rounded-xl">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-gray-800 block">
                Product Catalog Status
              </span>
              <span className="text-xs text-gray-500">
                {status
                  ? 'Active — visible in storefront and inventory systems'
                  : 'Inactive / Hidden from catalog'}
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

          {/* Form Actions */}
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
                  <span>Saving Product...</span>
                </>
              ) : (
                <span>{productToEdit ? 'Save Product Changes' : 'Create Tyre Product'}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
