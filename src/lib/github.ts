import { marked } from "marked";
import sanitizeHtml from "sanitize-html";

const USERNAME = "cagatayuresin";

export interface Repo {
  name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  topics: string[];
  pushed_at: string;
}

function headers(accept: string) {
  const token = import.meta.env?.GITHUB_TOKEN ?? process.env.GITHUB_TOKEN;
  return { Accept: accept, ...(token && { Authorization: `Bearer ${token}` }) };
}

export async function getRepos(): Promise<Repo[]> {
  const res = await fetch(
    `https://api.github.com/users/${USERNAME}/repos?per_page=100&sort=pushed`,
    { headers: headers("application/vnd.github+json") }
  );
  if (!res.ok) {
    if (process.env.CI) throw new Error(`GitHub repository list failed (${res.status})`);
    return [];
  }

  const repos: (Repo & { fork: boolean; archived: boolean })[] = await res.json();
  return repos
    .filter((repo) => !repo.fork && !repo.archived)
    .map((repo) => ({
      ...repo,
      homepage: repo.homepage && /^https?:\/\//i.test(repo.homepage) ? repo.homepage : null,
    }))
    .sort((a, b) => Date.parse(b.pushed_at) - Date.parse(a.pushed_at));
}

export async function getReadme(name: string): Promise<string> {
  const url = `https://api.github.com/repos/${USERNAME}/${encodeURIComponent(name)}/readme`;
  const res = await fetch(url, { headers: headers("application/vnd.github.raw+json") });
  if (!res.ok) return "";

  return sanitizeHtml(await marked.parse(await res.text()), {
    allowedTags: [...sanitizeHtml.defaults.allowedTags, "img", "picture", "source", "details", "summary"],
    allowedAttributes: {
      a: ["href", "title"],
      img: ["src", "alt", "width", "height", "title"],
      code: ["class"],
      source: ["media", "srcset"],
    },
    allowedSchemes: ["https", "http", "mailto"],
    allowProtocolRelative: false,
  });
}
