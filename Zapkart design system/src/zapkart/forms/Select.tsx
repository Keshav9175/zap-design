import { forwardRef, type OptionHTMLAttributes, type SelectHTMLAttributes } from 'react';
import { cx } from '../core/utils';
import { useFieldControl } from './Field';
import type { InputSize } from './Input';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'size'> {
  /** Options as strings or objects. Or pass <option> children. */
  options?: Array<string | SelectOption>;
  /** Disabled first option shown while nothing is chosen. */
  placeholder?: string;
  /** sm 28 · md 32 (default) · lg 40. */
  size?: InputSize;
  invalid?: boolean;
}

/** Native select for short lists (under ~10 options). Use Combobox when people need to search. */
export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { options, placeholder, size = 'md', invalid, className, children, ...rest },
  ref,
) {
  const { invalid: isInvalid, ...wired } = useFieldControl(rest, invalid);
  const defaultValue = rest.value === undefined && rest.defaultValue === undefined && placeholder ? '' : rest.defaultValue;
  return (
    <select
      ref={ref}
      {...rest}
      defaultValue={defaultValue}
      {...wired}
      className={cx('mn-select', size !== 'md' && `mn-input--${size}`, isInvalid && 'is-invalid', className)}
    >
      {placeholder && <option value="" disabled>{placeholder}</option>}
      {options?.map((o) => {
        const opt: SelectOption = typeof o === 'string' ? { value: o, label: o } : o;
        const props: OptionHTMLAttributes<HTMLOptionElement> = { value: opt.value, disabled: opt.disabled };
        return <option key={opt.value} {...props}>{opt.label}</option>;
      })}
      {children}
    </select>
  );
});
