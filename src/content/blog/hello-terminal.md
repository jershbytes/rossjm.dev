---
title: "Hello, terminal"
description: "Why this site looks like a shell prompt, and what you can do with it."
date: 2026-11-18
tags: ["meta", "zsh", "web"]
---

Welcome. This site is a small experiment: a personal website that behaves a little
like the place I spend most of my day — a terminal.

![A dark terminal window with the prompt "hi welcome ~ %" and a few commands.](../../assets/blog/hello-terminal-preview.png)

## Why a terminal?

Terminals are honest interfaces. There is a prompt, a cursor, and a short list of
things you can ask for. No infinite feed, no pop-ups, no cookie banner. Just text
and the occasional blinking light.

That felt like the right shape for a personal site. You can read it like a normal
website, or you can type your way around:

```text
hi welcome ~ % ls
about/    resume/    blog/
hi welcome ~ % open hello-terminal
```

## What works

- Real pages at `/`, `/about`, `/resume`, `/blog`, and `/blog/<slug>`.
- A command line that understands `help`, `ls`, `cd`, `open`, and `cat`.
- Command history with the up and down arrows.
- Tab completion for commands and post slugs.

## What is intentionally missing

No analytics, no client framework, no tracking pixels. The whole thing is static
HTML, CSS, and a small amount of TypeScript. It should load quickly and still work
if you turn JavaScript off — you just lose the command line.

If you want to see what is available, type `help` at the prompt. Or take the
scenic route and visit the [about page](/about).
