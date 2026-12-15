import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';
import { cx } from '../core/utils';

/** high = H · low = L · crit = C · abn = A · ok = N. */
export type LabFlagKind = 'high' | 'low' | 'crit' | 'abn' | 'ok';

const LETTER: Record<LabFlagKind, string> = { high: 'H', low: 'L', crit: 'C', abn: 'A', ok: 'N' };
const LABEL: Record<LabFlagKind, string> = { high: 'High', low: 'Low', crit: 'Critical', abn: 'Abnormal', ok: 'Normal' };

export interface LabFlagProps extends HTMLAttributes<HTMLSpanElement> {
  kind: LabFlagKind;
  /** Override the letter. */
  children?: ReactNode;
}

/** A result flag. Letters as well as colour, so it works in print and for colour-blind users. */
export function LabFlag({ kind, className, children, ...rest }: LabFlagProps) {
  return (
    <span className={cx('mn-flag', `mn-flag--${kind}`, className)} role="img" aria-label={LABEL[kind]} title={LABEL[kind]} {...rest}>
      {children ?? LETTER[kind]}
    </span>
  );
}

/**
 * Flag for a value against its reference range. Returns undefined when in range.
 * Pass critical limits to get `crit` beyond them.
 */
export function labFlagFor(
  value: number,
  low: number,
  high: number,
  critical?: { low?: number; high?: number },
): LabFlagKind | undefined {
  if (critical?.low !== undefined && value <= critical.low) return 'crit';
  if (critical?.high !== undefined && value >= critical.high) return 'crit';
  if (value > high) return 'high';
  if (value < low) return 'low';
  return undefined;
}

export interface RangeBarProps extends HTMLAttributes<HTMLDivElement> {
  value: number;
  /** Reference range, drawn in green. */
  low: number;
  high: number;
  /** Force the out-of-range dot. Defaults to value outside low–high. */
  out?: boolean;
}

/** The reference interval in green and the result as a dot. Red dot when out of range. */
export function RangeBar({ value, low, high, out, className, style, ...rest }: RangeBarProps) {
  const span = high - low || 1;
  const a = Math.max(0, low - span * 0.6);
  const b = high + span * 0.6;
  const pct = (x: number) => `${Math.min(97, Math.max(3, ((x - a) / (b - a)) * 100)).toFixed(1)}%`;
  const isOut = out ?? (value < low || value > high);
  const vars = { '--lo': pct(low), '--hi': pct(high), '--v': pct(value) } as CSSProperties;
  return (
    <div
      className={cx('mn-range', isOut && 'is-out', className)}
      style={{ ...vars, ...style }}
      role="img"
      aria-label={`${value}, ${isOut ? 'out of range' : 'in range'} (${low}–${high})`}
      {...rest}
    >
      <i />
    </div>
  );
}

export interface LabValueProps extends HTMLAttributes<HTMLSpanElement> {
  value: ReactNode;
  unit?: ReactNode;
  /** Out of range: the number turns danger red. Normal values stay in ink. */
  out?: boolean;
}

/** A result number with its unit. Colour appears only when the value is out of range. */
export function LabValue({ value, unit, out, className, ...rest }: LabValueProps) {
  return (
    <span className={cx('mn-lab-value', out && 'is-out', className)} {...rest}>
      <b>{value}</b>
      {unit && <> <span className="mn-t-caption">{unit}</span></>}
    </span>
  );
}
