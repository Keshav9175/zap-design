import { useEffect, useRef, useState, type FormEvent, type HTMLAttributes } from 'react';
import { LogOut, User } from 'lucide-react';
import type { IconType } from '../core/types';
import { cx } from '../core/utils';
import { Badge } from '../data/Badge';
import { Field } from '../forms/Field';
import { Input, InputGroup } from '../forms/Input';
import { OTPInput } from '../forms/OTPInput';
import { Dropdown, Menu, MenuItem, MenuSeparator } from '../navigation/Menu';
import { Tooltip } from '../navigation/Tooltip';
import { Modal } from '../overlays/Modal';
import { useDiscard } from '../overlays/useDiscard';
import { Button } from '../primitives/Button';
import { cleanText, emailError, fullName, hideContact, isEmail, isPhone, nameError, phoneDigits, phoneError, showPhone, type AccountUser, type Contact } from './contact';

export type AccountMode = 'login' | 'signup';

/** A page of the account. Used by the menu under the person icon and by the menu on the account pages. */
export interface AccountLink {
  to: string;
  label: string;
  icon: IconType;
  /** Small note beside it: "On the way". */
  badge?: string;
}

/* ---------------------------------------------------------- AccountButton */

export interface AccountButtonProps extends HTMLAttributes<HTMLDivElement> {
  /** The person who is logged in. Leave out when nobody is. */
  user?: AccountUser;
  /** Pages in the menu. */
  links?: AccountLink[];
  /** Where the name at the top goes. */
  profileTo?: string;
  onOpen?: (to: string) => void;
  /** Nobody is logged in and the icon was pressed: open the log in dialog. */
  onLogIn: () => void;
  onLogOut: () => void;
}

/** Person icon in the header. Opens log in, or the account menu once someone is logged in. */
export function AccountButton({ user, links = [], profileTo = '/account/profile', onOpen, onLogIn, onLogOut, className, ...rest }: AccountButtonProps) {
  const ref = useRef<HTMLDivElement>(null);
  const loggedIn = Boolean(user);
  const before = useRef(loggedIn);
  // Logging in or out swaps the button, so put keyboard focus on the new one.
  useEffect(() => {
    if (before.current === loggedIn) return;
    before.current = loggedIn;
    ref.current?.querySelector('button')?.focus({ preventScroll: true });
  }, [loggedIn]);

  return (
    <div ref={ref} className={cx('mn-account', className)} {...rest}>
      {user ? (
        <Dropdown
          align="end"
          trigger={<Button size="lg" variant="ghost" iconOnly icon={User} className="mn-header-icon is-on" aria-label={`Account: ${fullName(user)}`} />}
        >
          <Menu aria-label="Account" className="mn-account-menu">
            <MenuItem className="mn-account-me" aria-label={`Profile of ${fullName(user)}`} onClick={() => onOpen?.(profileTo)}>
              <span>{fullName(user)}</span>
              <small>{user.phone ? showPhone(user.phone) : user.email}</small>
            </MenuItem>
            <MenuSeparator />
            {links.map((l) => (
              <MenuItem key={l.to} icon={l.icon} onClick={() => onOpen?.(l.to)}>
                {l.label}
                {l.badge && <Badge tone="primary">{l.badge}</Badge>}
              </MenuItem>
            ))}
            {links.length > 0 && <MenuSeparator />}
            <MenuItem icon={LogOut} onClick={onLogOut}>Log out</MenuItem>
          </Menu>
        </Dropdown>
      ) : (
        <Tooltip label="Log in or sign up" position="bottom">
          <Button size="lg" variant="ghost" iconOnly icon={User} className="mn-header-icon" aria-label="Log in or sign up" onClick={onLogIn} />
        </Tooltip>
      )}
    </div>
  );
}

/* ----------------------------------------------------------------- Fields */

/** Goes to the first wrong field after pressing the button. */
export const focusFirstError = (form: HTMLElement) => window.setTimeout(() => form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(), 0);

export interface NameFieldsProps {
  first: string;
  last: string;
  onChange: (next: { first?: string; last?: string }) => void;
  errors: { first?: string; last?: string };
  autoFocus?: boolean;
}

/** First and last name: side by side, or one below the other on small screens. */
export function NameFields({ first, last, onChange, errors, autoFocus }: NameFieldsProps) {
  return (
    <div className="mn-name-fields">
      <Field label="First name" error={errors.first}>
        <Input size="lg" autoFocus={autoFocus} data-autofocus={autoFocus || undefined} autoComplete="given-name" maxLength={40} value={first} onChange={(e) => onChange({ first: e.target.value })} />
      </Field>
      <Field label="Last name" error={errors.last}>
        <Input size="lg" autoComplete="family-name" maxLength={40} value={last} onChange={(e) => onChange({ last: e.target.value })} />
      </Field>
    </div>
  );
}

export interface ContactFieldProps {
  value: string;
  onChange: (value: string) => void;
  error?: string;
  label?: string;
  autoFocus?: boolean;
  size?: 'md' | 'lg';
}

/** Indian mobile number. Pasting it with +91, spaces or dashes works too. */
export function PhoneField({ value, onChange, error, label = 'Mobile number', autoFocus, size = 'lg' }: ContactFieldProps) {
  return (
    <Field label={label} error={error}>
      <InputGroup before="+91" wrapperClassName={size === 'lg' ? 'mn-affix--lg' : undefined} type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="10-digit number" autoFocus={autoFocus} data-autofocus={autoFocus || undefined} value={value} onChange={(e) => onChange(phoneDigits(e.target.value))} />
    </Field>
  );
}

export function EmailField({ value, onChange, error, label = 'Email', autoFocus, size = 'lg' }: ContactFieldProps) {
  return (
    <Field label={label} error={error}>
      <Input size={size} type="email" inputMode="email" autoComplete="email" placeholder="name@example.com" autoFocus={autoFocus} data-autofocus={autoFocus || undefined} value={value} onChange={(e) => onChange(e.target.value)} />
    </Field>
  );
}

/* --------------------------------------------------------------- CodeForm */

const CODE_LENGTH = 6;
/** The one code that fails, so the error can be seen. */
const WRONG_CODE = '000000';

export interface CodeFormProps {
  /** Text of the button: "Log in". */
  action: string;
  /** "Change number" */
  backLabel: string;
  onBack: () => void;
  onDone: () => void;
  autoFocus?: boolean;
}

/** The 6-digit code, with checking and wrong code states. Design only: nothing is sent. */
export function CodeForm({ action, backLabel, onBack, onDone, autoFocus = true }: CodeFormProps) {
  const [code, setCode] = useState('');
  const [error, setError] = useState<string>();
  const [checking, setChecking] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const check = (entered: string) => {
    if (checking) return;
    if (entered.length < CODE_LENGTH) return setError(`Enter all ${CODE_LENGTH} digits`);
    setError(undefined);
    setChecking(true);
    timer.current = window.setTimeout(() => {
      setChecking(false);
      if (entered === WRONG_CODE) setError('This code is not right. Check it and try again.');
      else onDone();
    }, 500);
  };

  return (
    <form className="mn-account-form" onSubmit={(e) => { e.preventDefault(); check(code); }} noValidate>
      <Field group error={error} hint="Prototype: any code works, except 000000.">
        <OTPInput aria-label={`${CODE_LENGTH}-digit code`} length={CODE_LENGTH} autoFocus={autoFocus} value={code} onChange={(v) => { setCode(v); setError(undefined); }} onComplete={check} />
      </Field>
      <Button type="submit" variant="primary" size="lg" block loading={checking}>{action}</Button>
      <p className="mn-account-switch"><Button variant="link" onClick={onBack}>{backLabel}</Button></p>
    </form>
  );
}

/** Line under the dialog title while a code is asked for. */
export const codeSentTo = (contact: Contact) => `We sent a ${CODE_LENGTH}-digit code to ${hideContact(contact)}`;

/* ---------------------------------------------------------- AccountDialog */

export interface AccountDialogProps {
  /** Which form is open. Leave out to keep the dialog closed. */
  mode?: AccountMode;
  onModeChange: (mode: AccountMode) => void;
  onClose: () => void;
  /** Log in gives the mobile number or the email, plus a name when it had to be asked. Sign up gives everything. */
  onDone: (user: AccountUser, mode: AccountMode) => void;
  /** True for an older account without a name. It is asked once, right after the code. */
  needsName?: (contact: Contact) => boolean;
}

type Errors = Partial<Record<'contact' | 'first' | 'last' | 'phone' | 'email', string>>;
const empty = { contact: '', first: '', last: '', phone: '', email: '' };

/**
 * Log in takes a mobile number or an email. Sign up asks for first and last name and both. Then a code proves it is you.
 * Design only: nothing is sent.
 */
export function AccountDialog({ mode, onModeChange, onClose, onDone, needsName }: AccountDialogProps) {
  const open = Boolean(mode);
  const [wasOpen, setWasOpen] = useState(open);
  const [shown, setShown] = useState<AccountMode>(mode ?? 'login');
  const [step, setStep] = useState<'details' | 'code' | 'name'>('details');
  const [d, setD] = useState(empty);
  const [errors, setErrors] = useState<Errors>({});
  // Keeps the same words on screen while the dialog fades out.
  if (mode && mode !== shown) setShown(mode);
  // Starts empty every time it opens.
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) { setStep('details'); setD(empty); setErrors({}); }
  }
  const signup = shown === 'signup';
  // "+91 98765 43210" and "98765-43210" are fine too.
  const digits = /^[+\d\s-]+$/.test(d.contact.trim()) ? phoneDigits(d.contact) : '';
  const contact: Contact = signup ? { phone: d.phone } : isPhone(digits) ? { phone: digits } : { email: d.contact.trim() };
  const names = () => ({ firstName: cleanText(d.first), lastName: cleanText(d.last) });
  const dirty = open && (step === 'name' || (signup && [d.first, d.last, d.phone, d.email].some((v) => v.trim())));
  const { tryClose, confirm } = useDiscard(dirty, onClose);

  const change = (next: Partial<typeof empty>) => {
    setD((prev) => ({ ...prev, ...next }));
    setErrors((prev) => ({ ...prev, ...Object.fromEntries(Object.keys(next).map((k) => [k, undefined])) }));
  };
  const done = (user: AccountUser) => { onDone(user, shown); onClose(); };
  const checked = () => {
    if (signup) return done({ ...names(), phone: d.phone, email: d.email.trim() });
    if (needsName?.(contact)) return setStep('name');
    done(contact);
  };
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const nameErrors = { first: nameError(d.first, 'first'), last: nameError(d.last, 'last') };
    const next: Errors = step === 'name' ? nameErrors
      : signup ? { ...nameErrors, phone: phoneError(d.phone), email: emailError(d.email) }
      : { contact: isPhone(digits) || isEmail(d.contact.trim()) ? undefined : 'Enter a 10-digit mobile number or an email' };
    setErrors(next);
    if (Object.values(next).some(Boolean)) return void focusFirstError(e.currentTarget);
    if (step === 'name') done({ ...contact, ...names() });
    else setStep('code');
  };
  const nameFields = <NameFields first={d.first} last={d.last} errors={errors} onChange={change} autoFocus />;

  return (
    <>
      <Modal
        open={open}
        onClose={tryClose}
        size="sm"
        title={step === 'code' ? 'Enter the code' : step === 'name' ? 'What is your name?' : signup ? 'Create your account' : 'Log in'}
        description={step === 'code' ? codeSentTo(contact) : undefined}
      >
        {step === 'code' ? (
          <CodeForm action={signup ? 'Create account' : 'Log in'} backLabel={contact.phone ? 'Change number' : 'Change email'} onBack={() => setStep('details')} onDone={checked} />
        ) : (
          <form key={`${shown}-${step}`} className="mn-account-form" onSubmit={submit} noValidate>
            {step === 'name' ? nameFields : signup ? (
              <>
                {nameFields}
                <PhoneField value={d.phone} error={errors.phone} onChange={(phone) => change({ phone })} />
                <EmailField value={d.email} error={errors.email} onChange={(email) => change({ email })} />
              </>
            ) : (
              <Field label="Mobile number or email" error={errors.contact}>
                <Input size="lg" autoFocus data-autofocus autoComplete="username" autoCapitalize="none" spellCheck={false} value={d.contact} onChange={(e) => change({ contact: e.target.value })} />
              </Field>
            )}
            <Button type="submit" variant="primary" size="lg" block>Continue</Button>
            {step === 'details' && (
              <p className="mn-account-switch">
                {signup ? 'Already have an account?' : 'New to ZapKart?'}
                <Button variant="link" onClick={() => { setErrors({}); onModeChange(signup ? 'login' : 'signup'); }}>{signup ? 'Log in' : 'Sign up'}</Button>
              </p>
            )}
          </form>
        )}
      </Modal>
      {confirm}
    </>
  );
}
