import { getEntry, type CollectionEntry } from 'astro:content';

export type PageEntry = CollectionEntry<'pages'>;

export async function getPageEntry(id: 'about' | 'resume'): Promise<PageEntry> {
  const entry = await getEntry('pages', id);
  if (!entry) {
    throw new Error(`Missing page content: src/content/pages/${id}.md`);
  }
  return entry;
}
