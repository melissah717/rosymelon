// The few settings the whole site depends on. Edit them here and nowhere else.
export const site = {
  name: 'rosymelon',
  // Your real address once Cloudflare is connected. Used for search engines, RSS and the sitemap.
  url: 'https://example.com',
  description: 'Notes from everywhere I go.',

  // How many of the newest posts the home page shows.
  latestOnHome: 5,

  // From sanity.io/manage. While projectId is empty the site shows sample posts.
  // Neither value is secret, so it is fine to commit them.
  sanity: {
    projectId: '',
    dataset: 'production',
  },
};
