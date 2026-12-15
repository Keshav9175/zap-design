import type { HTMLAttributes, MouseEventHandler, ReactNode } from 'react';
import { Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { cx, useControllable } from '../core/utils';
import { resolveLink, type LinkLikeProps } from './link';

/* -------------------------------------------------------------- Breadcrumb */

export interface BreadcrumbItem extends LinkLikeProps {
  label: ReactNode;
  onClick?: MouseEventHandler<HTMLElement>;
}

export interface BreadcrumbProps extends HTMLAttributes<HTMLElement> {
  /** Ancestors first; the last item is the current page. */
  items: BreadcrumbItem[];
}

/** Where this page sits. Use when a view is two or more levels deep; skip it on top-level pages. */
export function Breadcrumb({ items, className, 'aria-label': label = 'Breadcrumb', ...rest }: BreadcrumbProps) {
  return (
    <nav aria-label={label} className={className} {...rest}>
      <ol className="mn-breadcrumb">
        {items.map((it, i) => {
          const last = i === items.length - 1;
          if (last) return <li key={i} aria-current="page">{it.label}</li>;
          const linked = it.as !== undefined || it.href !== undefined || it.to !== undefined || it.onClick !== undefined;
          if (!linked) return <li key={i}>{it.label}</li>;
          const { Tag, props } = resolveLink({ as: it.as, href: it.href, to: it.to, end: it.end, base: 'mn-breadcrumb-link', active: false });
          return (
            <li key={i}>
              <Tag {...props} onClick={it.onClick}>{it.label}</Tag>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/* -------------------------------------------------------------- Pagination */

/** Page numbers to show: first, last, the current page ± `siblings`, gaps as "gap". */
export function pageRange(page: number, count: number, siblings = 1): Array<number | 'gap'> {
  const width = siblings * 2 + 1;
  const keep = new Set<number>([1, count]);
  for (let p = page - siblings; p <= page + siblings; p++) keep.add(p);
  if (page <= width) for (let p = 1; p <= width; p++) keep.add(p);
  if (page > count - width) for (let p = count - width + 1; p <= count; p++) keep.add(p);
  const sorted = [...keep].filter((p) => p >= 1 && p <= count).sort((a, b) => a - b);
  const out: Array<number | 'gap'> = [];
  sorted.forEach((p, i) => {
    const prev = sorted[i - 1];
    if (prev !== undefined && p - prev === 2) out.push(prev + 1);
    else if (prev !== undefined && p - prev > 2) out.push('gap');
    out.push(p);
  });
  return out;
}

export interface PaginationProps extends Omit<HTMLAttributes<HTMLElement>, 'onChange'> {
  /** Current page (1-based), controlled. */
  page?: number;
  defaultPage?: number;
  onChange?: (page: number) => void;
  /** Number of pages. Or pass `total` (+ `pageSize`). */
  pageCount?: number;
  /** Total rows; also fills the "1–10 of 248" summary. */
  total?: number;
  pageSize?: number;
  /** Pages shown either side of the current one (default 1). */
  siblings?: number;
  /** Text before the buttons. Defaults to the row range when `total` is set; `false` hides it. */
  summary?: ReactNode | false;
}

/** Numbered pages with previous / next. Sits under tables, right-aligned. */
export function Pagination({
  page, defaultPage = 1, onChange, pageCount, total, pageSize = 10, siblings = 1, summary, className, 'aria-label': label = 'Pagination', ...rest
}: PaginationProps) {
  const [current, setCurrent] = useControllable(page, defaultPage, onChange);
  const count = Math.max(1, pageCount ?? (total !== undefined ? Math.ceil(total / pageSize) : 1));
  const p = Math.min(Math.max(1, current), count);
  const go = (n: number) => {
    if (n >= 1 && n <= count && n !== p) setCurrent(n);
  };
  let text: ReactNode = summary;
  if (summary === undefined && total !== undefined) {
    const start = total === 0 ? 0 : (p - 1) * pageSize + 1;
    text = `${start}–${Math.min(p * pageSize, total)} of ${total}`;
  }
  return (
    <nav className={cx('mn-pagination', className)} aria-label={label} {...rest}>
      {text !== false && text !== undefined && <span>{text}</span>}
      <button className="mn-page-btn" type="button" aria-label="Previous page" disabled={p <= 1} onClick={() => go(p - 1)}>
        <ChevronLeft aria-hidden />
      </button>
      {pageRange(p, count, siblings).map((n, i) =>
        n === 'gap' ? (
          <span key={`gap-${i}`} aria-hidden>…</span>
        ) : (
          <button
            key={n}
            className={cx('mn-page-btn', n === p && 'is-active')}
            type="button"
            aria-current={n === p ? 'page' : undefined}
            aria-label={`Page ${n}`}
            onClick={() => go(n)}
          >
            {n}
          </button>
        ),
      )}
      <button className="mn-page-btn" type="button" aria-label="Next page" disabled={p >= count} onClick={() => go(p + 1)}>
        <ChevronRight aria-hidden />
      </button>
    </nav>
  );
}

/* ----------------------------------------------------------------- Stepper */

export interface StepperStep {
  label: ReactNode;
  /** Mark done regardless of position. */
  done?: boolean;
}

export interface StepperProps extends HTMLAttributes<HTMLOListElement> {
  steps: Array<string | StepperStep>;
  /** Index of the current step (0-based). Earlier steps show as done. */
  current: number;
}

/** Progress through a fixed sequence (intake, onboarding). Not navigation: use Tabs for that. */
export function Stepper({ steps, current, className, ...rest }: StepperProps) {
  return (
    <ol className={cx('mn-stepper', className)} {...rest}>
      {steps.map((s, i) => {
        const step = typeof s === 'string' ? { label: s } : s;
        const done = step.done ?? i < current;
        const active = i === current;
        return (
          <li key={i} className={cx(active && 'is-active', !active && done && 'is-done')} aria-current={active ? 'step' : undefined}>
            <span className="mn-step-num">{!active && done ? <Check className="mn-icon--xs" aria-hidden /> : i + 1}</span>
            {step.label}
            {!active && done && <span className="u-sr"> (done)</span>}
          </li>
        );
      })}
    </ol>
  );
}
