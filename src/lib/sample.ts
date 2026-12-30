// Placeholder content, shown only until a Sanity project ID is added to site.config.mjs.
// The places and dates are made up. Once Sanity is connected this file can be deleted
// along with public/sample and the two references to it in content.ts.
import { site } from '../../site.config.mjs';
import type { Body, Content, Photo, Place, Post } from './types';

let key = 0;
const k = () => `k${key++}`;

const text = (value: string, style = 'normal') => ({
  _type: 'block',
  _key: k(),
  style,
  markDefs: [],
  children: [{ _type: 'span', _key: k(), text: value, marks: [] }],
});

const withLink = (before: string, label: string, after: string, affiliate: boolean) => ({
  _type: 'block',
  _key: k(),
  style: 'normal',
  markDefs: [{ _type: 'link', _key: 'l', href: 'https://example.com', affiliate }],
  children: [
    { _type: 'span', _key: k(), text: before, marks: [] },
    { _type: 'span', _key: k(), text: label, marks: ['l'] },
    { _type: 'span', _key: k(), text: after, marks: [] },
  ],
});

const art = (file: string, width: number, height: number, caption?: string): Photo => ({
  src: `/sample/${file}.svg`,
  width,
  height,
  alt: 'Placeholder drawing where a photo will go',
  caption,
});

const photo = (p: Photo, wide = false) => ({ _type: 'photo', _key: k(), photo: p, wide });

const place = (name: string, country: string): Place => ({
  name,
  country,
  slug: name.toLowerCase().normalize('NFD').replace(/[^a-z]/g, ''),
});

const lisbon = place('Lisbon', 'Portugal');
const oaxaca = place('Oaxaca', 'Mexico');
const naoshima = place('Naoshima', 'Japan');

const tag = (name: string) => ({ name, slug: name.toLowerCase().replace(/ /g, '-') });
const [food, islands, onFoot, onTheCheap] = ['Food', 'Islands', 'On foot', 'On the cheap'].map(tag);

const reviewBody: Body = [
  text(
    'A sample review. Say who you were with, how hungry you were and how you found the place, because that changes everything about a meal.',
  ),
  text(
    'Then the food, one or two dishes in detail and not the whole menu. The verdict, the price and what to order sit in the table above, so the writing does not have to carry them.',
  ),
];

const review = (
  title: string,
  slug: string,
  date: string,
  where: Place | undefined,
  restaurant: Post['restaurant'],
  cover?: Photo,
): Post => ({
  category: 'Food and drink',
  title,
  slug,
  date,
  summary: 'A sample review. One line on what it is and who would love it.',
  place: where,
  tags: [food],
  restaurant,
  cover,
  body: reviewBody,
});

const story = (
  title: string,
  slug: string,
  date: string,
  where: Place,
  tags: Post['tags'],
  cover: Photo,
): Post => ({
  title,
  slug,
  date,
  summary: 'A sample story. The opening line goes here and tells a reader why to keep going.',
  place: where,
  tags,
  cover,
  body: longBody,
});

const [hobart, tbilisi] = [place('Hobart', 'Australia'), place('Tbilisi', 'Georgia')];

const longBody: Body = [
  text(
    'This is a sample post, here so you can judge how a page reads before you have written one. Start yours in the middle of something: the ferry pulling out, the wrong bus, the first thing you ate standing up. Readers will forgive a missing itinerary long before they forgive a slow first paragraph.',
  ),
  text(
    'Then slow down. Say what the light was doing, what the room smelled of, what someone said to you across a counter. One exact detail does more than a paragraph of adjectives, and it is the part nobody else can write, because nobody else was standing where you were.',
  ),
  photo(
    art('sea', 1600, 1000, 'A caption sits under its photo, in small grey type.'),
    true,
  ),
  text('Give each stretch of the trip a heading', 'h2'),
  text(
    'Headings let a reader skim down to the day they are planning. Keep them plain. “The morning market” will be more use to somebody than a pun, and it is also what they are likely to type into a search box.',
  ),
  text('A pull quote is for the one sentence you would read aloud to a friend.', 'blockquote'),
  withLink(
    'When you mention something you would honestly recommend, link to it. ',
    'An affiliate link looks like any other link',
    ', and ticking one box in the editor adds the disclosure at the foot of the page for you.',
    true,
  ),
  photo(art('contour', 1000, 1250, 'Tall photos keep their shape. Nothing gets cropped into a square.')),
  text(
    'Close when you run out of things to say. The practical details can go in a table like the one below, so they stay out of the way of the story and are still easy to find.',
  ),
  {
    _type: 'facts',
    _key: k(),
    title: 'Good to know',
    rows: [
      { _key: k(), label: 'Getting there', value: 'The train, the ferry, how long it really took.' },
      { _key: k(), label: 'Where I stayed', value: 'The name, the street, and whether you would go back.' },
      { _key: k(), label: 'What it cost', value: 'A rough daily figure is enough.' },
      { _key: k(), label: 'When to go', value: 'And when you went, if that was a mistake.' },
    ],
  },
];

const ratings: Record<string, number> = {
  'sample-review-one': 4.8,
  'sample-review-two': 4,
  'sample-review-three': 2.5,
  'sample-review-four': 3.2,
  'sample-review-five': 3.7,
};

export const sample: Content = {
  posts: (<Post[]>[
    {
      title: 'An island you can walk across before lunch',
      slug: 'sample-island',
      tags: [islands, onFoot],
      date: '2027-07-09',
      summary: 'A sample post. The opening line goes here and tells a reader why to keep going.',
      place: naoshima,
      cover: art('ridges', 1800, 1100),
      body: longBody,
    },
    {
      title: 'What I ate in the order I ate it',
      slug: 'sample-food',
      tags: [food, onTheCheap],
      date: '2027-05-20',
      summary: 'A sample post with a tall main photo.',
      place: oaxaca,
      cover: art('dunes', 1000, 1250),
      body: longBody,
    },
    {
      title: 'Uphill in the wrong shoes',
      slug: 'sample-hills',
      tags: [onFoot],
      date: '2027-03-12',
      summary: 'A sample post with a wide one.',
      place: lisbon,
      cover: art('stairs', 1400, 1000),
      body: longBody,
    },
    review('Name of a restaurant', 'sample-review-one', '2027-07-06', naoshima, {
      verdict: 'again',
      order: 'The one dish you would send a friend for.',
      price: 'What you paid, roughly',
      address: 'Street and number',
      map: 'https://example.com',
    }, art('contour', 1000, 1250)),
    review('Name of another one', 'sample-review-two', '2027-05-18', oaxaca, {
      verdict: 'once',
      order: 'Two things are fine too.',
      price: 'What you paid, roughly',
    }, art('ridges', 1800, 1100)),
    review('Name of a third', 'sample-review-three', '2027-03-08', lisbon, {
      verdict: 'skip',
      price: 'More than it was worth',
    }, art('contour', 1000, 1250)),
    story('Two trains and a ferry', 'sample-trains', '2027-06-28', naoshima, [islands], art('sea', 1600, 1000)),
    story('A morning at the market', 'sample-market', '2027-05-14', oaxaca, [food], art('stairs', 1400, 1000)),
    story('What to pack for four seasons in one day', 'sample-packing', '2027-02-19', hobart, [onFoot], art('contour', 1000, 1250)),
    story('The long way up the mountain', 'sample-mountain', '2027-02-11', hobart, [onFoot], art('ridges', 1800, 1100)),
    story('Learning to order without a menu', 'sample-menu', '2027-01-24', tbilisi, [food, onTheCheap], art('dunes', 1000, 1250)),
    story('First night, no plan', 'sample-first-night', '2027-01-16', tbilisi, [onTheCheap], art('stairs', 1400, 1000)),
    review('Name of a fourth', 'sample-review-four', '2027-02-15', hobart, { verdict: 'again', price: 'What you paid, roughly' }, art('sea', 1600, 1000)),
    review('Name of a fifth', 'sample-review-five', '2027-01-20', tbilisi, { verdict: 'again', price: 'What you paid, roughly' }, art('dunes', 1000, 1250)),
  ])
    .map((p, i) => ({
      ...p,
      rating: ratings[p.slug],
      featured: p.slug === 'sample-island',
      hotel:
        p.slug === 'sample-trains'
          ? {
              stay: 'How long you stayed and when.',
              room: 'Which room you had, and what it looked out on.',
              good: 'What you would tell a friend first.',
              bad: 'What you would warn them about.',
              again: 'Yes, no, or only if.',
            }
          : undefined,
      sources:
        p.slug === 'sample-trains' || p.slug === 'sample-island'
          ? [
              { title: 'Name of an article you drew on', url: 'https://example.com', note: 'Where it was published' },
              { title: 'Name of a book', note: 'Author, year' },
              { title: 'An official site with opening hours', url: 'https://example.com' },
            ]
          : undefined,
      // One of each format, to compare.
      format: ({ 'sample-island': 'essay', 'sample-market': 'split', 'sample-packing': 'journal' } as const)[p.slug as 'sample-island'],
      category: p.category ?? ['Travel', 'Lifestyle', 'Guides'][i % 3],
      // One without a place, since not every post is about somewhere.
      place: p.slug === 'sample-packing' ? undefined : p.place,
    }))
    .sort((a, b) => b.date.localeCompare(a.date)),
  pictures: [
    {
      place: naoshima,
      date: '2027-07-10',
      tags: [islands],
      photos: [
        art('sea', 1600, 1000, 'A caption, if a picture needs one.'),
        art('contour', 1000, 1250),
        art('ridges', 1800, 1100),
      ],
    },
    {
      place: lisbon,
      date: '2027-03-14',
      tags: [onFoot],
      photos: [art('dunes', 1000, 1250), art('stairs', 1400, 1000)],
    },
  ],
  accounts: site.accounts,
  links: [
    { title: 'Name of a bag', shop: 'Brand or shop', price: 'Price', category: 'Travel', note: 'A sample pick. One line on why you use it.', url: 'https://example.com', affiliate: true, photo: art('contour', 1000, 1250) },
    { title: 'Name of a camera', shop: 'Brand or shop', price: 'Price', category: 'Travel', note: 'A sample pick.', url: 'https://example.com', affiliate: true, photo: art('sea', 1600, 1000) },
    { title: 'Name of a notebook', shop: 'Brand or shop', category: 'Travel', note: 'A sample pick without a commission.', url: 'https://example.com', photo: art('dunes', 1000, 1250) },
    { title: 'Name of some shoes', shop: 'Brand or shop', price: 'Price', category: 'Travel', note: 'A sample pick.', url: 'https://example.com', affiliate: true, photo: art('ridges', 1800, 1100) },
    { title: 'Name of a sunscreen', shop: 'Brand or shop', price: 'Price', category: 'Beauty', note: 'A sample pick.', url: 'https://example.com', affiliate: true, photo: art('stairs', 1400, 1000) },
    { title: 'Name of a lipstick', shop: 'Brand or shop', price: 'Price', category: 'Beauty', note: 'A sample pick.', url: 'https://example.com', affiliate: true, photo: art('sea', 1600, 1000) },
  ],
  about: {
    title: 'About',
    body: [
      ...site.about.paragraphs.map((paragraph) => text(paragraph)),
      ...site.about.list.map((item) => ({ ...text(item), listItem: 'bullet', level: 1 })),
    ],
  },
};
