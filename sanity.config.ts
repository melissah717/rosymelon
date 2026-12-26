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
    // There is only ever one About page, so it is not offered under "Create".
    templates: (all) => all.filter((t) => t.schemaType !== 'about'),
  },
  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title('Write')
          .items([
            S.documentTypeListItem('post').title('Posts'),
            S.documentTypeListItem('place').title('Places'),
            S.divider(),
            S.listItem()
              .title('About page')
              .id('about')
              .child(S.document().schemaType('about').documentId('about')),
          ]),
    }),
  ],
});
