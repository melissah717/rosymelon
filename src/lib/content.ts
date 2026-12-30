import { createClient } from '@sanity/client';
import { site } from '../../site.config.mjs';
import { sample } from './sample';
import { shareUrl, toBody, toPhoto } from './photo';

export { hasAffiliateLinks, kind, label, monthYear, readingTime, stars, verdicts } from './article';
import type { Content, PictureSet, Place, Post, Tag } from './types';

const { projectId, dataset } = site.sanity;

const samples: Content = { ...sample, placeholder: true };

const PLACE = `name, "slug": slug.current, country`;
const TAGS = `"tags": coalesce(tags[defined(@->name)]->{ name, "slug": slug.current }, [])`;

/** A tag's page address comes from its name ("Day trips" becomes day-trips), so there is nothing to fill in. */
const slugify = (name: string) =>
  name
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
const named = (tags: { name: string; slug?: string }[] | undefined) =>
  (tags ?? []).map((t) => ({ name: t.name, slug: t.slug || slugify(t.name) })).filter((t) => t.slug);
const PHOTO = `..., "size": asset->metadata.dimensions`;
const BODY = `body[]{ ..., _type == "photo" => { ${PHOTO} } }`;

/** A place counts only once it is published with a web address. */
const known = (place: Place | null): Place | undefined => (place?.slug ? place : undefined);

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
    "posts": *[_type == "post" && defined(slug.current)]
      | order(date desc) {
        title, "slug": slug.current, date, summary, sponsor,
        restaurant, hotel, sources, rating, featured, format, category, updated, seo, ${TAGS},
        place->{ ${PLACE} }, cover{ ${PHOTO} }, ${BODY}
      },
    "pictures": *[_type == "pictures"] | order(date desc) {
      title, date, place->{ ${PLACE} }, ${TAGS}, "photos": photos[]{ ${PHOTO} }
    },
    "accounts": *[_id == "socials"][0].accounts[]{ name, handle, url, note },
    "links": *[_id == "links"][0].items[defined(url)]{ title, url, note, shop, price, category, affiliate, photo{ ${PHOTO} } },
    "about": *[_id == "about"][0]{ title, email, photo{ ${PHOTO} }, ${BODY} }
  }`);

  // Until something is published, the samples stand in so there is a design to look at.
  if (raw.posts.length === 0 && raw.pictures.length === 0) return samples;

  return {
    posts: raw.posts.map((p): Post => ({ ...p, tags: named(p.tags), place: known(p.place), cover: toPhoto(p.cover), share: shareUrl(p.seo?.image ?? p.cover), body: toBody(p.body) })),
    pictures: raw.pictures
      .map((s): PictureSet => ({ ...s, tags: named(s.tags), place: known(s.place), photos: (s.photos ?? []).map(toPhoto).filter(Boolean) }))
      .filter((s) => s.photos.length > 0),
    accounts: raw.accounts?.length ? raw.accounts : site.accounts,
    links: (raw.links ?? []).map((link) => ({ ...link, photo: toPhoto(link.photo) })),
    about: {
      title: raw.about?.title ?? 'About',
      email: raw.about?.email ?? site.about.email,
      photo: toPhoto(raw.about?.photo),
      // The text in site.config.mjs stands in until the About page is written in the studio.
      body: raw.about?.body?.length ? toBody(raw.about.body) : sample.about.body,
    },
  };
}

let content: Promise<Content> | undefined;

/** Everything on the site. Fetched once per build, and fresh on each reload while developing. */
export const getContent = () => (import.meta.env.DEV ? load() : (content ??= load()));

interface Filter {
  count?: number;
  category?: string;
  tag?: string;
  place?: string;
  /** How many of the newest to leave out, for when they are already on the page. */
  skip?: number;
}

/** The newest posts, optionally from one category, tag or place. Leave out `count` to get them all. */
export function latest(posts: Post[], { count = Infinity, category, tag, place, skip = 0 }: Filter = {}) {
  return posts
    .filter(
      (p) =>
        (!category || p.category === category) &&
        (!tag || p.tags.some((t) => t.slug === tag)) &&
        (!place || p.place?.slug === place),
    )
    .slice(skip, skip + count);
}

/** What to read after a post: same place first, then shared tags, then whatever is newest. */
export function related(posts: Post[], post: Post, count: number) {
  const tags = new Set(post.tags.map((t) => t.slug));
  const score = (p: Post) =>
    (post.place && p.place?.slug === post.place.slug ? 2 : 0) + p.tags.filter((t) => tags.has(t.slug)).length;
  return posts
    .filter((p) => p !== post)
    .sort((a, b) => score(b) - score(a) || b.date.localeCompare(a.date))
    .slice(0, count);
}

/** Places that have something published about them, in the order they were first written about. */
export function placesVisited({ posts, pictures }: Content): Place[] {
  const oldestFirst = [...posts, ...pictures].sort((a, b) => a.date.localeCompare(b.date));
  const places = oldestFirst.flatMap(({ place }) => (place?.slug ? [place] : []));
  return [...new Map(places.map((place) => [place.slug, place])).values()];
}

/** Tags in use, most used first. */
export function tagsInUse({ posts, pictures }: Content): Array<Tag & { count: number }> {
  const tags = new Map<string, Tag & { count: number }>();
  for (const { slug, name } of [...posts, ...pictures].flatMap((item) => item.tags)) {
    tags.set(slug, { slug, name, count: (tags.get(slug)?.count ?? 0) + 1 });
  }
  return [...tags.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

