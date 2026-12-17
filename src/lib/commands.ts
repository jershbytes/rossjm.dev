export const PROMPT_GREETING = 'hi welcome';
export const PROMPT_SYMBOL = '%';

export const COMMAND_NAMES = [
  'help',
  'ls',
  'clear',
  'cd',
  'about',
  'resume',
  'blog',
  'home',
  'open',
  'cat',
] as const;

export const HINT_COMMANDS = ['help', 'ls', 'about', 'resume', 'blog', 'home'] as const;

export interface PostSummary {
  slug: string;
  title: string;
  date: string;
}

export interface TerminalContext {
  base: string;
  cwd: string;
  posts: PostSummary[];
}

export type OutputTone = 'normal' | 'error';

export type CommandResult =
  | { type: 'navigate'; href: string; path: string }
  | { type: 'clear' }
  | { type: 'output'; lines: string[]; tone?: OutputTone };

export interface CompletionResult {
  value: string;
  matches: string[];
}

export function normalizeBase(base: string): string {
  if (!base || base === '/') return '/';
  const trimmed = base.replace(/^\/+|\/+$/g, '');
  return trimmed ? `/${trimmed}/` : '/';
}

export function withBase(path: string, base = '/'): string {
  const normalizedBase = normalizeBase(base);
  if (!path || path === '/') return normalizedBase;
  return `${normalizedBase}${path.replace(/^\/+/, '')}`;
}

function navigate(path: string, context: TerminalContext): CommandResult {
  return { type: 'navigate', path, href: withBase(path, context.base) };
}

function output(lines: string[], tone: OutputTone = 'normal'): CommandResult {
  return { type: 'output', lines, tone };
}

function error(lines: string[]): CommandResult {
  return { type: 'output', lines, tone: 'error' };
}

function normalizePathArg(raw: string): string {
  return raw
    .trim()
    .replace(/^~\//, '')
    .replace(/^\.\//, '')
    .replace(/^\/+/, '')
    .replace(/\/+$/, '');
}

function normalizePostSlug(raw: string): string {
  return normalizePathArg(raw)
    .replace(/^blog\//, '')
    .replace(/\.md$/, '');
}

function findPost(context: TerminalContext, slug: string): PostSummary | undefined {
  return context.posts.find((post) => post.slug === slug);
}

function helpLines(): string[] {
  const rows: Array<[string, string]> = [
    ['help', 'show this help'],
    ['ls [blog]', 'list pages or blog posts'],
    ['clear', 'clear the screen'],
    ['about', 'open the about page'],
    ['resume', 'open the resume page'],
    ['blog', 'open the blog index'],
    ['home', 'go back to ~'],
    ['cd <page>', 'go to about, resume, blog, or ~'],
    ['open <slug>', 'open a blog post'],
    ['cat <slug>', 'same as open'],
  ];

  return [
    'Available commands:',
    ...rows.map(([command, description]) => `  ${command.padEnd(18)} ${description}`),
    '',
    'Tips:',
    `  ${'up / down'.padEnd(18)} browse command history`,
    `  ${'Tab'.padEnd(18)} complete commands and post slugs`,
  ];
}

function lsRoot(context: TerminalContext): string[] {
  const count = context.posts.length;
  return [
    `${'about/'.padEnd(12)} who I am`,
    `${'resume/'.padEnd(12)} experience, skills, and education`,
    `${'blog/'.padEnd(12)} writing (${count} ${count === 1 ? 'post' : 'posts'})`,
  ];
}

function lsBlog(context: TerminalContext): string[] {
  if (context.posts.length === 0) return ['(no posts yet)'];
  const width = Math.max(...context.posts.map((post) => post.slug.length), 4);
  return context.posts.map(
    (post) => `${post.slug.padEnd(width)}  ${post.date}  ${post.title}`,
  );
}

function parseLs(args: string[], context: TerminalContext): CommandResult {
  if (args.length > 1) return error(['ls: too many arguments']);
  const raw = args[0];
  if (!raw) return output(lsRoot(context));

  const target = normalizePathArg(raw);
  if (!target || target === '~' || target === '.' || target === '..') {
    return output(lsRoot(context));
  }
  if (target === 'blog') return output(lsBlog(context));
  if (target === 'about' || target === 'resume') return output([target]);

  if (target.startsWith('blog/')) {
    const slug = normalizePostSlug(target);
    if (findPost(context, slug)) return output([`blog/${slug}`]);
  }

  return error([`ls: no such file or directory: ${raw}`]);
}

function parseCd(args: string[], context: TerminalContext): CommandResult {
  if (args.length > 1) return error(['cd: too many arguments']);

  const raw = args[0] ?? '~';
  const target = normalizePathArg(raw);

  if (target === '') return navigate('/', context);
  if (target === '.') {
    const currentPath = context.cwd.replace(/^~\//, '').replace(/^\/+/, '');
    return navigate(currentPath ? `/${currentPath}` : '/', context);
  }
  if (target === '~' || target === '..' || target === 'home') return navigate('/', context);
  if (target === 'about') return navigate('/about', context);
  if (target === 'resume') return navigate('/resume', context);
  if (target === 'blog') return navigate('/blog', context);

  if (target.startsWith('blog/')) {
    const slug = normalizePostSlug(target);
    if (findPost(context, slug)) return navigate(`/blog/${slug}`, context);
  }

  return error([`cd: no such file or directory: ${raw}`]);
}

function parseOpen(command: string, args: string[], context: TerminalContext): CommandResult {
  if (args.length === 0) {
    return error([`${command}: missing post slug`, `Usage: ${command} <slug>`]);
  }
  if (args.length > 1) return error([`${command}: too many arguments`]);

  const raw = args[0];
  const slug = normalizePostSlug(raw);
  if (!slug) {
    return error([`${command}: missing post slug`, `Usage: ${command} <slug>`]);
  }
  if (!findPost(context, slug)) {
    return error([
      `${command}: no such post: ${raw}`,
      `Try 'ls blog' to see available posts.`,
    ]);
  }

  return navigate(`/blog/${slug}`, context);
}

export function parseCommand(input: string, context: TerminalContext): CommandResult {
  const trimmed = input.trim();
  if (!trimmed) return output([]);

  const tokens = trimmed.split(/\s+/);
  const command = tokens[0];
  const args = tokens.slice(1);

  switch (command) {
    case 'help':
      return output(helpLines());
    case 'ls':
      return parseLs(args, context);
    case 'clear':
      return { type: 'clear' };
    case 'cd':
      return parseCd(args, context);
    case 'about':
      return args.length ? error(['about: too many arguments']) : navigate('/about', context);
    case 'resume':
      return args.length ? error(['resume: too many arguments']) : navigate('/resume', context);
    case 'blog':
      return args.length ? error(['blog: too many arguments']) : navigate('/blog', context);
    case 'home':
      return args.length ? error(['home: too many arguments']) : navigate('/', context);
    case 'open':
    case 'cat':
      return parseOpen(command, args, context);
    default:
      return error([
        `zsh: command not found: ${command}`,
        `Type 'help' to see available commands.`,
      ]);
  }
}

function commonPrefix(values: string[]): string {
  if (values.length === 0) return '';
  let prefix = values[0];
  for (const value of values.slice(1)) {
    while (!value.startsWith(prefix)) {
      prefix = prefix.slice(0, -1);
      if (!prefix) return '';
    }
  }
  return prefix;
}

function completeToken(base: string, prefix: string, candidates: string[]): CompletionResult {
  const matches = Array.from(new Set(candidates.filter((item) => item.startsWith(prefix)))).sort();
  if (matches.length === 0) return { value: `${base}${prefix}`, matches: [] };
  if (matches.length === 1) return { value: `${base}${matches[0]} `, matches };

  return { value: `${base}${commonPrefix(matches)}`, matches };
}

function candidatesForArg(command: string, prefix: string, context: TerminalContext): string[] {
  const inBlog = prefix.startsWith('blog/');
  const blogTargets = context.posts.map((post) => `blog/${post.slug}`);

  switch (command) {
    case 'open':
    case 'cat':
      return inBlog ? blogTargets : context.posts.map((post) => post.slug);
    case 'cd':
      return inBlog ? blogTargets : ['about', 'resume', 'blog', '~', '..'];
    case 'ls':
      return inBlog ? blogTargets : ['about', 'resume', 'blog', '~'];
    case 'help':
      return [...COMMAND_NAMES];
    default:
      return [];
  }
}

export function getCompletion(input: string, context: TerminalContext): CompletionResult {
  const trailingSpace = /\s$/.test(input);
  const trimmed = input.trim();
  const tokens = trimmed ? trimmed.split(/\s+/) : [];

  if (tokens.length === 0) {
    return completeToken('', '', [...COMMAND_NAMES]);
  }

  if (tokens.length === 1 && !trailingSpace) {
    return completeToken('', tokens[0], [...COMMAND_NAMES]);
  }

  const command = tokens[0];

  if (tokens.length === 1 && trailingSpace) {
    const candidates = candidatesForArg(command, '', context);
    if (candidates.length === 0) return { value: input, matches: [] };
    return completeToken(`${command} `, '', candidates);
  }

  const prefix = trailingSpace ? '' : tokens[tokens.length - 1];
  const baseTokens = trailingSpace ? tokens : tokens.slice(0, -1);
  const candidates = candidatesForArg(command, prefix, context);
  if (candidates.length === 0) return { value: input, matches: [] };

  return completeToken(`${baseTokens.join(' ')} `, prefix, candidates);
}
