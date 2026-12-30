# rosymelon

A travel blog. [Astro](https://astro.build) builds the pages, [Sanity](https://www.sanity.io) is where the posts are written, and Cloudflare hosts it.

## See it on your computer

```bash
npm install
npm run dev
```

Then open http://localhost:4321. Until your first post is published, every post is a sample.

## Set it up, once

Do these in order.

### 1. Sanity

1. Sign up at https://www.sanity.io/manage and create a project. Keep the dataset name `production` and leave it public.
2. Copy the project ID into `projectId` in `site.config.mjs`.
3. In the project, open **API > CORS origins** and add `http://localhost:4321`, with "Allow credentials" ticked.
4. Run `npm run dev` and open http://localhost:4321/studio to write.

The samples stay until your first post or picture set is published, then disappear.

### 2. GitHub

Create an empty repository on GitHub (no README), then run the two commands it shows under "push an existing repository".

### 3. Cloudflare

1. In the dashboard go to **Compute > Workers & Pages > Create application** and import the GitHub repository.
2. Build command: `npm run build`. Deploy command: `npm run deploy`.
3. The Worker's name must match `name` in `wrangler.jsonc`, which is `rosymelon`.
4. Put the address Cloudflare gives you, or your own domain, into `url` in `site.config.mjs`.
5. Add `https://studio.rosymelon.com` to Sanity's CORS origins, with "Allow credentials" ticked. That is where you write on the live site.

The addresses the site answers to are listed under `routes` in `wrangler.jsonc`. Cloudflare sets them up on deploy.

### 4. Make "Publish" update the live site

The site is rebuilt whenever it changes, so Sanity has to tell Cloudflare when you publish.

1. Cloudflare: open the Worker, then **Settings > Builds > Deploy Hooks**. Create one for the `main` branch and copy its URL. Treat the URL like a password.
2. Sanity: in **API > Webhooks**, create a webhook with that URL, method POST, on create, update and delete. Leave drafts off.

A published post is live once the build finishes.

## Writing

- **Blog posts** are the one kind of post. For a post about a restaurant, open "Restaurant details" in the Details tab to add what to order, the price and the address.
- **Preview**: open a post in the studio and choose the Preview tab, at the top right of the form, to see it as it will look on the site, on a desktop or a phone. It updates as you type and works before you publish.
- **Formats**: each post picks a layout in the Writing tab: Classic, Photo essay, Split cover or Journal. The markup is in `src/lib/article.ts` and the styles are at the foot of `src/styles/article.css`; a new format is a new entry in both, plus the list in `studio/schema.ts`.
- **Hotel details** in the Details tab (the stay, the room, the good, the bad, would I return?) show as a "Good to know" table at the bottom of a post.
- **Read more**, at the foot of the Writing tab, is a list of sources (name, optional link, optional note) shown at the end of a post.
- **Ratings** are out of 5 with one decimal, typed in the Details tab of any post that rates something. They show as stars: 3.2 fills three stars and a fifth of the next.
- A post has three tabs in the studio: **Writing**, **Details** (category, place, date, tags, rating, featured, sponsor) and **Search and sharing**.
- **Links** is a page of products you recommend, for affiliate links. Add them under "Links page" in the studio, each with a photo, brand, price and kind.
- The Photos page was removed (photos live on Instagram). The photo-set code is still there, unused, if it is ever wanted back. Drop in a whole batch at once.
- **Places** appear on the site only when something published is about them.
- **Tags** go on posts and picture sets. Each tag gets its own page once it is used.
- **Socials** and the **About page** each have one entry to fill in. Both show on the About page.
- **Affiliate links**: tick "This is an affiliate or paid link" on the link. The post then shows a disclosure and the link is marked for search engines.
- **Sponsored posts**: fill in "Sponsored by", also for a free meal or room, and the post says so at the top.

### Keeping trips private

The site never shows where you are going. Sanity's free plan has one catch: anything *published* there can be looked up by someone who knows how, even if the site does not show it. Drafts cannot. So keep upcoming places and unfinished posts as drafts until you are happy for people to know.

## The home page

It runs in a fixed order, like the front page of a magazine:

1. **Featured.** The newest post with "Feature on the home page" ticked. With none ticked, the newest post.
2. **Latest entries.** The next six posts. Change `latestOnHome` in `site.config.mjs` for a different number.

Every post is also in the searchable Archive. To list posts anywhere else, put this in a page:

```astro
<Latest count={3} />
<Latest count={6} category="Food and drink" />
<Latest count={4} tag="food" />
<Latest place="lisbon" />
<Latest count={5} look="rows" />
```

Leave out `count` to get all of them.

## Where things are

| To change | Open |
| --- | --- |
| Name, byline, address, Sanity project | `site.config.mjs` |
| Fonts, colors, spacing | `src/styles/global.css` |
| The melon | `public/melon.webp`, made from `art/melon-original.png` (favicon only for now) |
| Home page | `src/pages/index.astro` |
| How a post looks in lists | `src/components/Entry.astro` |
| Archive and its search | `src/pages/archive.astro` |
| Section pages | `src/pages/blog.astro`, `links.astro`, `about.astro` |
| Menu | `src/layouts/Page.astro` |
| Post page | `src/pages/[slug].astro`, `src/components/Prose.astro` |
| Fields in the editor | `studio/schema.ts` |
