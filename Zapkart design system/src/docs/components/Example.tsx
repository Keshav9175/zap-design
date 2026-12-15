import { Children, useState, type CSSProperties, type ReactNode } from 'react';
import { Check, Code2, Copy, Eye } from 'lucide-react';
import { Button, cx } from '@/zapkart';

export interface ExampleProps {
  children: ReactNode;
  /** Filled in at build time by vite-plugin-example-source. */
  code?: string;
  /** Stack children vertically and stretch them. */
  col?: boolean;
  /** Page-coloured background (for drawers, sheets and surfaces that sit on the page). */
  sunk?: boolean;
  /** No padding (full-bleed shells and tables). */
  flush?: boolean;
  style?: CSSProperties;
}

/** Live preview with a toggleable, copyable code panel. */
export function Example({ children, code, col, sunk, flush, style }: ExampleProps) {
  const [view, setView] = useState<'preview' | 'code'>('preview');
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    if (!code) return;
    await navigator.clipboard.writeText(code);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };
  return (
    <div className="ds-ex">
      {code && (
        <div className="ds-ex-head">
          <div className="ds-ex-tabs" role="tablist" aria-label="Example view">
            <button type="button" role="tab" aria-selected={view === 'preview'} onClick={() => setView('preview')}>
              <Eye aria-hidden /> Preview
            </button>
            <button type="button" role="tab" aria-selected={view === 'code'} onClick={() => setView('code')}>
              <Code2 aria-hidden /> Code
            </button>
          </div>
          <Button variant="ghost" size="sm" icon={copied ? Check : Copy} onClick={copy}>
            {copied ? 'Copied' : 'Copy'}
          </Button>
        </div>
      )}
      <div className={cx('ds-ex-preview', col && 'is-col', sunk && 'is-sunk', flush && 'is-pad0')} style={style} hidden={view === 'code'}>
        {children}
      </div>
      {code && view === 'code' && (
        <pre className="ds-code">
          <code>{code}</code>
        </pre>
      )}
    </div>
  );
}

/** Small grey caption that splits rows inside one example. */
export function Label({ children }: { children: ReactNode }) {
  return <span className="ds-label">{children}</span>;
}

/** Guidance note with a left rule. */
export function Note({ children }: { children: ReactNode }) {
  return <p className="ds-note">{children}</p>;
}

/** Do / Don't pair. */
export function DoDont({ do: good, dont }: { do: ReactNode[]; dont: ReactNode[] }) {
  return (
    <div className="ds-dodont">
      <div className="ds-do">
        <strong>Do</strong>
        <ul>{good.map((g, i) => <li key={i}>{g}</li>)}</ul>
      </div>
      <div className="ds-dont">
        <strong>Don't</strong>
        <ul>{dont.map((g, i) => <li key={i}>{g}</li>)}</ul>
      </div>
    </div>
  );
}

/** Sub-heading inside a section. */
export function Sub({ children }: { children: ReactNode }) {
  const txt = Children.toArray(children).map((c) => (typeof c === 'string' || typeof c === 'number' ? String(c) : '')).join(' ');
  const id = 'v-' + txt.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return <h3 id={id} className="ds-sub">{children}</h3>;
}
