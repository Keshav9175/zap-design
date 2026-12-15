import type { HTMLAttributes, ReactNode } from 'react';
import { Pill } from 'lucide-react';
import { cx } from '../core/utils';
import type { IconType } from '../core/types';
import { Badge, type BadgeTone } from '../data/Badge';
import { IconBox } from '../primitives/IconBox';

export interface MedicationProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Drug name (P2). */
  name: ReactNode;
  /** Strength and form, e.g. "20 mg tablet". */
  dose?: ReactNode;
  /** Directions (P3): "Take 1 tablet by mouth once daily · #90 · no refills left". */
  sig?: ReactNode;
  /**
   * Status badge after the name. Only states that need action get one
   * (Refill due, Prior auth pending, Discontinued); active stays quiet.
   */
  status?: ReactNode;
  statusTone?: BadgeTone;
  /** Right column: a caption string ("Runs out Dec 20") or any node. */
  meta?: ReactNode;
  /** Buttons after the meta: Refill, more menu. */
  actions?: ReactNode;
  /** Leading icon. Pass `null` to drop it. */
  icon?: IconType | null;
  iconTone?: 'neutral' | 'primary';
  /** Stopped medication: stepped back but kept for history. */
  discontinued?: boolean;
}

/** One medication row: drug and strength, sig, status, meta and actions. */
export function Medication({
  name, dose, sig, status, statusTone = 'neutral', meta, actions, icon = Pill, iconTone = 'neutral', discontinued, className, ...rest
}: MedicationProps) {
  return (
    <div className={cx('mn-med', discontinued && 'is-off', className)} {...rest}>
      {icon ? <IconBox icon={icon} size="lg" tone={iconTone} /> : <span />}
      <div>
        <div className="mn-med-name">
          {name}
          {dose && <small>{dose}</small>}
          {status && (typeof status === 'string' ? <Badge tone={statusTone}>{status}</Badge> : status)}
        </div>
        {sig && <div className="mn-med-sig">{sig}</div>}
      </div>
      {(meta || actions) ? (
        <div className="mn-med-meta">
          {typeof meta === 'string' ? <span className="mn-caption">{meta}</span> : meta}
          {actions}
        </div>
      ) : (
        <span />
      )}
    </div>
  );
}
