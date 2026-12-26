// The few settings the whole site depends on. Edit them here and nowhere else.
export const site = {
  name: 'rosymelon',
  // The live address. Used for search engines, RSS and the sitemap.
  url: 'https://rosymelon.com',
  tagline: 'Lifestyle & travel',
  description: 'Lifestyle and travel, from everywhere I go.',

  // How many posts the home page lists under "Latest entries", after the featured one.
  latestOnHome: 6,

  // From sanity.io/manage. While projectId is empty the site shows sample posts.
  // Neither value is secret, so it is fine to commit them.
  sanity: {
    projectId: '24jni95u',
    dataset: 'production',
  },
};
