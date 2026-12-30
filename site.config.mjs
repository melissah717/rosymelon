// The few settings the whole site depends on. Edit them here and nowhere else.
export const site = {
  name: 'rosymelon',
  // The live address. Used for search engines, RSS and the sitemap.
  url: 'https://rosymelon.com',
  tagline: 'Lifestyle & travel',
  description: 'Lifestyle and travel, from everywhere I go.',

  // The About page, one entry per paragraph.
  // If the About page is filled in under "About page" in the studio, that is used instead.
  about: [
    'A collection of memories that matter to me. Rosymelon is a system of places, pleasures, and passing through. I have a crazy appreciation for the mundane, the dramatic, and everything in between.',
    'An ongoing record of a life well lived. Written from the US and occasionally elsewhere.',
  ],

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
