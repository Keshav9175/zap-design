import type { HTMLAttributes, ReactNode } from 'react';
import { ChevronDown, Clock } from 'lucide-react';
import { cx } from '../core/utils';
import type { IconType } from '../core/types';
import { IconBox } from '../primitives/IconBox';

export type SequenceProps = HTMLAttributes<HTMLDivElement>;

/** A multi-step plan (outreach, follow-up) drawn as cards joined by a node line. Children are SequenceSteps. */
export function Sequence({ className, children, ...rest }: SequenceProps) {
  return (
    <div className={cx('mn-sequence', className)} role="list" {...rest}>
      {children}
    </div>
  );
}

export interface SequenceField {
  label: ReactNode;
  value: ReactNode;
}

export interface SequenceStepProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** Channel icon (Mail, Phone, MessageSquare…). Shown in a violet box because Copilot planned the step. */
  icon: IconType;
  /** Step name, e.g. "Portal message". */
  title: ReactNode;
  /** Step number shown as "2. Portal message". */
  step?: number;
  /** Delay before this step, e.g. "After 1 day". Rendered with a clock and a chevron as a delay control. */
  when?: ReactNode;
  /** Called when the delay control is pressed (open a menu or popover). Without it the delay is static text. */
  onWhenClick?: () => void;
  /** Trailing control in the header (usually a ghost "More" button). Shown after `when`. */
  menu?: ReactNode;
  /** Label/value rows above the body, e.g. Subject. */
  fields?: SequenceField[];
  /** Step has been sent or completed: the icon box turns emerald. */
  done?: boolean;
  /** Step is selected for editing. */
  active?: boolean;
}

/** One step in a Sequence. Body content goes in children. */
export function SequenceStep({
  icon, title, step, when, onWhenClick, menu, fields, done, active, className, children, ...rest
}: SequenceStepProps) {
  const whenContent = when && (
    <>
      <Clock className="mn-icon--sm" aria-hidden />
      {when}
      {onWhenClick && <ChevronDown className="mn-icon--sm" aria-hidden />}
    </>
  );
  return (
    <article className={cx('mn-seq-step', done && 'is-done', active && 'is-active', className)} role="listitem" {...rest}>
      <header className="mn-seq-head">
        <IconBox icon={icon} tone="ai" />
        <span>
          {step !== undefined && `${step}. `}
          {title}
          {done && <span className="u-sr"> (done)</span>}
        </span>
        {(when || menu) && (
          <span className="mn-seq-when">
            {when && onWhenClick ? (
              <button type="button" className="mn-seq-delay" onClick={onWhenClick} aria-haspopup="menu">
                {whenContent}
              </button>
            ) : (
              whenContent
            )}
            {menu}
          </span>
        )}
      </header>
      {(!!fields?.length || !!children) && (
        <div className="mn-seq-body">
          {fields?.map((f, i) => (
            <div className="mn-seq-field" key={i}>
              <span>{f.label}</span>
              <strong>{f.value}</strong>
            </div>
          ))}
          {children}
        </div>
      )}
    </article>
  );
}
