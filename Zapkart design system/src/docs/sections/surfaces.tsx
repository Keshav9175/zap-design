import { useEffect, useState } from 'react';
import {
  Accordion, AccordionGroup, Button, CodeTabs, CookieConsent, CreditCardInput, FeatureFlag, Field, Funnel, Heatmap, JsonViewer, LogViewer,
  LogoMarquee, PermissionMatrix, SecretField, SegmentedControl, Testimonial, TrialBanner, UptimeBars, UsageMeter, type LogLine, type UptimeState,
} from '@/zapkart';
import { DoDont, Example, Sub } from '../components/Example';
import type { DocGroup, DocSection } from '../types';

/* ------------------------------------------------------------ Status & health */

const days = (bad: Record<number, UptimeState>): UptimeState[] => Array.from({ length: 60 }, (_, i) => bad[i] ?? 'up');

function StatusSection() {
  return (
    <Example col>
      <div className="mn-card u-p-5 u-col u-gap-6">
        <UptimeBars label="EHR sync" uptime="99.98%" days={days({ 12: 'degraded', 41: 'down' })} />
        <UptimeBars label="Patient portal" uptime="100%" days={days({})} />
        <UptimeBars label="e-Prescribing" uptime="99.91%" days={days({ 57: 'degraded', 58: 'degraded', 59: 'degraded' })} />
      </div>
    </Example>
  );
}

/* ------------------------------------------------------------ JSON */

const FHIR = {
  resourceType: 'Patient',
  id: 'pt-20481',
  active: true,
  name: [{ family: 'Delgado', given: ['Maria'] }],
  birthDate: '1968-03-14',
  managingOrganization: { reference: 'Organization/northside', display: 'Northside Clinic' },
  deceasedBoolean: false,
  multipleBirthInteger: null,
};

function JsonSection() {
  return (
    <Example col>
      <JsonViewer data={FHIR} />
    </Example>
  );
}

/* ------------------------------------------------------------ Logs */

const SEED: LogLine[] = [
  { time: '09:41:02', level: 'info', source: 'sync', message: 'Pulled 214 encounters from EHR' },
  { time: '09:41:03', level: 'debug', source: 'sync', message: 'Cursor advanced to 2026-12-15T09:41Z' },
  { time: '09:41:07', level: 'warn', source: 'eligibility', message: 'Payer 00192 slow to respond (2.8s)' },
  { time: '09:41:09', level: 'error', source: 'fax', message: 'Delivery failed: line busy (attempt 2 of 3)' },
  { time: '09:41:12', level: 'info', source: 'notes', message: 'AI summary drafted for visit 88412' },
];

function LogsSection() {
  const [lines, setLines] = useState(SEED);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused) return;
    const t = window.setInterval(() => {
      setLines((l) => {
        const s = 13 + l.length;
        return [...l.slice(-40), { time: `09:41:${String(s % 60).padStart(2, '0')}`, level: s % 7 === 0 ? 'warn' : 'info', source: 'sync', message: `Heartbeat ok (${120 + (s % 9) * 7} ms)` }];
      });
    }, 1600);
    return () => window.clearInterval(t);
  }, [paused]);
  return (
    <Example col>
      <LogViewer title="integration-worker" lines={lines} live paused={paused} onPausedChange={setPaused} onClear={() => setLines([])} />
    </Example>
  );
}

/* ------------------------------------------------------------ Code */

function CodeSection() {
  return (
    <>
      <Example col>
        <CodeTabs
          tabs={[
            { label: 'npm', code: 'npm install zapkart-design-system lucide-react' },
            { label: 'pnpm', code: 'pnpm add zapkart-design-system lucide-react' },
            { label: 'yarn', code: 'yarn add zapkart-design-system lucide-react' },
          ]}
          lineNumbers={false}
        />
      </Example>
      <Sub>File with highlighted lines</Sub>
      <Example col>
        <CodeTabs
          title="main.tsx"
          tabs={[{ label: 'tsx', highlight: [2, 6], code: "import { createRoot } from 'react-dom/client';\nimport 'zapkart-design-system/styles.css';\nimport { ZapKartProvider } from 'zapkart-design-system';\nimport App from './App';\n\ncreateRoot(root).render(<ZapKartProvider><App /></ZapKartProvider>);" }]}
        />
      </Example>
    </>
  );
}

/* ------------------------------------------------------------ API keys & permissions */

function KeysSection() {
  return (
    <Example col>
      <Field label="Production key" hint="Created Nov 3 by Hannah Lee · last used 2 minutes ago">
        <SecretField value="mdr_live_7Hq2kV9xP4tLm8sW3nB6yR1c" onRotate={() => undefined} />
      </Field>
      <Field label="Sandbox key">
        <SecretField value="mdr_test_K2pX9qL4vM7nR3sT8wY1zB5c" />
      </Field>
    </Example>
  );
}

const ROLES = ['Owner', 'Clinician', 'Front desk', 'Billing'];
function PermissionsSection() {
  const [v, setV] = useState<Record<string, string[]>>({
    chart: ['Owner', 'Clinician'],
    sched: ['Owner', 'Clinician', 'Front desk'],
    bill: ['Owner', 'Billing'],
    users: ['Owner'],
  });
  return (
    <Example col>
      <PermissionMatrix
        roles={ROLES}
        locked={['Owner']}
        value={v}
        onChange={setV}
        permissions={[
          { id: 'chart', label: 'View and edit charts', description: 'Notes, orders, results' },
          { id: 'sched', label: 'Manage schedule' },
          { id: 'bill', label: 'Billing and claims' },
          { id: 'users', label: 'Invite and remove users' },
        ]}
      />
    </Example>
  );
}

function FlagsSection() {
  const [a, setA] = useState(true);
  const [b, setB] = useState(false);
  return (
    <Example col>
      <div className="mn-card">
        <FeatureFlag name="AI visit summaries" flag="ai_visit_summary" description="Draft a summary after each visit for clinician review." enabled={a} onEnabledChange={setA} rollout={40} environments={[{ name: 'Development', on: true }, { name: 'Staging', on: true }, { name: 'Production', on: a }]} />
        <FeatureFlag name="New scheduling grid" flag="schedule_grid_v2" description="Week view with drag-to-reschedule." enabled={b} onEnabledChange={setB} environments={[{ name: 'Development', on: true }, { name: 'Staging', on: false }, { name: 'Production', on: b }]} />
      </div>
    </Example>
  );
}

/* ------------------------------------------------------------ Billing & growth */

function UsageSection() {
  return (
    <>
      <Example col>
        <div className="mn-card u-p-5 u-col u-gap-5">
          <UsageMeter label="Seats" used={18} limit={25} unit="seats" />
          <UsageMeter label="AI notes this month" used={4210} limit={5000} unit="notes" foot="Resets Jan 1" />
          <UsageMeter label="Document storage" used={52} limit={50} unit="GB" foot="Over limit: uploads paused" />
        </div>
      </Example>
      <Sub>Trial banner</Sub>
      <Example col>
        <TrialBanner daysLeft={9} onDismiss={() => undefined} />
        <TrialBanner daysLeft={2} />
      </Example>
    </>
  );
}

function PaymentSection() {
  return (
    <>
      <Example col>
        <Field label="Card">
          <CreditCardInput />
        </Field>
        <span className="u-xs u-muted">Detects Visa, Mastercard, Amex and Discover. In production render your payment provider’s hosted fields; this component is for prototypes and design reviews.</span>
      </Example>
      <Sub>Billing cycle</Sub>
      <Example>
        <SegmentedControl options={[{ value: 'm', label: 'Monthly' }, { value: 'y', label: 'Yearly · save 20%' }]} defaultValue="y" aria-label="Billing cycle" />
      </Example>
    </>
  );
}

function MarketingSection() {
  const [consent, setConsent] = useState(true);
  return (
    <>
      <Example col>
        <div className="ds-grid-2">
          <Testimonial metric="38% fewer no-shows" quote="Reminders and the worklist replaced three spreadsheets. Our front desk finally sees the whole day." name="Grace Kim" role="Practice manager, Northside Clinic" />
          <Testimonial quote="The AI drafts are good enough that I edit rather than write. I’m home before seven again." name="Omar Haddad" role="Cardiologist, Austin Heart Partners" />
        </div>
      </Example>
      <Sub>Logo marquee</Sub>
      <Example col>
        <LogoMarquee items={['Northside Clinic', 'Austin Heart', 'Lakeview Health', 'Riverbend Pediatrics', 'Summit Ortho', 'Harbor Family Care']} />
      </Example>
      <Sub>FAQ</Sub>
      <Example col>
        <AccordionGroup>
          <Accordion title="Is patient data stored in the US?" defaultOpen>Yes. All data is stored and processed in US regions and never leaves them.</Accordion>
          <Accordion title="Can we bring our own EHR?">ZapKart connects to the major EHRs over FHIR; others through HL7 v2 feeds.</Accordion>
          <Accordion title="How does billing work?">Per seat, monthly or yearly. You only pay for active clinicians.</Accordion>
        </AccordionGroup>
      </Example>
      <Sub>Cookie consent</Sub>
      <Example sunk>
        {consent ? <CookieConsent onAcceptAll={() => setConsent(false)} onRejectAll={() => setConsent(false)} onCustomize={() => undefined} /> : <Button onClick={() => setConsent(true)}>Show again</Button>}
      </Example>
      <DoDont do={['Give Accept and Reject equal visual weight.', 'Back a testimonial with a real, specific number when you have one.']} dont={['Pre-tick optional cookies.', 'Autoplay a marquee for people who prefer reduced motion (it stops automatically).']} />
    </>
  );
}

/* ------------------------------------------------------------ Charts */

const HOURS = ['8', '9', '10', '11', '12', '1', '2', '3', '4'];
const WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
const VISITS = WEEK.map((_, d) => HOURS.map((_, h) => Math.round(4 + 10 * Math.sin((h + 1) / 3) + (d === 0 ? 6 : 0) + ((d * 7 + h * 3) % 5))));

function FunnelSection() {
  return (
    <Example col>
      <Funnel steps={[{ label: 'Outreach sent', value: 1284 }, { label: 'Opened', value: 932 }, { label: 'Booked', value: 418 }, { label: 'Attended', value: 377 }]} />
    </Example>
  );
}

function HeatmapSection() {
  return (
    <Example col>
      <Heatmap rows={WEEK} cols={HOURS} values={VISITS} label="Visits by weekday and hour; busiest Monday late morning" />
    </Example>
  );
}

export const chartsExtra: DocSection[] = [
  { id: 'funnel', title: 'Funnel', lead: 'Conversion through ordered steps. Bars share one hue; the drop-off is written out, not implied.', Render: FunnelSection },
  { id: 'heatmap', title: 'Heatmap', lead: 'Intensity on one sequential ramp, e.g. visits by weekday and hour. Every cell has a tooltip.', Render: HeatmapSection },
];

export const developerGroup: DocGroup = {
  title: 'Developer tools',
  sections: [
    { id: 'status-health', title: 'Status & uptime', lead: 'Per-service uptime bars. Bars stay calm green; only degraded and down days take a status colour.', Render: StatusSection },
    { id: 'json-viewer', title: 'JSON viewer', lead: 'Collapsible, typed and copyable. Good for FHIR resources and webhook payloads.', Render: JsonSection },
    { id: 'log-viewer', title: 'Log viewer', lead: 'Live stream with level filter, pause and clear. Errors get a faint row tint as well as a coloured level.', Render: LogsSection },
    { id: 'code-blocks', title: 'Code blocks', lead: 'Tabs for package managers or languages, line numbers, highlighted lines and copy.', Render: CodeSection },
    { id: 'api-keys', title: 'API keys & secrets', lead: 'Masked by default; reveal, copy and rotate stay next to the value.', Render: KeysSection },
    { id: 'permissions', title: 'Permission matrix', lead: 'Roles across, permissions down. Locked roles show their state but can’t be edited.', Render: PermissionsSection },
    { id: 'feature-flags', title: 'Feature flags', lead: 'Key, description, per-environment state and rollout, with one master switch.', Render: FlagsSection },
  ],
};

export const growthGroup: DocGroup = {
  title: 'Billing & growth',
  sections: [
    { id: 'usage-quotas', title: 'Usage & trials', lead: 'Quota meters turn amber at 80% and red over the limit. Trial banners get louder in the last three days.', Render: UsageSection },
    { id: 'payment', title: 'Payment', lead: 'Card number, expiry and CVC in one joined field with brand detection, and a billing-cycle switch.', Render: PaymentSection },
    { id: 'marketing-sections', title: 'Marketing sections', lead: 'Testimonials, logo marquee, FAQ and cookie consent for public pages.', Render: MarketingSection },
  ],
};
