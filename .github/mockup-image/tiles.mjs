/**
 * ============================================================
 *  CUTTING A PAGE INTO TILES   (MTC-MMX-047, MTC-MMX-053)
 * ============================================================
 *  A full-page picture of a long site is enormous in PIXELS even
 *  when it is small in bytes. The Touch of Class desktop shot was
 *  2200 × 6311 — nearly 14 megapixels — and iOS Safari will not
 *  decode an image that big inline: it draws the alt text and a
 *  broken-image glyph instead. A client opening the link on a
 *  phone would have seen exactly that, so every picture is made
 *  of tiles under 3.5 megapixels, stacked with no gap.
 *
 *  The tiles are not cut from one big picture. The browser is
 *  asked for each slice of the page directly (run.mjs), so no
 *  image anywhere is ever larger than a tile.
 *
 *  Each tile is written twice. AVIF is the one that is shown: at
 *  4:4:4 chroma, not the 4:2:0 default for photographs, because a
 *  screenshot is mostly text and subsampled chroma smears the
 *  edge of every coloured letter — which is what "pixelated"
 *  looks like once somebody leans in. A JPEG sits beside each for
 *  anything too old to know AVIF.
 *
 *  Runs in GitHub Actions. Depends on sharp and nothing else.
 * ============================================================
 */

import sharp from 'sharp';

export const MAX_TILE_PIXELS = 3_500_000;

/**
 * How each view is photographed. 1440 at 1.5× and 390 at 2× are what the
 * hand-made Touch of Class page was shot at: sharp on a retina screen rather
 * than merely large.
 */
export const VIEWS = {
  desktop: { width: 1440, height: 900, scale: 1.5 },
  mobile: { width: 390, height: 844, scale: 2 },
};

/** A picture that cannot be a real page is refused, not published. */
const MIN_PAGE_HEIGHT = 300;

/**
 * The slices of a page, in CSS pixels, from the top. Each is under the pixel
 * budget at this scale. Slice heights are even, so they are whole device pixels
 * at both 1.5× and 2× and the seams land exactly.
 */
export function planTiles(cssWidth, cssHeight, scale) {
  if (!(cssHeight >= MIN_PAGE_HEIGHT)) {
    throw new Error(`The page is only ${cssHeight}px tall — too short to be the site. Nothing was published.`);
  }
  const widthPx = Math.round(cssWidth * scale);
  const rowsPx = Math.max(2, Math.floor(MAX_TILE_PIXELS / widthPx));
  const rows = Math.max(2, Math.floor(rowsPx / scale / 2) * 2);
  const tiles = [];
  for (let top = 0; top < cssHeight; top += rows) {
    tiles.push({ top, height: Math.min(rows, cssHeight - top) });
  }
  return tiles;
}

/**
 * One slice's PNG into the two files that will be served.
 *
 * @param {Buffer} png
 * @param {'desktop'|'mobile'} view
 * @param {number} n   1-based
 */
export async function encodeTile(png, view, n) {
  const flat = () => sharp(png).flatten({ background: '#ffffff' });
  const meta = await sharp(png).metadata();
  const [avif, jpg] = await Promise.all([
    flat().avif({ quality: 62, effort: 4, chromaSubsampling: '4:4:4' }).toBuffer(),
    flat().jpeg({ quality: 88, mozjpeg: true, chromaSubsampling: '4:4:4' }).toBuffer(),
  ]);
  return { base: `shots/${view}-${n}`, width: meta.width, height: meta.height, avif, jpg };
}

/**
 * Whether a picture is one flat colour. A blank page (a build that rendered
 * nothing, a browser that painted nothing) is exactly this, and it must never be
 * published as if it were the site.
 */
export async function isUniform(png) {
  const { channels } = await sharp(png).stats();
  return channels.slice(0, 3).every((c) => c.stdev < 1.5);
}
