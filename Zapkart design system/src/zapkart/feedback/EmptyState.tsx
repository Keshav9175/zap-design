import type { HTMLAttributes, ReactNode } from 'react';
import { cx } from '../core/utils';
import { Illustration, type IllustrationName } from '../primitives/Illustration';

export interface EmptyStateProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  title: ReactNode;
  text?: ReactNode;
  /** Spot illustration. Only for empty, success and error moments. */
  illustration?: IllustrationName;
  /** Buttons under the text. */
  actions?: ReactNode;
  /** Error page layout with a large code such as 404. */
  code?: ReactNode;
}

/** Empty, success and error states. Say what happened and what to do next. */
export function EmptyState({ title, text, illustration, actions, code, className, ...rest }: EmptyStateProps) {
  return (
    <div className={cx(code !== undefined ? 'mn-error-page' : 'mn-empty', className)} {...rest}>
      {illustration && (
        <div className="mn-empty-art">
          <Illustration name={illustration} />
        </div>
      )}
      {code !== undefined && <span className="mn-error-code">{code}</span>}
      <p className="mn-empty-title">{title}</p>
      {text && <p className="mn-empty-text">{text}</p>}
      {actions && <div className="u-row u-wrap u-center">{actions}</div>}
    </div>
  );
}
