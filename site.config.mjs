// The few settings the whole site depends on. Edit them here and nowhere else.
export const site = {
  name: 'rosymelon',
  // The live address. Used for search engines, RSS and the sitemap.
  url: 'https://rosymelon.com',
  tagline: 'Lifestyle & travel',
  // What search results show under the site's name. About 150 characters at most.
  description: 'A lifestyle and travel blog about going places, buying things, and trying things, with honest rankings and the math behind them.',
  // The home page's title in search results and browser tabs.
  homeTitle: 'rosymelon | Lifestyle & travel blog',
  // The name posts are signed with, for search engines.
  author: 'Melon',

  // The About page, one entry per paragraph.
  // If the About page is filled in under "About page" in the studio, that is used instead.
  about: {
    paragraphs: [
      'I’m Melon, a girl in my 30s writing from the US, around a full-time job, usually before the sun comes up.',
      'This is a blog about going places, buying things, and trying things. I rank stuff, and I do the math. If something was a big waste of money, I’ll definitely say so.',
      'A few things about me:',
    ],
    // A bulleted list under the paragraphs.
    list: [
      'I have a background in tech and I built this custom website myself.',
      'Everything is shot from an iPhone.',
      'My partner Mr. Melon has nicer looking hands than me, which are featured in the socials.',
    ],
    // "Say hello": the address, and the words after it.
    email: 'contact@rosymelon.com',
    emailFor: 'for questions, corrections, and partnerships.',
  },

  // Where else to find you. Shown on the About page and in the footer.
  // If accounts are ever added under Socials in the studio, those are used instead.
  // `posts` is what goes in the About page's sentence: "I post <posts> on <name>".
  accounts: [
    { name: 'Instagram', handle: '@rosy.melon', url: 'https://www.instagram.com/rosy.melon/', note: 'Photographs and quick moments', posts: 'photos' },
    { name: 'TikTok', handle: '@rosy.melon', url: 'https://www.tiktok.com/@rosy.melon', note: 'Post photo guides', posts: 'save-able photo guides' },
    { name: 'YouTube', handle: '@rsymelon', url: 'https://www.youtube.com/@rsymelon', note: 'Mini travel vlogs and quick shorts', posts: 'short travel vlogs' },
  ],

  // How many posts the home page lists under "Latest entries", after the featured one.
  latestOnHome: 6,

  // From sanity.io/manage. While projectId is empty the site shows sample posts.
  // Neither value is secret, so it is fine to commit them.
  sanity: {
    projectId: '24jni95u',
    dataset: 'production',
  },
};
