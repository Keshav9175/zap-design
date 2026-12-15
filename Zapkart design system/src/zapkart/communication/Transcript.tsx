import type { HTMLAttributes } from 'react';
import { cx } from '../core/utils';

export interface TranscriptProps extends HTMLAttributes<HTMLDivElement> {
  /** Accessible name for the log. */
  label?: string;
}

/** A visit or call transcript: a column of <TranscriptLine>s. Announces new lines politely. */
export function Transcript({ label = 'Transcript', className, children, ...rest }: TranscriptProps) {
  return (
    <div role="log" aria-label={label} aria-live="polite" className={cx('mn-transcript', className)} {...rest}>
      {children}
    </div>
  );
}

export interface TranscriptLineProps extends HTMLAttributes<HTMLDivElement> {
  /** Speaker name: "Dr. Lee", "Maria". */
  speaker: string;
  /** Offset into the recording: "04:12". */
  time: string;
  /** Still being transcribed: shows a blinking caret. */
  live?: boolean;
  /**
   * Draw attention to this line.
   * true: selected / matched by search (blue tint).
   * 'ai': the AI used this line as a source (violet tint, AI only).
   */
  highlight?: boolean | 'ai';
}

/** One transcript line: timestamp, speaker and what was said. */
export function TranscriptLine({ speaker, time, live, highlight, className, children, ...rest }: TranscriptLineProps) {
  return (
    <div
      className={cx('mn-transcript-line', live && 'is-live', highlight && 'is-highlighted', highlight === 'ai' && 'is-highlighted-ai', className)}
      {...rest}
    >
      <time>{time}</time>
      <div className="mn-transcript-text">
        <b>{speaker}</b>
        {children}
      </div>
    </div>
  );
}
