import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { Activity, HeartPulse, KeyRound, Lock, Mail, Moon, ShieldCheck, Sun, Wind } from 'lucide-react';
import {
  AISuggestion, Avatar, Badge, Button, Card, CardBody, Checkbox, Field, Input, Logo, PasswordInput, PatientBanner,
  Tooltip, VitalTile, Vitals, useTheme, useToast,
} from '@/zapkart';
import './SignIn.css';

const EMAIL = /^\S+@\S+\.\S+$/;

export default function SignIn() {
  const { toast } = useToast();
  const { resolved, toggle } = useTheme();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [errors, setErrors] = useState({ email: false, password: false });
  const [loading, setLoading] = useState(false);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const badEmail = !EMAIL.test(email.trim());
    const badPassword = !password;
    setErrors({ email: badEmail, password: badPassword });
    if (badEmail || badPassword) {
      (badEmail ? emailRef : passwordRef).current?.focus();
      return;
    }
    setLoading(true);
    timer.current = window.setTimeout(() => {
      setLoading(false);
      toast({
        title: 'Signed in',
        text: `Welcome back. ${remember ? 'This device will be remembered for 30 days.' : 'You will be asked to sign in again next time.'}`,
      });
    }, 800);
  };

  return (
    <main className="mn-auth">
      <section className="mn-auth-panel" aria-label="Sign in">
        <div className="mn-auth-card">
          <Link to="/" className="signin-home" aria-label="ZapKart home">
            <Logo />
          </Link>

          <div className="u-mt-4">
            <h1 className="mn-h2">Sign in to ZapKart</h1>
            <p className="u-muted u-mt-2 u-m-0">Welcome back. Use your clinic email to continue.</p>
          </div>

          <form className="u-col u-gap-4" noValidate onSubmit={submit}>
            <Field label="Work email" error={errors.email ? 'Enter the email address you use for ZapKart.' : undefined}>
              <Input
                ref={emailRef}
                size="lg"
                icon={Mail}
                type="email"
                autoComplete="username"
                placeholder="name@northsidefm.org"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors((s) => ({ ...s, email: false }));
                }}
              />
            </Field>

            <Field label="Password" error={errors.password ? 'Enter your password.' : undefined}>
              <PasswordInput
                ref={passwordRef}
                size="lg"
                icon={Lock}
                placeholder="Your password"
                required
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errors.password) setErrors((s) => ({ ...s, password: false }));
                }}
              />
            </Field>

            <div className="u-row u-between u-wrap">
              <Checkbox label="Remember this device" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
              <Button
                variant="link"
                onClick={() => toast({ title: 'Reset link sent', text: 'If the email matches an account, a reset link is on its way.', tone: 'info' })}
              >
                Forgot password?
              </Button>
            </div>

            <Button type="submit" variant="primary" size="lg" block loading={loading}>Sign in</Button>
          </form>

          <div className="signin-divider" role="separator">or</div>

          <Button
            size="lg"
            block
            icon={KeyRound}
            onClick={() => toast({ title: 'Redirecting to single sign-on', text: "Continue with your organization's identity provider.", tone: 'info' })}
          >
            Continue with SSO
          </Button>

          <p className="mn-caption u-row-top u-m-0">
            <ShieldCheck className="mn-icon--sm" aria-hidden />
            <span>
              Sessions are encrypted, every chart view is audit-logged and access follows each user's role, so ZapKart fits into
              HIPAA-ready and SOC 2 security programs.
            </span>
          </p>

          <div className="signin-foot">
            <span className="mn-caption">Need access? Ask your clinic administrator.</span>
            <Tooltip label="Theme">
              <Button variant="ghost" size="sm" iconOnly icon={resolved === 'dark' ? Sun : Moon} aria-label="Theme" onClick={toggle} />
            </Tooltip>
          </div>
        </div>
      </section>

      <aside className="mn-auth-aside" aria-label="Product preview">
        <div className="signin-preview">
          <div className="signin-stack" inert>
            <Card shadow>
              <PatientBanner
                name="Maria Delgado"
                avatar={<Avatar name="Maria Delgado" size="lg" />}
                badges={<Badge tone="danger">High risk</Badge>}
                age={54}
                sex="Female"
                mrn="204-118-337"
              />
              <CardBody className="u-col u-gap-3">
                <Vitals className="signin-vitals">
                  <VitalTile label="BP" icon={Activity} value="148/92" flag="high" reference="mmHg" />
                  <VitalTile label="Pulse" icon={HeartPulse} value="78" reference="bpm" />
                  <VitalTile label="SpO₂" icon={Wind} value="97" unit="%" reference="Room air" />
                </Vitals>
                <AISuggestion
                  source="Copilot suggestion"
                  actions={
                    <>
                      <Button variant="ai" size="xs" tabIndex={-1}>Add to plan</Button>
                      <Button variant="ghost" size="xs" tabIndex={-1}>Dismiss</Button>
                    </>
                  }
                >
                  Blood pressure has been above goal at three visits. Consider increasing lisinopril to 20 mg daily and a nurse BP
                  check in two weeks.
                </AISuggestion>
              </CardBody>
            </Card>
          </div>

          <div>
            <h2 className="mn-h4">The whole visit on one screen</h2>
            <p className="u-muted u-mt-2 u-m-0">
              Charts, results, messages and Copilot drafts sit together, so the next step is always one click away.
            </p>
            <p className="mn-caption u-mt-3 u-m-0">Sample data for illustration.</p>
          </div>
        </div>
      </aside>
    </main>
  );
}
