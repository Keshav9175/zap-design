import type { HTMLAttributes, ReactNode } from 'react';
import { cx } from '../core/utils';
import { Avatar } from '../primitives/Avatar';

export interface PatientFact {
  label: ReactNode;
  value: ReactNode;
}

export interface PatientBannerProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** Full name (P1). Seeds the portrait. */
  name: string;
  /** Replace the default xl portrait (e.g. `<Avatar name initialsOnly size="xl" />`). */
  avatar?: ReactNode;
  /** Badges next to the name: risk level, registries. */
  badges?: ReactNode;
  /** Date of birth, shown in mono for the two-identifier check. */
  dob?: string;
  age?: number | string;
  /** Sex and pronouns, e.g. "Female · she/her". */
  sex?: ReactNode;
  /** Medical record number, shown in mono. */
  mrn?: string;
  /** Extra demographic items after MRN (phone, preferred name). */
  details?: ReactNode[];
  /** Care facts on the right: PCP, insurance, last visit, code status. */
  facts?: PatientFact[];
  /** Safety row: allergy chips, fall risk, language. Never cropped. */
  alerts?: ReactNode;
  /** Actions at the end of the safety row. */
  actions?: ReactNode;
}

/**
 * Pinned at the top of every chart screen. Identity and the DOB + MRN check come first,
 * care facts sit on the right, safety alerts take their own row.
 */
export function PatientBanner({
  name, avatar, badges, dob, age, sex, mrn, details, facts, alerts, actions, className, ...rest
}: PatientBannerProps) {
  return (
    <section className={cx('mn-patient-banner', className)} aria-label={`Patient: ${name}`} {...rest}>
      <div className="mn-patient-id">
        {avatar ?? <Avatar name={name} size="xl" />}
        <div className="u-grow">
          <div className="mn-patient-name">
            {name}
            {badges}
          </div>
          <div className="mn-patient-demo">
            {dob && (
              <span>
                DOB <b className="mn-mono">{dob}</b>
              </span>
            )}
            {age !== undefined && (
              <span>
                <b>{age}</b> yrs
              </span>
            )}
            {sex && <span>{sex}</span>}
            {mrn && (
              <span>
                MRN <b className="mn-mono">{mrn}</b>
              </span>
            )}
            {details?.map((d, i) => <span key={i}>{d}</span>)}
          </div>
        </div>
      </div>
      {facts && facts.length > 0 && (
        <div className="mn-patient-facts">
          {facts.map((f, i) => (
            <div key={i}>
              <span>{f.label}</span>
              <strong>{f.value}</strong>
            </div>
          ))}
        </div>
      )}
      {(alerts || actions) && (
        <div className="mn-patient-alerts">
          {alerts}
          {actions && (
            <>
              <span className="u-grow" />
              {actions}
            </>
          )}
        </div>
      )}
    </section>
  );
}
