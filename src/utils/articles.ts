import type { CollectionEntry } from "astro:content";
import { getCollection } from "astro:content";

export type Article = CollectionEntry<"articles">;

export async function getPublishedArticles(): Promise<Article[]> {
  const entries = await getCollection("articles", ({ data }) => !data.draft);
  return entries.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

export function readingMinutes(body: string) {
  return Math.max(1, Math.ceil(body.replace(/[\s#*_`]/g, "").length / 450));
}

export function bySeries(articles: Article[], series: string) {
  return articles
    .filter((article) => article.data.series === series)
    .sort((a, b) => (a.data.seriesOrder ?? 0) - (b.data.seriesOrder ?? 0));
}

export const articleHref = (article: Article) => `/articles/${article.data.slug}/`;
export const tagHref = (tag: string) => `/tags/${encodeURIComponent(tag)}/`;
export const seriesHref = (series: string) => `/series/${encodeURIComponent(series)}/`;
export const topicHref = (topic: string) => `/articles/?topic=${topic}`;

/** Series names in order of their first article's publication. */
export function seriesNames(articles: Article[]): string[] {
  const ordered = [...articles].sort((a, b) => a.data.pubDate.valueOf() - b.data.pubDate.valueOf());
  return [...new Set(ordered.flatMap((article) => article.data.series ?? []))];
}

/** Tags with their article counts, most used first, then by Chinese collation. */
export function tagCounts(articles: Article[]): Array<{ tag: string; count: number }> {
  const counts = new Map<string, number>();
  for (const article of articles) {
    for (const tag of article.data.tags) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  }
  const collator = new Intl.Collator("zh-CN", { numeric: true });
  return [...counts]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || collator.compare(a.tag, b.tag));
}
