import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { JSDOM } from "jsdom";

const read = path => readFileSync("dist/" + path, "utf8");
const page = path => new JSDOM(read(path)).window.document;
const home = page("index.html");
const list = page("blog/index.html");
const rss = read("rss.xml");
const sitemap = read("sitemap-0.xml");
const posts = [...list.querySelectorAll(".post-card .card-title a")];
assert.ok(posts.length > 0);
assert.equal(home.querySelector(".post-card .card-title a").href, posts[0].href);
assert.equal(posts.length, new JSDOM(rss, { contentType: "text/xml" }).window.document.querySelectorAll("item").length);
for (const [index, link] of posts.entries()) {
  const path = link.getAttribute("href").replace(/\/$/, "");
  const post = page(path.slice(1) + "/index.html");
  const canonical = "https://cagatayuresin.com" + path + "/";
  assert.equal(post.querySelector("link[rel=canonical]").href, canonical);
  const article = JSON.parse(post.querySelector('script[type="application/ld+json"]').textContent);
  assert.equal(article["@type"], "Article");
  assert.equal(article.headline, post.querySelector("h1").textContent);
  assert.equal(post.querySelectorAll("h1").length, 1);
  for (const [rel, next] of [["prev", index + 1], ["next", index - 1]]) {
    const adjacent = post.querySelector(`article nav a[rel="${rel}"]`);
    assert.equal(adjacent?.href, posts[next] ? posts[next].href + "/" : undefined);
  }
  for (const section of post.querySelectorAll(".contents a")) {
    assert.ok(post.getElementById(decodeURIComponent(section.hash.slice(1))), section.href);
  }
  for (const tag of post.querySelectorAll(".topics .tag")) {
    assert.equal(tag.href, "/blog/?tag=" + encodeURIComponent(tag.textContent));
  }
  assert.ok(rss.includes(canonical) && sitemap.includes(canonical), path);
  const cover = post.querySelector("img.post-cover");
  assert.ok(cover.alt && existsSync("dist" + cover.src), path);
  assert.equal(post.querySelector('meta[property="og:image"]').content, "https://cagatayuresin.com" + cover.src);
  assert.equal(post.querySelector('meta[name="twitter:card"]').content, "summary_large_image");
}
assert.ok(list.querySelector("h1") && page("cv/index.html").querySelector("h1"));
assert.ok(page("404.html").querySelector('meta[name="robots"]').content.includes("noindex"));
assert.equal(home.querySelector("[data-analytics]")?.dataset.analytics, process.env.PUBLIC_GA_ID || undefined);
assert.ok(!home.querySelector('script[src*="googletagmanager"]'));
const projects = readdirSync("dist/projects", { withFileTypes: true }).filter(entry => entry.isDirectory());
if (process.env.CI) assert.ok(projects.length, "No GitHub projects built");
for (const project of projects) {
  assert.ok(existsSync("dist/projects/" + project.name + "/index.html"));
}
console.log(`Checked ${posts.length} articles and ${projects.length} project routes`);
