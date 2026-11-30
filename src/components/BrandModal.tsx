import React, { useState, useEffect, useRef } from 'react';
import { Brand } from '../types';
import { supabase } from '../lib/supabase';
import { uploadBrandLogo, deleteStorageFile, validateImageFile } from '../lib/storage';
import { slugify } from '../lib/utils';
import { useToast } from '../context/ToastContext';
import { ImageAdjustModal, ImageAdjustResult } from './ImageAdjustModal';
import { X, Upload, Loader2, Image as ImageIcon, AlertCircle, Crop } from 'lucide-react';

interface BrandModalProps {
  isOpen: boolean;
  onClose: () => void;
  brandToEdit?: Brand | null;
  onSuccess: () => void;
}

export const BrandModal: React.FC<BrandModalProps> = ({
  isOpen,
  onClose,
  brandToEdit,
  onSuccess,
}) => {
  const { success, error } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState(true);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [existingLogoUrl, setExistingLogoUrl] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [adjustModalOpen, setAdjustModalOpen] = useState(false);

  const handleLogoAdjusted = (result: ImageAdjustResult) => {
    setSelectedFile(result.file);
    setPreviewUrl(result.previewUrl);
  };

  useEffect(() => {
    if (brandToEdit) {
      setName(brandToEdit.name);
      setSlug(brandToEdit.slug);
      setDescription(brandToEdit.description || '');
      setStatus(brandToEdit.status);
      setExistingLogoUrl(brandToEdit.logo_url);
      setPreviewUrl(brandToEdit.logo_url);
      setSelectedFile(null);
    } else {
      setName('');
      setSlug('');
      setDescription('');
      setStatus(true);
      setSelectedFile(null);
      setPreviewUrl(null);
      setExistingLogoUrl(null);
    }
    setValidationError(null);
  }, [brandToEdit, isOpen]);

  // Auto generate slug when name changes (for new brands or if not manually set)
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newName = e.target.value;
    setName(newName);
    if (!brandToEdit) {
      setSlug(slugify(newName));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validation = validateImageFile(file, true);
    if (!validation.valid) {
      setValidationError(validation.error || 'Invalid logo image');
      return;
    }

    setValidationError(null);
    setSelectedFile(file);
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
  };

  const handleRemoveImage = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setExistingLogoUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (!name.trim()) {
      setValidationError('Brand name is required.');
      return;
    }

    const finalSlug = slug.trim() || slugify(name);

    setSaving(true);
    try {
      let finalLogoUrl = existingLogoUrl;

      // Upload new logo if selected
      if (selectedFile) {
        finalLogoUrl = await uploadBrandLogo(selectedFile, finalSlug);

        // If editing and previous logo existed, optionally clean up old logo file
        if (brandToEdit && brandToEdit.logo_url && brandToEdit.logo_url !== finalLogoUrl) {
          await deleteStorageFile(brandToEdit.logo_url, 'brand-logos');
        }
      }

      if (brandToEdit) {
        // UPDATE existing brand
        const { error: updateError } = await supabase
          .from('brands')
          .update({
            name: name.trim(),
            slug: finalSlug,
            description: description.trim() || null,
            logo_url: finalLogoUrl,
            status,
          })
          .eq('id', brandToEdit.id);

        if (updateError) {
          if (updateError.code === '23505') {
            throw new Error('A brand with this name or slug already exists.');
          }
          throw updateError;
        }

        success('Brand Updated', `Brand "${name}" was updated successfully.`);
      } else {
        // INSERT new brand
        const { error: insertError } = await supabase
          .from('brands')
          .insert([
            {
              name: name.trim(),
              slug: finalSlug,
              description: description.trim() || null,
              logo_url: finalLogoUrl,
              status,
            },
          ]);

        if (insertError) {
          if (insertError.code === '23505') {
            throw new Error('A brand with this name or slug already exists.');
          }
          throw insertError;
        }

        success('Brand Created', `Brand "${name}" was created successfully.`);
      }

      onSuccess();
      onClose();
    } catch (err: any) {
      setValidationError(err.message || 'Failed to save brand.');
      error('Operation Failed', err.message);
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 text-slate-900 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold uppercase tracking-wider text-slate-900">
              {brandToEdit ? 'Edit Brand' : 'Add New Tyre Brand'}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {brandToEdit ? 'Update tyre brand metadata & logo' : 'Create a unique automotive tyre brand'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {validationError && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{validationError}</span>
            </div>
          )}

          {/* Brand Name */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
              Brand Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={handleNameChange}
              placeholder="e.g. Michelin, Bridgestone, Pirelli"
              className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-sm text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all font-medium"
            />
          </div>

          {/* Slug */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
              Brand Slug <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={slug}
              onChange={(e) => setSlug(slugify(e.target.value))}
              placeholder="e.g. michelin"
              className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-sm text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all font-mono text-xs"
            />
            <p className="text-[11px] text-gray-400 mt-1">Unique URL-friendly identifier</p>
          </div>

          {/* Brand Logo Upload & Preview */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
              Brand Logo
            </label>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/png,image/jpeg,image/webp,image/svg+xml"
              className="hidden"
            />

            {previewUrl ? (
              <div className="relative group border border-gray-200 rounded-xl p-4 bg-gray-50 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-16 h-16 rounded-lg bg-white border border-gray-200 flex items-center justify-center p-2 overflow-hidden shadow-sm">
                    <img
                      src={previewUrl}
                      alt="Brand Logo Preview"
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                  <div>
                    <span className="text-xs font-semibold text-gray-800 block">
                      {selectedFile ? selectedFile.name : 'Current Brand Logo'}
                    </span>
                    <span className="text-[11px] text-gray-400">
                      {selectedFile ? `${(selectedFile.size / 1024).toFixed(1)} KB` : 'Saved in storage'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setAdjustModalOpen(true)}
                    className="px-3 py-1.5 text-xs font-semibold text-red-600 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 transition-colors flex items-center gap-1 shadow-2xs"
                  >
                    <Crop className="w-3.5 h-3.5" />
                    Crop & Adjust
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3 py-1.5 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Replace
                  </button>
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="p-1.5 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-gray-300 hover:border-gray-900 rounded-xl p-6 text-center cursor-pointer bg-gray-50/50 hover:bg-gray-50 transition-all group"
              >
                <div className="w-10 h-10 rounded-full bg-gray-100 group-hover:bg-gray-200 flex items-center justify-center mx-auto mb-2 text-gray-500 group-hover:text-gray-800 transition-colors">
                  <Upload className="w-5 h-5" />
                </div>
                <p className="text-xs font-semibold text-gray-800">
                  Click to upload brand logo
                </p>
                <p className="text-[11px] text-gray-400 mt-1">
                  Supports PNG, JPG, WEBP, SVG (Max 5MB)
                </p>
              </div>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
              Brand Description <span className="text-gray-400 font-normal">(Optional)</span>
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short bio or reputation of this tyre manufacturer..."
              className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-sm text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all"
            />
          </div>

          {/* Status Toggle */}
          <div className="flex items-center justify-between p-3.5 bg-gray-50 border border-gray-200 rounded-xl">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-gray-800 block">
                Brand Status
              </span>
              <span className="text-xs text-gray-500">
                {status ? 'Active and available for product assignment' : 'Inactive / Hidden'}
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
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-gray-600 hover:text-gray-900 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white bg-gray-900 hover:bg-black rounded-xl shadow-lg transition-all flex items-center gap-2 disabled:opacity-50"
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <span>{brandToEdit ? 'Save Changes' : 'Create Brand'}</span>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Brand Logo Crop & Adjust Modal */}
      <ImageAdjustModal
        isOpen={adjustModalOpen}
        onClose={() => setAdjustModalOpen(false)}
        imageUrl={previewUrl}
        fileName="brand-logo.webp"
        defaultAspect="1:1"
        title="Adjust & Crop Brand Logo (1:1)"
        onApply={handleLogoAdjusted}
      />
    </div>
  );
};

