import rss from "@astrojs/rss";
import { getContainerRenderer } from "@astrojs/mdx/container-renderer";
import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { loadRenderers } from "astro:container";
import { render } from "astro:content";
import { getTopic, site } from "../data/site";
import { articleHref, getPublishedArticles } from "../utils/articles";

/** Feed readers need absolute URLs; scripts and interactive tools do not work outside the site. */
function forFeed(html: string) {
  return html
    .replace(/<!--feed-skip-->[\s\S]*?<!--\/feed-skip-->/gu, "")
    .replace(/<script[\s\S]*?<\/script>/giu, "")
    .replace(/\s(href|src)="\/(?!\/)/gu, ` $1="${site.url}/`);
}

export async function GET(context: { site: URL }) {
  const articles = await getPublishedArticles();
  const container = await AstroContainer.create({
    renderers: await loadRenderers([getContainerRenderer()]),
  });

  const items = await Promise.all(
    articles.map(async (article) => {
      const { Content } = await render(article);
      const body = forFeed(await container.renderToString(Content));
      const link = new URL(articleHref(article), site.url).toString();
      return {
        title: article.data.title,
        description: article.data.description,
        pubDate: article.data.pubDate,
        link,
        categories: [getTopic(article.data.topic).name, ...article.data.tags],
        content: `${body}<hr /><p>原文链接：<a href="${link}">${link}</a></p>`,
      };
    }),
  );

  return rss({
    title: site.title,
    description: site.description,
    site: context.site,
    items,
    customData: "<language>zh-cn</language>",
  });
}
