import type { HTMLAttributes, ReactNode } from 'react';
import { CircleCheck, CircleX, Clock, ShieldCheck } from 'lucide-react';
import { cx } from '../core/utils';
import type { IconType } from '../core/types';
import { Badge, type BadgeTone } from '../data/Badge';
import { IconBox } from '../primitives/IconBox';

export type Eligibility = 'eligible' | 'ineligible' | 'pending' | 'unverified';

const ELIGIBILITY: Record<Eligibility, { label: string; tone: BadgeTone; icon?: IconType }> = {
  eligible: { label: 'Eligible', tone: 'success', icon: CircleCheck },
  ineligible: { label: 'Not eligible', tone: 'danger', icon: CircleX },
  pending: { label: 'Checking', tone: 'warning', icon: Clock },
  unverified: { label: 'Not verified', tone: 'neutral' },
};

export interface InsuranceField {
  label: ReactNode;
  value: ReactNode;
}

export interface InsuranceCardProps extends HTMLAttributes<HTMLDivElement> {
  /** Payer and plan name. */
  plan: ReactNode;
  /** Product and order: "Blue Choice PPO · primary". */
  detail?: ReactNode;
  /** Member ID, set in mono so it can be read aloud. */
  memberId: ReactNode;
  /** Eligibility is the P1 fact: a status badge top right. */
  eligibility?: Eligibility;
  /** Override the eligibility badge text. */
  eligibilityLabel?: ReactNode;
  /** Group, copay, deductible, verified time. */
  fields?: InsuranceField[];
  icon?: IconType;
}

/** Coverage at a glance: plan, eligibility, member ID and the numbers front desk asks about. */
export function InsuranceCard({
  plan, detail, memberId, eligibility = 'unverified', eligibilityLabel, fields, icon = ShieldCheck, className, children, ...rest
}: InsuranceCardProps) {
  const e = ELIGIBILITY[eligibility];
  return (
    <div className={cx('mn-insurance', className)} {...rest}>
      <div className="mn-insurance-head">
        <IconBox icon={icon} tone="primary" />
        <div className="u-grow">
          <div className="mn-insurance-plan">{plan}</div>
          {detail && <div className="mn-caption">{detail}</div>}
        </div>
        <Badge tone={e.tone} icon={e.icon}>
          {eligibilityLabel ?? e.label}
        </Badge>
      </div>
      <div>
        <div className="mn-caption">Member ID</div>
        <div className="mn-insurance-id">{memberId}</div>
      </div>
      {fields && fields.length > 0 && (
        <div className="mn-insurance-grid">
          {fields.map((f, i) => (
            <div key={i}>
              <span>{f.label}</span>
              <strong>{f.value}</strong>
            </div>
          ))}
        </div>
      )}
      {children}
    </div>
  );
}
