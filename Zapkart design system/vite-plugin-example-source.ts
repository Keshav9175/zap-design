import type { Plugin } from 'vite';

/**
 * Docs helper: gives every <Example>…</Example> in src/docs a `code` prop
 * holding its own JSX source, so code panels never drift from the preview.
 *
 * If an example's only child is a single demo component (`<Example><TriageDemo /></Example>`),
 * the panel shows that component's function source from the same file instead.
 */
export default function exampleSource(): Plugin {
  return {
    name: 'zapkart-example-source',
    enforce: 'pre',
    transform(code, id) {
      const file = id.replace(/\\/g, '/').split('?')[0];
      if (!/\/src\/docs\/.*\.tsx$/.test(file) || !code.includes('<Example')) return null;
      return { code: inject(code), map: null };
    },
  };
}

function inject(src: string): string {
  let out = '';
  let cursor = 0;
  const re = /<Example\b/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(src))) {
    const start = m.index;
    const openEnd = endOfTag(src, start);
    if (openEnd < 0) continue;
    const selfClosing = src[openEnd - 1] === '/';
    const tag = src.slice(start, openEnd);
    if (selfClosing || /\scode=/.test(tag)) continue;
    const close = src.indexOf('</Example>', openEnd);
    if (close < 0) continue;
    const inner = src.slice(openEnd + 1, close);
    const shown = demoSource(src, inner) ?? dedent(inner);
    out += src.slice(cursor, openEnd) + ` code={${JSON.stringify(shown)}}` + '>';
    cursor = openEnd + 1;
    re.lastIndex = close;
  }
  return out + src.slice(cursor);
}

/** Index of the `>` that ends the opening tag starting at `from`, skipping {…} and quotes. */
function endOfTag(s: string, from: number): number {
  let depth = 0;
  let quote: string | null = null;
  for (let i = from; i < s.length; i++) {
    const c = s[i];
    if (quote) {
      if (c === quote && s[i - 1] !== '\\') quote = null;
      continue;
    }
    if (c === '"' || c === "'" || c === '`') quote = c;
    else if (c === '{') depth++;
    else if (c === '}') depth--;
    else if (c === '>' && depth === 0) return i;
  }
  return -1;
}

function demoSource(src: string, inner: string): string | null {
  const one = inner.trim().match(/^<([A-Z]\w*)\s*\/>$/);
  if (!one) return null;
  const name = one[1];
  const at = src.search(new RegExp(`(?:export\\s+)?function\\s+${name}\\s*\\(`));
  if (at < 0) return null;
  // Top-level demo functions end at the first `}` in column 0 (JSX text may hold quotes, so no brace counting).
  const close = src.indexOf('\n}', at);
  if (close < 0) return null;
  return src.slice(at, close + 2).replace(/^export\s+/, '');
}

function dedent(s: string): string {
  const lines = s.replace(/^\s*\n/, '').replace(/\n\s*$/, '').split('\n');
  const pad = Math.min(...lines.filter((l) => l.trim()).map((l) => l.match(/^ */)![0].length));
  return lines.map((l) => l.slice(Number.isFinite(pad) ? pad : 0)).join('\n');
}
