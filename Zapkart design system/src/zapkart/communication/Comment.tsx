import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode } from 'react';
import { cx, useControllable } from '../core/utils';
import type { IconType } from '../core/types';
import { Avatar } from '../primitives/Avatar';

/* Mention ----------------------------------------------------------------- */

export interface MentionProps extends HTMLAttributes<HTMLSpanElement> {
  /** The person or team mentioned, without the @. */
  name: string;
}

/** An @mention inside a comment or message body. Blue because it links to a person. */
export function Mention({ name, className, ...rest }: MentionProps) {
  return (
    <span className={cx('mn-mention', className)} {...rest}>
      @{name}
    </span>
  );
}

/* Reactions --------------------------------------------------------------- */

export interface ReactionProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onChange'> {
  icon?: IconType;
  /** Pressed state (the current user reacted). Omit for a plain action pill such as Reply. */
  on?: boolean;
}

/** One reaction pill. Pressed pills turn blue. */
export function Reaction({ icon: Icon, on, className, children, type = 'button', ...rest }: ReactionProps) {
  return (
    <button type={type} className={cx('mn-reaction', on && 'is-on', className)} aria-pressed={on} {...rest}>
      {Icon && <Icon aria-hidden />}
      {children}
    </button>
  );
}

export interface ReactionItem {
  id: string;
  icon?: IconType;
  /** Emoji or short text shown before the count. */
  label?: ReactNode;
  /** Reactions from other people. The current user's own reaction adds 1 when selected. */
  count?: number;
  /** Accessible name, e.g. "Agree". Defaults to the id. */
  title?: string;
}

export interface ReactionsProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  items: ReactionItem[];
  /** Ids the current user has selected. */
  value?: string[];
  defaultValue?: string[];
  onChange?: (value: string[]) => void;
  /** Extra pills after the reactions (e.g. a Reply action). */
  children?: ReactNode;
}

/** A row of toggleable reaction pills with counts. */
export function Reactions({ items, value, defaultValue = [], onChange, className, children, ...rest }: ReactionsProps) {
  const [selected, setSelected] = useControllable(value, defaultValue, onChange);
  const toggle = (id: string) =>
    setSelected(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id]);
  return (
    <div className={cx('mn-reactions', className)} {...rest}>
      {items.map((r) => {
        const on = selected.includes(r.id);
        const n = (r.count ?? 0) + (on ? 1 : 0);
        return (
          <Reaction key={r.id} icon={r.icon} on={on} onClick={() => toggle(r.id)} aria-label={`${r.title ?? r.id}, ${n}`}>
            {r.label}
            {n > 0 && <span>{n}</span>}
          </Reaction>
        );
      })}
      {children}
    </div>
  );
}

/* Comment ----------------------------------------------------------------- */

export interface CommentProps extends HTMLAttributes<HTMLDivElement> {
  /** Author's full name. People get a portrait. */
  author: string;
  /** Replace the default portrait (e.g. a team tile for a system comment). */
  avatar?: ReactNode;
  /** Display time: "2h ago". */
  time: ReactNode;
  /** Machine-readable time for the <time> element. */
  dateTime?: string;
  /** Under the body: <Reactions>, actions. */
  footer?: ReactNode;
  /** Nested replies (more <Comment>s), indented under the body. */
  replies?: ReactNode;
}

/** One comment: portrait, author, time, body, then reactions and replies. */
export function Comment({ author, avatar, time, dateTime, footer, replies, className, children, ...rest }: CommentProps) {
  return (
    <div className={cx('mn-comment', className)} {...rest}>
      {avatar ?? <Avatar name={author} size="md" />}
      <div className="mn-comment-main">
        <div className="mn-comment-head">
          <strong>{author}</strong>
          <time dateTime={dateTime}>{time}</time>
        </div>
        <div className="mn-comment-body">{children}</div>
        {footer}
        {replies && <div className="mn-comment-replies">{replies}</div>}
      </div>
    </div>
  );
}

export interface CommentThreadProps extends HTMLAttributes<HTMLDivElement> {
  /** Reply box under the thread, usually a <Composer>. Indented to line up with comment bodies. */
  reply?: ReactNode;
  /** Accessible name. */
  label?: string;
}

/** A stack of comments with an optional reply box. */
export function CommentThread({ reply, label = 'Comments', className, children, ...rest }: CommentThreadProps) {
  return (
    <section className={cx('mn-comment-thread', className)} aria-label={label} {...rest}>
      {children}
      {reply && <div className="mn-comment-thread-reply">{reply}</div>}
    </section>
  );
}
