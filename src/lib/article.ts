// The whole of a post's page, as HTML. The site uses it when it is built, and the studio's
// Preview tab uses the very same code in the browser, so the two cannot drift apart.
// Its styles are in src/styles/article.css.
import { escapeHTML, toHTML } from '@portabletext/to-html';
import { site } from '../../site.config.mjs';
import type { Photo, Post } from './types';

const e = (value: unknown) => escapeHTML(String(value ?? ''));

export const verdicts = { again: 'Would go back', once: 'Glad I went once', skip: 'Skip it' };

export const monthYear = (date: string) =>
  new Date(date).toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });

export function readingTime(body: Post['body']) {
  const words = body
    .flatMap((b: any) => (b._type === 'block' ? (b.children ?? []).map((c: any) => c.text) : []))
    .join(' ')
    .split(/\s+/).length;
  return `${Math.max(1, Math.round(words / 220))} min read`;
}

export const hasAffiliateLinks = (body: Post['body']) =>
  body.some((b: any) => b.markDefs?.some((m: any) => m._type === 'link' && m.affiliate));

/** The small label over a headline: the post's category, if it has one. */
export const kind = (post: Post) => post.category ?? 'Blog';

/** The same, with the place after it when the post has one. */
export const label = (post: Post) => [kind(post), post.place?.name].filter(Boolean).join(', ');

function img(photo: Photo, sizes: string, first = false) {
  const attrs = [
    `src="${e(photo.src)}"`,
    photo.srcset && `srcset="${e(photo.srcset)}" sizes="${e(sizes)}"`,
    `width="${photo.width}" height="${photo.height}"`,
    `alt="${e(photo.alt)}"`,
    first ? 'loading="eager" fetchpriority="high"' : 'loading="lazy"',
    photo.focus && `style="object-position: ${e(photo.focus)}"`,
    'decoding="async"',
  ];
  return `<img ${attrs.filter(Boolean).join(' ')} />`;
}

interface Row {
  label: string;
  value?: string;
  href?: string;
}

function facts(rows: Row[], title?: string) {
  const shown = rows.filter((row) => row.value);
  if (shown.length === 0) return '';
  const list = shown
    .map(
      ({ label, value, href }) =>
        `<div><dt>${e(label)}</dt><dd>${href ? `<a href="${e(href)}">${e(value)}</a>` : e(value)}</dd></div>`,
    )
    .join('');
  return `<section class="facts">${title ? `<h2>${e(title)}</h2>` : ''}<dl>${list}</dl></section>`;
}

const hostname = (url?: string) => {
  try {
    return url ? new URL(url).hostname.replace(/^www\./, '') : undefined;
  } catch {
    return undefined;
  }
};

export function bodyHtml(body: Post['body']) {
  return toHTML(body as any, {
    onMissingComponent: false,
    components: {
      types: {
        photo: ({ value }: any) =>
          value.photo
            ? `<figure${value.wide ? ' class="wide"' : ''}>${img(
                value.photo,
                value.wide ? '(min-width: 60rem) 65vw, 100vw' : '(min-width: 42rem) 38rem, 100vw',
              )}${value.photo.caption ? `<figcaption>${e(value.photo.caption)}</figcaption>` : ''}</figure>`
            : '',
        facts: ({ value }: any) => facts(value.rows ?? [], value.title),
      },
      marks: {
        link: ({ children, value }: any) =>
          `<a href="${e(value?.href)}"${value?.affiliate ? ' rel="sponsored noopener"' : ''}>${children}</a>`,
      },
    },
  });
}

/**
 * A rating as five stars, filled as far as the number goes: 3.2 fills three stars and a fifth of the next.
 * Screen readers hear "Rated 3.2 out of 5".
 */
export function stars(rating: number): string {
  const value = Math.min(5, Math.max(0, Math.round(Number(rating) * 10) / 10));
  if (!Number.isFinite(value)) return '';
  const five = '<i>★</i>'.repeat(5);
  return `<span class="stars" role="img" aria-label="Rated ${value} out of 5">${five}<span aria-hidden="true" style="width:${value * 20}%">${five}</span></span>`;
}

export function articleHtml(post: Post) {
  const { verdict, cuisine, order, price, address, map, website } = post.restaurant ?? {};
  const details = facts([
    { label: 'Verdict', value: verdict && verdicts[verdict] },
    { label: 'Kind of food', value: cuisine },
    { label: 'What to order', value: order },
    { label: 'Price for one', value: price },
    { label: 'Where', value: address ?? (map && 'See it on a map'), href: map },
    { label: 'Website', value: hostname(website), href: website },
  ]);
  const where = [post.place?.name, post.place?.country].filter(Boolean).join(', ');
  const placeLink = post.place?.slug && where;
  const { cover } = post;

  const hotel = facts(
    [
      { label: 'The stay', value: post.hotel?.stay },
      { label: 'The room', value: post.hotel?.room },
      { label: 'The good', value: post.hotel?.good },
      { label: 'The bad', value: post.hotel?.bad },
      { label: 'Would I return?', value: post.hotel?.again },
    ],
    'Good to know',
  );

  const listed = (post.sources ?? []).filter((source) => source?.title);
  const sources =
    listed.length > 0 &&
    `<section class="sources"><h2>Read more</h2><ol>${listed
      .map(
        ({ title, url, note }) =>
          `<li>${url ? `<a href="${e(url)}" rel="noopener">${e(title)}</a>` : e(title)}${
            note ? `<span class="quiet">${e(note)}</span>` : ''
          }</li>`,
      )
      .join('')}</ol></section>`;

  const format = post.format ?? 'classic';

  const header = [
    '<header class="inset">',
    `<p class="label"><a href="/blog/">${e(kind(post))}</a>`,
    placeLink && `<a href="/places/${e(post.place!.slug)}/">${e(where)}</a>`,
    '</p>',
    `<h1>${e(post.title)}</h1>`,
    post.summary && `<p class="summary">${e(post.summary)}</p>`,
    post.rating && `<p class="rating">${stars(post.rating)}</p>`,
    '<p class="quiet">',
    post.date && e(monthYear(post.date)),
    ` <span>${e(readingTime(post.body))}</span>`,
    post.updated && `<span>Updated ${e(monthYear(post.updated))}</span>`,
    '</p>',
    post.sponsor && `<p class="small sponsor">Paid partnership with ${e(post.sponsor)}.</p>`,
    '</header>',
  ]
    .filter(Boolean)
    .join('');

  // A journal entry opens straight into the writing. Its main photo is still used in lists.
  const figure =
    cover && format !== 'journal'
      ? `<figure class="cover inset${cover.height > cover.width ? ' tall' : ''}">${img(cover, '100vw', true)}${
          cover.caption ? `<figcaption class="quiet">${e(cover.caption)}</figcaption>` : ''
        }</figure>`
      : '';

  // Where the title and the main photo go is the main thing a format changes.
  const top = {
    classic: header + figure,
    essay: figure + header,
    split: `<div class="top">${header}${figure}</div>`,
    journal: header,
  }[format];

  return [
    `<div class="format-${format}">`,
    top,
    details && `<div class="review inset">${details}</div>`,
    `<div class="body"><div class="prose">${bodyHtml(post.body)}</div></div>`,
    hotel && `<div class="review hotel inset">${hotel}</div>`,
    sources && `<div class="review hotel inset">${sources}</div>`,
    post.tags.length > 0 &&
      `<div class="tags"><ul class="small" aria-label="Tags">${post.tags
        .map((tag) => `<li><a href="/tags/${e(tag.slug)}/">${e(tag.name)}</a></li>`)
        .join('')}</ul></div>`,
    hasAffiliateLinks(post.body) &&
      `<p class="disclosure quiet">Some links in this post are affiliate links. If you buy through one, ${e(
        site.name,
      )} may earn a commission at no extra cost to you.</p>`,
    '</div>',
  ]
    .filter(Boolean)
    .join('');
}
