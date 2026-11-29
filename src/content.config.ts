import { defineCollection } from "astro:content";
import { file, glob } from "astro/loaders";
import { z } from "astro/zod";
import { parse as parseYaml } from "yaml";

/**
 * Reads a YAML list and adds each entry's place in the file as `position`,
 * because the collection itself does not keep the file order.
 */
function yamlListWithPosition(text: string): Record<string, unknown>[] {
  const entries: unknown = parseYaml(text);
  if (!Array.isArray(entries)) {
    throw new Error("expected a YAML list");
  }
  return entries.map((entry: Record<string, unknown>, index: number) => ({
    ...entry,
    position: index,
  }));
}

/** One Markdown file per research topic, its image beside it. */
const research = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/research" }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      order: z.number().int(),
      image: image(),
      imageAlt: z.string(),
    }),
});

/** One Markdown file per current team member; the body holds extra notes. */
const team = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/team" }),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      order: z.number().int(),
      photo: image(),
      position: z.string(),
      affiliation: z.string().optional(),
      affiliationUrl: z.url().optional(),
      period: z.string().optional(),
      focus: z.string().optional(),
    }),
});

/** Former team members, newest first, as one list. */
const former = defineCollection({
  loader: file("./src/content/former.yaml", { parser: yamlListWithPosition }),
  schema: z.object({
    position: z.number().int(),
    period: z.string(),
    name: z.string(),
    details: z.string(),
    project: z.object({ title: z.string(), url: z.url() }).optional(),
    note: z.string().optional(),
  }),
});

/**
 * Publications, as one list. Entries are shown grouped by year, in the order
 * of this file. `doi` is the text shown; `url` is the link target when it is
 * not https://doi.org/<doi>.
 */
const publications = defineCollection({
  loader: file("./src/content/publications.yaml", {
    parser: yamlListWithPosition,
  }),
  schema: z.object({
    position: z.number().int(),
    year: z.number().int(),
    title: z.string(),
    note: z.string().optional(),
    authors: z.string(),
    status: z.string().optional(),
    venue: z.string().optional(),
    doi: z.string().optional(),
    url: z.url().optional(),
  }),
});

export const collections = { research, team, former, publications };
