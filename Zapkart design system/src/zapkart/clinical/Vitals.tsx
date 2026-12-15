import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';
import { cx } from '../core/utils';
import type { IconType } from '../core/types';
import { LabFlag, type LabFlagKind } from './LabFlag';

export interface VitalsProps extends HTMLAttributes<HTMLDivElement> {
  /** Smaller tiles for the Objective block of a note (value only, no trend). */
  compact?: boolean;
}

/** Auto-filling grid of vital tiles. */
export function Vitals({ compact, className, ...rest }: VitalsProps) {
  return <div className={cx('mn-vitals', compact && 'mn-vitals--compact', className)} {...rest} />;
}

/** Value colour. Only out-of-range values get one; normal stays in ink. */
export type VitalStatus = 'normal' | 'high' | 'low' | 'warn';

/** Trend line colour. `auto` = danger when the value is high, otherwise muted. */
export type VitalTrendTone = 'auto' | 'muted' | 'danger' | 'success';

const TREND_COLOR: Record<Exclude<VitalTrendTone, 'auto'>, string> = {
  muted: 'var(--fg-tertiary)',
  danger: 'var(--danger)',
  success: 'var(--success)',
};

export interface VitalTileProps extends HTMLAttributes<HTMLDivElement> {
  /** P3 label, e.g. "Blood pressure". */
  label: ReactNode;
  icon?: IconType;
  /** P1 value, e.g. "142/91". */
  value: ReactNode;
  unit?: ReactNode;
  /** Letter flag after the label. */
  flag?: LabFlagKind;
  /** Value colour. Defaults from `flag`: high/crit → high, low → low, abn → warn. */
  status?: VitalStatus;
  /** Recent readings, oldest first, drawn as a sparkline. */
  trend?: number[];
  trendTone?: VitalTrendTone;
  /** Left foot text: goal or reference ("Goal < 130/80"). */
  reference?: ReactNode;
  /** Right foot text: when or change ("Today 9:04", "−7 lb since Mar"). */
  note?: ReactNode;
}

function statusFromFlag(flag?: LabFlagKind): VitalStatus {
  if (flag === 'high' || flag === 'crit') return 'high';
  if (flag === 'low') return 'low';
  if (flag === 'abn') return 'warn';
  return 'normal';
}

function Spark({ values, color }: { values: number[]; color?: string }) {
  if (values.length < 2) return null;
  const w = 100;
  const h = 28;
  const p = 4;
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const r = hi - lo || 1;
  const pts = values.map((v, i) => `${((i * w) / (values.length - 1)).toFixed(1)} ${(h - p - ((v - lo) / r) * (h - 2 * p)).toFixed(1)}`);
  const d = `M${pts.join(' L')}`;
  return (
    <svg className="mn-spark" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" aria-hidden style={color ? ({ '--_c': color } as CSSProperties) : undefined}>
      <path className="mn-spark-area" d={`${d} L${w} ${h} L0 ${h} Z`} />
      <path d={d} />
    </svg>
  );
}

/**
 * One vital sign. The value is P1, the label P3. Out-of-range changes only the number's
 * colour and adds a flag; the tile stays quiet so a grid of twelve still reads.
 */
export function VitalTile({
  label, icon: Icon, value, unit, flag, status, trend, trendTone = 'auto', reference, note, className, ...rest
}: VitalTileProps) {
  const s = status ?? statusFromFlag(flag);
  const tone = trendTone === 'auto' ? (s === 'high' ? 'danger' : 'muted') : trendTone;
  return (
    <div className={cx('mn-vital', s !== 'normal' && `is-${s}`, className)} {...rest}>
      <div className="mn-vital-label">
        {Icon && <Icon aria-hidden />}
        {label}
        {flag && <LabFlag kind={flag} />}
      </div>
      <div className="mn-vital-value">
        {value}
        {unit && <small>{unit}</small>}
      </div>
      {trend && <Spark values={trend} color={TREND_COLOR[tone]} />}
      {(reference || note) && (
        <div className="mn-vital-foot">
          <span>{reference}</span>
          <span>{note}</span>
        </div>
      )}
    </div>
  );
}
