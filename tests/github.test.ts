import { afterEach, expect, it, vi } from "vitest";
import { getReadme, getRepos } from "../src/lib/github";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

it("lists maintained original repos by recency and removes unsafe demo links", async () => {
  vi.stubEnv("GITHUB_TOKEN", "test-only");
  const request = vi.fn().mockResolvedValue(Response.json([
    { name: "a", pushed_at: "2024-01-01", homepage: "javascript:void(0)" },
    { name: "archived", archived: true },
    { name: "fork", fork: true },
    { name: "b", pushed_at: "2025-03-02", homepage: "https://example.org" },
  ]));
  vi.stubGlobal("fetch", request);
  const repos = await getRepos();
  expect(repos.map(r => r.name)).toEqual(["b", "a"]);
  expect(repos.map(r => r.homepage)).toEqual(["https://example.org", null]);
  expect(request.mock.calls[0][1].headers.Authorization).toBe("Bearer test-only");
});

it("keeps local previews usable but blocks a CI publish when the API fails", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status: 403 })));
  vi.stubEnv("CI", "");
  expect(await getRepos()).toEqual([]);
  vi.stubEnv("CI", "true");
  await expect(getRepos()).rejects.toThrow("403");
  expect(await getReadme("empty")).toBe("");
});

it("preserves useful README markup while stripping active content", async () => {
  vi.stubEnv("GITHUB_TOKEN", "");
  const markdown = `# Example

[Docs](https://example.org)

<img src="https://example.org/logo.png" onerror="alert(1)">
<script>alert(1)</script>
<a href="javascript:alert(1)">unsafe</a>`;
  const request = vi.fn().mockResolvedValue(new Response(markdown));
  vi.stubGlobal("fetch", request);
  const html = await getReadme("demo");
  expect(html).toContain("<h1>Example</h1>");
  expect(html).toContain('href="https://example.org"');
  expect(html).toContain('src="https://example.org/logo.png"');
  expect(html).not.toMatch(/onerror|javascript:|script|alert/);
  expect(request.mock.calls[0][1].headers).not.toHaveProperty("Authorization");
});
