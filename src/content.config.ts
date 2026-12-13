import { defineCollection } from 'astro:content'
import { file } from 'astro/loaders'
import { z } from 'astro/zod'

/**
 * Content collections. Each collection is one JSON file in src/content/ holding an array of entries.
 * Every entry needs a unique `id` and an `order` (lower = shown first). Schemas are validated at build
 * time, so a typo in a field name or a malformed link fails the build instead of shipping.
 */

const link = z.object({ label: z.string(), href: z.url() })
const order = z.number().int().nonnegative()

const projects = defineCollection({
  loader: file('src/content/projects.json'),
  schema: z.object({
    order,
    title: z.string(),
    summary: z.string(),
    stack: z.array(z.string()),
    links: z.array(link),
  }),
})

const events = defineCollection({
  loader: file('src/content/events.json'),
  schema: z.object({
    order,
    name: z.string(),
    org: z.string(),
    date: z.string(),
    location: z.string().optional(),
    description: z.string(),
    highlights: z.array(z.string()),
    results: z.array(z.string()),
    /** Absolute paths of files in /public, e.g. /events/photo.jpg */
    images: z.array(z.string().startsWith('/')).optional(),
  }),
})

const experience = defineCollection({
  loader: file('src/content/experience.json'),
  schema: z.object({
    order,
    /** Short badge label shown in the square next to the company. */
    short: z.string(),
    company: z.string(),
    title: z.string(),
    start: z.string(),
    end: z.string(),
  }),
})

const leadership = defineCollection({
  loader: file('src/content/leadership.json'),
  schema: z.object({
    order,
    short: z.string(),
    org: z.string(),
    title: z.string(),
    start: z.string(),
    end: z.string(),
    points: z.array(z.string()),
  }),
})

const researchGroups = defineCollection({
  loader: file('src/content/research-groups.json'),
  schema: z.object({
    order,
    name: z.string(),
    org: z.string(),
    role: z.string(),
    start: z.string(),
    end: z.string(),
    points: z.array(z.string()),
  }),
})

const research = defineCollection({
  loader: file('src/content/research.json'),
  schema: z.object({
    order,
    title: z.string(),
    program: z.string(),
    date: z.string(),
    format: z.string(),
    summary: z.string(),
    method: z.string(),
    findings: z.array(z.string()),
    tags: z.array(z.string()),
  }),
})

const certifications = defineCollection({
  loader: file('src/content/certifications.json'),
  schema: z.object({
    order,
    short: z.string(),
    name: z.string(),
    issuer: z.string(),
    date: z.string(),
  }),
})

/** The two rows of the tools marquee. */
const tools = defineCollection({
  loader: file('src/content/tools.json'),
  schema: z.object({
    order,
    items: z.array(z.string()).min(1),
  }),
})

export const collections = {
  projects,
  events,
  experience,
  leadership,
  'research-groups': researchGroups,
  research,
  certifications,
  tools,
}
