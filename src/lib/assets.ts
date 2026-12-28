/// <reference types="vite/client" />
import mediaUrlsData from '@/data/mediaUrls.json';

const cdnMediaMap = new Map<string, string>(Object.entries(mediaUrlsData.mediaMap || {}));
const cdnFilenameMap = new Map<string, string>(Object.entries(mediaUrlsData.filenameMap || {}));

const DEFAULT_R2_BASE = (mediaUrlsData as { r2BaseUrl?: string }).r2BaseUrl || 'https://pub-03ffb01251d54d2089469516634af410.r2.dev';
const CUSTOM_R2_BASE = (import.meta.env.VITE_R2_PUBLIC_URL || '').replace(/\/+$/, '');

function applyCdnBase(url: string): string {
  if (CUSTOM_R2_BASE && url.startsWith(DEFAULT_R2_BASE)) {
    return CUSTOM_R2_BASE + url.slice(DEFAULT_R2_BASE.length);
  }
  return url;
}

export function getImageUrl(path: string | undefined | null): string {
  if (!path) return applyCdnBase(cdnFilenameMap.get('logo.svg') || '/logo.svg');
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path;
  }

  // 1. Direct CDN lookup
  if (cdnMediaMap.has(path)) {
    return applyCdnBase(cdnMediaMap.get(path)!);
  }

  const filename = path.split('/').pop()?.toLowerCase();
  if (filename && cdnFilenameMap.has(filename)) {
    return applyCdnBase(cdnFilenameMap.get(filename)!);
  }

  return path;
}

export interface ImageOptimizeOptions {
  width?: number;
  quality?: number;
  blur?: number;
}

/**
 * Returns a resized, WebP-optimized CDN URL for fast gallery/card rendering.
 * Falls back to the raw URL for SVGs, local relative paths, or non-HTTP assets.
 */
export function getOptimizedImageUrl(
  path: string | undefined | null,
  { width = 800, quality = 80, blur }: ImageOptimizeOptions = {}
): string {
  const resolved = getImageUrl(path);
  if (!resolved || !resolved.startsWith('http')) {
    return resolved;
  }

  const cleanUrl = resolved.split('?')[0].toLowerCase();
  if (cleanUrl.endsWith('.svg') || cleanUrl.endsWith('.mp4') || cleanUrl.endsWith('.webm')) {
    return resolved;
  }

  // Use native Cloudinary transforms when already hosted on Cloudinary
  if (resolved.includes('res.cloudinary.com/') && resolved.includes('/image/upload/')) {
    const marker = '/image/upload/';
    const idx = resolved.indexOf(marker);
    const after = resolved.slice(idx + marker.length);
    if (!after.startsWith('f_auto') && !after.startsWith('w_')) {
      const blurTransform = blur ? `,e_blur:${Math.round(blur * 80)}` : '';
      return `${resolved.slice(0, idx + marker.length)}f_auto,q_${quality},w_${width},c_limit${blurTransform}/${after}`;
    }
    return resolved;
  }

  // Route R2 / Google Drive / external raster images through wsrv.nl WebP edge cache
  const params = new URLSearchParams({
    url: resolved,
    w: String(width),
    q: String(quality),
    output: 'webp',
    we: '1',
  });
  if (blur) {
    params.set('blur', String(blur));
  }
  return `https://wsrv.nl/?${params.toString()}`;
}

