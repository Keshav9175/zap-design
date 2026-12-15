import { useEffect, useRef, useState, type HTMLAttributes, type KeyboardEvent } from 'react';
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { cx, useClickOutside, useControllable } from '../core/utils';
import { Button } from '../primitives/Button';
import { useFieldControl } from './Field';

/* ------------------------------------------------------------ Date helpers */

const DOW = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const day0 = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const addMonths = (d: Date, n: number) => {
  const target = new Date(d.getFullYear(), d.getMonth() + n, 1);
  const last = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  return new Date(target.getFullYear(), target.getMonth(), Math.min(d.getDate(), last));
};
const monthStart = (d: Date) => new Date(d.getFullYear(), d.getMonth(), 1);
const sameDay = (a?: Date | null, b?: Date | null) =>
  Boolean(a && b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate());
const sameMonth = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
const key = (d: Date) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;

/** "Dec 15, 2026" */
function formatDate(d: Date, opts: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', year: 'numeric' }) {
  return d.toLocaleDateString('en-US', opts);
}

/* --------------------------------------------------------------- Calendar */

export interface CalendarRange {
  start: Date | null;
  end: Date | null;
}

interface CalendarBaseProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  /** The month on show (controlled). */
  month?: Date;
  defaultMonth?: Date;
  onMonthChange?: (month: Date) => void;
  /** Defaults to the current date. */
  today?: Date;
  /** Days that get a small dot (appointments, due tasks). */
  events?: Date[];
  /** Days that cannot be picked. */
  isDateDisabled?: (date: Date) => boolean;
}

export interface CalendarSingleProps extends CalendarBaseProps {
  mode?: 'single';
  value?: Date | null;
  defaultValue?: Date | null;
  onChange?: (date: Date) => void;
}

export interface CalendarRangeProps extends CalendarBaseProps {
  mode: 'range';
  value?: CalendarRange;
  defaultValue?: CalendarRange;
  onChange?: (range: CalendarRange) => void;
}

export type CalendarProps = CalendarSingleProps | CalendarRangeProps;

/**
 * Month grid with today, selection, range and event dots.
 * Keyboard: arrows move by day/week, PageUp/PageDown by month, Home/End to week edges.
 */
export function Calendar(props: CalendarProps) {
  const {
    mode, value: _v, defaultValue: _dv, onChange: _oc,
    month, defaultMonth, onMonthChange, today: todayProp, events = [], isDateDisabled, className, ...rest
  } = props;
  const isRange = mode === 'range';
  const today = day0(todayProp ?? new Date());

  const [range, setRange] = useControllable<CalendarRange>(
    props.value === undefined ? undefined : props.mode === 'range' ? props.value : { start: props.value ?? null, end: null },
    props.mode === 'range' ? props.defaultValue ?? { start: null, end: null } : { start: props.defaultValue ?? null, end: null },
    (next) => {
      if (props.mode === 'range') props.onChange?.(next);
      else if (next.start) props.onChange?.(next.start);
    },
  );
  const anchor = range.start ?? today;
  const [shown, setShown] = useControllable(month, monthStart(defaultMonth ?? anchor), onMonthChange);
  const [focus, setFocus] = useState<Date>(() => (sameMonth(anchor, shown) ? anchor : monthStart(shown)));
  const moveFocus = useRef(false);
  const gridRef = useRef<HTMLDivElement>(null);

  // Keep the roving focus date inside the month on show.
  useEffect(() => {
    if (!sameMonth(focus, shown)) setFocus(range.start && sameMonth(range.start, shown) ? range.start : monthStart(shown));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shown]);

  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    gridRef.current?.querySelector<HTMLButtonElement>(`[data-date="${key(focus)}"]`)?.focus();
  }, [focus]);

  const first = monthStart(shown);
  const lead = first.getDay();
  const daysInMonth = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const cells = Math.ceil((lead + daysInMonth) / 7) * 7;
  const days = Array.from({ length: cells }, (_, i) => addDays(first, i - lead));
  const label = formatDate(first, { month: 'long', year: 'numeric' });

  const go = (d: Date) => {
    if (!sameMonth(d, shown)) setShown(monthStart(d));
    setFocus(d);
  };

  const pick = (d: Date) => {
    if (isDateDisabled?.(d)) return;
    go(d);
    if (!isRange) {
      setRange({ start: d, end: null });
      return;
    }
    const { start, end } = range;
    if (!start || end) setRange({ start: d, end: null });
    else if (d < start) setRange({ start: d, end: start });
    else setRange({ start, end: d });
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const moves: Record<string, () => Date> = {
      ArrowLeft: () => addDays(focus, -1),
      ArrowRight: () => addDays(focus, 1),
      ArrowUp: () => addDays(focus, -7),
      ArrowDown: () => addDays(focus, 7),
      Home: () => addDays(focus, -focus.getDay()),
      End: () => addDays(focus, 6 - focus.getDay()),
      PageUp: () => addMonths(focus, -1),
      PageDown: () => addMonths(focus, 1),
    };
    const move = moves[e.key];
    if (!move) return;
    e.preventDefault();
    // Skip days that can't be picked, continuing in the same direction.
    let next = move();
    const dir = next < focus ? -1 : 1;
    for (let i = 0; i < 31 && isDateDisabled?.(next); i++) next = addDays(next, dir);
    moveFocus.current = true;
    go(next);
  };

  const inRange = (d: Date) =>
    isRange && range.start && range.end ? d > range.start && d < range.end && !sameDay(d, range.end) : false;

  return (
    <div className={cx('mn-cal', className)} role="group" aria-label={rest['aria-label'] ?? label} {...rest}>
      <div className="mn-cal-head">
        <Button variant="ghost" size="xs" iconOnly icon={ChevronLeft} aria-label="Previous month" onClick={() => setShown(addMonths(first, -1))} />
        <span aria-live="polite">{label}</span>
        <Button variant="ghost" size="xs" iconOnly icon={ChevronRight} aria-label="Next month" onClick={() => setShown(addMonths(first, 1))} />
      </div>
      <div ref={gridRef} className="mn-cal-grid" onKeyDown={onKey}>
        {DOW.map((d) => (
          <span key={d} className="mn-cal-dow" aria-hidden>{d}</span>
        ))}
        {days.map((d) => {
          const muted = !sameMonth(d, shown);
          const selected = sameDay(d, range.start) || sameDay(d, range.end);
          const isToday = sameDay(d, today);
          const disabled = isDateDisabled?.(d);
          const event = events.some((ev) => sameDay(ev, d));
          return (
            <button
              key={key(d)}
              type="button"
              data-date={key(d)}
              tabIndex={sameDay(d, focus) ? 0 : -1}
              disabled={disabled}
              aria-pressed={selected}
              aria-current={isToday ? 'date' : undefined}
              aria-label={`${formatDate(d, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}${event ? ', has appointments' : ''}`}
              className={cx(
                'mn-cal-day',
                muted && 'is-muted',
                isToday && 'is-today',
                selected && 'is-selected',
                inRange(d) && 'is-range',
                event && 'has-event',
              )}
              onClick={() => pick(d)}
            >
              {d.getDate()}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------- DatePicker */

export interface DatePickerProps {
  value?: Date | null;
  defaultValue?: Date | null;
  onChange?: (date: Date) => void;
  placeholder?: string;
  /** Trigger text. Defaults to "Dec 15, 2026". */
  format?: (date: Date) => string;
  today?: Date;
  events?: Date[];
  isDateDisabled?: (date: Date) => boolean;
  disabled?: boolean;
  invalid?: boolean;
  id?: string;
  className?: string;
  'aria-label'?: string;
}

/** A trigger that opens a Calendar popover. Use a native date input for dates people know by heart (DOB). */
export function DatePicker({
  value, defaultValue = null, onChange, placeholder = 'Pick a date', format = (d) => formatDate(d), today, events, isDateDisabled,
  disabled, invalid, id, className, ...rest
}: DatePickerProps) {
  const [date, setDate] = useControllable<Date | null>(value, defaultValue, onChange as ((d: Date | null) => void) | undefined);
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const wired = useFieldControl({ id, disabled }, invalid);
  useClickOutside([rootRef], () => setOpen(false), open);

  // Focus the selected (or today's) day when the popover opens.
  useEffect(() => {
    if (!open) return;
    rootRef.current?.querySelector<HTMLButtonElement>('.mn-cal-day[tabindex="0"]')?.focus();
  }, [open]);

  const close = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  return (
    <div
      ref={rootRef}
      className={cx('mn-combobox mn-datepicker', open && 'is-open', className)}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && open) {
          e.stopPropagation();
          close();
        }
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        className={cx('mn-combobox-trigger', wired.invalid && 'is-invalid')}
        id={wired.id}
        disabled={wired.disabled}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-describedby={wired['aria-describedby']}
        aria-invalid={wired['aria-invalid']}
        aria-label={rest['aria-label']}
        onClick={() => setOpen((v) => !v)}
      >
        <CalendarDays aria-hidden />
        <span className={cx(!date && 'is-placeholder')}>{date ? format(date) : placeholder}</span>
        <ChevronDown aria-hidden />
      </button>
      {open && (
        <Calendar
          value={date}
          today={today}
          events={events}
          isDateDisabled={isDateDisabled}
          onChange={(d) => {
            setDate(d);
            close();
          }}
        />
      )}
    </div>
  );
}

/* -------------------------------------------------------------- DateRange */

export interface DateRangeValue {
  /** ISO date, "2026-12-01". */
  from: string;
  /** ISO date, "2026-12-14". */
  to: string;
}

export interface DateRangeProps {
  value?: DateRangeValue;
  defaultValue?: DateRangeValue;
  onChange?: (value: DateRangeValue) => void;
  min?: string;
  max?: string;
  fromLabel?: string;
  toLabel?: string;
  disabled?: boolean;
  className?: string;
}

/** Two native date inputs joined in one box. The end date can't be before the start. */
export function DateRange({
  value, defaultValue = { from: '', to: '' }, onChange, min, max, fromLabel = 'From', toLabel = 'To', disabled, className,
}: DateRangeProps) {
  const [range, setRange] = useControllable(value, defaultValue, onChange);
  const wired = useFieldControl({ disabled });
  return (
    <div className={cx('mn-date-range', wired.invalid && 'is-invalid', className)}>
      <input
        type="date"
        id={wired.id}
        aria-label={fromLabel}
        aria-describedby={wired['aria-describedby']}
        disabled={wired.disabled}
        min={min}
        max={range.to || max}
        value={range.from}
        onChange={(e) => setRange({ ...range, from: e.target.value })}
      />
      <span aria-hidden>–</span>
      <input
        type="date"
        aria-label={toLabel}
        aria-describedby={wired['aria-describedby']}
        disabled={wired.disabled}
        min={range.from || min}
        max={max}
        value={range.to}
        onChange={(e) => setRange({ ...range, to: e.target.value })}
      />
    </div>
  );
}
