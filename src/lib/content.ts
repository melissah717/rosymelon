import { createClient } from '@sanity/client';
import { createImageUrlBuilder } from '@sanity/image-url';
import { site } from '../../site.config.mjs';
import { sample } from './sample';
import type { Body, Content, Photo, Place, Post } from './types';

const { projectId, dataset } = site.sanity;

export const isSample = !projectId;

const WIDTHS = [480, 800, 1200, 1800, 2400];

function toPhoto(raw: any): Photo | undefined {
  if (!raw?.asset || !raw.size) return undefined;
  const image = createImageUrlBuilder({ projectId, dataset }).image(raw).auto('format').quality(80);

  // The photo's shape after any crop made in the Studio.
  const crop = raw.crop ?? { left: 0, right: 0, top: 0, bottom: 0 };
  const width = Math.round(raw.size.width * (1 - crop.left - crop.right));
  const height = Math.round(raw.size.height * (1 - crop.top - crop.bottom));
  const widths = WIDTHS.filter((w) => w < width);
  if (width <= WIDTHS.at(-1)!) widths.push(width);

  return {
    src: image.width(Math.min(1200, width)).url(),
    srcset: widths.map((w) => `${image.width(w).url()} ${w}w`).join(', '),
    width,
    height,
    alt: raw.alt ?? '',
    caption: raw.caption,
  };
}

const toBody = (raw: any[] | null): Body =>
  (raw ?? []).map((block) =>
    block._type === 'photo' ? { ...block, photo: toPhoto(block) } : block,
  );

const PLACE = `name, "slug": slug.current, country, arrival`;
const PHOTO = `..., "size": asset->metadata.dimensions`;
const BODY = `body[]{ ..., _type == "photo" => { ${PHOTO} } }`;

async function load(): Promise<Content> {
  if (isSample) return sample;

  const client = createClient({
    projectId,
    dataset,
    apiVersion: '2026-12-01',
    useCdn: false,
    perspective: 'published',
  });

  const raw = await client.fetch<{ posts: any[]; places: Place[]; about: any }>(`{
    "posts": *[_type == "post" && defined(slug.current) && defined(place->slug.current)]
      | order(date desc) {
        title, "slug": slug.current, date, summary, sponsor,
        place->{ ${PLACE} }, cover{ ${PHOTO} }, ${BODY}
      },
    "places": *[_type == "place" && defined(slug.current)] | order(arrival asc) { ${PLACE} },
    "about": *[_id == "about"][0]{ title, photo{ ${PHOTO} }, ${BODY} }
  }`);

  return {
    posts: raw.posts.map((p): Post => ({ ...p, cover: toPhoto(p.cover), body: toBody(p.body) })),
    places: raw.places,
    about: {
      title: raw.about?.title ?? 'About',
      photo: toPhoto(raw.about?.photo),
      body: toBody(raw.about?.body),
    },
  };
}

let content: Promise<Content> | undefined;

/** Everything on the site. Fetched once per build, and fresh on each reload while developing. */
export const getContent = () => (import.meta.env.DEV ? load() : (content ??= load()));

/** A place with one post links straight to it. With more, it gets a page listing them. */
export function placeHref(place: Place, posts: Post[]): string | undefined {
  const here = posts.filter((p) => p.place.slug === place.slug);
  if (here.length === 0) return undefined;
  return here.length === 1 ? `/${here[0].slug}/` : `/places/${place.slug}/`;
}

export const hasAffiliateLinks = (body: Body) =>
  body.some((b: any) => b.markDefs?.some((m: any) => m._type === 'link' && m.affiliate));

export const monthYear = (date: string) =>
  new Date(date).toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });
