import { defineConfig } from 'astro/config';
import { satteri } from '@astrojs/markdown-satteri';

// GitHub Actions sets GITHUB_REPOSITORY to "owner/repo".
// Project sites live at https://owner.github.io/repo/, while user sites
// (repo ending in .github.io) live at https://owner.github.io/.
// Override with SITE_URL and BASE_PATH for a custom domain or local testing.
const repository = process.env.GITHUB_REPOSITORY;
const [owner, repo] = repository?.split('/') ?? [];
const isUserSite = repo?.endsWith('.github.io') ?? false;

function normalizeBase(value: string): string {
  if (!value || value === '/') return '/';
  return `/${value.replace(/^\/+|\/+$/g, '')}`;
}

const base = normalizeBase(
  process.env.BASE_PATH ?? (repo && !isUserSite ? `/${repo}` : '/'),
);
const site =
  process.env.SITE_URL ?? (owner ? `https://${owner}.github.io` : 'https://example.com');

const basePrefix = base.replace(/\/+$/, '');

function withBasePrefix(value: string): string {
  if (
    basePrefix &&
    value.startsWith('/') &&
    !value.startsWith('//') &&
    value !== basePrefix &&
    !value.startsWith(`${basePrefix}/`)
  ) {
    return `${basePrefix}${value}`;
  }
  return value;
}

function prefixSrcset(value: string): string {
  return value
    .split(',')
    .map((candidate) => {
      const [url, ...descriptor] = candidate.trim().split(/\s+/);
      if (!url) return candidate;
      return [withBasePrefix(url), ...descriptor].join(' ');
    })
    .join(', ');
}

export default defineConfig({
  site,
  base,
  output: 'static',
  markdown: {
    processor: satteri({
      hastPlugins: [
        // Root-relative Markdown links and public images (for example
        // [about](/about) or ![shot](/images/shot.png)) need the deployment
        // base prepended when the site is served from a GitHub Pages project path.
        {
          name: 'base-links',
          element: {
            filter: ['a', 'img'],
            visit(node, ctx) {
              if (node.tagName === 'a') {
                const href = node.properties?.href;
                if (typeof href === 'string') {
                  const next = withBasePrefix(href);
                  if (next !== href) ctx.setProperty(node, 'href', next);
                }
              }

              if (node.tagName === 'img') {
                const src = node.properties?.src;
                if (typeof src === 'string') {
                  const next = withBasePrefix(src);
                  if (next !== src) ctx.setProperty(node, 'src', next);
                }

                const srcset = node.properties?.srcset;
                if (typeof srcset === 'string') {
                  const next = prefixSrcset(srcset);
                  if (next !== srcset) ctx.setProperty(node, 'srcset', next);
                }
              }
            },
          },
        },
      ],
    }),
    shikiConfig: {
      theme: 'github-dark-default',
      wrap: true,
    },
  },
});
