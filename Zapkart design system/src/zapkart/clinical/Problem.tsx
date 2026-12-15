import type { HTMLAttributes, ReactNode } from 'react';
import { cx } from '../core/utils';
import { Badge, type BadgeTone } from '../data/Badge';

export interface ICDCodeProps extends HTMLAttributes<HTMLSpanElement> {
  /** The code: ICD-10 ("E11.65"), CPT ("CPT 80053") or any billing code. */
  children: ReactNode;
}

/** A diagnosis or procedure code in mono, so coders can scan it. */
export function ICDCode({ className, children, ...rest }: ICDCodeProps) {
  return (
    <span className={cx('mn-icd', className)} {...rest}>
      {children}
    </span>
  );
}

export interface ProblemProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** ICD-10 code, shown first in mono. */
  code?: ReactNode;
  /** Problem name (P2). */
  name: ReactNode;
  /** Onset and context (P3): "Since 2017 · HbA1c 8.1% on Dec 12". */
  detail?: ReactNode;
  /** Control status: "Above goal", "Stable", "New". */
  status?: ReactNode;
  /** warning = above goal · success = stable/improving · primary = new · neutral = monitoring. */
  statusTone?: BadgeTone;
}

/** One row of the problem list or an assessment. */
export function Problem({ code, name, detail, status, statusTone = 'neutral', className, ...rest }: ProblemProps) {
  return (
    <div className={cx('mn-problem', className)} {...rest}>
      {code && <ICDCode>{code}</ICDCode>}
      <div className="mn-problem-name">
        {name}
        {detail && <small>{detail}</small>}
      </div>
      {status && (typeof status === 'string' ? <Badge tone={statusTone}>{status}</Badge> : status)}
    </div>
  );
}
