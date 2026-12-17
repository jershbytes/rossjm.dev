---
title: "A few zsh tricks I actually use"
description: "Small quality-of-life settings that survive contact with a real workday."
date: 2026-12-02
tags: ["zsh", "productivity", "tools"]
---

I have tried a lot of elaborate shell setups. Most of them lasted a week. These
are the handful of zsh settings that stuck around.

## History that behaves

Two options do most of the work for me:

```zsh
setopt HIST_IGNORE_ALL_DUPS
setopt HIST_IGNORE_SPACE
setopt SHARE_HISTORY
```

`HIST_IGNORE_ALL_DUPS` keeps repeated commands from crowding out everything else.
`HIST_IGNORE_SPACE` lets me prefix a command with a space when I do not want it
saved. `SHARE_HISTORY` means a command typed in one terminal is available in the
next one.

## Completion without the noise

I like completion to be quick and quiet. A minimal setup:

```zsh
autoload -Uz compinit
compinit

zstyle ':completion:*' menu select
zstyle ':completion:*' matcher-list 'm:{a-zA-Z}={A-Za-z}'
```

The `matcher-list` line makes completion case-insensitive, which sounds trivial
until you have typed `cd docum<Tab>` for the hundredth time.

## A prompt with just enough information

I do not need a prompt that reports the weather. I want to know where I am and
whether the last command worked:

```zsh
PROMPT='%F{green}%n%f %F{blue}%~%f %# '
```

That is the idea this site borrows: a green greeting, a blue path, and a prompt
character that stays out of the way.

## The real trick

The best trick is keeping the config small enough that I still understand it.
When a shell setup stops being legible, it stops being useful.
