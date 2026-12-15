import type { HTMLAttributes, ReactNode } from 'react';
import { cx } from '../core/utils';

/** The ZapKart mark. Pass children to replace the wordmark (e.g. a clinic name in a white-label navbar). */
export function Logo({ children = 'ZapKart', mark = true, className, ...rest }: HTMLAttributes<HTMLSpanElement> & { children?: ReactNode; mark?: boolean }) {
  return (
    <span className={cx('mn-logo', className)} {...rest}>
      {mark && (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden>
          <rect x="1" y="1" width="22" height="22" rx="7" fill="currentColor" />
          <path d="M8 8h8l-8 8h8" style={{ stroke: 'var(--bg-page)' }} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      {children}
    </span>
  );
}
