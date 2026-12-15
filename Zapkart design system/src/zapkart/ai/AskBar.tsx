import { useId, type ButtonHTMLAttributes, type CSSProperties, type FormEvent, type HTMLAttributes, type ReactNode } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { cx, useControllable } from '../core/utils';
import type { IconType } from '../core/types';
import { Button } from '../primitives/Button';

export interface AskBarProps extends Omit<HTMLAttributes<HTMLFormElement>, 'onSubmit' | 'onChange' | 'defaultValue'> {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Called with the trimmed prompt when the user presses Enter or the submit button. Empty prompts are ignored. */
  onSubmit?: (value: string) => void;
  placeholder?: string;
  /** Accessible name for the input. */
  label?: string;
  /** Accessible name for the submit button. Default "Search". */
  submitLabel?: string;
  /** Leading icon. Default Search. */
  icon?: IconType;
  /** Show the submit button as loading while the AI works. */
  busy?: boolean;
  autoFocus?: boolean;
}

/** Natural-language prompt input. Put the "AI outputs can be wrong" caption beneath it. */
export function AskBar({
  value, defaultValue = '', onChange, onSubmit, placeholder, label = 'Ask Copilot', submitLabel = 'Search',
  icon: Icon = Search, busy, autoFocus, className, ...rest
}: AskBarProps) {
  const [text, setText] = useControllable(value, defaultValue, onChange);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const v = text.trim();
    if (v && !busy) onSubmit?.(v);
  };
  return (
    <form className={cx('mn-ask', className)} role="search" onSubmit={submit} {...rest}>
      <Icon aria-hidden />
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={placeholder}
        aria-label={label}
        autoFocus={autoFocus}
        autoComplete="off"
      />
      <Button type="submit" variant="primary" size="sm" iconOnly icon={ArrowRight} aria-label={submitLabel} loading={busy} />
    </form>
  );
}

export interface SuggestionItem {
  title: ReactNode;
  text?: ReactNode;
  /** Two gradient stops for the small swatch, e.g. ['#fff7a8', '#d8ffcf']. */
  swatch?: [string, string];
  /** Prompt to fill into the ask bar when picked. */
  prompt?: string;
}

export interface SuggestionChipProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'title'> {
  title: ReactNode;
  /** Two-line description, clamped. */
  text?: ReactNode;
  swatch?: [string, string];
}

/** A tailored starting point under an ask bar: bold title, two-line description, small gradient swatch. */
export function SuggestionChip({ title, text, swatch, className, type = 'button', ...rest }: SuggestionChipProps) {
  const sw = swatch ? ({ '--_a': swatch[0], '--_b': swatch[1] } as CSSProperties) : undefined;
  return (
    <button type={type} className={cx('mn-suggest', className)} {...rest}>
      <span className="mn-suggest-swatch" style={sw} aria-hidden />
      <div>
        <strong>{title}</strong>
        {text && <span>{text}</span>}
      </div>
    </button>
  );
}

export interface SuggestionsProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onSelect'> {
  /** Caption above the grid, e.g. "Suggestions tailored for you". */
  label?: ReactNode;
  items?: SuggestionItem[];
  onSelect?: (item: SuggestionItem, index: number) => void;
}

/** Grid of SuggestionChips. Pass `items` + `onSelect`, or your own chips as children. */
export function Suggestions({ label, items, onSelect, className, children, ...rest }: SuggestionsProps) {
  const labelId = useId();
  return (
    <div className={cx('mn-suggestions', className)} {...rest}>
      {label && <span className="mn-caption" id={labelId}>{label}</span>}
      <div className="mn-suggest-grid" role="group" aria-labelledby={label ? labelId : undefined}>
        {items?.map((item, i) => (
          <SuggestionChip key={i} title={item.title} text={item.text} swatch={item.swatch} onClick={() => onSelect?.(item, i)} />
        ))}
        {children}
      </div>
    </div>
  );
}
