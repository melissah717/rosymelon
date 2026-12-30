// Turns what Sanity stores into what the pages use. Shared by the site build and the studio preview.
import { createImageUrlBuilder } from '@sanity/image-url';
import { site } from '../../site.config.mjs';
import type { Body, Photo } from './types';

const { projectId, dataset } = site.sanity;
const WIDTHS = [480, 800, 1200, 1800, 2400];

/** A photo's size is written into its id, as in image-abc123-1600x1000-jpg. */
function sizeFromId(id?: string) {
  const [, width, height] = id?.match(/-(\d+)x(\d+)-/) ?? [];
  return width ? { width: Number(width), height: Number(height) } : undefined;
}

export function toPhoto(raw: any): Photo | undefined {
  const size = raw?.size ?? sizeFromId(raw?.asset?._ref);
  if (!raw?.asset || !size) return undefined;
  const image = createImageUrlBuilder({ projectId, dataset }).image(raw).auto('format').quality(80);

  // The photo's shape after any crop made in the Studio.
  const crop = raw.crop ?? { left: 0, right: 0, top: 0, bottom: 0 };
  const width = Math.round(size.width * (1 - crop.left - crop.right));
  const height = Math.round(size.height * (1 - crop.top - crop.bottom));
  // The hotspot is measured on the full photo, so shift it to match the crop.
  const { x = 0.5, y = 0.5 } = raw.hotspot ?? {};
  const within = (at: number, start: number, end: number) =>
    `${Math.round(Math.min(1, Math.max(0, (at - start) / (1 - start - end))) * 100)}%`;
  const widths = WIDTHS.filter((w) => w < width);
  if (width <= WIDTHS.at(-1)!) widths.push(width);

  return {
    src: image.width(Math.min(1200, width)).url(),
    srcset: widths.map((w) => `${image.width(w).url()} ${w}w`).join(', '),
    width,
    height,
    alt: raw.alt ?? '',
    caption: raw.caption,
    focus: `${within(x, crop.left, crop.right)} ${within(y, crop.top, crop.bottom)}`,
  };
}

/** The picture for link previews: landscape, 1200 by 630, cut around the photo's focus point. */
export function shareUrl(raw: any): string | undefined {
  if (!raw?.asset) return undefined;
  return createImageUrlBuilder({ projectId, dataset }).image(raw).width(1200).height(630).fit('crop').format('jpg').quality(82).url();
}

export const toBody = (raw: any[] | null | undefined): Body =>
  (raw ?? []).map((block) =>
    block._type === 'photo' ? { ...block, photo: toPhoto(block) } : block,
  );
