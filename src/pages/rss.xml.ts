import rss from "@astrojs/rss";
import { getCollection } from "astro:content";
import type { APIContext } from "astro";

const siteTitle = "Çağatay Üresin Blog";
const siteDescription =
  "Technical notes by Çağatay Üresin on Kubernetes, GitOps, DevOps, self-hosted infrastructure, automation, and AI integrations.";
const author = "cagatayuresin@gmail.com (Çağatay Üresin)";

export async function GET(context: APIContext) {
  const site = context.site?.toString() ?? "https://cagatayuresin.com";
  const posts = (await getCollection("blog", ({ data }) => !data.draft)).sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf()
  );

  return rss({
    title: siteTitle,
    description: siteDescription,
    site,
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.pubDate,
      link: `/blog/${post.id}/`,
      categories: post.data.tags,
      author,
    })),
    customData: [
      "<language>en-us</language>",
      `<managingEditor>${author}</managingEditor>`,
      `<webMaster>${author}</webMaster>`,
    ].join(""),
  });
}
