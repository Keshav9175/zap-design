import type { LiHTMLAttributes, OlHTMLAttributes, ReactNode } from 'react';
import { cx } from '../core/utils';
import type { IconType } from '../core/types';

/** Activity timeline: a vertical list of events with icon nodes. */
export function Timeline({ className, ...rest }: OlHTMLAttributes<HTMLOListElement>) {
  return <ol className={cx('mn-timeline', className)} {...rest} />;
}

/**
 * Node colour: primary = an event the user can open · ai = Copilot actions only ·
 * success = completed step · danger = needs attention · neutral (default) = everything else.
 */
export type TimelineTone = 'neutral' | 'primary' | 'ai' | 'success' | 'danger';

export interface TimelineItemProps extends Omit<LiHTMLAttributes<HTMLLIElement>, 'title'> {
  icon: IconType;
  tone?: TimelineTone;
  title: ReactNode;
  /** Right-aligned date or time. */
  time?: ReactNode;
  /** Machine-readable date for the <time> element. */
  dateTime?: string;
  /** Supporting text. */
  children?: ReactNode;
}

export function TimelineItem({ icon: Icon, tone = 'neutral', title, time, dateTime, children, ...rest }: TimelineItemProps) {
  return (
    <li {...rest}>
      <span className={cx('mn-timeline-node', tone !== 'neutral' && `mn-timeline-node--${tone}`)}>
        <Icon aria-hidden />
      </span>
      <div>
        <div className="mn-timeline-head">
          <strong>{title}</strong>
          {time && <time dateTime={dateTime}>{time}</time>}
        </div>
        {children && <div className="mn-timeline-text">{children}</div>}
      </div>
    </li>
  );
}

