import { supabase } from './supabase';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/svg+xml'];
const ALLOWED_BANNER_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/avif',
  'image/gif',
  'video/mp4',
  'video/webm',
];

const MAX_BRAND_LOGO_SIZE = 5 * 1024 * 1024; // 5MB
const MAX_PRODUCT_IMAGE_SIZE = 10 * 1024 * 1024; // 10MB
const MAX_SHOP_IMAGE_SIZE = 10 * 1024 * 1024; // 10MB
const MAX_BANNER_MEDIA_SIZE = 50 * 1024 * 1024; // 50MB

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

export function validateImageFile(file: File, isLogo: boolean = false): ValidationResult {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: `Invalid file type "${file.type}". Allowed formats: JPG, PNG, WEBP, SVG`,
    };
  }

  const maxSize = isLogo ? MAX_BRAND_LOGO_SIZE : MAX_PRODUCT_IMAGE_SIZE;
  const maxMb = isLogo ? 5 : 10;

  if (file.size > maxSize) {
    return {
      valid: false,
      error: `File "${file.name}" exceeds the maximum size limit of ${maxMb}MB.`,
    };
  }

  return { valid: true };
}

export function validateBannerMedia(file: File): ValidationResult {
  if (!ALLOWED_BANNER_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: `Invalid file type "${file.type}". Supported formats: JPG, PNG, WEBP, AVIF, GIF, MP4, WEBM`,
    };
  }

  if (file.size > MAX_BANNER_MEDIA_SIZE) {
    return {
      valid: false,
      error: `Banner media "${file.name}" exceeds the maximum limit of 50MB.`,
    };
  }

  return { valid: true };
}

export function detectMediaType(file: File): 'image' | 'video' | 'gif' {
  if (file.type.startsWith('video/')) return 'video';
  if (file.type === 'image/gif') return 'gif';
  return 'image';
}

export function extractStoragePath(url: string, bucket?: string): string | null {
  try {
    if (bucket) {
      const pattern = new RegExp(`/storage/v1/object/public/${bucket}/([^?#]+)`);
      const match = url.match(pattern);
      if (match && match[1]) {
        return decodeURIComponent(match[1]);
      }
    } else {
      const autoPattern = /\/storage\/v1\/object\/public\/[^/]+\/([^?#]+)/;
      const match = url.match(autoPattern);
      if (match && match[1]) {
        return decodeURIComponent(match[1]);
      }
    }
    if (!url.startsWith('http')) {
      return url;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Uploads brand logo to 'brand-logos'
 */
export async function uploadBrandLogo(file: File, brandSlug: string): Promise<string> {
  const validation = validateImageFile(file, true);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  const fileExt = file.name.split('.').pop()?.toLowerCase() || 'png';
  const filePath = `${brandSlug}-${Date.now()}.${fileExt}`;

  const { error: uploadError } = await supabase.storage
    .from('brand-logos')
    .upload(filePath, file, { cacheControl: '3600', upsert: true });

  if (uploadError) {
    throw new Error(`Failed to upload brand logo: ${uploadError.message}`);
  }

  const { data } = supabase.storage.from('brand-logos').getPublicUrl(filePath);
  return data.publicUrl;
}

/**
 * Uploads product images to 'product-images'
 */
export async function uploadProductImages(files: File[], productSku: string): Promise<string[]> {
  const uploadedUrls: string[] = [];

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const validation = validateImageFile(file, false);
    if (!validation.valid) {
      throw new Error(validation.error);
    }

    const fileExt = file.name.split('.').pop()?.toLowerCase() || 'jpg';
    const filePath = `${productSku}-${Date.now()}-${i + 1}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from('product-images')
      .upload(filePath, file, { cacheControl: '3600', upsert: true });

    if (uploadError) {
      throw new Error(`Failed to upload image "${file.name}": ${uploadError.message}`);
    }

    const { data } = supabase.storage.from('product-images').getPublicUrl(filePath);
    uploadedUrls.push(data.publicUrl);
  }

  return uploadedUrls;
}

/**
 * Uploads banner media (image, video, gif) to 'website-banners'
 */
export async function uploadBannerMedia(file: File, prefix: string = 'banner'): Promise<string> {
  const validation = validateBannerMedia(file);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  const fileExt = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const filePath = `${prefix}-${Date.now()}.${fileExt}`;

  const { error: uploadError } = await supabase.storage
    .from('website-banners')
    .upload(filePath, file, { cacheControl: '3600', upsert: true });

  if (uploadError) {
    throw new Error(`Failed to upload banner media: ${uploadError.message}`);
  }

  const { data } = supabase.storage.from('website-banners').getPublicUrl(filePath);
  return data.publicUrl;
}

/**
 * Uploads a shop image (logo or cover) to 'shop-images'
 */
export async function uploadShopImage(file: File, shopSlug: string, type: 'logo' | 'cover' = 'cover'): Promise<string> {
  const validation = validateImageFile(file, type === 'logo');
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  const fileExt = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const filePath = `${shopSlug}-${type}-${Date.now()}.${fileExt}`;

  const { error: uploadError } = await supabase.storage
    .from('shop-images')
    .upload(filePath, file, { cacheControl: '3600', upsert: true });

  if (uploadError) {
    throw new Error(`Failed to upload shop ${type}: ${uploadError.message}`);
  }

  const { data } = supabase.storage.from('shop-images').getPublicUrl(filePath);
  return data.publicUrl;
}

/**
 * Uploads multiple shop gallery images to 'shop-images'
 */
export async function uploadShopGallery(files: File[], shopSlug: string): Promise<string[]> {
  const urls: string[] = [];

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const validation = validateImageFile(file, false);
    if (!validation.valid) {
      throw new Error(validation.error);
    }

    const fileExt = file.name.split('.').pop()?.toLowerCase() || 'jpg';
    const filePath = `${shopSlug}-gallery-${Date.now()}-${i + 1}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from('shop-images')
      .upload(filePath, file, { cacheControl: '3600', upsert: true });

    if (uploadError) {
      throw new Error(`Failed to upload shop gallery image: ${uploadError.message}`);
    }

    const { data } = supabase.storage.from('shop-images').getPublicUrl(filePath);
    urls.push(data.publicUrl);
  }

  return urls;
}

/**
 * Uploads company footer logo to 'brand-logos' or 'website-banners'
 */
export async function uploadFooterLogo(file: File): Promise<string> {
  const validation = validateImageFile(file, true);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  const fileExt = file.name.split('.').pop()?.toLowerCase() || 'png';
  const filePath = `company-footer-logo-${Date.now()}.${fileExt}`;

  const { error: uploadError } = await supabase.storage
    .from('brand-logos')
    .upload(filePath, file, { cacheControl: '3600', upsert: true });

  if (uploadError) {
    throw new Error(`Failed to upload company logo: ${uploadError.message}`);
  }

  const { data } = supabase.storage.from('brand-logos').getPublicUrl(filePath);
  return data.publicUrl;
}

/**
 * Deletes a single file from Supabase storage (bucket auto-detected if omitted)
 */
export async function deleteStorageFile(urlOrPath: string, bucket?: string): Promise<void> {
  if (!urlOrPath) return;

  let targetBucket = bucket;
  if (!targetBucket) {
    const bucketMatch = urlOrPath.match(/\/storage\/v1\/object\/public\/([^/]+)\//);
    if (bucketMatch && bucketMatch[1]) {
      targetBucket = bucketMatch[1];
    }
  }

  if (!targetBucket) {
    console.warn(`Could not determine bucket for file deletion: ${urlOrPath}`);
    return;
  }

  const path = extractStoragePath(urlOrPath, targetBucket);
  if (!path) return;

  const { error } = await supabase.storage.from(targetBucket).remove([path]);
  if (error) {
    console.warn(`Could not delete file ${path} from bucket ${targetBucket}:`, error.message);
  }
}

/**
 * Deletes multiple files from Supabase storage
 */
export async function deleteMultipleStorageFiles(urls: string[], bucket: string): Promise<void> {
  if (!urls || urls.length === 0) return;

  const paths = urls
    .map((url) => extractStoragePath(url, bucket))
    .filter((p): p is string => Boolean(p));

  if (paths.length > 0) {
    const { error } = await supabase.storage.from(bucket).remove(paths);
    if (error) {
      console.warn(`Could not delete files from bucket ${bucket}:`, error.message);
    }
  }
}
