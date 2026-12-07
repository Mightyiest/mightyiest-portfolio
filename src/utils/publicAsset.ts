/// <reference types="vite/client" />

/**
 * Resolves a public-directory asset path against Vite's configured `BASE_URL`
 * while passing data, blob, and external URLs through untouched.
 */
export function resolvePublicAsset(assetPath: string): string {
  if (!assetPath) return assetPath;
  if (/^(data:|blob:|https?:\/\/)/i.test(assetPath)) {
    return assetPath;
  }
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const normalizedPath = assetPath.replace(/^\/+/, '');
  return `${normalizedBase}${normalizedPath}`;
}
