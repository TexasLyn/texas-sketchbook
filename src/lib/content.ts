import { getCollection, type CollectionEntry } from 'astro:content';

export type Writing = CollectionEntry<'writing'>;
export type Note = CollectionEntry<'notes'>;

export async function getWriting(): Promise<Writing[]> {
  const posts = await getCollection('writing', ({ data }) => !data.draft);
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export async function getNotes(): Promise<Note[]> {
  const notes = await getCollection('notes', ({ data }) => !data.draft);
  return notes.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}
