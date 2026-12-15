import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { Alert, Avatar, Button, ButtonLink, Field, Input, Logo, PasswordInput } from '@/zapkart';
import { State } from '@admin/components/States';
import { demoAccounts } from '@admin/data/people';
import { useAdmin } from '@admin/state/AdminData';
import { useAuth } from '@admin/state/Session';

export function Login() {
  const { staff, roles, stores } = useAdmin();
  const { logIn } = useAuth();
  const { pathname } = useLocation();
  const go = useNavigate();
  const forgot = pathname === '/forgot';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string; top?: string }>({});
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const people = demoAccounts.map((id) => staff.find((s) => s.id === id)).filter((s) => s !== undefined);

  const submit = () => {
    const e: typeof errors = {};
    if (!/^\S+@\S+\.\S+$/.test(email)) e.email = 'Write your full work email.';
    if (!forgot && !password) e.password = 'Write your password.';
    setErrors(e);
    if (Object.keys(e).length) return;
    if (forgot) { setSent(true); return; }
    const who = staff.find((s) => s.email === email.trim().toLowerCase());
    setBusy(true);
    window.setTimeout(() => {
      setBusy(false);
      if (!who) setErrors({ top: 'Email or password is wrong. Try again, or reset your password.' });
      else if (who.status === 'off') setErrors({ top: 'Your access is turned off. Ask your manager to turn it on.' });
      else if (who.status === 'invited') setErrors({ top: 'You have an invite. Open the email we sent you and set a password first.' });
      else { logIn(who.id); go('/'); }
    }, 500);
  };
  const type = (f: 'email' | 'password', v: string) => { if (f === 'email') setEmail(v); else setPassword(v); setErrors({}); };
  return (
    <main className="adm-login">
      <div className="adm-login-box">
        <span className="adm-logo"><Logo alt="ZapKart" size="lg" /></span>
        {sent ? (
          <State art="no-orders" title="Check your email" text={`If ${email} has an account, a link to set a new password is on its way.`} actions={<ButtonLink as={Link} to="/" onClick={() => setSent(false)}>Back to log in</ButtonLink>} />
        ) : (
          <form className="adm-login-form" noValidate onSubmit={(e) => { e.preventDefault(); submit(); }}>
            <h1>{forgot ? 'Reset your password' : 'Log in'}</h1>
            {forgot && <p className="u-muted u-m-0">We’ll email you a link to set a new one.</p>}
            {errors.top && <Alert tone="danger" title={errors.top} />}
            <Field label="Work email" error={errors.email}><Input size="lg" type="email" autoComplete="username" value={email} onChange={(e) => type('email', e.target.value)} /></Field>
            {!forgot && <Field label="Password" error={errors.password}><PasswordInput size="lg" autoComplete="current-password" value={password} onChange={(e) => type('password', e.target.value)} /></Field>}
            <Button type="submit" variant="primary" size="lg" block loading={busy}>{forgot ? 'Send link' : 'Log in'}</Button>
            <Link className="adm-login-link" to={forgot ? '/' : '/forgot'}>{forgot ? 'Back to log in' : 'Forgot password?'}</Link>
          </form>
        )}
        {!forgot && !sent && (
          <section className="adm-demo" aria-labelledby="demo-title">
            <h2 id="demo-title">Try the prototype as</h2>
            <ul>{people.map((s) => { const r = roles.find((x) => x.id === s.roleId); return <li key={s.id}><button type="button" onClick={() => { logIn(s.id); go('/'); }}><Avatar name={s.name} size="md" /><span><strong>{r?.name}</strong><span>{r?.scope === 'all' ? 'All stores' : s.storeIds.map((id) => stores.find((x) => x.id === id)?.name).join(' and ')}</span></span></button></li>; })}</ul>
          </section>
        )}
      </div>
    </main>
  );
}
