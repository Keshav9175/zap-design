import type { HTMLAttributes, ReactNode } from 'react';
import { cx } from '../core/utils';

export type AcuityLevel = 1 | 2 | 3 | 4 | 5;

const ESI: Record<AcuityLevel, string> = {
  1: 'Resuscitation',
  2: 'Emergent',
  3: 'Urgent',
  4: 'Less urgent',
  5: 'Non-urgent',
};

export interface AcuityProps extends HTMLAttributes<HTMLSpanElement> {
  /** ESI level: 1 (resuscitation) to 5 (non-urgent). */
  level: AcuityLevel;
}

/** Emergency Severity Index tile. The tooltip and accessible name spell out the level. */
export function Acuity({ level, className, title, ...rest }: AcuityProps) {
  const label = `ESI ${level} · ${ESI[level]}`;
  return (
    <span className={cx('mn-acuity', `mn-acuity--${level}`, className)} role="img" aria-label={label} title={title ?? label} {...rest}>
      {level}
    </span>
  );
}

/** Where the patient is in today's clinic flow. */
export type QueueStage = 'scheduled' | 'checked-in' | 'roomed' | 'with-provider' | 'ready' | 'no-show';
export type QueueStatusTone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger';

const STAGE: Record<QueueStage, { label: string; tone: QueueStatusTone }> = {
  scheduled: { label: 'Scheduled', tone: 'neutral' },
  'checked-in': { label: 'Checked in', tone: 'primary' },
  roomed: { label: 'Roomed', tone: 'primary' },
  'with-provider': { label: 'With provider', tone: 'warning' },
  ready: { label: 'Ready for checkout', tone: 'success' },
  'no-show': { label: 'No-show', tone: 'danger' },
};

export interface QueueStatusProps extends HTMLAttributes<HTMLSpanElement> {
  stage: QueueStage;
  /** Override the stage's default dot colour. Only no-show is red by default. */
  tone?: QueueStatusTone;
  /** Override the label. */
  children?: ReactNode;
}

/** Dot + label for a patient's queue stage. */
export function QueueStatus({ stage, tone, className, children, ...rest }: QueueStatusProps) {
  const s = STAGE[stage];
  const t = tone ?? s.tone;
  return (
    <span className={cx('mn-status', t !== 'neutral' && `mn-status--${t}`, className)} {...rest}>
      {children ?? s.label}
    </span>
  );
}
