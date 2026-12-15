import { useId, useRef, type HTMLAttributes, type KeyboardEvent, type ReactNode } from 'react';
import { cx, useControllable } from '../core/utils';

const STEPS = Array.from({ length: 11 }, (_, i) => i);

export interface PainScaleProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  /** Selected score 0–10, or null for none (controlled). */
  value?: number | null;
  defaultValue?: number | null;
  onChange?: (score: number) => void;
  /** Field label, e.g. "Pain today". */
  label?: ReactNode;
  /** Caption after the label: site and quality ("Bilateral feet · burning"). */
  hint?: ReactNode;
  /** End captions. Pass `false` to hide. */
  anchors?: [ReactNode, ReactNode] | false;
  disabled?: boolean;
}

/**
 * 0–10 numeric rating scale, green to red. A radio group: arrow keys move and select,
 * Home/End jump to the ends.
 */
export function PainScale({
  value, defaultValue = null, onChange, label, hint, anchors = ['No pain', 'Worst possible'], disabled, className, ...rest
}: PainScaleProps) {
  const [score, setScore] = useControllable<number | null>(value, defaultValue, onChange as ((n: number | null) => void) | undefined);
  const labelId = useId();
  const refs = useRef<Array<HTMLButtonElement | null>>([]);

  const pick = (n: number) => {
    if (disabled) return;
    setScore(n);
    refs.current[n]?.focus();
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const cur = score ?? 0;
    let next: number | null = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') next = Math.min(10, score === null ? 0 : cur + 1);
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') next = Math.max(0, score === null ? 0 : cur - 1);
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = 10;
    if (next === null) return;
    e.preventDefault();
    pick(next);
  };

  return (
    <div className={cx('mn-pain-block', className)} {...rest}>
      {label && (
        <div className="mn-label" id={labelId}>
          {label} {hint && <span className="mn-counter">{hint}</span>}
        </div>
      )}
      <div
        className="mn-pain"
        role="radiogroup"
        aria-labelledby={label ? labelId : undefined}
        aria-label={label ? undefined : 'Pain score from 0 to 10'}
        aria-disabled={disabled || undefined}
        onKeyDown={onKey}
      >
        {STEPS.map((n) => {
          const on = score === n;
          return (
            <button
              key={n}
              ref={(el) => {
                refs.current[n] = el;
              }}
              type="button"
              role="radio"
              aria-checked={on}
              aria-label={`${n} of 10`}
              tabIndex={on || (score === null && n === 0) ? 0 : -1}
              className={cx(on && 'is-active')}
              disabled={disabled}
              onClick={() => pick(n)}
            >
              {n}
            </button>
          );
        })}
      </div>
      {anchors && (
        <div className="u-row u-between mn-t-caption">
          <span>{anchors[0]}</span>
          <span>{anchors[1]}</span>
        </div>
      )}
    </div>
  );
}
