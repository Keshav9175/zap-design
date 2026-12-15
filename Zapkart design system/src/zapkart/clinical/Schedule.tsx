import { useEffect, useState, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../core/utils';
import { Avatar } from '../primitives/Avatar';
import { Appointment, type AppointmentProps } from './Appointment';

/** "8:15 AM" for an offset in hours from `startHour` (24h clock). `short` drops AM/PM. */
export function scheduleClock(startHour: number, offset: number, short = false): string {
  const m = Math.round(startHour * 60 + offset * 60);
  const hh = Math.floor(m / 60);
  const mm = m % 60;
  const h12 = ((hh + 11) % 12) + 1;
  const time = `${h12}:${String(mm).padStart(2, '0')}`;
  return short ? time : `${time} ${hh % 24 < 12 ? 'AM' : 'PM'}`;
}

function hourLabel(h: number): string {
  return `${((h + 11) % 12) + 1} ${h % 24 < 12 ? 'AM' : 'PM'}`;
}

export interface ScheduleAppointment extends Omit<AppointmentProps, 'start' | 'duration' | 'style' | 'id'> {
  /** Stable key. Falls back to the index. */
  id?: string | number;
  /** Hours from the first row: 0.25 = 15 minutes after `startHour`. */
  start: number;
  /** Length in hours: 0.5 = 30 minutes. */
  duration: number;
}

export interface ScheduleColumn {
  id?: string | number;
  /** Provider or room name. A person's portrait is shown unless `avatar` is false. */
  name: string;
  avatar?: boolean;
  /** Visit count after the name. `true` counts every appointment that is not blocked time. */
  count?: number | boolean;
  /** Replace the whole column head. */
  head?: ReactNode;
  appointments: ScheduleAppointment[];
}

export interface ScheduleProps extends HTMLAttributes<HTMLDivElement> {
  columns: ScheduleColumn[];
  /** First row, 24h clock. Default 8 (8 AM). */
  startHour?: number;
  /** Number of hour rows. Default 10. */
  hours?: number;
  /** Row height in px (even). Default from CSS: 96. */
  hourHeight?: number;
  /**
   * Now line, in hours from the first row (`1.4` = 9:24 when starting at 8).
   * `'live'` follows the clock and moves every minute; `null` hides it.
   */
  now?: number | 'live' | null;
  /** Dim appointments that ended before `now` (unless an appointment sets `done`). Default true. */
  dimPast?: boolean;
  /** Appointment text layout. Default `inline` (title, then "time · detail"). */
  layout?: AppointmentProps['layout'];
  /** Time labels without AM/PM ("8:15"). */
  shortTimes?: boolean;
}

function useLiveOffset(enabled: boolean, startHour: number): number | null {
  const [tick, setTick] = useState(() => Date.now());
  useEffect(() => {
    if (!enabled) return;
    const id = window.setInterval(() => setTick(Date.now()), 60_000);
    return () => window.clearInterval(id);
  }, [enabled]);
  if (!enabled) return null;
  const d = new Date(tick);
  return d.getHours() + d.getMinutes() / 60 - startHour;
}

/**
 * Day schedule: one column per provider, hour rows, appointments placed by start and
 * duration, and a now line. Wrap it in a scroll container; it keeps 140px per column.
 */
export function Schedule({
  columns, startHour = 8, hours = 10, hourHeight, now = null, dimPast = true, layout = 'inline', shortTimes,
  className, style, ...rest
}: ScheduleProps) {
  const live = useLiveOffset(now === 'live', startHour);
  const at = now === 'live' ? live : now;
  const showNow = at !== null && at >= 0 && at <= hours;
  const vars = { '--cols': columns.length, ...(hourHeight ? { '--hour': `${hourHeight}px` } : {}) } as CSSProperties;

  return (
    <div className={cx('mn-schedule', className)} style={{ ...vars, ...style }} {...rest}>
      <div className="mn-sched-head" aria-hidden />
      {columns.map((c, ci) => {
        const n = c.count === true ? c.appointments.filter((a) => a.tone !== 'neutral').length : c.count;
        return (
          <div className="mn-sched-head" key={c.id ?? ci}>
            {c.head ?? (
              <>
                {c.avatar !== false && <Avatar name={c.name} size="sm" />}
                <span className="u-truncate">{c.name}</span>
                {typeof n === 'number' && (
                  <span className="mn-count" aria-label={`${n} visits`}>
                    {n}
                  </span>
                )}
              </>
            )}
          </div>
        );
      })}
      <div className="mn-sched-times" aria-hidden>
        {Array.from({ length: hours }, (_, i) => (
          <span key={i}>{hourLabel(startHour + i)}</span>
        ))}
      </div>
      {columns.map((c, ci) => (
        <div className="mn-sched-col" key={c.id ?? ci} aria-label={c.name} role="group">
          {c.appointments.map(({ id, start, duration, time, done, ...a }, ai) => {
            const clock = scheduleClock(startHour, start, shortTimes);
            const isDone = done ?? (dimPast && at !== null && start + duration <= at);
            // Short visits drop to fewer lines instead of clipping: one line under 46px, two under 64px.
            const px = duration * (hourHeight ?? 96) - 4;
            const fit = px < 46 ? 'is-tight' : layout === 'stacked' && px < 64 ? 'is-compact' : undefined;
            const label =
              a.href && typeof a.title === 'string'
                ? [a.title, typeof a.detail === 'string' ? a.detail : null, clock, isDone ? 'completed' : null].filter(Boolean).join(', ')
                : undefined;
            return (
              <Appointment
                key={id ?? ai}
                layout={layout}
                aria-label={label}
                {...a}
                time={time ?? clock}
                done={isDone}
                start={start}
                duration={duration}
                className={cx(fit, a.className)}
              />
            );
          })}
          {showNow && <div className="mn-sched-now" style={{ '--at': at } as CSSProperties} aria-hidden />}
        </div>
      ))}
    </div>
  );
}
