import type { ArtworkPlate, MediaAsset } from '../data/gallery';

const preloadedUrls = new Set<string>();

/** Preloads a plate's high-resolution source image once per session. */
export function preloadHighRes(plate: ArtworkPlate): void {
  const url = plate.media.sources.w1600 || plate.media.sources.w960;
  if (!url || preloadedUrls.has(url)) return;
  preloadedUrls.add(url);
  const img = new Image();
  img.decoding = 'async';
  img.src = url;
}

/** Returns whether monochrome-to-color hover bloom should apply to a plate. */
export function shouldBloomColor(plate: ArtworkPlate): boolean {
  return !plate.disableColorBloom;
}

/** Extracts the short specimen label after an optional `//` prefix. */
export function getPlateShortLabel(plate: ArtworkPlate): string {
  const parts = plate.title.split('//');
  return (parts.length > 1 ? parts[parts.length - 1] : plate.title).trim();
}

/** Builds a responsive WebP `srcSet` string from a `MediaAsset` sources map. */
export function buildPlateSrcSet(
  sources: MediaAsset['sources'],
  includeLarge = false
): string {
  const entries = [`${sources.w480} 480w`, `${sources.w960} 960w`];
  if (includeLarge && sources.w1600) {
    entries.push(`${sources.w1600} 1600w`);
  }
  return entries.join(', ');
}
