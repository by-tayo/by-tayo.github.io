import { getCollection, type CollectionEntry, type CollectionKey } from 'astro:content'

/** Every collection entry carries an `order` field; this returns the entries sorted by it. */
export async function getOrdered<K extends CollectionKey>(name: K): Promise<CollectionEntry<K>[]> {
  const entries = await getCollection(name)
  const orderOf = (entry: CollectionEntry<K>) => (entry.data as { order: number }).order
  return entries.sort((a, b) => orderOf(a) - orderOf(b))
}
