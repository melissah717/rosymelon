import { defineArrayMember, defineField, defineType } from 'sanity';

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
  description: 'Appears outlined on the home page until you publish a post about it, then solid black.',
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
    defineField({
      name: 'arrival',
      title: 'When you arrive (a guess is fine)',
      type: 'date',
      description: 'Sets the order of places on the home page.',
      validation: (r) => r.required(),
    }),
  ],
  orderings: [
    { name: 'arrival', title: 'Arrival', by: [{ field: 'arrival', direction: 'desc' }] },
  ],
  preview: { select: { title: 'name', subtitle: 'country' } },
});

const post = defineType({
  name: 'post',
  title: 'Post',
  type: 'document',
  fields: [
    defineField({ name: 'title', type: 'string', validation: (r) => r.required() }),
    defineField({
      name: 'slug',
      title: 'Web address',
      type: 'slug',
      options: { source: 'title' },
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'place',
      type: 'reference',
      to: [{ type: 'place' }],
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'date',
      title: 'Date',
      type: 'date',
      initialValue: () => new Date().toISOString().slice(0, 10),
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'summary',
      title: 'Opening line',
      type: 'text',
      rows: 3,
      description: 'One or two sentences. Shown under the title, in search results and when shared.',
      validation: (r) => r.required().max(200),
    }),
    defineField({
      name: 'cover',
      title: 'Main photo',
      type: 'image',
      options: { hotspot: true },
      fields: photoFields,
    }),
    defineField({ name: 'body', type: 'body' }),
    defineField({
      name: 'sponsor',
      title: 'Sponsored by',
      type: 'string',
      description: 'Leave empty unless someone paid for this post. Shows a disclosure at the top.',
    }),
  ],
  orderings: [{ name: 'date', title: 'Newest', by: [{ field: 'date', direction: 'desc' }] }],
  preview: { select: { title: 'title', subtitle: 'place.name', media: 'cover' } },
});

const about = defineType({
  name: 'about',
  title: 'About page',
  type: 'document',
  fields: [
    defineField({ name: 'title', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'photo', type: 'image', options: { hotspot: true }, fields: photoFields }),
    defineField({ name: 'body', type: 'body' }),
  ],
});

export const schemaTypes = [post, place, about, body];
