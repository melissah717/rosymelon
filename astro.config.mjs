import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import sanity from '@sanity/astro';
import { site } from './site.config.mjs';

const { projectId, dataset } = site.sanity;

export default defineConfig({
  site: site.url,
  devToolbar: { enabled: false },
  integrations: [
    sitemap({ filter: (page) => !page.includes('/studio') && !page.includes('/preview') && !page.includes('/sample-') }),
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
