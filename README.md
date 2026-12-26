# rosymelon

A travel blog. [Astro](https://astro.build) builds the pages, [Sanity](https://www.sanity.io) is where the posts are written, and Cloudflare hosts it.

## See it on your computer

```bash
npm install
npm run dev
```

Then open http://localhost:4321. Until Sanity is connected, every post is a sample.

## Set it up, once

Do these in order.

### 1. Sanity

1. Sign up at https://www.sanity.io/manage and create a project. Keep the dataset name `production` and leave it public.
2. Copy the project ID into `projectId` in `site.config.mjs`.
3. In the project, open **API > CORS origins** and add `http://localhost:4321`, with "Allow credentials" ticked.
4. Run `npm run dev` and open http://localhost:4321/studio to write.

The samples disappear as soon as the project ID is in place.

### 2. GitHub

Create an empty repository on GitHub (no README), then run the two commands it shows under "push an existing repository".

### 3. Cloudflare

1. In the dashboard go to **Compute > Workers & Pages > Create application** and import the GitHub repository.
2. Build command: `npm run build`. Deploy command: `npm run deploy`.
3. The Worker's name must match `name` in `wrangler.jsonc`, which is `rosymelon`.
4. Put the address Cloudflare gives you, or your own domain, into `url` in `site.config.mjs`.
5. Add that same address to Sanity's CORS origins, with "Allow credentials" ticked. Now `/studio` works on the live site too.

### 4. Make "Publish" update the live site

The site is rebuilt whenever it changes, so Sanity has to tell Cloudflare when you publish.

1. Cloudflare: open the Worker, then **Settings > Builds > Deploy Hooks**. Create one for the `main` branch and copy its URL. Treat the URL like a password.
2. Sanity: in **API > Webhooks**, create a webhook with that URL, method POST, on create, update and delete. Leave drafts off.

A published post is live once the build finishes.

## Writing

- **Places** are added first, even before you go. A place is outlined on the home page until a post about it is published, then it turns solid black.
- **Posts** each belong to one place. Several posts about one place get a page of their own.
- **Affiliate links**: tick "This is an affiliate or paid link" on the link. The post then shows a disclosure and the link is marked for search engines.
- **Sponsored posts**: fill in "Sponsored by" and the post says so at the top.

## Where things are

| To change | Open |
| --- | --- |
| Name, address, Sanity project | `site.config.mjs` |
| Fonts, colours, spacing | `src/styles/global.css` |
| Home page | `src/pages/index.astro`, `src/components/Route.astro` |
| Post page | `src/pages/[slug].astro`, `src/components/Prose.astro` |
| Fields in the editor | `studio/schema.ts` |
