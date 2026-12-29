import { getCollection, type CollectionEntry } from 'astro:content'
import { labGroups, ctfGroups, codingGroups, linuxGroups, type WriteupGroup } from '../data/writeups'

export type Section = 'labs' | 'ctfs' | 'coding' | 'linux'
type Entry = CollectionEntry<'labs'> | CollectionEntry<'ctfs'> | CollectionEntry<'coding'> | CollectionEntry<'linux'>

export interface NavPage {
  entry: Entry
  label: string
  href: string
  /** Route parameter for [...slug].astro, e.g. 'ad-homelab' or 'ad-homelab/build'. */
  slug: string
}

export interface NavGroup extends WriteupGroup {
  href: string
  pages: NavPage[]
}

export const sectionMeta: Record<Section, { title: string; groups: WriteupGroup[] }> = {
  labs: { title: 'Labs', groups: labGroups },
  ctfs: { title: 'CTFs', groups: ctfGroups },
  coding: { title: 'Coding', groups: codingGroups },
  linux: { title: 'Linux', groups: linuxGroups },
}

/** The entry's folder, e.g. 'ad-homelab' for 'ad-homelab/build'. */
const folderOf = (id: string) => id.split('/').slice(0, -1).join('/')

/**
 * Every page of a section, grouped as listed in src/data/writeups.ts and sorted by `order`.
 * A page named overview.mdx lives at the folder's own URL (/labs/ad-homelab/); every other page at
 * /<section>/<folder>/<name>/.
 */
export async function getSectionNav(section: Section): Promise<NavGroup[]> {
  const entries: Entry[] = await getCollection(section)
  const groups = sectionMeta[section].groups

  for (const entry of entries) {
    if (!groups.some((g) => g.dir === folderOf(entry.id))) {
      throw new Error(`${section}/${entry.id}.mdx is not in a folder listed in src/data/writeups.ts`)
    }
  }

  return groups.map((group) => {
    const pages = entries
      .filter((e) => folderOf(e.id) === group.dir)
      .sort((a, b) => a.data.order - b.data.order)
      .map((entry) => {
        const slug = entry.id.endsWith('/overview') || entry.id === 'overview' ? group.dir : entry.id
        return { entry, slug, label: entry.data.navTitle ?? entry.data.title, href: `/${section}/${slug}/` }
      })
    const first = pages[0]
    if (!first) throw new Error(`No pages found for ${section}/${group.dir}`)
    return { ...group, href: first.href, pages }
  })
}
