import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { topicSlugs } from "./data/site";

const stableSlug = z
  .string()
  .trim()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use a stable lowercase ASCII slug.");
const tags = z.array(z.string().trim().min(1).max(40)).min(1).max(12);
const methods = z.array(z.string().trim().min(2).max(60)).min(1).max(12);
const tools = z.array(z.string().trim().min(1).max(60)).min(1).max(12);
const references = z.array(stableSlug).max(12).default([]);
const publicLinks = z
  .array(
    z
      .object({
        label: z.string().trim().min(2).max(40),
        url: z.url(),
      })
      .strict(),
  )
  .max(6)
  .default([]);

/**
 * Articles: six required fields (title, description, slug, pubDate, topic, tags).
 * Everything else is optional so a new post can start from a short frontmatter block.
 */
const articles = defineCollection({
  loader: glob({ base: "./src/content/articles", pattern: "**/*.{md,mdx}" }),
  schema: z
    .object({
      title: z.string().trim().min(4).max(100),
      description: z.string().trim().min(20).max(220),
      slug: stableSlug,
      pubDate: z.coerce.date(),
      topic: z.enum(topicSlugs),
      tags: tags,
      updatedDate: z.coerce.date().optional(),
      lastVerified: z.coerce.date().optional(),
      series: z.string().trim().min(2).max(40).optional(),
      seriesOrder: z.number().int().positive().optional(),
      prerequisites: z.array(z.string().trim().min(1).max(80)).max(8).default([]),
      environment: z.array(z.string().trim().min(1).max(60)).max(8).default([]),
      cover: z
        .object({
          src: z.string().regex(/^\/images\/covers\/[a-z0-9-]+\.webp$/),
          alt: z.string().trim().min(8).max(180),
        })
        .strict()
        .optional(),
      related: references,
      disclaimer: z.string().trim().min(10).max(400).optional(),
      canonical: z.url().optional(),
      toc: z.boolean().default(true),
      draft: z.boolean().default(false),
    })
    .strict(),
});

const research = defineCollection({
  loader: glob({ base: "./src/content/research", pattern: "**/*.{md,mdx}" }),
  schema: z
    .object({
      title: z.string().trim().min(8).max(100),
      summary: z.string().trim().min(20).max(220),
      slug: stableSlug,
      status: z.enum(["active", "documented"]),
      questions: z.array(z.string().trim().min(8).max(160)).min(1).max(8),
      methods,
      tools,
      tags,
      relatedProjects: references,
      relatedArticles: references,
      links: publicLinks,
      disclosure: z.string().trim().min(20).max(500),
      order: z.number().int().positive(),
      draft: z.boolean().default(false),
      updatedDate: z.coerce.date(),
      lastVerified: z.coerce.date().optional(),
    })
    .strict(),
});

const projects = defineCollection({
  loader: glob({ base: "./src/content/projects", pattern: "**/*.{md,mdx}" }),
  schema: z
    .object({
      title: z.string().trim().min(8).max(100),
      summary: z.string().trim().min(20).max(220),
      slug: stableSlug,
      status: z.enum(["active", "maintained", "completed"]),
      role: z.string().trim().min(4).max(100),
      methods,
      tools,
      tags,
      relatedResearch: references,
      relatedArticles: references,
      repository: z.url().optional(),
      demo: z.url().optional(),
      links: publicLinks,
      disclosure: z.string().trim().min(20).max(500),
      order: z.number().int().positive(),
      draft: z.boolean().default(false),
      updatedDate: z.coerce.date(),
      lastVerified: z.coerce.date().optional(),
    })
    .strict(),
});

export const collections = { articles, research, projects };
