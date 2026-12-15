import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { LogOut } from 'lucide-react';
import { Alert, Avatar, Button, ButtonLink, Card, DescriptionList, Field, Input, InputGroup, Logo, PasswordInput, Switch, useToast } from '@/zapkart';
import { State, DetailSkeleton } from '@admin/components/States';
import { Screen } from '@admin/components/Screen';
import { demoAccounts } from '@admin/data/people';
import type { PlatformSettings } from '@admin/data/types';
import { useAdmin } from '@admin/state/AdminData';
import { useAuth, useSession } from '@admin/state/Session';

/* ---------------------------------------------------------------- Settings */

export function Settings() {
  const { settings, saveSettings } = useAdmin();
  const { user } = useSession();
  const { toast } = useToast();
  const [d, setD] = useState(settings);
  const changed = JSON.stringify(d) !== JSON.stringify(settings);
  const num = (key: keyof PlatformSettings, label: string, unit: '₹' | 'min', hint?: string) => (
    <Field label={label} hint={hint}><InputGroup inputMode="numeric" value={String(d[key])} {...(unit === '₹' ? { before: '₹' } : { after: 'min' })} onChange={(e) => setD({ ...d, [key]: Number(e.target.value.replace(/\D/g, '')) })} /></Field>
  );
  const toggle = (key: keyof PlatformSettings, label: string, description: string) => <Switch label={label} description={description} checked={d[key] as boolean} onChange={(e) => setD({ ...d, [key]: e.target.checked })} />;
  return (
    <Screen title="Settings" needs="settings.manage" description="These rules apply to every store." width="narrow" skeleton={<DetailSkeleton />}>
      <div className="adm-stack">
        <Card as="section" title="Fees" titleAs="h2"><div className="mn-form-grid">{num('deliveryFee', 'Delivery fee', '₹')}{num('freeDeliveryFrom', 'Free delivery from', '₹')}{num('handlingFee', 'Handling fee', '₹')}{num('minimumOrder', 'Smallest order', '₹', 'Customers can’t order for less.')}</div></Card>
        <Card as="section" title="Order rules" titleAs="h2"><div className="mn-form-grid">{num('packWithin', 'Pack within', 'min', 'After this, the order turns amber.')}{num('deliverWithin', 'Late after', 'min', 'After this, the order turns red.')}</div><div className="adm-switches adm-switches--after">{toggle('cashOnDelivery', 'Cash on delivery', 'Customers can pay the rider in cash.')}{toggle('autoPause', 'Pause busy stores', 'Stop new orders when a store has more than 25 waiting.')}</div></Card>
        <Card as="section" title="Alerts" titleAs="h2"><div className="adm-switches">{toggle('alertLate', 'Late orders', 'Tell the store manager and support.')}{toggle('alertStock', 'Out of stock', 'Tell the stock keeper of that store.')}{toggle('alertRefund', 'Refund requests', 'Tell customer support.')}{toggle('dailyEmail', 'Daily summary', 'Email yesterday’s numbers to managers at 7 am.')}</div></Card>
      </div>
      {changed && <div className="adm-savebar" role="region" aria-label="Unsaved changes"><span>You have unsaved changes</span><Button onClick={() => setD(settings)}>Discard</Button><Button variant="primary" onClick={() => { saveSettings(d, user.name); toast({ title: 'Settings saved', text: 'All stores use them now.' }); }}>Save settings</Button></div>}
    </Screen>
  );
}

export function Profile() {
  const { user, role, myStores, logOut } = useSession();
  return (
    <Screen title="My profile" width="narrow" skeleton={<DetailSkeleton />} actions={<Button icon={LogOut} onClick={logOut}>Log out</Button>}>
      <Card as="section">
        <div className="mn-card-body"><div className="adm-person adm-person--lg"><Avatar name={user.name} size="xl" /><div><strong>{user.name}</strong><span>{role.name}</span></div></div>
          <DescriptionList items={[{ term: 'Work email', detail: user.email }, { term: 'Works at', detail: role.scope === 'all' ? 'All stores' : myStores.map((s) => s.name).join(', ') }, { term: 'Can do', detail: role.description }]} /></div>
      </Card>
    </Screen>
  );
}

/* ------------------------------------------------------------------ Log in */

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
        <span className="adm-logo"><Logo alt="ZapKart" size="lg" /><span>Admin</span></span>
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
