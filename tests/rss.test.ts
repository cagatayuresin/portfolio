import { expect, it, vi } from "vitest";
import type { APIContext } from "astro";
import { GET } from "../src/pages/rss.xml";

vi.mock("astro:content", () => ({
  getCollection: async (_name: string, include: (item: unknown) => boolean) =>
    ["older", "latest", "draft"].map((id, index) => ({
      id,
      data: {
        title: id,
        description: "Research & tools",
        tags: ["python"],
        pubDate: new Date(2026, 1, index + 1),
        draft: id === "draft",
      },
    })).filter(include),
}));

it("publishes only public articles in descending order with escaped metadata", async () => {
  const feed = await GET({ site: new URL("https://example.org/") } as APIContext);
  const xml = await feed.text();
  expect(xml).toContain("https://example.org/blog/latest/");
  expect(xml.indexOf("/blog/older/")).toBeGreaterThan(xml.indexOf("/blog/latest/"));
  expect(xml).not.toContain("draft");
  expect(xml).toContain("Research &amp; tools");
  expect(xml).toContain("<category>python</category>");
});
