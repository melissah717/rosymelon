import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { site } from './site.config.mjs';
import { schemaTypes } from './studio/schema';

export default defineConfig({
  name: 'default',
  title: site.name,
  projectId: site.sanity.projectId,
  dataset: site.sanity.dataset,
  schema: {
    types: schemaTypes,
    // There is only ever one of each of these, so they are not offered under "Create".
    templates: (all) => all.filter((t) => !['about', 'socials', 'links'].includes(t.schemaType)),
  },
  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title('Write')
          .items([
            S.listItem()
              .title('Blog posts')
              .id('stories')
              .child(
                S.documentList()
                  .title('Blog posts')
                  .schemaType('post')
                  .filter('_type == "post" && section != "restaurant"')
                  .defaultOrdering([{ field: 'date', direction: 'desc' }]),
              ),
            S.listItem()
              .title('Restaurant reviews')
              .id('restaurants')
              .child(
                S.documentList()
                  .title('Restaurant reviews')
                  .schemaType('post')
                  .filter('_type == "post" && section == "restaurant"')
                  .defaultOrdering([{ field: 'date', direction: 'desc' }]),
              ),
            S.documentTypeListItem('pictures').title('Photos'),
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
