# Çağatay Üresin Portfolio

<p align="center">
  <a href="https://cagatayuresin.com">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="public/logo-readme-dark.png" />
      <img src="public/logo.png" alt="Çağatay Üresin portfolio logo" width="96" />
    </picture>
  </a>
</p>

<p align="center">
  <a href="https://cagatayuresin.com">
    <img alt="Website" src="https://img.shields.io/badge/website-cagatayuresin.com-088395?style=flat-square" />
  </a>
  <a href="https://github.com/cagatayuresin/portfolio/actions/workflows/build.yaml">
    <img alt="Portfolio CI" src="https://github.com/cagatayuresin/portfolio/actions/workflows/build.yaml/badge.svg" />
  </a>
  <a href="https://github.com/users/cagatayuresin/packages/container/package/portfolio">
    <img alt="GHCR image" src="https://img.shields.io/badge/container-GHCR-088395?style=flat-square&logo=docker&logoColor=white" />
  </a>
  <img alt="Astro" src="https://img.shields.io/badge/Astro-static_site-BC52EE?style=flat-square&logo=astro&logoColor=white" />
  <img alt="Kubernetes" src="https://img.shields.io/badge/deploy-K3s_%2B_Keel-326CE5?style=flat-square&logo=kubernetes&logoColor=white" />
  <a href="https://github.com/cagatayuresin/portfolio/security/code-scanning">
    <img alt="CodeQL" src="https://github.com/cagatayuresin/portfolio/actions/workflows/github-code-scanning/codeql/badge.svg" />
  </a>
  <img alt="Minimum TypeScript coverage" src="https://img.shields.io/badge/coverage%20threshold-85%25-088395?style=flat-square" />
</p>

<p align="center">
  <a href="https://sonarcloud.io/dashboard?id=cagatayuresin_portfolio">
    <img alt="SonarQube Quality Gate" src="https://sonarcloud.io/api/project_badges/measure?project=cagatayuresin_portfolio&amp;metric=alert_status" />
    <img alt="SonarQube Security" src="https://sonarcloud.io/api/project_badges/measure?project=cagatayuresin_portfolio&amp;metric=security_rating" />
    <img alt="SonarQube Reliability" src="https://sonarcloud.io/api/project_badges/measure?project=cagatayuresin_portfolio&amp;metric=reliability_rating" />
    <img alt="SonarQube Maintainability" src="https://sonarcloud.io/api/project_badges/measure?project=cagatayuresin_portfolio&amp;metric=sqale_rating" />
    <img alt="SonarQube Vulnerabilities" src="https://sonarcloud.io/api/project_badges/measure?project=cagatayuresin_portfolio&amp;metric=vulnerabilities" />
  </a>
</p>

Static portfolio and technical blog built with Astro, packaged as a Docker
image, and deployed to K3s with automated image updates through Keel.

- Live site: [cagatayuresin.com](https://cagatayuresin.com)
- Container package: [ghcr.io/cagatayuresin/portfolio](https://github.com/users/cagatayuresin/packages/container/package/portfolio)
- Container image: `ghcr.io/cagatayuresin/portfolio:latest`

## What It Includes

- Markdown blog powered by Astro Content Collections
- SEO-ready article pages with canonical URLs, Open Graph, Twitter cards,
  image alt text, article metadata, JSON-LD, sitemap, and `robots.txt`
- Blog cover images shown on the home page, blog listing, and article pages
- Six posts per page with search across titles, descriptions, and tags.
  Share a filtered view with a URL such as `/blog/?tag=python&q=metrics`.
  Without JavaScript, the archive shows all published posts.
- Reading time, section links for posts with at least three level-two
  headings, older and newer post links, and a back-to-top button
- Project pages generated from GitHub repositories and README content
- Copy buttons for code blocks in blog posts and project README pages
- CV page with local Tabler SVG skill icons and readable skill labels
- Local Inter Variable font via `@fontsource-variable/inter`
- Light/dark theme support with Shiki dual-theme code highlighting
- Docker/Nginx static serving
- GitHub Actions image build and push to GHCR
- K3s deployment with Traefik Ingress, cert-manager TLS, and Keel polling

## Stack

```text
Astro 7
Astro Content Collections
Marked for GitHub README rendering
Shiki syntax highlighting
Tabler Icons from local package files
Inter Variable from local package files
Docker + Nginx
GitHub Actions + GHCR
K3s + Traefik + cert-manager + Keel
```

## Local Development

```bash
npm ci --ignore-scripts
npm run dev      # http://localhost:4321
npm run build
npm run preview
```

The project expects Node.js `>=24.15.0`.

## Blog Posts

Add a new `.md` or `.mdx` file under `src/content/blog/`. The file name becomes
the URL slug.

~~~markdown
---
title: "SEO-friendly post title"
description: "A clear search and social summary under roughly 155 characters."
pubDate: 2026-06-18
tags: ["kubernetes", "devops"]
cover:
  src: "/blog/covers/example-cover.jpg"
  alt: "Accessible description of the cover image"
---

Post content goes here.

```bash
echo "Code blocks get copy buttons automatically"
```
~~~

Cover images live in `public/blog/covers/`. Use `draft: true` for unpublished
posts. Future content, SEO, and cover-image standards are documented in
[META.md](META.md).

## Projects

The `/projects` route fetches GitHub repositories during build time. The target
GitHub user is configured in [src/lib/github.ts](src/lib/github.ts).

Each project detail page is generated from repository metadata and README
content. Code blocks inside rendered README content receive the same copy-button
treatment as blog posts.

The Docker build receives `GITHUB_TOKEN` as a BuildKit secret for the static
build only. A daily rebuild at 06:00 UTC refreshes the project list. CI fails
if it cannot retrieve the repository list. README HTML is sanitized before
rendering.

## Analytics

To enable Google Analytics, set the repository Actions **variable**
`PUBLIC_GA_ID` to the web stream's public measurement ID (G- followed by
letters and digits). Run **Portfolio CI** on main to rebuild. Leaving the
variable empty disables the prompt and tracking. Only the production domains
load the tag, after opt-in. Visitors can change their choice in the footer
under **Cookie settings**. Check Realtime in GA4 after accepting on the live site.

## Quality and security

Run the following after installing dependencies with Node 24.

```bash
npm run check
npm test
npm audit --audit-level=moderate
npm run build
npm run test:site
```

Astro checks templates and types. Oxlint checks application and test code.
Vitest enforces 85% for each of lines, branches, functions and statements
across application TypeScript, including the RSS endpoint. Astro templates
are checked separately against generated HTML, RSS, sitemap and assets.
The CI job summary shows actual coverage and the coverage artifact contains LCOV.

[SonarQube Cloud](https://sonarcloud.io/dashboard?id=cagatayuresin_portfolio)
uses Automatic Analysis. Publication waits for its successful GitHub check
on the exact main commit. Coverage stays in GitHub Actions. CodeQL uses
GitHub's extended default setup. Dependabot monitors npm, Actions and Docker.
See [SECURITY.md](SECURITY.md) for private reports.

Trivy checks the source tree and final image for high and critical findings.
The image must pass Nginx and HTTP checks before a separate job can push
that same image to GHCR. Pull requests never publish. The npm overrides
keep SVGO's CSS parser and selector dependencies on patched versions until
SVGO updates its own requirements.

## CV Skills and Icons

CV skills are managed in [src/pages/cv.astro](src/pages/cv.astro). Each skill
uses a local Tabler SVG icon and still renders the skill name under the icon for
readability.

```ts
skill("Kubernetes", "triangle-square-circle")
skill("Docker", "brand-docker")
skill("Certificate Automation", "certificate")
```

Available icon names come from the `icons` map in
[src/components/Icon.astro](src/components/Icon.astro). Add new icons by
importing SVG files from the local `@tabler/icons` package.

## Project Structure

```text
public/
  blog/
    covers/       -> blog cover images
src/
  content/blog/   -> Markdown and MDX blog posts
  pages/
    index.astro   -> home page
    blog/         -> blog listing and article pages
    projects/     -> GitHub project listing and README pages
    cv.astro      -> CV and skills page
  layouts/        -> shared page shell and SEO metadata
  components/     -> cards and local icon component
  lib/github.ts   -> GitHub API integration
  styles/         -> global design system
k8s/              -> K3s Deployment, Service, and Ingress manifests
```

## Container

Build and test the container locally:

```bash
docker build -t portfolio:test .
docker run --rm -p 127.0.0.1:8080:80 portfolio:test
```

Open `http://localhost:8080`.

Production images are published by GitHub Actions:

```text
ghcr.io/cagatayuresin/portfolio:latest
ghcr.io/cagatayuresin/portfolio:<commit-sha>
```

Package page:
[github.com/users/cagatayuresin/packages/container/package/portfolio](https://github.com/users/cagatayuresin/packages/container/package/portfolio)

## Deployment

The production flow is intentionally simple:

```text
git push
  -> GitHub Actions builds the Docker image
  -> The image is pushed to GHCR as latest and commit SHA tags
  -> Keel polls GHCR from inside the cluster
  -> When the latest digest changes, Keel updates the K3s Deployment
```

GitHub does not need inbound access to the server. The workflow does not require
SSH keys, kubeconfig, or Kubernetes API tokens. Keel runs inside the cluster and
checks GHCR outbound.

### One-Time K3s Setup

Create the namespace and image pull secret:

```bash
kubectl create namespace portfolio
kubectl create secret docker-registry ghcr-secret \
  --namespace portfolio \
  --docker-server=ghcr.io \
  --docker-username=cagatayuresin \
  --docker-password=<GITHUB_PAT>
```

Install Keel:

```bash
helm repo add keel https://charts.keel.sh
helm repo update
helm upgrade --install keel keel/keel --namespace keel --create-namespace \
  --set helmProvider.enabled=false
```

Apply the manifests:

```bash
kubectl apply -k k8s/
```

Ingress serves `cagatayuresin.com` and `www.cagatayuresin.com` through Traefik.
TLS certificates are issued by cert-manager with the `letsencrypt-prod`
ClusterIssuer. For another domain or issuer, update [k8s/ingress.yaml](k8s/ingress.yaml).
