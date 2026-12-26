import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { site } from '../../site.config.mjs';
import { getContent } from '../lib/content';

export async function GET(context: APIContext) {
  const { posts } = await getContent();
  return rss({
    title: site.name,
    description: site.description,
    site: context.site!,
    items: posts.map((post) => ({
      title: post.title,
      description: post.summary,
      pubDate: new Date(post.date),
      link: `/${post.slug}/`,
    })),
  });
}
