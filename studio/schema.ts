import { BodyInput } from './BodyInput';
import { defineArrayMember, defineField, defineType } from 'sanity';

// Addresses the site already uses for its own pages.
const TAKEN = ['about', 'blog', 'preview', 'links', 'photos', 'stories', 'restaurants', 'pictures', 'socials', 'tags', 'places', 'archive', 'studio', 'sample', '404'];

const tagsField = defineField({
  name: 'tags',
  title: 'Tags',
  type: 'array',
  of: [defineArrayMember({ type: 'reference', to: [{ type: 'tag' }] })],
  validation: (r) => r.unique(),
});

const photoFields = [
  defineField({
    name: 'alt',
    title: 'Describe the photo',
    type: 'string',
    description: 'For readers who cannot see it, and for search engines.',
    validation: (r) => r.required(),
  }),
  defineField({ name: 'caption', title: 'Caption', type: 'string' }),
];

const body = defineType({
  name: 'body',
  title: 'Body',
  type: 'array',
  of: [
    defineArrayMember({
      type: 'block',
      styles: [
        { title: 'Text', value: 'normal' },
        { title: 'Heading', value: 'h2' },
        { title: 'Smaller heading', value: 'h3' },
        { title: 'Pull quote', value: 'blockquote' },
      ],
      marks: {
        decorators: [
          { title: 'Bold', value: 'strong' },
          { title: 'Italic', value: 'em' },
        ],
        annotations: [
          {
            name: 'link',
            title: 'Link',
            type: 'object',
            fields: [
              defineField({
                name: 'href',
                title: 'Address',
                type: 'url',
                validation: (r) =>
                  r.required().uri({ allowRelative: true, scheme: ['http', 'https', 'mailto'] }),
              }),
              defineField({
                name: 'affiliate',
                title: 'This is an affiliate or paid link',
                type: 'boolean',
                description:
                  'Marks the link for search engines and adds the disclosure line to the post.',
                initialValue: false,
              }),
            ],
          },
        ],
      },
    }),
    defineArrayMember({
      name: 'photo',
      title: 'Photo',
      type: 'image',
      options: { hotspot: true },
      fields: [
        ...photoFields,
        defineField({
          name: 'wide',
          title: 'Make it wide',
          type: 'boolean',
          description: 'Lets the photo run past the text column.',
          initialValue: false,
        }),
      ],
    }),
    defineArrayMember({
      name: 'facts',
      title: 'Good to know',
      type: 'object',
      description: 'A short table for the practical part: getting there, where you stayed, costs.',
      fields: [
        defineField({ name: 'title', type: 'string', initialValue: 'Good to know' }),
        defineField({
          name: 'rows',
          type: 'array',
          of: [
            defineArrayMember({
              type: 'object',
              name: 'row',
              fields: [
                defineField({ name: 'label', type: 'string', validation: (r) => r.required() }),
                defineField({ name: 'value', type: 'text', rows: 2, validation: (r) => r.required() }),
              ],
              preview: { select: { title: 'label', subtitle: 'value' } },
            }),
          ],
        }),
      ],
    }),
  ],
});

const place = defineType({
  name: 'place',
  title: 'Place',
  type: 'document',
  description:
    'Shown on the site only once a post or picture set about it is published. Publish a place after you have been: anything published in Sanity can be looked up by someone determined, drafts cannot.',
  fields: [
    defineField({ name: 'name', type: 'string', validation: (r) => r.required() }),
    defineField({
      name: 'slug',
      title: 'Web address',
      type: 'slug',
      options: { source: 'name' },
      validation: (r) => r.required(),
    }),
    defineField({ name: 'country', type: 'string' }),
  ],
  preview: { select: { title: 'name', subtitle: 'country' } },
});

const post = defineType({
  name: 'post',
  title: 'Post',
  type: 'document',
  // Tabs across the top of a post, so the writing is not buried under the settings.
  groups: [
    { name: 'writing', title: 'Writing', default: true },
    { name: 'details', title: 'Details' },
    { name: 'search', title: 'Search and sharing' },
  ],
  fields: [
    defineField({
      name: 'stage',
      title: 'Stage',
      type: 'string',
      group: 'writing',
      description: 'Only for you: it sorts the post into Ideas, Writing or Ready in the left menu. It does not publish anything.',
      options: {
        list: [
          { title: 'Idea', value: 'idea' },
          { title: 'Writing', value: 'writing' },
          { title: 'Ready to publish', value: 'ready' },
          { title: 'Published', value: 'published' },
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'writing',
    }),
    defineField({
      name: 'format',
      title: 'Format',
      type: 'string',
      group: 'writing',
      description: 'How the page is laid out. Try each one in the Preview tab.',
      options: {
        list: [
          { title: 'Classic: title, one wide photo, a column of text', value: 'classic' },
          { title: 'Photo essay: edge-to-edge main photo, photos at mixed sizes', value: 'essay' },
          { title: 'Split cover: tall main photo beside the title', value: 'split' },
          { title: 'Journal: no main photo on the page, a large opening line, small photos', value: 'journal' },
        ],
        layout: 'radio',
      },
      initialValue: 'classic',
    }),
    defineField({
      name: 'category',
      title: 'Category',
      type: 'string',
      group: 'details',
      description: 'Shown in small capitals over the headline. Leave empty and it says Blog.',
      // The left menu's "By category" list in sanity.config.ts repeats these names.
      options: { list: ['Travel', 'Lifestyle', 'Food and drink', 'Style', 'Guides'] },
    }),
    defineField({
      name: 'title',
      group: 'writing',
      type: 'string',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Web address',
      type: 'slug',
      group: 'details',
      options: { source: 'title' },
      validation: (r) =>
        r.required().custom((slug) =>
          slug?.current && TAKEN.includes(slug.current)
            ? 'The site already has a page at this address. Pick another.'
            : true,
        ),
    }),
    defineField({
      name: 'place',
      type: 'reference',
      group: 'details',
      description: 'Optional. Only for posts about somewhere.',
      to: [{ type: 'place' }],
    }),
    defineField({
      name: 'date',
      group: 'details',
      title: 'Date',
      type: 'date',
      initialValue: () => new Date().toISOString().slice(0, 10),
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'updated',
      title: 'Last updated',
      type: 'date',
      group: 'details',
      description: 'Fill in when you come back and change a post, such as new prices or a place that closed.',
      validation: (r) =>
        r.custom((updated, { document }) =>
          updated && document?.date && updated < (document.date as string)
            ? 'This is before the post was first published.'
            : true,
        ),
    }),
    defineField({
      name: 'summary',
      group: 'writing',
      title: 'Opening line',
      type: 'text',
      rows: 3,
      description: 'One or two sentences. Shown under the title, in search results and when shared.',
      validation: (r) => r.required().max(200),
    }),
    { ...tagsField, group: 'details' },
    defineField({
      name: 'rating',
      group: 'details',
      title: 'Rating, out of 5',
      type: 'number',
      description:
        'Any number from 0 to 5 with one decimal, such as 3.2 or 4.5. Shown as stars: 3.2 fills three stars and a fifth of the next. Leave empty on posts that are not rating anything.',
      validation: (r) => r.min(0).max(5).precision(1),
    }),
    defineField({
      name: 'featured',
      group: 'details',
      title: 'Feature on the home page',
      type: 'boolean',
      description: 'The newest featured post leads the home page. With none featured, the newest post does.',
      initialValue: false,
    }),
    defineField({
      name: 'restaurant',
      title: 'Restaurant details',
      description: 'Only for a post about one restaurant. Whatever you fill in shows as a short table under the main photo.',
      type: 'object',
      group: 'details',
      options: { collapsible: true, collapsed: true },
      fields: [
        defineField({
          name: 'verdict',
          title: 'Verdict',
          type: 'string',
          options: {
            list: [
              { title: 'Would go back', value: 'again' },
              { title: 'Glad I went once', value: 'once' },
              { title: 'Skip it', value: 'skip' },
            ],
            layout: 'radio',
          },
        }),
        defineField({
          name: 'cuisine',
          title: 'Kind of food',
          type: 'string',
          description: 'Such as “Oaxacan”, “wine bar” or “bakery”.',
        }),
        defineField({ name: 'order', title: 'What to order', type: 'text', rows: 2 }),
        defineField({
          name: 'price',
          title: 'Price for one',
          type: 'string',
          description: 'In your own words, such as “about €25 with wine”.',
        }),
        defineField({ name: 'address', title: 'Address', type: 'string' }),
        defineField({ name: 'map', title: 'Map link', type: 'url' }),
        defineField({ name: 'website', title: 'Website', type: 'url' }),
      ],
    }),
    defineField({
      name: 'hotel',
      title: 'Hotel details',
      description:
        'Only for a post about somewhere you stayed. Whatever you fill in shows as a "Good to know" table at the bottom of the post.',
      type: 'object',
      group: 'details',
      options: { collapsible: true, collapsed: true },
      fields: [
        defineField({ name: 'stay', title: 'The stay', type: 'text', rows: 2, description: 'Such as “three nights in late November”.' }),
        defineField({ name: 'room', title: 'The room', type: 'text', rows: 2 }),
        defineField({ name: 'good', title: 'The good', type: 'text', rows: 2 }),
        defineField({ name: 'bad', title: 'The bad', type: 'text', rows: 2 }),
        defineField({ name: 'again', title: 'Would I return?', type: 'text', rows: 2 }),
      ],
    }),
    defineField({
      name: 'cover',
      title: 'Main photo',
      type: 'image',
      group: 'writing',
      options: { hotspot: true },
      fields: photoFields,
    }),
    defineField({ name: 'body', type: 'body', group: 'writing', components: { input: BodyInput } }),
    defineField({
      name: 'sources',
      title: 'Read more',
      description: 'Optional. Sources and further reading, listed at the end of the post under "Read more".',
      type: 'array',
      group: 'writing',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'source',
          title: 'Source',
          fields: [
            defineField({
              name: 'title',
              title: 'Name',
              type: 'string',
              description: 'The article, book or site, such as “A history of the herring trade, Rijksmuseum”.',
              validation: (r) => r.required(),
            }),
            defineField({
              name: 'url',
              title: 'Link',
              type: 'url',
              description: 'Optional. Leave empty for a book or anything not online.',
            }),
            defineField({ name: 'note', title: 'Note', type: 'string', description: 'Optional. A few words on what it is.' }),
          ],
          preview: { select: { title: 'title', subtitle: 'url' } },
        }),
      ],
    }),
    defineField({
      name: 'sponsor',
      title: 'Sponsored by',
      type: 'string',
      group: 'details',
      description:
        'Leave empty unless someone paid for this post or gave you something free, such as a meal or a room. Shows a disclosure at the top.',
    }),
    defineField({
      name: 'seo',
      title: 'Search and sharing',
      type: 'object',
      group: 'search',
      description: 'All optional. Left empty, the title and opening line are used.',
      fields: [
        defineField({
          name: 'title',
          title: 'Title for search results',
          type: 'string',
          description: 'A plainer title than the headline, with the words someone would search for.',
          validation: (r) => r.max(60).warning('Search engines cut titles at about 60 characters.'),
        }),
        defineField({
          name: 'description',
          title: 'Description for search results',
          type: 'text',
          rows: 3,
          validation: (r) => r.max(160).warning('Search engines cut descriptions at about 160 characters.'),
        }),
        defineField({
          name: 'image',
          title: 'Share picture',
          type: 'image',
          description:
            'The picture shown when the link is shared in a message or on social media. Use a landscape one, about 1200 by 630. Left empty, the main photo is used, cut to that shape.',
          options: { hotspot: true },
        }),
        defineField({
          name: 'hide',
          title: 'Keep this post out of search engines',
          type: 'boolean',
          initialValue: false,
        }),
      ],
    }),
  ],
  orderings: [
    { name: 'date', title: 'Newest', by: [{ field: 'date', direction: 'desc' }] },
    { name: 'rating', title: 'Best rated', by: [{ field: 'rating', direction: 'desc' }] },
  ],
  preview: {
    select: { title: 'title', category: 'category', place: 'place.name', rating: 'rating', featured: 'featured', media: 'cover' },
    prepare: ({ title, category, place, rating, featured, media }) => ({
      title,
      subtitle: [category, place, rating && `${rating}/5`, featured && 'Featured'].filter(Boolean).join(', '),
      media,
    }),
  },
});

const tag = defineType({
  name: 'tag',
  title: 'Tag',
  type: 'document',
  fields: [
    defineField({
      name: 'name',
      type: 'string',
      description: 'All a tag needs. Its page address is made from the name.',
      validation: (r) => r.required(),
    }),
    // Older tags have an address typed in. It is still honoured, but no longer asked for.
    defineField({ name: 'slug', title: 'Web address', type: 'slug', options: { source: 'name' }, hidden: true }),
  ],
});

const pictures = defineType({
  name: 'pictures',
  title: 'Photo set',
  type: 'document',
  description: 'Photos with no story attached. Drop in as many as you like at once.',
  fields: [
    defineField({
      name: 'title',
      type: 'string',
      description: 'Optional. Left empty, the set goes by the name of the place.',
    }),
    defineField({
      name: 'place',
      type: 'reference',
      description: 'Optional.',
      to: [{ type: 'place' }],
    }),
    defineField({
      name: 'date',
      type: 'date',
      initialValue: () => new Date().toISOString().slice(0, 10),
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'photos',
      type: 'array',
      options: { layout: 'grid' },
      of: [
        defineArrayMember({
          name: 'photo',
          type: 'image',
          options: { hotspot: true },
          fields: [
            defineField({
              name: 'alt',
              title: 'Describe the photo',
              type: 'string',
              description: 'For readers who cannot see it, and for search engines.',
              // Only a warning, so a big batch can go up first and be described later.
              validation: (r) => r.required().warning('Worth adding when you have a minute.'),
            }),
            defineField({ name: 'caption', title: 'Caption', type: 'string' }),
          ],
        }),
      ],
      validation: (r) => r.required().min(1),
    }),
    tagsField,
  ],
  orderings: [{ name: 'date', title: 'Newest', by: [{ field: 'date', direction: 'desc' }] }],
  preview: {
    select: { title: 'title', place: 'place.name', date: 'date', media: 'photos.0' },
    prepare: ({ title, place, date, media }) => ({ title: title ?? place ?? 'Photos', subtitle: date, media }),
  },
});

const socials = defineType({
  name: 'socials',
  title: 'Socials',
  type: 'document',
  fields: [
    defineField({
      name: 'accounts',
      type: 'array',
      of: [
        defineArrayMember({
          name: 'account',
          type: 'object',
          fields: [
            defineField({
              name: 'name',
              title: 'Where',
              type: 'string',
              description: 'Instagram, TikTok, YouTube…',
              validation: (r) => r.required(),
            }),
            defineField({ name: 'handle', title: 'Your handle', type: 'string' }),
            defineField({ name: 'url', title: 'Link', type: 'url', validation: (r) => r.required() }),
            defineField({ name: 'note', title: 'What you post there', type: 'string' }),
          ],
          preview: { select: { title: 'name', subtitle: 'handle' } },
        }),
      ],
    }),
  ],
  preview: { prepare: () => ({ title: 'Socials' }) },
});

const links = defineType({
  name: 'links',
  title: 'Links page',
  type: 'document',
  fields: [
    defineField({
      name: 'items',
      title: 'Products',
      description: 'Things you use and recommend. Drag to reorder: the page shows them in this order, grouped by kind.',
      type: 'array',
      of: [
        defineArrayMember({
          name: 'item',
          title: 'Product',
          type: 'object',
          fields: [
            defineField({ name: 'title', title: 'Product name', type: 'string', validation: (r) => r.required() }),
            defineField({
              name: 'url',
              title: 'Link',
              type: 'url',
              description: 'Your affiliate link, if you have one for it.',
              validation: (r) => r.required(),
            }),
            defineField({
              name: 'affiliate',
              title: 'This is an affiliate or paid link',
              type: 'boolean',
              description: 'Marks the link for search engines and adds the disclosure line to the page.',
              initialValue: true,
            }),
            defineField({ name: 'photo', type: 'image', options: { hotspot: true }, fields: photoFields }),
            defineField({ name: 'shop', title: 'Brand or shop', type: 'string' }),
            defineField({
              name: 'price',
              type: 'string',
              description: 'In your own words, such as “$48” or “about €120”. Prices change, so leaving it out is fine.',
            }),
            defineField({
              name: 'category',
              title: 'Kind',
              type: 'string',
              description: 'The heading it sits under. Pick one or type your own.',
              options: { list: ['Travel', 'Beauty', 'Style', 'Home', 'Tech', 'Books'] },
            }),
            defineField({ name: 'note', title: 'Why you recommend it', type: 'string' }),
          ],
          preview: { select: { title: 'title', subtitle: 'shop', media: 'photo' } },
        }),
      ],
    }),
  ],
  preview: { prepare: () => ({ title: 'Links page' }) },
});

const about = defineType({
  name: 'about',
  title: 'About page',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Heading',
      type: 'string',
      description: 'Optional. The page says "About" when this is empty.',
    }),
    defineField({
      name: 'photo',
      type: 'image',
      description: 'Optional. Sits between the heading and the text.',
      options: { hotspot: true },
      fields: photoFields,
    }),
    defineField({
      name: 'body',
      title: 'Text',
      description: 'Optional. Leave it empty to keep the text the site already has.',
      type: 'body',
    }),
    defineField({
      name: 'email',
      title: 'Contact email',
      type: 'string',
      description: 'Shown on the About page for readers and brands. Anyone can see it, so use one you are happy to publish.',
      validation: (r) => r.email(),
    }),
  ],
  preview: { prepare: () => ({ title: 'About page' }) },
});

export const schemaTypes = [post, pictures, place, tag, socials, links, about, body];
