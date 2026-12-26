import type { PortableTextBlock } from '@portabletext/types';

export interface Photo {
  src: string;
  srcset?: string;
  width: number;
  height: number;
  alt: string;
  caption?: string;
}

export interface Place {
  name: string;
  slug: string;
  country?: string;
  arrival: string;
}

export type Body = Array<PortableTextBlock | { _type: string; _key?: string; [key: string]: unknown }>;

export interface Post {
  title: string;
  slug: string;
  date: string;
  summary: string;
  place: Place;
  cover?: Photo;
  body: Body;
  sponsor?: string;
}

export interface About {
  title: string;
  photo?: Photo;
  body: Body;
}

export interface Content {
  posts: Post[]; // newest first
  places: Place[]; // in order of arrival
  about: About;
}
