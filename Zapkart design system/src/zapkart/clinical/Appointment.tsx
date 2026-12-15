import type { CSSProperties, ElementType, HTMLAttributes, ReactNode } from 'react';
import { cx } from '../core/utils';

/**
 * Visit type sets the colour:
 * visit = office visit (blue, default) · virtual = telehealth (ocean) · success = annual physical ·
 * warning = same-day · neutral = blocked time · danger = urgent · ai = booked by Copilot only.
 */
export type AppointmentTone = 'visit' | 'virtual' | 'success' | 'warning' | 'danger' | 'neutral' | 'ai';

export interface AppointmentProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  tone?: AppointmentTone;
  /** Start time label: "9:00 AM". */
  time?: ReactNode;
  /** Machine-readable time for the <time> element. */
  dateTime?: string;
  /** Patient name or block name (P2). */
  title?: ReactNode;
  /** Visit reason or type (P3). */
  detail?: ReactNode;
  /** Past visit: dimmed. */
  done?: boolean;
  /** Render as a link (e.g. to the chart). */
  href?: string;
  /** Element when not a link. */
  as?: 'div' | 'span' | 'li';
  /**
   * `stacked` (default): time, title, detail on three lines.
   * `inline`: title first, then "time · detail" on one line (schedule grid).
   */
  layout?: 'stacked' | 'inline';
  /** One-line chip for legends. */
  chip?: boolean;
  /** Schedule placement in hours from the first row (set by <Schedule>). */
  start?: number;
  /** Length in hours (set by <Schedule>). */
  duration?: number;
}

/** An appointment block. Used alone in lists and placed by <Schedule> in day grids. */
export function Appointment({
  tone = 'visit', time, dateTime, title, detail, done, href, as = 'div', layout = 'stacked', chip, start, duration,
  className, style, children, ...rest
}: AppointmentProps) {
  const Tag = (href ? 'a' : as) as ElementType;
  const t = time !== undefined && time !== null ? <time dateTime={dateTime}>{time}</time> : null;
  const place =
    start !== undefined || duration !== undefined
      ? ({ '--start': start ?? 0, '--dur': duration ?? 0.5 } as CSSProperties)
      : undefined;
  return (
    <Tag
      className={cx('mn-appt', tone !== 'visit' && `mn-appt--${tone}`, chip && 'mn-appt--chip', done && 'is-done', className)}
      href={href}
      style={place || style ? { ...place, ...style } : undefined}
      {...rest}
    >
      {layout === 'inline' ? (
        <>
          {title && <strong>{title}</strong>}
          {(t || detail) && (
            <span>
              {t}
              {t && detail ? ' · ' : null}
              {detail}
            </span>
          )}
        </>
      ) : (
        <>
          {t}
          {title && <strong>{title}</strong>}
          {detail && <span>{detail}</span>}
        </>
      )}
      {children}
    </Tag>
  );
}
