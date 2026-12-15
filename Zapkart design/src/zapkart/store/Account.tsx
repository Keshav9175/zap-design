import { useEffect, useRef, useState, type FormEvent, type HTMLAttributes } from 'react';
import { LogOut, User } from 'lucide-react';
import { cx } from '../core/utils';
import { Field } from '../forms/Field';
import { Input, InputGroup } from '../forms/Input';
import { OTPInput } from '../forms/OTPInput';
import { Dropdown, Menu, MenuItem, MenuLabel } from '../navigation/Menu';
import { Tooltip } from '../navigation/Tooltip';
import { Modal } from '../overlays/Modal';
import { Button } from '../primitives/Button';

export type AccountMode = 'login' | 'signup';

export interface AccountUser {
  /** Known after sign up. Log in gives us only the mobile number or the email. */
  name?: string;
  phone?: string;
  email?: string;
}

/* ---------------------------------------------------------- AccountButton */

export interface AccountButtonProps extends HTMLAttributes<HTMLDivElement> {
  /** The person who is logged in. Leave out when nobody is. */
  user?: AccountUser;
  /** Nobody is logged in and the icon was pressed: open the log in dialog. */
  onLogIn: () => void;
  onLogOut: () => void;
}

/** Person icon in the header. Opens log in, or the account menu once someone is logged in. */
export function AccountButton({ user, onLogIn, onLogOut, className, ...rest }: AccountButtonProps) {
  const known = user && (user.name || user.email || `+91 ${user.phone}`);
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
          trigger={<Button size="lg" variant="ghost" iconOnly icon={User} className="mn-header-icon is-on" aria-label={`Account: ${known}`} />}
        >
          <Menu aria-label="Account">
            <MenuLabel>{known}</MenuLabel>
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

/* ---------------------------------------------------------- AccountDialog */

export interface AccountDialogProps {
  /** Which form is open. Leave out to keep the dialog closed. */
  mode?: AccountMode;
  onModeChange: (mode: AccountMode) => void;
  onClose: () => void;
  onDone: (user: AccountUser) => void;
}

const CODE_LENGTH = 6;
/** "+91 ••••• •3875": enough to recognise, not enough to copy. */
const hidePhone = (v: string) => `+91 ••••• •${v.replace(/\D/g, '').slice(-4)}`;
/** "le•••@mail.com" */
const hideEmail = (v: string) => v.replace(/^(.{1,2})[^@]*/, '$1•••');

const isPhone = (text: string) => /^[6-9]\d{9}$/.test(text);
const isEmail = (text: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(text);

/**
 * Log in takes a mobile number or an email. Sign up asks for a name and both. Then a code proves it is you.
 * Design only: nothing is sent.
 */
export function AccountDialog({ mode, onModeChange, onClose, onDone }: AccountDialogProps) {
  const [shown, setShown] = useState<AccountMode>('login');
  const [step, setStep] = useState<'details' | 'code'>('details');
  const [contact, setContact] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [errors, setErrors] = useState<{ contact?: string; name?: string; phone?: string; email?: string; code?: string }>({});
  // Keeps the same words on screen while the dialog fades out.
  if (mode && mode !== shown) setShown(mode);
  const signup = shown === 'signup';
  // "+91 98765 43210" and "98765-43210" are fine too.
  const digits = contact.replace(/^\+91|[\s-]/g, '');
  const sentTo = signup ? hidePhone(phone) : isPhone(digits) ? hidePhone(digits) : hideEmail(contact.trim());

  const close = () => {
    onClose();
    setStep('details');
    setContact('');
    setName('');
    setPhone('');
    setEmail('');
    setCode('');
    setErrors({});
  };
  const finish = (entered: string) => {
    if (entered.length < CODE_LENGTH) return setErrors({ code: `Enter all ${CODE_LENGTH} digits` });
    onDone(signup ? { name: name.trim(), phone, email: email.trim() } : isPhone(digits) ? { phone: digits } : { email: contact.trim() });
    close();
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (step === 'code') return finish(code);
    const next = signup
      ? {
          name: name.trim() ? undefined : 'Enter your name',
          phone: isPhone(phone) ? undefined : 'Enter a 10-digit mobile number',
          email: isEmail(email.trim()) ? undefined : 'Enter an email like name@example.com',
        }
      : { contact: isPhone(digits) || isEmail(contact.trim()) ? undefined : 'Enter a 10-digit mobile number or an email' };
    setErrors(next);
    if (!Object.values(next).some(Boolean)) setStep('code');
  };

  return (
    <Modal
      open={Boolean(mode)}
      onClose={close}
      size="sm"
      title={step === 'code' ? 'Enter the code' : signup ? 'Create your account' : 'Log in'}
      description={step === 'code' ? `We sent a ${CODE_LENGTH}-digit code to ${sentTo}` : undefined}
    >
      <form key={`${shown}-${step}`} className="mn-account-form" onSubmit={submit} onChange={() => setErrors({})} noValidate>
        {step === 'details' ? (
          <>
            {signup ? (
              <>
                <Field label="Name" error={errors.name}>
                  <Input size="lg" data-autofocus autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
                </Field>
                <Field label="Mobile number" error={errors.phone}>
                  <InputGroup before="+91" wrapperClassName="mn-affix--lg" type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={10} placeholder="10-digit number" value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))} />
                </Field>
                <Field label="Email" error={errors.email}>
                  <Input size="lg" type="email" inputMode="email" autoComplete="email" placeholder="name@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
                </Field>
              </>
            ) : (
              <Field label="Mobile number or email" error={errors.contact}>
                <Input size="lg" data-autofocus autoComplete="username" autoCapitalize="none" spellCheck={false} value={contact} onChange={(e) => setContact(e.target.value)} />
              </Field>
            )}
          </>
        ) : (
          <Field group error={errors.code} hint="This is a prototype, so any code works.">
            <OTPInput aria-label={`${CODE_LENGTH}-digit code`} length={CODE_LENGTH} autoFocus value={code} onChange={setCode} onComplete={finish} />
          </Field>
        )}
        <Button type="submit" variant="primary" size="lg" block>{step === 'code' ? (signup ? 'Create account' : 'Log in') : 'Continue'}</Button>
        <p className="mn-account-switch">
          {step === 'code' ? (
            <Button variant="link" onClick={() => { setStep('details'); setCode(''); setErrors({}); }}>{signup || isPhone(digits) ? 'Change number' : 'Change email'}</Button>
          ) : (
            <>
              {signup ? 'Already have an account?' : 'New to ZapKart?'}
              <Button variant="link" onClick={() => { setErrors({}); onModeChange(signup ? 'login' : 'signup'); }}>{signup ? 'Log in' : 'Sign up'}</Button>
            </>
          )}
        </p>
      </form>
    </Modal>
  );
}
