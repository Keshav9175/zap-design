import type { HTMLAttributes, ReactNode } from 'react';
import { cx } from '../core/utils';
import type { IconType } from '../core/types';
import { Badge, type BadgeTone } from '../data/Badge';
import { IconBox } from '../primitives/IconBox';
import { ICDCode } from './Problem';

export interface OrderItemProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  icon?: IconType;
  title: ReactNode;
  /** CPT, ICD-10 or referral code, shown in mono. */
  code?: ReactNode;
  /** Order state: Resulted, Unsigned, Scheduled, Future. */
  status?: ReactNode;
  /** success = resulted/completed · warning = needs signature · info = scheduled · neutral = future. */
  statusTone?: BadgeTone;
  /** Supporting line: who, where, when. */
  sub?: ReactNode;
  /**
   * The one action for this order. Unsigned orders use a primary button,
   * because signing is what completes them.
   */
  action?: ReactNode;
}

/** One lab, imaging, referral or medication order with a single action. */
export function OrderItem({ icon, title, code, status, statusTone = 'neutral', sub, action, className, ...rest }: OrderItemProps) {
  return (
    <div className={cx('mn-order', className)} {...rest}>
      {icon && <IconBox icon={icon} size="lg" />}
      <div className="mn-order-main">
        <div className="mn-order-title">
          {title}
          {code && <ICDCode>{code}</ICDCode>}
          {status && (typeof status === 'string' ? <Badge tone={statusTone}>{status}</Badge> : status)}
        </div>
        {sub && <div className="mn-order-sub">{sub}</div>}
      </div>
      {action}
    </div>
  );
}
