import { useRef, useState, type ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router';
import {
  Activity, Bell, Building2, CalendarClock, CircleCheck, ClipboardList, Clock, Download, Droplet, Ellipsis, Eye, FileText, Folder,
  FlaskConical, Globe, HeartPulse, LayoutDashboard, ListFilter, MessageCircle, MessageSquare, Microscope, Moon,
  NotebookPen, Pill, Plus, Printer, RefreshCw, Repeat, Scale, Search, ShieldCheck, Sparkles, Stethoscope, Sun,
  Syringe, Tag as TagIcon, TestTube, Thermometer, TriangleAlert, UserPlus, Users, Wind, ChevronRight,
} from 'lucide-react';
import {
  AllergyChip, AppShell, Alert, Appointment, Avatar, Badge, Button, Card, CardActions, CardBody, CardFooter, CardHeader,
  CardTitle, Content, Count, Dropzone, ICDCode, IconBox, LabFlag, Main, Medication, OrderItem, PatientBanner, Person,
  Pills, Problem, Progress, RangeBar, SegmentedControl, Sparkline, Spacer, Subbar, Table, Tabs, Tag, Timeline,
  TimelineItem, Toolbar, Tooltip, Topbar, VitalTile, Vitals, useTheme, useToast,
  type AppointmentTone, type BadgeTone, type Hue, type IconType, type LabFlagKind, type TableColumn, type TimelineTone,
} from '@/zapkart';
import { ProductRail } from './_shared/ProductRail';
import './PatientChart.css';

/* -------------------------------------------------------------------------- */
/* Sample data (invented)                                                     */
/* -------------------------------------------------------------------------- */

interface VitalRow {
  label: string; icon: IconType; value: string; unit: string; flag?: LabFlagKind;
  reference: string; note: string; trend: number[]; trendTone?: 'success';
}
const VITALS: VitalRow[] = [
  { label: 'Blood pressure', icon: HeartPulse, value: '148/92', unit: 'mmHg', flag: 'high', reference: 'Goal <130/80', note: '3 of last 4 high', trend: [138, 142, 136, 145, 150, 148] },
  { label: 'Heart rate', icon: Activity, value: '78', unit: 'bpm', reference: '60–100', note: 'Regular', trend: [82, 76, 80, 74, 79, 78] },
  { label: 'Temperature', icon: Thermometer, value: '98.4', unit: '°F', reference: 'Oral', note: 'Afebrile', trend: [98.1, 98.6, 98.3, 98.2, 98.5, 98.4] },
  { label: 'SpO₂', icon: Droplet, value: '98', unit: '%', reference: 'Room air', note: 'Normal', trend: [97, 98, 98, 97, 99, 98] },
  { label: 'Weight', icon: Scale, value: '182', unit: 'lb', reference: 'BMI 31.2', note: '−7 lb since Mar', trend: [189, 188, 186, 185, 183, 182], trendTone: 'success' },
  { label: 'Respiratory rate', icon: Wind, value: '16', unit: '/min', reference: '12–20', note: 'Normal', trend: [16, 18, 16, 15, 17, 16] },
];

const PROBLEMS: { name: string; code: string; detail: string; tone: BadgeTone; status: string }[] = [
  { name: 'Type 2 diabetes mellitus with hyperglycemia', code: 'E11.65', detail: 'Since 2017 · HbA1c 8.1% on Dec 12', tone: 'warning', status: 'Above goal' },
  { name: 'Essential (primary) hypertension', code: 'I10', detail: 'Since 2015 · lisinopril 20 mg', tone: 'warning', status: 'Above goal' },
  { name: 'Hyperlipidemia, unspecified', code: 'E78.5', detail: 'Since 2018 · LDL 134 mg/dL', tone: 'neutral', status: 'Monitoring' },
  { name: 'Obesity, unspecified', code: 'E66.9', detail: 'BMI 31.2 · down 7 lb since March', tone: 'success', status: 'Improving' },
  { name: 'Gastro-esophageal reflux disease without esophagitis', code: 'K21.9', detail: 'Controlled on omeprazole as needed', tone: 'success', status: 'Stable' },
];

interface Med { name: string; dose: string; sig: string; status: string; tone: BadgeTone; meta: string; refill?: boolean; off?: boolean }
const MEDS: Med[] = [
  { name: 'Metformin', dose: '1000 mg tablet', sig: 'Take 1 tablet by mouth twice daily with meals · #180 · 1 refill left', status: 'Active', tone: 'success', meta: 'Last fill Nov 18', refill: true },
  { name: 'Lisinopril', dose: '20 mg tablet', sig: 'Take 1 tablet by mouth once daily · #90 · no refills left', status: 'Refill due', tone: 'warning', meta: 'Runs out Dec 20', refill: true },
  { name: 'Atorvastatin', dose: '40 mg tablet', sig: 'Take 1 tablet by mouth at bedtime · #90 · 2 refills left', status: 'Active', tone: 'success', meta: 'Last fill Oct 30', refill: true },
  { name: 'Empagliflozin (Jardiance)', dose: '10 mg tablet', sig: 'Take 1 tablet by mouth every morning · #90 · 3 refills', status: 'Prior auth pending', tone: 'info', meta: 'Sent to BlueCross Dec 14' },
  { name: 'Omeprazole', dose: '20 mg capsule', sig: 'Take 1 capsule by mouth before breakfast as needed · #30 · 5 refills left', status: 'Active', tone: 'success', meta: 'Last fill Sep 12', refill: true },
  { name: 'Glipizide', dose: '5 mg tablet', sig: 'Stopped Jun 2, 2026 after two hypoglycemia episodes', status: 'Discontinued', tone: 'neutral', meta: 'By Dr. Hannah Lee', off: true },
];

const ACTIVITY: { tone: TimelineTone; icon: IconType; title: string; time: string; text: string }[] = [
  { tone: 'primary', icon: FlaskConical, title: 'Lab results received', time: 'Dec 12', text: 'CMP, CBC, lipid panel, HbA1c and UACR from Quest Diagnostics. 8 results out of range.' },
  { tone: 'ai', icon: Sparkles, title: 'Copilot closed a care gap', time: 'Dec 10', text: 'Overdue HbA1c resolved after Maria booked a lab-only visit by text message.' },
  { tone: 'neutral', icon: MessageSquare, title: 'Portal message from patient', time: 'Dec 3', text: "Asked about tingling in both feet at night. Routed to Dr. Lee for today's visit." },
  { tone: 'success', icon: Pill, title: 'Refill sent', time: 'Nov 18', text: 'Metformin 1000 mg, 90-day supply, to CVS Pharmacy #4471.' },
  { tone: 'neutral', icon: Syringe, title: 'Influenza vaccine given', time: 'Oct 3', text: 'Trivalent, preservative-free, left deltoid. Lot FX2291.' },
  { tone: 'neutral', icon: Stethoscope, title: 'Office visit with Dr. Hannah Lee', time: 'Jun 2', text: 'Diabetes follow-up. Glipizide stopped after two hypoglycemia episodes.' },
];

interface Visit { date: string; type: string; provider: string; reason: string; dx: string[]; status: string; tone: BadgeTone; note?: boolean }
const VISITS: Visit[] = [
  { date: 'Dec 14, 2026', type: 'Office visit', provider: 'Dr. Hannah Lee', reason: 'Diabetes and hypertension follow-up', dx: ['E11.65', 'I10'], status: 'Draft', tone: 'warning', note: true },
  { date: 'Dec 12, 2026', type: 'Lab only', provider: 'Quest Diagnostics', reason: 'Pre-visit labs: CMP, CBC, lipid panel, HbA1c', dx: ['E11.65', 'E78.5'], status: 'Resulted', tone: 'success' },
  { date: 'Jun 2, 2026', type: 'Office visit', provider: 'Dr. Hannah Lee', reason: 'Diabetes follow-up, low blood sugar episodes', dx: ['E11.649', 'I10'], status: 'Signed', tone: 'success' },
  { date: 'Mar 4, 2026', type: 'Telehealth', provider: 'Dr. Omar Haddad', reason: 'Endocrinology consult', dx: ['E11.65'], status: 'Signed', tone: 'success' },
  { date: 'Dec 9, 2025', type: 'Office visit', provider: 'Dr. Hannah Lee', reason: 'Annual wellness visit', dx: ['Z00.00', 'I10'], status: 'Signed', tone: 'success' },
  { date: 'Sep 15, 2025', type: 'Urgent care', provider: 'Dr. Leah Brooks', reason: 'Cough and congestion for 10 days', dx: ['J20.9'], status: 'Signed', tone: 'success' },
  { date: 'Jun 10, 2025', type: 'Office visit', provider: 'Dr. Hannah Lee', reason: 'Hypertension follow-up', dx: ['I10'], status: 'Signed', tone: 'success' },
];

interface LabRow { id: string; name: string; value: number; unit: string; low: number; high: number; ref?: string; flag?: 'high' | 'low'; trend: number[]; group: ReactNode }
const labGroup = (name: string, code: string) => (
  <>
    {name} <span className="u-faint u-xs">· {code}</span>
  </>
);
const LAB_GROUPS: { group: ReactNode; rows: Omit<LabRow, 'group' | 'id'>[] }[] = [
  { group: labGroup('Comprehensive metabolic panel', 'CPT 80053'), rows: [
    { name: 'Glucose, fasting', value: 168, unit: 'mg/dL', low: 70, high: 99, flag: 'high', trend: [142, 155, 171, 168] },
    { name: 'BUN', value: 18, unit: 'mg/dL', low: 6, high: 24, trend: [15, 17, 16, 18] },
    { name: 'Creatinine', value: 0.92, unit: 'mg/dL', low: 0.57, high: 1.0, trend: [0.84, 0.86, 0.9, 0.92] },
    { name: 'eGFR', value: 76, unit: 'mL/min/1.73m²', low: 60, high: 120, ref: '>59', trend: [84, 81, 79, 76] },
    { name: 'Sodium', value: 139, unit: 'mmol/L', low: 134, high: 144, trend: [140, 138, 139, 139] },
    { name: 'Potassium', value: 4.6, unit: 'mmol/L', low: 3.5, high: 5.2, trend: [4.2, 4.4, 4.5, 4.6] },
    { name: 'Calcium', value: 9.4, unit: 'mg/dL', low: 8.7, high: 10.2, trend: [9.3, 9.5, 9.2, 9.4] },
    { name: 'ALT', value: 41, unit: 'U/L', low: 0, high: 32, flag: 'high', trend: [28, 33, 37, 41] },
    { name: 'AST', value: 29, unit: 'U/L', low: 0, high: 40, trend: [24, 26, 27, 29] },
    { name: 'Albumin', value: 4.3, unit: 'g/dL', low: 3.8, high: 4.9, trend: [4.4, 4.2, 4.3, 4.3] },
  ] },
  { group: labGroup('Diabetes monitoring', 'CPT 83036, 82043'), rows: [
    { name: 'Hemoglobin A1c', value: 8.1, unit: '%', low: 4.8, high: 5.6, flag: 'high', trend: [8.9, 8.6, 8.4, 8.1] },
    { name: 'Urine albumin/creatinine ratio', value: 42, unit: 'mg/g', low: 0, high: 29, flag: 'high', trend: [18, 24, 31, 42] },
  ] },
  { group: labGroup('Complete blood count', 'CPT 85025'), rows: [
    { name: 'WBC', value: 7.2, unit: '×10³/µL', low: 3.4, high: 10.8, trend: [6.8, 7.5, 6.9, 7.2] },
    { name: 'Hemoglobin', value: 11.0, unit: 'g/dL', low: 11.1, high: 15.9, flag: 'low', trend: [12.4, 12.1, 11.6, 11.0] },
    { name: 'Hematocrit', value: 35.2, unit: '%', low: 34.0, high: 46.6, trend: [37.9, 37.0, 36.1, 35.2] },
    { name: 'Platelets', value: 262, unit: '×10³/µL', low: 150, high: 450, trend: [248, 270, 255, 262] },
    { name: 'MCV', value: 88, unit: 'fL', low: 79, high: 97, trend: [89, 88, 88, 88] },
  ] },
  { group: labGroup('Lipid panel', 'CPT 80061'), rows: [
    { name: 'Total cholesterol', value: 212, unit: 'mg/dL', low: 100, high: 199, flag: 'high', trend: [228, 219, 205, 212] },
    { name: 'LDL cholesterol, calculated', value: 134, unit: 'mg/dL', low: 0, high: 99, flag: 'high', trend: [148, 141, 129, 134] },
    { name: 'HDL cholesterol', value: 44, unit: 'mg/dL', low: 40, high: 90, ref: '>39', trend: [41, 42, 45, 44] },
    { name: 'Triglycerides', value: 172, unit: 'mg/dL', low: 0, high: 149, flag: 'high', trend: [195, 188, 160, 172] },
  ] },
];
/** Flattened rows. Each row carries its group's node (same reference), so the table inserts one group row per panel. */
const LABS: LabRow[] = LAB_GROUPS.flatMap((g, gi) => g.rows.map((r, ri) => ({ ...r, group: g.group, id: `${gi}-${ri}` })));

interface Order { icon: IconType; title: string; code: string; status: string; tone: BadgeTone; sub: string; action: string }
const ORDERS: Order[] = [
  { icon: TestTube, title: 'Hemoglobin A1c', code: 'CPT 83036', status: 'Resulted', tone: 'success', sub: 'Ordered Dec 1 by Dr. Hannah Lee · resulted Dec 12: 8.1%', action: 'View result' },
  { icon: FlaskConical, title: 'Comprehensive metabolic panel', code: 'CPT 80053', status: 'Resulted', tone: 'success', sub: 'Resulted Dec 12 · glucose and ALT above range', action: 'View result' },
  { icon: Microscope, title: 'Urine albumin/creatinine ratio', code: 'CPT 82043, 82570', status: 'Resulted', tone: 'success', sub: 'Resulted Dec 12: 42 mg/g, up from 31 mg/g', action: 'View result' },
  { icon: Eye, title: 'Diabetic retinal exam referral', code: 'CPT 92250', status: 'Scheduled', tone: 'info', sub: 'Austin Eye Associates · Jan 8, 2027 at 10:30 AM', action: 'Details' },
  { icon: Stethoscope, title: 'Podiatry referral', code: 'Referral', status: 'Needs signature', tone: 'warning', sub: "Drafted from today's visit note · waiting for Dr. Lee", action: 'Sign' },
  { icon: CalendarClock, title: 'Hemoglobin A1c, repeat', code: 'CPT 83036', status: 'Future', tone: 'neutral', sub: 'Standing order · due Mar 14, 2027 · lab only', action: 'Edit' },
  { icon: Syringe, title: 'Influenza vaccine, trivalent', code: 'CPT 90656', status: 'Completed', tone: 'success', sub: 'Given Oct 3 · left deltoid · lot FX2291', action: 'Details' },
];

interface Doc { name: string; meta: string; tag: string; hue: Hue }
const DOCS: Doc[] = [
  { name: 'Lab report – Quest Diagnostics – Dec 12, 2026.pdf', meta: '214 KB · Dec 12, 2026 · lab interface', tag: 'Lab result', hue: 'blue' },
  // indigo rather than violet: violet is reserved for AI.
  { name: 'Retinal exam report – Austin Eye Associates.pdf', meta: '1.2 MB · Jan 21, 2026 · Nina Alvarez, RN', tag: 'Outside record', hue: 'indigo' },
  { name: 'Diabetes self-management education certificate.pdf', meta: '342 KB · Apr 18, 2026 · patient portal', tag: 'Education', hue: 'lime' },
  { name: 'Consent – telehealth services.pdf', meta: '98 KB · Mar 4, 2026 · e-signed', tag: 'Consent', hue: 'amber' },
  { name: 'Advance directive.pdf', meta: '486 KB · Dec 9, 2025 · front desk', tag: 'Legal', hue: 'slate' },
  { name: 'Insurance card – front and back.jpg', meta: '932 KB · Dec 9, 2025 · patient portal', tag: 'Insurance', hue: 'cyan' },
];

const TEAM = [
  { name: 'Dr. Hannah Lee', role: 'PCP · Internal medicine' },
  { name: 'Dr. Omar Haddad', role: 'Endocrinology' },
  { name: 'Nina Alvarez, RN', role: 'Care coordinator' },
  { name: 'Lucas Grant, PharmD', role: 'Clinical pharmacist' },
];

const UPCOMING: { tone: AppointmentTone; time: string; title: string; detail: string }[] = [
  { tone: 'visit', time: 'Today · 9:30 AM', title: 'Diabetes follow-up', detail: 'Dr. Hannah Lee · Room 4 · checked in' },
  { tone: 'ai', time: 'Jan 8, 2027 · 10:30 AM', title: 'Diabetic retinal exam', detail: 'Austin Eye Associates · booked by Copilot' },
  { tone: 'neutral', time: 'Mar 14, 2027 · 7:30 AM', title: 'Lab only: HbA1c, BMP', detail: 'Northside Family Medicine lab' },
];

/* -------------------------------------------------------------------------- */
/* Tabs                                                                       */
/* -------------------------------------------------------------------------- */

type ChartTab = 'summary' | 'visits' | 'labs' | 'meds' | 'orders' | 'docs';
const TAB_ALIAS: Record<string, ChartTab> = {
  summary: 'summary', visits: 'visits', labs: 'labs', meds: 'meds', medications: 'meds', prescriptions: 'meds',
  orders: 'orders', docs: 'docs', documents: 'docs',
};

/** A router link styled as a button (Button renders a <button> only). */
function LinkButton({ to, variant, size, icon: Icon, children }: { to: string; variant: 'primary' | 'secondary'; size: 'xs' | 'sm'; icon?: IconType; children: ReactNode }) {
  return (
    <Link to={to} className={`mn-btn mn-btn--${variant} mn-btn--${size}`}>
      {Icon && <Icon aria-hidden />}
      {children}
    </Link>
  );
}

/* -------------------------------------------------------------------------- */
/* Template                                                                   */
/* -------------------------------------------------------------------------- */

export default function PatientChart() {
  const { toast } = useToast();
  const { resolved, toggle } = useTheme();
  const [params, setParams] = useSearchParams();
  const tab: ChartTab = TAB_ALIAS[(params.get('tab') ?? '').toLowerCase()] ?? 'summary';
  const tabsRef = useRef<HTMLDivElement>(null);

  const setTab = (next: string) => setParams(next === 'summary' ? {} : { tab: next }, { replace: true });
  const goto = (next: ChartTab) => {
    setTab(next);
    tabsRef.current?.scrollIntoView({ block: 'nearest' });
  };

  const [visitFilter, setVisitFilter] = useState('all');
  const [medFilter, setMedFilter] = useState('active');
  const [orderFilter, setOrderFilter] = useState('all');
  const [uploads, setUploads] = useState<Doc[]>([]);

  const visits = VISITS.filter((v) =>
    visitFilter === 'all' ? true : visitFilter === 'office' ? v.type === 'Office visit' : v.type === 'Telehealth');
  const meds = medFilter === 'active' ? MEDS.filter((m) => !m.off) : MEDS;
  const orders = ORDERS.filter((o) =>
    orderFilter === 'all' ? true : orderFilter === 'resulted' ? o.status === 'Resulted' : o.status !== 'Resulted' && o.status !== 'Completed');

  const visitColumns: TableColumn<Visit>[] = [
    { key: 'date', header: 'Date', className: 'u-num' },
    { key: 'type', header: 'Type' },
    { key: 'provider', header: 'Provider' },
    { key: 'reason', header: 'Reason', strong: true },
    { key: 'dx', header: 'Diagnoses', render: (v) => <span className="u-row u-gap-1">{v.dx.map((c) => <ICDCode key={c}>{c}</ICDCode>)}</span> },
    { key: 'status', header: 'Status', render: (v) => <Badge tone={v.tone}>{v.status}</Badge> },
    {
      key: 'actions', header: '', srHeader: 'Actions', shrink: true,
      render: (v) => v.note
        ? <LinkButton to="/templates/visit-note" variant="secondary" size="xs">Open note</LinkButton>
        : <Button variant="ghost" size="xs" icon={Eye}>View</Button>,
    },
  ];

  const labColumns: TableColumn<LabRow>[] = [
    { key: 'name', header: 'Test' },
    {
      key: 'value', header: 'Result', numeric: true,
      render: (r) => <><span className="mn-cell-strong">{r.value}</span> <span className="u-faint u-xs">{r.unit}</span></>,
    },
    { key: 'flag', header: 'Flag', align: 'center', render: (r) => (r.flag ? <LabFlag kind={r.flag} /> : null) },
    { key: 'ref', header: 'Reference range', className: 'u-muted u-num', render: (r) => `${r.ref ?? `${r.low}–${r.high}`} ${r.unit}` },
    { key: 'range', header: 'In range', render: (r) => <RangeBar value={r.value} low={r.low} high={r.high} out={Boolean(r.flag)} /> },
    {
      key: 'trend', header: 'Trend (last 4)',
      render: (r) => (
        <div className="lab-trend">
          <Sparkline data={r.trend} color={r.flag ? 'danger' : 'neutral'} />
          <span className="u-faint u-xs u-num">prev {r.trend[2]}</span>
        </div>
      ),
    },
  ];

  const docRows = [...uploads, ...DOCS];

  return (
    <AppShell>
      <ProductRail active="charts" />
      <Main>
        <Topbar
          title="Patient chart"
          icon={FileText}
          actions={
            <>
              <Tooltip label="Print" position="bottom">
                <Button variant="ghost" iconOnly icon={Printer} aria-label="Print chart" className="chart-hide-sm" onClick={() => window.print()} />
              </Tooltip>
              <Tooltip label="Search ⌘K" position="bottom">
                <Button variant="ghost" iconOnly icon={Search} aria-label="Search" />
              </Tooltip>
              <Tooltip label="Notifications" position="bottom">
                <Button variant="ghost" iconOnly icon={Bell} aria-label="Notifications" className="chart-hide-sm" />
              </Tooltip>
              <Tooltip label="Theme" position="bottom">
                <Button variant="ghost" iconOnly icon={resolved === 'dark' ? Sun : Moon} aria-label="Theme" onClick={toggle} />
              </Tooltip>
              <Avatar name="Hannah Lee" size="md" />
            </>
          }
        />

        <Content page>
          <PatientBanner
            className="chart-banner"
            name="Maria Delgado"
            badges={<><Badge tone="danger">High risk</Badge><Badge tone="outline">Diabetes registry</Badge></>}
            dob="03/08/1972"
            age={54}
            sex="Female · she/her"
            mrn="204-118-337"
            details={['(512) 555-0147']}
            facts={[
              { label: 'PCP', value: 'Dr. Hannah Lee' },
              { label: 'Insurance', value: 'BlueCross PPO' },
              { label: 'Last visit', value: 'Jun 2, 2026' },
              { label: 'Code status', value: 'Full code' },
            ]}
            alerts={
              <>
                <AllergyChip severity="severe" reaction="anaphylaxis">Penicillin</AllergyChip>
                <AllergyChip severity="moderate" reaction="hives">Latex</AllergyChip>
                <AllergyChip severity="mild" reaction="rash">Sulfa drugs</AllergyChip>
                <Badge tone="warning" size="lg" icon={TriangleAlert}>Fall risk</Badge>
                <Badge tone="outline" size="lg" icon={Globe}>Spanish, English</Badge>
              </>
            }
            actions={
              <>
                <Button
                  size="sm"
                  icon={MessageSquare}
                  onClick={() => toast({ title: 'Message drafted', text: 'Opened a portal thread with Maria Delgado.', tone: 'info' })}
                >
                  Message
                </Button>
                <LinkButton to="/templates/visit-note" variant="primary" size="sm" icon={NotebookPen}>Open visit note</LinkButton>
              </>
            }
          />

          <div ref={tabsRef} aria-hidden />
          <Subbar className="chart-subbar">
            <Tabs
              aria-label="Chart sections"
              value={tab}
              onChange={setTab}
              items={[
                { value: 'summary', label: 'Summary', icon: LayoutDashboard },
                { value: 'visits', label: 'Visits', icon: Stethoscope, count: VISITS.length },
                { value: 'labs', label: 'Labs', icon: FlaskConical, count: 8 },
                { value: 'meds', label: 'Medications', icon: Pill, count: MEDS.filter((m) => !m.off).length },
                { value: 'orders', label: 'Orders', icon: ClipboardList },
                { value: 'docs', label: 'Documents', icon: Folder },
              ]}
            />
            <Spacer />
            <span className="mn-caption chart-hide-sm">Updated 2 min ago</span>
          </Subbar>

          <div className="chart-body">
            <div className="chart-panel">
              {/* ------------------------------------------------ Summary */}
              <section className="chart-panel" role="tabpanel" aria-label="Summary" hidden={tab !== 'summary'}>
                <Alert
                  tone="ai"
                  title="Copilot summary"
                  text="HbA1c improved to 8.1% but is still above the 7% goal. Blood pressure was above goal at 3 of the last 4 readings. New microalbuminuria (UACR 42 mg/g) and night-time foot tingling are worth reviewing today. Foot exam is due; the retinal exam is booked for Jan 8."
                />

                <Card>
                  <CardHeader>
                    <CardTitle as="h2" icon={HeartPulse}>Vitals</CardTitle>
                    <span className="mn-caption">Dec 14, 2026 · 9:12 AM · Nina Alvarez, RN</span>
                    <CardActions>
                      <Button variant="ghost" size="sm" icon={Plus}>Record vitals</Button>
                    </CardActions>
                  </CardHeader>
                  <CardBody>
                    <Vitals>
                      {VITALS.map((v) => (
                        <VitalTile
                          key={v.label}
                          label={v.label}
                          icon={v.icon}
                          value={v.value}
                          unit={v.unit}
                          flag={v.flag}
                          trend={v.trend}
                          trendTone={v.trendTone ?? 'auto'}
                          reference={v.reference}
                          note={v.note}
                        />
                      ))}
                    </Vitals>
                  </CardBody>
                </Card>

                <div className="u-grid-2">
                  <Card>
                    <CardHeader>
                      <CardTitle as="h2" icon={ClipboardList}>Problem list</CardTitle>
                      <CardActions>
                        <Button variant="ghost" size="sm" iconOnly icon={Plus} aria-label="Add problem" />
                      </CardActions>
                    </CardHeader>
                    <CardBody className="chart-list-body">
                      {PROBLEMS.map((p) => (
                        <Problem key={p.code} code={p.code} name={p.name} detail={p.detail} status={p.status} statusTone={p.tone} />
                      ))}
                    </CardBody>
                  </Card>
                  <Card>
                    <CardHeader>
                      <CardTitle as="h2" icon={Pill}>Active medications</CardTitle>
                      <CardActions>
                        <Button variant="ghost" size="sm" iconEnd={ChevronRight} onClick={() => goto('meds')}>View all</Button>
                      </CardActions>
                    </CardHeader>
                    <CardBody className="chart-list-body">
                      {MEDS.filter((m) => !m.off).map((m) => (
                        <Medication
                          key={m.name}
                          name={m.name}
                          dose={m.dose}
                          sig={m.sig.split(' · ')[0]}
                          iconTone="primary"
                          meta={m.tone === 'success' ? undefined : <Badge tone={m.tone}>{m.status}</Badge>}
                        />
                      ))}
                    </CardBody>
                  </Card>
                </div>

                <Card>
                  <CardHeader>
                    <CardTitle as="h2" icon={Clock}>Recent activity</CardTitle>
                    <CardActions>
                      <Button variant="ghost" size="sm" icon={ListFilter}>All activity</Button>
                    </CardActions>
                  </CardHeader>
                  <CardBody>
                    <Timeline>
                      {ACTIVITY.map((a) => (
                        <TimelineItem key={a.title} icon={a.icon} tone={a.tone} title={a.title} time={a.time}>
                          {a.text}
                        </TimelineItem>
                      ))}
                    </Timeline>
                  </CardBody>
                </Card>
              </section>

              {/* ------------------------------------------------- Visits */}
              <section className="chart-panel" role="tabpanel" aria-label="Visits" hidden={tab !== 'visits'}>
                <Card>
                  <CardHeader>
                    <CardTitle as="h2" icon={Stethoscope}>Encounters</CardTitle>
                    <SegmentedControl
                      aria-label="Encounter filter"
                      value={visitFilter}
                      onChange={setVisitFilter}
                      options={[
                        { value: 'all', label: 'All' },
                        { value: 'office', label: 'Office' },
                        { value: 'telehealth', label: 'Telehealth' },
                      ]}
                    />
                    <CardActions>
                      <LinkButton to="/templates/visit-note" variant="primary" size="sm" icon={Plus}>New encounter</LinkButton>
                    </CardActions>
                  </CardHeader>
                  <Table
                    className="visits-table"
                    wrap="flush"
                    columns={visitColumns}
                    rows={visits}
                    rowKey="date"
                    stickyHeader={false}
                    empty={<span className="u-muted">No encounters of this type.</span>}
                  />
                </Card>
              </section>

              {/* --------------------------------------------------- Labs */}
              <section className="chart-panel" role="tabpanel" aria-label="Labs" hidden={tab !== 'labs'}>
                <Card>
                  <CardHeader>
                    <CardTitle as="h2" icon={FlaskConical}>Lab results</CardTitle>
                    <span className="mn-caption">Collected Dec 12, 2026 · 7:40 AM · fasting · Quest Diagnostics</span>
                    <CardActions>
                      <Button size="sm" icon={Download} onClick={() => toast({ title: 'Export started', text: 'Lab results · PDF.', tone: 'info' })}>Export</Button>
                      <Button variant="primary" size="sm" icon={Plus}>Order labs</Button>
                    </CardActions>
                  </CardHeader>
                  <Table
                    className="labs-table"
                    wrap="flush"
                    columns={labColumns}
                    rows={LABS}
                    rowKey="id"
                    groupBy={(r) => r.group}
                    stickyHeader={false}
                  />
                  <CardFooter>
                    <LabFlag kind="high" />High
                    <LabFlag kind="low" />Low
                    <Spacer />
                    Reviewed by Dr. Hannah Lee · Dec 13
                  </CardFooter>
                </Card>
              </section>

              {/* -------------------------------------------- Medications */}
              <section className="chart-panel" role="tabpanel" aria-label="Medications" hidden={tab !== 'meds'}>
                <Alert
                  tone="success"
                  icon={ShieldCheck}
                  title="No interaction or allergy conflicts"
                  text="Checked against penicillin, latex and sulfa allergies and all active prescriptions on Dec 14."
                />
                <Card>
                  <CardHeader>
                    <CardTitle as="h2" icon={Pill}>Medications</CardTitle>
                    <SegmentedControl
                      aria-label="Medication filter"
                      value={medFilter}
                      onChange={setMedFilter}
                      options={[{ value: 'active', label: 'Active' }, { value: 'all', label: 'All' }]}
                    />
                    <CardActions>
                      <Button size="sm" icon={Repeat}>Reconcile</Button>
                      <Button
                        variant="primary"
                        size="sm"
                        icon={Plus}
                        onClick={() => toast({ title: 'Prescription started', text: 'Choose a medication to send to CVS Pharmacy #4471.', tone: 'info' })}
                      >
                        Prescribe
                      </Button>
                    </CardActions>
                  </CardHeader>
                  <CardBody className="chart-list-body">
                    {meds.map((m) => (
                      <Medication
                        key={m.name}
                        name={m.name}
                        dose={m.dose}
                        sig={m.sig}
                        status={m.status}
                        statusTone={m.tone}
                        iconTone={m.off ? 'neutral' : 'primary'}
                        discontinued={m.off}
                        meta={m.meta}
                        actions={
                          <>
                            {m.refill && (
                              <Button
                                size="sm"
                                icon={RefreshCw}
                                onClick={() => toast({ title: 'Refill sent', text: `${m.name} ${m.dose.split(' ').slice(0, 2).join(' ')} to CVS Pharmacy #4471.` })}
                              >
                                Refill
                              </Button>
                            )}
                            <Button variant="ghost" size="sm" iconOnly icon={Ellipsis} aria-label={`More for ${m.name}`} />
                          </>
                        }
                      />
                    ))}
                  </CardBody>
                  <CardFooter>
                    <Building2 className="mn-icon--sm" aria-hidden />
                    Preferred pharmacy: CVS Pharmacy #4471, 2100 S Lamar Blvd, Austin TX · (512) 555-0193
                  </CardFooter>
                </Card>
              </section>

              {/* ------------------------------------------------- Orders */}
              <section className="chart-panel" role="tabpanel" aria-label="Orders" hidden={tab !== 'orders'}>
                <Toolbar className="chart-toolbar">
                  <Pills
                    aria-label="Order filter"
                    value={orderFilter}
                    onChange={setOrderFilter}
                    items={[
                      { value: 'all', label: 'All orders' },
                      { value: 'open', label: 'Open' },
                      { value: 'resulted', label: 'Resulted' },
                    ]}
                  />
                  <Spacer />
                  <Button variant="primary" size="sm" icon={Plus}>New order</Button>
                </Toolbar>
                <div className="chart-stack">
                  {orders.map((o) => (
                    <OrderItem
                      key={o.title}
                      icon={o.icon}
                      title={o.title}
                      code={o.code}
                      status={o.status}
                      statusTone={o.tone}
                      sub={o.sub}
                      action={
                        o.action === 'Sign' ? (
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() => toast({ title: 'Referral signed', text: "Sent to Capital Foot & Ankle with today's note." })}
                          >
                            Sign
                          </Button>
                        ) : (
                          <Button size="sm">{o.action}</Button>
                        )
                      }
                    />
                  ))}
                </div>
              </section>

              {/* ---------------------------------------------- Documents */}
              <section className="chart-panel" role="tabpanel" aria-label="Documents" hidden={tab !== 'docs'}>
                <Dropzone
                  title="Drop files to add them to this chart"
                  description="PDF, JPG or PNG up to 25 MB. Copilot indexes text so it shows up in chart search."
                  accept=".pdf,.jpg,.jpeg,.png"
                  onFiles={(files) => {
                    setUploads((list) => [
                      ...files.map((f) => ({ name: f.name, meta: `${Math.max(1, Math.round(f.size / 1024))} KB · Just now · uploaded`, tag: 'Uploaded', hue: 'slate' as Hue })),
                      ...list,
                    ]);
                    toast({ title: `${files.length} file${files.length === 1 ? '' : 's'} added`, text: 'Added to the chart for Maria Delgado.' });
                  }}
                />
                <div className="chart-stack">
                  <div className="mn-file">
                    <IconBox icon={Sparkles} tone="ai" />
                    <div className="mn-file-main">
                      <span className="u-row">
                        <span className="u-strong u-truncate">Home blood pressure log – November.jpg</span>
                        <span className="u-faint u-xs">Reading values… 64%</span>
                      </span>
                      <Progress value={64} tone="ai" size="sm" label="Copilot reading the blood pressure log" />
                    </div>
                  </div>
                  {docRows.map((d) => (
                    <div className="mn-file" key={d.name}>
                      <IconBox icon={FileText} />
                      <div className="mn-file-main">
                        <span className="u-strong u-truncate">{d.name}</span>
                        <span className="mn-caption">{d.meta}</span>
                      </div>
                      <Tag hue={d.hue} className="chart-hide-sm">{d.tag}</Tag>
                      <Button variant="ghost" size="sm" iconOnly icon={Eye} aria-label={`Preview ${d.name}`} />
                      <Button
                        variant="ghost"
                        size="sm"
                        iconOnly
                        icon={Download}
                        aria-label={`Download ${d.name}`}
                        onClick={() => toast({ title: 'Download started', text: d.name, tone: 'info' })}
                      />
                    </div>
                  ))}
                </div>
              </section>
            </div>

            {/* ------------------------------------------------- Side column */}
            <aside className="chart-side" aria-label="Care context">
              <Card>
                <CardHeader>
                  <CardTitle as="h2" icon={Users}>Care team</CardTitle>
                  <CardActions>
                    <Button variant="ghost" size="sm" iconOnly icon={UserPlus} aria-label="Add care team member" />
                  </CardActions>
                </CardHeader>
                <CardBody className="chart-stack">
                  {TEAM.map((t) => (
                    <div className="u-row" key={t.name}>
                      <Person name={t.name} meta={t.role} className="u-grow" />
                      <Button variant="ghost" size="sm" iconOnly icon={MessageCircle} aria-label={`Message ${t.name}`} />
                    </div>
                  ))}
                </CardBody>
              </Card>

              {/* InsuranceCard has no slot for the deductible bar and verification line, so the markup is written out. */}
              <div className="mn-insurance">
                <div className="mn-insurance-head">
                  <IconBox icon={ShieldCheck} tone="primary" />
                  <div className="u-grow">
                    <div className="mn-insurance-plan">BlueCross BlueShield of Texas</div>
                    <div className="mn-caption">Blue Choice PPO · primary</div>
                  </div>
                  <Badge tone="success" icon={CircleCheck}>Eligible</Badge>
                </div>
                <div>
                  <div className="mn-caption">Member ID</div>
                  <div className="mn-insurance-id">XWB 884 201 337</div>
                </div>
                <div className="mn-insurance-grid">
                  <div><span>Group</span><strong>104226</strong></div>
                  <div><span>PCP copay</span><strong>$25</strong></div>
                  <div><span>Deductible</span><strong>$1,120 / $1,500</strong></div>
                </div>
                <Progress value={75} size="sm" label="Deductible met 75%" />
                <div className="mn-caption">Verified Dec 13 via 270/271 eligibility check</div>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle as="h2" icon={CalendarClock}>Upcoming</CardTitle>
                </CardHeader>
                <CardBody className="chart-stack">
                  {UPCOMING.map((a) => (
                    <Appointment key={a.title} tone={a.tone} time={a.time} title={a.title} detail={a.detail} />
                  ))}
                </CardBody>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle as="h2" icon={TagIcon}>Open care gaps</CardTitle>
                  <Count>3</Count>
                </CardHeader>
                <CardBody className="u-row u-wrap">
                  <Tag hue="orange">Diabetic foot exam</Tag>
                  <Tag hue="pink">Mammogram due</Tag>
                  <Tag hue="yellow">Colonoscopy overdue</Tag>
                </CardBody>
              </Card>
              <p className="mn-caption u-m-0">Sample data for illustration.</p>
            </aside>
          </div>
        </Content>
      </Main>
    </AppShell>
  );
}
