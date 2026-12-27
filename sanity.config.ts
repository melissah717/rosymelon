import { defineConfig } from 'sanity';
import { structureTool, type StructureBuilder } from 'sanity/structure';
import { site } from './site.config.mjs';
import { schemaTypes } from './studio/schema';
import { Preview } from './studio/Preview';

const CATEGORIES = ['Travel', 'Lifestyle', 'Food and drink', 'Style', 'Guides'];

/** One entry in the left menu: the posts that match, most recently edited first. */
const posts = (S: StructureBuilder, title: string, id: string, extra: string) =>
  S.listItem()
    .title(title)
    .id(id)
    .child(
      S.documentList()
        .title(title)
        .id(id)
        .schemaType('post')
        .filter(`_type == "post"${extra}`)
        .defaultOrdering([{ field: '_updatedAt', direction: 'desc' }]),
    );

export default defineConfig({
  name: 'default',
  title: site.name,
  projectId: site.sanity.projectId,
  dataset: site.sanity.dataset,
  schema: {
    types: schemaTypes,
    // There is only ever one of each of these, so they are not offered under "Create".
    templates: (all) => all.filter((t) => !['about', 'socials', 'links', 'pictures'].includes(t.schemaType)),
  },
  plugins: [
    structureTool({
      // A post gets a Preview tab beside its form.
      defaultDocumentNode: (S, { schemaType }) =>
        schemaType === 'post'
          ? S.document().views([S.view.form(), S.view.component(Preview).title('Preview')])
          : S.document(),
      structure: (S) =>
        S.list()
          .title('Write')
          .items([
            // Posts sorted by how far along they are. A post with no stage set counts as Writing.
            posts(S, 'All posts', 'all', ''),
            S.divider(),
            posts(S, 'Ideas', 'ideas', ' && stage == "idea"'),
            posts(S, 'Writing', 'writing', ' && (!defined(stage) || stage == "writing")'),
            posts(S, 'Ready to publish', 'ready', ' && stage == "ready"'),
            posts(S, 'Published', 'published', ' && stage == "published"'),
            S.divider(),
            S.listItem()
              .title('By category')
              .id('categories')
              .child(
                S.list()
                  .title('By category')
                  .items([
                    ...CATEGORIES.map((category) =>
                      posts(S, category, category.toLowerCase().replace(/\W+/g, '-'), ` && category == "${category}"`),
                    ),
                    posts(S, 'No category', 'none', ' && !defined(category)'),
                  ]),
              ),
            S.divider(),
            S.documentTypeListItem('place').title('Places'),
            S.documentTypeListItem('tag').title('Tags'),
            S.divider(),
            S.listItem()
              .title('Socials')
              .id('socials')
              .child(S.document().schemaType('socials').documentId('socials')),
            S.listItem()
              .title('Links page')
              .id('links')
              .child(S.document().schemaType('links').documentId('links')),
            S.listItem()
              .title('About page')
              .id('about')
              .child(S.document().schemaType('about').documentId('about')),
          ]),
    }),
  ],
});
