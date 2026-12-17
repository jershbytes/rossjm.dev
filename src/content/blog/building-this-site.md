---
title: "Building this site in a terminal"
description: "How a static Astro site, a shared command parser, and a little CSS add up to a zsh-themed home on the web."
date: 2026-12-14
tags: ["astro", "web", "meta"]
---

This site is built with [Astro](https://astro.build/) and a small amount of
vanilla TypeScript. There is no client framework, no external font request, and
no runtime server.

## Static pages, real URLs

Every page is generated at build time:

```text
dist/
├── index.html
├── about/index.html
├── resume/index.html
├── blog/index.html
└── blog/
    ├── hello-terminal/index.html
    ├── zsh-tricks-i-actually-use/index.html
    └── building-this-site/index.html
```

That means direct links, refreshes, and the browser back button all behave the
way you expect. The terminal is an enhancement on top of ordinary pages, not a
single-page app pretending to be a website.

## One command parser

The navigation logic lives in `src/lib/commands.ts`. It is a pure module: give it
an input string and some context, and it returns either a page to navigate to, a
few lines of output, or an error. The browser script in `src/scripts/terminal.ts`
handles the DOM, history, and keyboard events.

```ts
const result = parseCommand('open hello-terminal', {
  base: '/',
  cwd: '~',
  posts: [{ slug: 'hello-terminal', title: 'Hello, terminal', date: '2026-11-18' }],
});
// { type: 'navigate', href: '/blog/hello-terminal' }
```

Because the parser is shared by every page, `help` and `ls` behave the same way
wherever you are.

## The aesthetic

The visual rules are simple:

- Dark background, light text, and a small set of bright accent colors.
- Monospace type everywhere, with generous line height for reading.
- Colored prompt segments: greeting, path, and symbol.
- A subtle scanline overlay and a soft vignette — enough to suggest a CRT
  without turning the page into a costume.
- Motion is limited to the blinking cursor and the occasional smooth scroll,
  both of which respect `prefers-reduced-motion`.

## Try it

Type `help` at the prompt. Or `ls` to see what is here. The terminal is yours.
