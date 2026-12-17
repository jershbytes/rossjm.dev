# hi welcome — a zsh-themed personal site

A small personal website and blog that looks and behaves like a dark zsh
terminal. Built with [Astro](https://astro.build/) and Markdown content
collections, with no client framework and no runtime server.

The prompt says `hi welcome ~ %`. You can read the site like a normal website, or
type commands to move around:

```text
hi welcome ~ % help
hi welcome ~ % ls
hi welcome ~ % cd about
hi welcome ~ % open hello-terminal
```

## Requirements

- Node.js `>= 22.23.4` (required by Astro 7)
- npm `>= 9.6.5`

## Run locally

```bash
npm install
npm run dev
```

Open the URL printed by Astro (usually `http://localhost:4321`).

Build and preview the static site:

```bash
npm run build
npm run preview
```

`npm run build` writes the static site to `dist/`.

## Project structure

```text
.
├── astro.config.ts              # static output, site/base, Markdown config
├── public/
│   ├── .nojekyll                # keep GitHub Pages from running Jekyll
│   └── favicon.svg
├── src/
│   ├── content.config.ts        # blog + pages collection schemas
│   ├── content/blog/            # Markdown posts (add new posts here)
│   ├── content/pages/           # about.md and resume.md
│   ├── assets/blog/             # processed Markdown images (shared by blog + pages)
│   ├── layouts/
│   │   └── TerminalLayout.astro # shared terminal chrome, prompt, hints
│   ├── lib/
│   │   ├── commands.ts          # shared parser, navigation, completion
│   │   ├── pages.ts             # about/resume entry helper
│   │   └── posts.ts             # post sorting/date/reading-time helpers
│   ├── pages/
│   │   ├── index.astro          # / (terminal home)
│   │   ├── about.astro          # /about (renders content/pages/about.md)
│   │   ├── resume.astro         # /resume (renders content/pages/resume.md)
│   │   └── blog/
│   │       ├── index.astro      # /blog
│   │       └── [slug].astro     # /blog/<slug>
│   ├── scripts/
│   │   └── terminal.ts          # input, history, completion, output DOM
│   └── styles/global.css        # dark terminal theme and responsive layout
└── .github/workflows/deploy.yml # optional GitHub Pages deployment
```

## Add a blog post

Create a Markdown file in `src/content/blog/`. The filename becomes the slug:

```text
src/content/blog/my-new-post.md  ->  /blog/my-new-post  ->  open my-new-post
```

Use this frontmatter:

```md
---
title: "My new post"
description: "One sentence that appears on the blog index and in search results."
date: 2026-12-20
tags: ["notes", "web"]
---

Write the post here. Headings, lists, links, blockquotes, inline code, and
fenced code blocks are supported.
```

Notes:

- `title`, `description`, and `date` are required by the collection schema.
  `tags` is an array of strings and defaults to `[]` if omitted.
- Dates use `YYYY-MM-DD`. Posts are sorted newest first.
- Keep post files directly inside `src/content/blog/` (flat filenames) so the
  `/blog/[slug]` route picks them up.
- Internal Markdown links can be root-relative, for example `[about](/about)`.
  The build automatically prepends the configured `base` path for GitHub Pages.
- Images in posts are covered in [Images in Markdown](#images-in-markdown).

## Images in Markdown

There are two supported places for images. Use the first one unless you need a
file served exactly as-is.

### Primary: `src/assets/blog/` (processed and optimized)

Put images in `src/assets/blog/` and reference them with a **relative path**
from the Markdown file. This is the shared processed-image folder for blog
posts, `about.md`, and `resume.md` (despite the folder name).

From either `src/content/blog/*.md` or `src/content/pages/*.md`, the relative
path is the same:

```md
![A dark terminal window with the prompt "hi welcome ~ %".](../../assets/blog/hello-terminal-preview.png)
```

- Astro imports and optimizes the image at build time. Raster images such as
  PNG/JPEG are emitted as hashed files under `/_astro/` (WebP by default), with
  `width` and `height` attributes added automatically.
- The sample post `src/content/blog/hello-terminal.md` uses
  `src/assets/blog/hello-terminal-preview.png` exactly this way.
- Relative paths are resolved from the Markdown file's folder. Do not write
  `/assets/blog/...`; use `../../assets/blog/...`.
- Supported formats include PNG, JPEG, WebP, GIF, AVIF, and SVG. SVG is passed
  through without rasterizing.

### Alternative: `public/images/` (copied as-is, absolute path)

Put files in `public/images/` and reference them with a **root-relative path**:

```md
![Screenshot of the app](/images/app-screenshot.png)
```

- Files in `public/` are copied to `dist/` unchanged and are not optimized.
- Any path under `public/` works, for example `public/img/foo.png` referenced
  as `/img/foo.png`. Existing posts that reference `/img/...` need the matching
  files placed in `public/img/`.
- The build automatically prepends the configured `base` path to root-relative
  image URLs, so `/images/foo.png` becomes `/your-repo/images/foo.png` on a
  GitHub Pages project site.
- Make sure the file actually exists under `public/`; the build will not fail
  for a missing public image, but the browser will show a broken image.

Markdown images in `about.md` and `resume.md` follow the same rules. Images in
Markdown pages get responsive `max-width: 100%`, automatic height, a subtle
border, and rounded corners. Resume images print without the dark border/shadow.

## Edit the about page

Edit `src/content/pages/about.md`. The name and role are set to `Josh`, a
DevOps engineer in the public sector; update the bio paragraphs, "Currently"
list, and links as needed.

Frontmatter is optional:

```md
---
title: "About"
description: "About Josh — DevOps engineer in the public sector."
---
```

- `title` becomes the browser tab title (`<title>About — hi welcome</title>`).
- `description` becomes the page's `<meta name="description">`.
- If frontmatter is missing, the route falls back to `title: "About"` and
  `description: "About Josh — DevOps engineer in the public sector."` A plain
  Markdown file with no frontmatter still builds.
- `about.astro` adds the terminal chrome, `~/about` prompt, and
  `$ cat about.md` eyebrow around the rendered Markdown.

## Edit the resume

Edit `src/content/pages/resume.md`. It uses ordinary Markdown headings, lists,
links, and bold text, styled as a terminal-style resume:

```md
---
title: "Resume"
description: "Resume for Joshua Ross — DevOps engineer in the public sector."
---

# Joshua Ross

DevOps Engineer · Public Sector

[hello@example.com](mailto:hello@example.com) · [github.com/your-handle](https://github.com/your-handle) · City, Country

## Experience

### Senior Software Developer

**Company Name · Remote** · 2024 — Present

- Placeholder achievement: led **project** and improved **metric** by **amount**.

## Skills

- **Languages:** TypeScript, JavaScript, Python, Go

## Education

### B.Sc. in Computer Science

**University Name · City, Country** · 2020

- Placeholder detail: focus areas, honours, or a relevant project.
```

Formatting notes:

- `# Joshua Ross` is the resume heading.
- The first paragraph after the name is styled as the role; the next paragraph
  is styled as the contact line. Use `·` between contact items.
- Section headings such as `## Experience`, `## 💻 Skills`, and `## 🎒 Education`
  become uppercase section labels. Under each section, `###` is a job title or
  degree, the following paragraph is the company/school and dates line, and `-`
  bullets are details.
- Keep the skills heading ending in `Skills` (for example `## Skills` or
  `## 💻 Skills`). Its list items use `- **Label:** value` and are laid out as
  a two-column label/value grid. If you rename the heading, the list falls back
  to a normal bullet list.
- Frontmatter is optional: `title` defaults to `"Resume"` and `description`
  defaults to `"Resume for Joshua Ross — DevOps engineer in the public sector."`.
- The print stylesheet still applies from Markdown, so `File → Print` (or
  "Save as PDF") produces a plain, light resume without the terminal chrome.

## Customize the site

| What | Where |
| --- | --- |
| Name, intro, home page sections | `src/pages/index.astro` |
| About bio and links | `src/content/pages/about.md` |
| Resume content | `src/content/pages/resume.md` |
| Processed Markdown images | `src/assets/blog/` |
| Unprocessed public images | `public/images/` (or any path under `public/`) |
| Browser tab title / default description | `src/layouts/TerminalLayout.astro` |
| Prompt greeting, colors, spacing, CRT effect | `src/styles/global.css` |
| Commands and completion rules | `src/lib/commands.ts` |
| Favicon | `public/favicon.svg` |

The greeting is the `PROMPT_GREETING` constant in `src/lib/commands.ts`; it is
used by both the prompt bar and the command transcript so they stay in sync.

## Terminal commands

| Command | What it does |
| --- | --- |
| `help` | Show the command list and tips |
| `ls` / `ls blog` | List pages, or list blog posts with dates |
| `clear` | Clear the screen (also `Ctrl+L`) |
| `about` / `cd about` | Open `/about` |
| `resume` / `cd resume` | Open `/resume` |
| `blog` / `cd blog` | Open `/blog` |
| `home` / `cd ~` / `cd ..` / `cd` | Go back to `/` |
| `open <slug>` / `cat <slug>` | Open `/blog/<slug>` |
| `cd blog/<slug>` | Open a post by path |

Extras:

- **Up / Down arrows** browse command history (stored in `sessionStorage`, so it
  follows you between pages in the same tab).
- **Tab** completes commands, page names, and blog post slugs. When there are
  multiple matches, the options are printed in the terminal.
- **Tappable hint buttons** in the footer run common commands, which is handy on
  mobile. On narrow screens the hint bar scrolls horizontally.
- Unknown commands show a zsh-style `command not found` message.

## How the terminal is wired

- `src/lib/commands.ts` is a pure module. `parseCommand(input, context)` returns
  either a navigation target, a `clear` action, or output/error lines.
  `getCompletion(input, context)` handles Tab completion. It has no DOM
  dependencies and is shared by every page.
- `src/scripts/terminal.ts` is the browser script. It reads the current page's
  context from `data-*` attributes on the terminal element, handles form
  submission, history, completion, and renders output into the transcript area.
- `src/layouts/TerminalLayout.astro` renders the shared chrome (title bar,
  prompt, screen, hint bar) around each page's content. Every page is a real
  static route, so direct loads, refreshes, back/forward, and shared links work.

## Deploy to GitHub Pages

The site is configured for static output (`output: 'static'`) and builds to
`dist/`. The included workflow at `.github/workflows/deploy.yml` builds and
deploys on pushes to `main`.

1. Push the repository to GitHub.
2. In the repository settings, open **Pages** and set **Source** to
   **GitHub Actions**.
3. Push to `main` (or run the workflow manually).

`astro.config.ts` reads `GITHUB_REPOSITORY` during Actions builds:

- Project site (`owner/repo`): `site` becomes `https://owner.github.io` and
  `base` becomes `/repo`.
- User site (`owner/owner.github.io`): `site` becomes `https://owner.github.io`
  and `base` stays `/`.

For local builds, the defaults are `site: https://example.com` and `base: /`.
Override them with environment variables:

```bash
# Project site built locally
SITE_URL=https://your-name.github.io BASE_PATH=/your-repo npm run build

# Custom domain
SITE_URL=https://your-domain.example BASE_PATH=/ npm run build
```

If you use a custom domain, also add the domain in GitHub Pages settings and
commit a `public/CNAME` file containing the domain.

The `public/.nojekyll` file is included so GitHub Pages serves the `_astro/`
asset directory without Jekyll processing it.

## Keeping dependencies updated

Renovate is configured through the root `renovate.json` file. It extends
`config:recommended`, so it watches `package.json` / `package-lock.json` for npm
updates and `.github/workflows/` for GitHub Actions updates, then opens pull
requests when newer versions are available. Astro and `@astrojs/*` updates are
grouped into a single `astro` pull request.

Renovate does not run from this repository by itself: install and enable the
[Renovate GitHub App](https://github.com/apps/renovate) for this repository (or
run Renovate self-hosted). Once enabled, Renovate reads `renovate.json` and
opens the dependency dashboard issue and update PRs.

## Accessibility and motion

- Semantic landmarks and headings, a skip link to the command line, and a
  labelled input.
- The input is focused on load and the prompt bar shows a visible focus state.
- Good contrast for body text, links, errors, and accent colors on the dark
  background.
- `prefers-reduced-motion` disables smooth scrolling and transitions.
- The terminal is an enhancement: every page is ordinary HTML and navigation
  also works through regular links without JavaScript.
