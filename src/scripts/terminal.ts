import {
  PROMPT_GREETING,
  PROMPT_SYMBOL,
  getCompletion,
  parseCommand,
  type PostSummary,
  type TerminalContext,
} from '../lib/commands';

const HISTORY_KEY = 'hi-welcome-history-v1';
const MAX_HISTORY = 100;

function readHistory(): string[] {
  try {
    const raw = sessionStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is string => typeof item === 'string')
      .slice(-MAX_HISTORY);
  } catch {
    return [];
  }
}

function saveHistory(history: string[]): void {
  try {
    sessionStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(-MAX_HISTORY)));
  } catch {
    // sessionStorage can be unavailable (private mode, blocked storage).
    // History still works for the current page in memory.
  }
}

function readPosts(raw: string | undefined): PostSummary[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is PostSummary => {
      if (typeof item !== 'object' || item === null) return false;
      const post = item as Partial<PostSummary>;
      return (
        typeof post.slug === 'string' &&
        typeof post.title === 'string' &&
        typeof post.date === 'string'
      );
    });
  } catch {
    return [];
  }
}

function initTerminal(): void {
  const terminal = document.getElementById('terminal');
  const form = document.getElementById('terminal-form');
  const input = document.getElementById('terminal-input');
  const output = document.getElementById('command-output');
  const pagePane = document.getElementById('page-pane');
  const screen = document.getElementById('terminal-screen');
  const promptBar = document.querySelector<HTMLElement>('.prompt-bar');

  if (
    !(terminal instanceof HTMLElement) ||
    !(form instanceof HTMLFormElement) ||
    !(input instanceof HTMLInputElement) ||
    !(output instanceof HTMLElement) ||
    !(pagePane instanceof HTMLElement) ||
    !(screen instanceof HTMLElement)
  ) {
    return;
  }

  const context: TerminalContext = {
    base: terminal.dataset.base ?? '/',
    cwd: terminal.dataset.cwd ?? '~',
    posts: readPosts(terminal.dataset.posts),
  };

  const history = readHistory();
  let historyIndex = -1;
  let draft = '';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(pointer: fine)');

  function focusInput(): void {
    input.focus({ preventScroll: true });
  }

  function scrollToTop(): void {
    screen.scrollTo({
      top: 0,
      behavior: reducedMotion.matches ? 'auto' : 'smooth',
    });
  }

  function appendTranscript(
    command: string,
    lines: string[],
    tone: 'normal' | 'error' = 'normal',
  ): void {
    const entry = document.createElement('div');
    entry.className = 'transcript-entry';

    const commandLine = document.createElement('p');
    commandLine.className = 'transcript-cmd';

    const prompt = document.createElement('span');
    prompt.className = 'transcript-prompt';
    const greeting = document.createElement('strong');
    greeting.textContent = PROMPT_GREETING;
    prompt.append(greeting, document.createTextNode(` ${context.cwd} ${PROMPT_SYMBOL}`));
    commandLine.append(prompt, document.createTextNode(` ${command}`));
    entry.append(commandLine);

    if (lines.length > 0) {
      const text = document.createElement('pre');
      text.className = `transcript-out${tone === 'error' ? ' is-error' : ''}`;
      text.textContent = lines.join('\n');
      entry.append(text);
    }

    output.append(entry);
    output.hidden = false;
  }

  function appendCompletion(matches: string[]): void {
    const entry = document.createElement('div');
    entry.className = 'transcript-entry';

    const text = document.createElement('pre');
    text.className = 'transcript-out is-muted';
    text.textContent = matches.join('  ');
    entry.append(text);

    output.append(entry);
    output.hidden = false;
    scrollToTop();
  }

  function runCommand(raw: string): void {
    const command = raw.trim();
    if (!command) return;

    const result = parseCommand(command, context);

    if (result.type === 'navigate') {
      window.location.assign(result.href);
      return;
    }

    if (result.type === 'clear') {
      output.replaceChildren();
      output.hidden = true;
      pagePane.hidden = true;
      screen.scrollTop = 0;
      return;
    }

    if (result.lines.length === 0) return;

    appendTranscript(command, result.lines, result.tone);
    scrollToTop();
  }

  function remember(command: string): void {
    if (history[history.length - 1] !== command) {
      history.push(command);
      if (history.length > MAX_HISTORY) history.splice(0, history.length - MAX_HISTORY);
      saveHistory(history);
    }
  }

  function showHistory(direction: 'up' | 'down'): void {
    if (history.length === 0) return;

    if (direction === 'up') {
      if (historyIndex === -1) {
        draft = input.value;
        historyIndex = history.length - 1;
      } else if (historyIndex > 0) {
        historyIndex -= 1;
      }
    } else {
      if (historyIndex === -1) return;
      if (historyIndex < history.length - 1) {
        historyIndex += 1;
      } else {
        historyIndex = -1;
        input.value = draft;
        input.setSelectionRange(input.value.length, input.value.length);
        return;
      }
    }

    input.value = history[historyIndex] ?? '';
    input.setSelectionRange(input.value.length, input.value.length);
  }

  function handleCompletion(): void {
    const completion = getCompletion(input.value, context);
    if (completion.matches.length === 0) return;

    input.value = completion.value;
    input.setSelectionRange(input.value.length, input.value.length);

    if (completion.matches.length > 1) {
      appendCompletion(completion.matches);
    }
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const command = input.value.trim();
    if (!command) {
      input.value = '';
      return;
    }

    remember(command);
    historyIndex = -1;
    draft = '';
    input.value = '';
    runCommand(command);
  });

  input.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      showHistory('up');
      return;
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      showHistory('down');
      return;
    }
    if (event.key === 'Tab') {
      event.preventDefault();
      handleCompletion();
      return;
    }
    if (event.ctrlKey && event.key.toLowerCase() === 'l') {
      event.preventDefault();
      runCommand('clear');
    }
  });

  input.addEventListener('input', () => {
    if (historyIndex !== -1) {
      historyIndex = -1;
      draft = input.value;
    }
  });

  document.querySelectorAll<HTMLButtonElement>('[data-command]').forEach((button) => {
    button.addEventListener('click', () => {
      const command = button.dataset.command;
      if (!command) return;
      remember(command);
      historyIndex = -1;
      draft = '';
      input.value = '';
      runCommand(command);
    });
  });

  promptBar?.addEventListener('click', (event) => {
    if (event.target === input) return;
    if (event.target instanceof Element && event.target.closest('button, a')) return;
    focusInput();
  });

  screen.addEventListener('click', (event) => {
    if (!finePointer.matches) return;
    if (!(event.target instanceof Element)) return;
    if (event.target.closest('a, button, input, textarea, select, summary, label')) return;
    if (window.getSelection()?.toString()) return;
    focusInput();
  });

  focusInput();
}

initTerminal();
