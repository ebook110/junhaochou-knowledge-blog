import { existsSync } from "node:fs";
import { join } from "node:path";
import type { Article } from "./articles";

/**
 * Raster art produced by `npm run art` (scripts/generate-art.mjs) and committed under public/.
 * An article without generated art falls back to its topic placeholder and the default card.
 */
export const defaultShareImage = "/art/og/default.png";
export const shareImageSize = { width: 1200, height: 630 };

const inPublic = (path: string) => existsSync(join(process.cwd(), "public", path));

export interface Cover {
  src: string;
  /** Empty for generated covers: they are decorative and repeat the title beside them. */
  alt: string;
}

export function articleCover(article: Article): Cover | undefined {
  if (article.data.cover) return article.data.cover;
  const src = `/art/covers/${article.data.slug}.webp`;
  return inPublic(src) ? { src, alt: "" } : undefined;
}

export function articleShareImage(article: Article): string {
  const src = `/art/og/${article.data.slug}.png`;
  return inPublic(src) ? src : defaultShareImage;
}
