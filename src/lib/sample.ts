// Placeholder content, shown only until a Sanity project ID is added to site.config.mjs.
// The places and dates are made up. Once Sanity is connected this file can be deleted
// along with public/sample and the two references to it in content.ts.
import type { Body, Content, Photo, Place } from './types';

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

const place = (name: string, country: string, arrival: string): Place => ({
  name,
  country,
  arrival,
  slug: name.toLowerCase().normalize('NFD').replace(/[^a-z]/g, ''),
});

const lisbon = place('Lisbon', 'Portugal', '2027-03-04');
const oaxaca = place('Oaxaca', 'Mexico', '2027-05-11');
const naoshima = place('Naoshima', 'Japan', '2027-07-02');

const longBody: Body = [
  text(
    'This is a sample post, here so you can judge how a page reads before you have written one. Start yours in the middle of something: the ferry pulling out, the wrong bus, the first thing you ate standing up. Readers will forgive a missing itinerary long before they forgive a slow first paragraph.',
  ),
  text(
    'Then slow down. Say what the light was doing, what the room smelled of, what someone said to you across a counter. One exact detail does more than a paragraph of adjectives, and it is the part nobody else can write, because nobody else was standing where you were.',
  ),
  photo(
    art('sea', 1600, 1000, 'Captions sit beside a wide photo on a big screen, and under it on a phone.'),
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

export const sample: Content = {
  posts: [
    {
      title: 'An island you can walk across before lunch',
      slug: 'sample-island',
      date: '2027-07-09',
      summary: 'A sample post. The opening line goes here and tells a reader why to keep going.',
      place: naoshima,
      cover: art('ridges', 1800, 1100),
      body: longBody,
    },
    {
      title: 'What I ate in the order I ate it',
      slug: 'sample-food',
      date: '2027-05-20',
      summary: 'A sample post with a tall main photo.',
      place: oaxaca,
      cover: art('dunes', 1000, 1250),
      body: longBody,
    },
    {
      title: 'Uphill in the wrong shoes',
      slug: 'sample-hills',
      date: '2027-03-12',
      summary: 'A sample post with a wide one.',
      place: lisbon,
      cover: art('stairs', 1400, 1000),
      body: longBody,
    },
  ],
  places: [
    lisbon,
    oaxaca,
    naoshima,
    place('Tbilisi', 'Georgia', '2027-09-15'),
    place('Tromsø', 'Norway', '2027-11-20'),
  ],
  about: {
    title: 'About',
    body: [
      text(
        'A sample About page. Two or three short paragraphs work well: who you are, why you started writing down where you go, and what a reader will find here.',
      ),
      text(
        'Later on this is also where brands will look, so it is a good home for an email address and a plain sentence about how you handle sponsored posts.',
      ),
    ],
  },
};
