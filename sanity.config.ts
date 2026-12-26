import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { site } from './site.config.mjs';
import { schemaTypes } from './studio/schema';
import { Preview } from './studio/Preview';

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
      // A post gets a Preview tab beside its form.
      defaultDocumentNode: (S, { schemaType }) =>
        schemaType === 'post'
          ? S.document().views([S.view.form(), S.view.component(Preview).title('Preview')])
          : S.document(),
      structure: (S) =>
        S.list()
          .title('Write')
          .items([
            S.listItem()
              .title('Blog posts')
              .id('posts')
              .child(
                S.documentList()
                  .title('Blog posts')
                  .schemaType('post')
                  .filter('_type == "post"')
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
