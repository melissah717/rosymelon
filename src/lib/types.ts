import type { PortableTextBlock } from '@portabletext/types';

export interface Photo {
  src: string;
  srcset?: string;
  width: number;
  height: number;
  alt: string;
  caption?: string;
  /** The part to keep in view when cropped, as a CSS object-position. */
  focus?: string;
}

export interface Place {
  name: string;
  slug: string;
  country?: string;
}

export type Body = Array<PortableTextBlock | { _type: string; _key?: string; [key: string]: unknown }>;

export interface Tag {
  name: string;
  slug: string;
}

export interface Restaurant {
  verdict?: 'again' | 'once' | 'skip';
  cuisine?: string;
  website?: string;
  order?: string;
  price?: string;
  address?: string;
  map?: string;
}

export interface Hotel {
  stay?: string;
  room?: string;
  good?: string;
  bad?: string;
  again?: string;
}

export interface Post {
  title: string;
  slug: string;
  date: string;
  summary: string;
  /** Only on posts about somewhere. */
  place?: Place;
  cover?: Photo;
  body: Body;
  tags: Tag[];
  restaurant?: Restaurant;
  hotel?: Hotel;
  /** Sources and further reading, listed at the end. */
  sources?: { title: string; url?: string; note?: string }[];
  sponsor?: string;
  /** How the post's page is laid out. Classic when not set. */
  format?: 'classic' | 'essay' | 'split' | 'journal';
  /** Travel, Lifestyle and so on. */
  category?: string;
  /** When the post was last brought up to date. */
  updated?: string;
  seo?: { title?: string; description?: string; hide?: boolean };
  /** Address of the picture for link previews. */
  share?: string;
  /** Out of 5. */
  rating?: number;
  /** Leads the home page. */
  featured?: boolean;
}

export interface PictureSet {
  title?: string;
  place?: Place;
  date: string;
  photos: Photo[];
  tags: Tag[];
}

export interface Account {
  name: string;
  url: string;
  handle?: string;
  note?: string;
  /** What you post there, for the sentence on the About page. */
  posts?: string;
}

export interface LinkItem {
  title: string;
  url: string;
  note?: string;
  /** Where it is sold, or who makes it. */
  shop?: string;
  price?: string;
  /** The heading it sits under on the Links page. */
  category?: string;
  photo?: Photo;
  affiliate?: boolean;
}

export interface About {
  title: string;
  /** For brands and readers to write to. */
  email?: string;
  photo?: Photo;
  body: Body;
}

export interface Content {
  posts: Post[]; // newest first
  pictures: PictureSet[]; // newest first
  accounts: Account[];
  links: LinkItem[];
  about: About;
  /** True while the samples stand in for real posts. */
  placeholder?: boolean;
}
