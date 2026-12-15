import type { HTMLAttributes, ReactNode } from 'react';
import { CircleAlert, CircleCheck, TriangleAlert } from 'lucide-react';
import { cx } from '../core/utils';
import type { IconType } from '../core/types';

/** severe = danger · moderate = warning · mild = neutral · none = "No known allergies" (green). */
export type AllergySeverity = 'severe' | 'moderate' | 'mild' | 'none';

const SEVERITY_LABEL: Record<Exclude<AllergySeverity, 'none'>, string> = {
  severe: 'Severe',
  moderate: 'Moderate',
  mild: 'Mild',
};

const SEVERITY_ICON: Record<AllergySeverity, IconType | null> = {
  severe: TriangleAlert,
  moderate: CircleAlert,
  mild: null,
  none: CircleCheck,
};

export interface AllergyChipProps extends HTMLAttributes<HTMLSpanElement> {
  /** Sets the colour and default icon. `none` renders "No known allergies". */
  severity?: AllergySeverity;
  /** Reaction, appended after the severity: "Severe · anaphylaxis". */
  reaction?: ReactNode;
  /** Replace the generated "Severity · reaction" detail. Pass `false` to hide it. */
  detail?: ReactNode | false;
  /** Replace the default icon, or `null` for none. */
  icon?: IconType | null;
  /** The allergen. Defaults to "No known allergies" when severity is `none`. */
  children?: ReactNode;
}

/** An allergy or "no known allergies" chip. Severity sets the colour. */
export function AllergyChip({ severity = 'severe', reaction, detail, icon, className, children, ...rest }: AllergyChipProps) {
  const Icon = icon === undefined ? SEVERITY_ICON[severity] : icon;
  const nka = severity === 'none';
  const generated =
    nka ? null : (
      <>
        {SEVERITY_LABEL[severity]}
        {reaction ? <> · {reaction}</> : null}
      </>
    );
  const shownDetail = detail === false ? null : detail ?? generated;
  return (
    <span className={cx('mn-allergy', severity !== 'severe' && `mn-allergy--${nka ? 'nka' : severity}`, className)} {...rest}>
      {Icon && <Icon aria-hidden />}
      {children ?? (nka ? 'No known allergies' : null)}
      {shownDetail && <small>{shownDetail}</small>}
    </span>
  );
}
