import { createClient } from '@sanity/client';
import { createImageUrlBuilder } from '@sanity/image-url';
import { site } from '../../site.config.mjs';
import { sample } from './sample';
import type { Body, Content, Photo, PictureSet, Place, Post, Section, Tag } from './types';

const { projectId, dataset } = site.sanity;

const samples: Content = { ...sample, placeholder: true };

const WIDTHS = [480, 800, 1200, 1800, 2400];

function toPhoto(raw: any): Photo | undefined {
  if (!raw?.asset || !raw.size) return undefined;
  const image = createImageUrlBuilder({ projectId, dataset }).image(raw).auto('format').quality(80);

  // The photo's shape after any crop made in the Studio.
  const crop = raw.crop ?? { left: 0, right: 0, top: 0, bottom: 0 };
  const width = Math.round(raw.size.width * (1 - crop.left - crop.right));
  const height = Math.round(raw.size.height * (1 - crop.top - crop.bottom));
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

const toBody = (raw: any[] | null): Body =>
  (raw ?? []).map((block) =>
    block._type === 'photo' ? { ...block, photo: toPhoto(block) } : block,
  );

const PLACE = `name, "slug": slug.current, country`;
const TAGS = `"tags": coalesce(tags[defined(@->slug.current)]->{ name, "slug": slug.current }, [])`;
const PHOTO = `..., "size": asset->metadata.dimensions`;
const BODY = `body[]{ ..., _type == "photo" => { ${PHOTO} } }`;

async function load(): Promise<Content> {
  if (!projectId) return samples;

  const client = createClient({
    projectId,
    dataset,
    apiVersion: '2026-12-01',
    useCdn: false,
    perspective: 'published',
  });

  const raw = await client.fetch<{ posts: any[]; pictures: any[]; accounts: any[] | null; links: any[] | null; about: any }>(`{
    "posts": *[_type == "post" && defined(slug.current) && defined(place->slug.current)]
      | order(date desc) {
        "section": coalesce(section, "story"), title, "slug": slug.current, date, summary, sponsor,
        restaurant, rating, featured, category, updated, seo, ${TAGS},
        place->{ ${PLACE} }, cover{ ${PHOTO} }, ${BODY}
      },
    "pictures": *[_type == "pictures" && defined(place->slug.current)] | order(date desc) {
      title, date, place->{ ${PLACE} }, ${TAGS}, "photos": photos[]{ ${PHOTO} }
    },
    "accounts": *[_id == "socials"][0].accounts[]{ name, handle, url, note },
    "links": *[_id == "links"][0].items[defined(url)]{ title, url, note, affiliate },
    "about": *[_id == "about"][0]{ title, email, photo{ ${PHOTO} }, ${BODY} }
  }`);

  // Until something is published, the samples stand in so there is a design to look at.
  if (raw.posts.length === 0 && raw.pictures.length === 0) return samples;

  return {
    posts: raw.posts.map((p): Post => ({ ...p, cover: toPhoto(p.cover), body: toBody(p.body) })),
    pictures: raw.pictures
      .map((s): PictureSet => ({ ...s, photos: (s.photos ?? []).map(toPhoto).filter(Boolean) }))
      .filter((s) => s.photos.length > 0),
    accounts: raw.accounts ?? [],
    links: raw.links ?? [],
    about: {
      title: raw.about?.title ?? 'About',
      email: raw.about?.email,
      photo: toPhoto(raw.about?.photo),
      body: toBody(raw.about?.body),
    },
  };
}

let content: Promise<Content> | undefined;

/** Everything on the site. Fetched once per build, and fresh on each reload while developing. */
export const getContent = () => (import.meta.env.DEV ? load() : (content ??= load()));

interface Filter {
  count?: number;
  section?: Section;
  tag?: string;
  place?: string;
  /** How many of the newest to leave out, for when they are already on the page. */
  skip?: number;
}

/** The newest posts, optionally from one section, tag or place. Leave out `count` to get them all. */
export function latest(posts: Post[], { count = Infinity, section, tag, place, skip = 0 }: Filter = {}) {
  return posts
    .filter(
      (p) =>
        (!section || p.section === section) &&
        (!tag || p.tags.some((t) => t.slug === tag)) &&
        (!place || p.place.slug === place),
    )
    .slice(skip, skip + count);
}

/** What to read after a post: same place first, then shared tags, then whatever is newest. */
export function related(posts: Post[], post: Post, count: number) {
  const tags = new Set(post.tags.map((t) => t.slug));
  const score = (p: Post) =>
    (p.place.slug === post.place.slug ? 2 : 0) + p.tags.filter((t) => tags.has(t.slug)).length;
  return posts
    .filter((p) => p !== post)
    .sort((a, b) => score(b) - score(a) || b.date.localeCompare(a.date))
    .slice(0, count);
}

export const sectionNames: Record<Section, string> = { story: 'Blog', restaurant: 'Restaurant' };

/** The small label over a headline: the post's category, or else its section. */
export const kind = (post: Post) => post.category ?? sectionNames[post.section];

export function readingTime(body: Body) {
  const words = body
    .flatMap((b: any) => (b._type === 'block' ? b.children.map((c: any) => c.text) : []))
    .join(' ')
    .split(/\s+/).length;
  return `${Math.max(1, Math.round(words / 220))} min read`;
}

/** Places that have something published about them, in the order they were first written about. */
export function placesVisited({ posts, pictures }: Content): Place[] {
  const oldestFirst = [...posts, ...pictures].sort((a, b) => a.date.localeCompare(b.date));
  return [...new Map(oldestFirst.map(({ place }) => [place.slug, place])).values()].filter(Boolean);
}

/** Tags in use, most used first. */
export function tagsInUse({ posts, pictures }: Content): Array<Tag & { count: number }> {
  const tags = new Map<string, Tag & { count: number }>();
  for (const { slug, name } of [...posts, ...pictures].flatMap((item) => item.tags)) {
    tags.set(slug, { slug, name, count: (tags.get(slug)?.count ?? 0) + 1 });
  }
  return [...tags.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

export const verdicts = { again: 'Would go back', once: 'Glad I went once', skip: 'Skip it' };

export const hasAffiliateLinks = (body: Body) =>
  body.some((b: any) => b.markDefs?.some((m: any) => m._type === 'link' && m.affiliate));

export const monthYear = (date: string) =>
  new Date(date).toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });
