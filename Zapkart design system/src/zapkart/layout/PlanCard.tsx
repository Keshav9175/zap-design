import type { HTMLAttributes, ReactNode } from 'react';
import { cx } from '../core/utils';
import { Badge } from '../data/Badge';
import { Button } from '../primitives/Button';
import { Text } from '../primitives/Text';
import { Checklist } from './Checklist';

export interface PlanCardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Plan name: "Clinic", "Practice". */
  name: ReactNode;
  /** "$149" or "Custom". */
  price: ReactNode;
  /** Small text after the price: "/ provider / mo". */
  period?: ReactNode;
  /** One line under the price. */
  description?: ReactNode;
  /** What's included, shown with green checks. */
  features: ReactNode[];
  /** Raised border and shadow, with a "Recommended" badge unless `badge` is set. */
  recommended?: boolean;
  /** The customer's current plan: outline badge and a disabled "Current plan" button. */
  current?: boolean;
  /** Override the badge text ("Popular"), or pass false to hide it. */
  badge?: ReactNode | false;
  /** Button label. Defaults to "Choose {name}". */
  actionLabel?: string;
  onSelect?: () => void;
  /** Replace the button entirely. */
  action?: ReactNode;
}

/** A pricing tier: name, price, features and one call to action. Recommend at most one plan per row. */
export function PlanCard({
  name, price, period, description, features, recommended, current, badge, actionLabel, onSelect, action,
  className, ...rest
}: PlanCardProps) {
  const badgeNode =
    badge === false ? null : badge ? (
      <Badge tone={recommended ? 'solid' : 'outline'}>{badge}</Badge>
    ) : current ? (
      <Badge tone="outline">Current plan</Badge>
    ) : recommended ? (
      <Badge tone="solid">Recommended</Badge>
    ) : null;

  const cta =
    action ??
    (current ? (
      <Button block disabled>
        Current plan
      </Button>
    ) : (
      <Button variant={recommended ? 'inverse' : 'secondary'} block onClick={onSelect}>
        {actionLabel ?? (typeof name === 'string' ? `Choose ${name}` : 'Choose plan')}
      </Button>
    ));

  return (
    <div className={cx('mn-plan', recommended && 'is-featured', current && 'is-current', className)} {...rest}>
      <div className="mn-plan-head">
        <Text variant="item-title" as="h3">
          {name}
        </Text>
        {badgeNode}
      </div>
      <span className="mn-plan-price">
        {price}
        {period && <small> {period}</small>}
      </span>
      {description && <Text variant="meta">{description}</Text>}
      <Checklist readOnly items={features.map((f, i) => ({ id: String(i), label: f }))} />
      <div className="mn-plan-action">{cta}</div>
    </div>
  );
}
