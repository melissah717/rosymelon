import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import sanity from '@sanity/astro';
import { site } from './site.config.mjs';

const { projectId, dataset } = site.sanity;

// When each post last changed, so the sitemap can tell search engines what is new.
const changed = {};
if (projectId) {
  try {
    const query = encodeURIComponent('*[_type == "post" && defined(slug.current)]{ "slug": slug.current, "at": coalesce(updated, date) }');
    const reply = await fetch(`https://${projectId}.api.sanity.io/v2026-12-01/data/query/${dataset}?query=${query}`);
    for (const { slug, at } of (await reply.json()).result ?? []) if (at) changed[`${site.url}/${slug}/`] = at;
  } catch {
    // The sitemap still lists every page, only without dates.
  }
}

export default defineConfig({
  site: site.url,
  devToolbar: { enabled: false },
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/studio') && !page.includes('/preview') && !page.includes('/sample-'),
      serialize: (item) => (changed[item.url] ? { ...item, lastmod: new Date(changed[item.url]).toISOString() } : item),
    }),
    // The writing room at /studio only exists once there is a Sanity project behind it.
    ...(projectId
      ? [
          sanity({
            projectId,
            dataset,
            apiVersion: '2026-12-01',
            useCdn: false,
            studioBasePath: '/studio',
            studioRouterHistory: 'hash',
          }),
          react(),
        ]
      : []),
  ],
});
