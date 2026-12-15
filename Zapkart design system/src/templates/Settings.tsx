import { useMemo, useState, type CSSProperties } from 'react';
import { Link } from 'react-router';
import {
  ArrowUpDown, ArrowUpRight, Bell, CalendarClock, CircleHelp, ClipboardList, CreditCard, Ellipsis, FileText, Filter, Info, Inbox,
  KeyRound, ListChecks, ListFilter, Lock, MapPin, MessageSquare, Mic, Moon, Plus, Repeat, Search, Send, Settings as SettingsIcon,
  SlidersHorizontal, Stethoscope, Sun, Tag as TagIcon, Trash2, User, Users, Workflow, Zap,
} from 'lucide-react';
import {
  Accordion, AppShell, Avatar, Badge, Breadcrumb, Button, Card, Chip, ChoiceCard, Content, Drawer, EmptyState, Field, Fieldset,
  FormGrid, ICDCode, IconBox, Input, Main, MenuSelect, NavGroup, NavItem, NumberStepper, Page, PageHeader, Person, Pills,
  RadioGroup, SegmentedControl, Select, SideNav, SideNavBack, SideNavHead, SideNavSearch, Spacer, Status, Swatches, Switch, Table,
  Tabs, Text, Textarea, Toolbar, Tooltip, Topbar, useTheme, useToast, type Hue, type IconType, type TableColumn,
} from '@/zapkart';
import { ProductRail } from './_shared/ProductRail';
import './Settings.css';

/* ------------------------------------------------------------------ Data */

type Rule = 'Round robin' | 'PCP team' | 'One person' | 'Ordering provider' | 'Team queue';

interface Signal {
  id: string;
  n: string;
  c: Hue;
  d: string;
  cond: number;
  f: number;
  rule: Rule;
  who: string;
  st: 'Active' | 'Paused' | 'Draft';
  flagged: number;
}

// Sample data for illustration: invented names and counts.
const SIGNALS: Signal[] = [
  { id: 's1', n: 'Overdue HbA1c', c: 'amber', d: 'Diabetes patients with no HbA1c in 6 months', cond: 5, f: 3, rule: 'Round robin', who: 'Care coordinators', st: 'Active', flagged: 38 },
  { id: 's2', n: 'BP above goal ×3', c: 'orange', d: 'Three readings above 140/90 in 90 days', cond: 4, f: 2, rule: 'PCP team', who: "Patient's PCP", st: 'Active', flagged: 21 },
  { id: 's3', n: 'Due for mammogram', c: 'pink', d: 'Women 40–74 with no screening in 2 years', cond: 3, f: 2, rule: 'One person', who: 'Nina Alvarez, RN', st: 'Active', flagged: 54 },
  { id: 's4', n: 'ER visit follow-up', c: 'ink', d: 'ER discharge in the last 7 days', cond: 2, f: 1, rule: 'Round robin', who: 'RN care managers', st: 'Active', flagged: 6 },
  { id: 's5', n: 'New lab results', c: 'blue', d: 'Abnormal results not yet reviewed', cond: 2, f: 1, rule: 'Ordering provider', who: 'Whoever ordered the lab', st: 'Active', flagged: 17 },
  { id: 's6', n: 'Missed appointment', c: 'slate', d: 'No-show without a rebooked visit', cond: 3, f: 2, rule: 'Team queue', who: 'Front desk queue', st: 'Paused', flagged: 12 },
  { id: 's7', n: 'Refill requested', c: 'lime', d: 'Pharmacy or portal refill requests', cond: 2, f: 1, rule: 'One person', who: 'Lucas Grant, PharmD', st: 'Active', flagged: 9 },
  { id: 's8', n: 'Post-discharge follow-up', c: 'violet', d: 'Inpatient discharge with the TCM window open', cond: 5, f: 3, rule: 'PCP team', who: "Patient's PCP", st: 'Active', flagged: 4 },
  { id: 's9', n: 'Prenatal visit due', c: 'cyan', d: 'Pregnant patients past their visit interval', cond: 3, f: 2, rule: 'One person', who: 'Dr. Leah Brooks', st: 'Draft', flagged: 0 },
  { id: 's10', n: 'Fall risk flagged', c: 'salmon', d: 'Age 65+ with a fall or a positive screen', cond: 4, f: 2, rule: 'Round robin', who: 'Care coordinators', st: 'Active', flagged: 11 },
  { id: 's11', n: 'Colonoscopy overdue', c: 'yellow', d: 'Adults 45–75 with no colorectal screening', cond: 5, f: 2, rule: 'PCP team', who: "Patient's PCP", st: 'Active', flagged: 47 },
  { id: 's12', n: 'Depression screen due', c: 'indigo', d: 'No PHQ-9 in the last 12 months', cond: 2, f: 1, rule: 'Round robin', who: 'Behavioral health', st: 'Paused', flagged: 29 },
];

// People get a portrait; teams and routing rules get an icon, never a face.
const RULE_ICON: Record<Exclude<Rule, 'One person'>, IconType> = {
  'Round robin': Repeat, 'PCP team': Users, 'Ordering provider': Stethoscope, 'Team queue': Inbox,
};
const STATUS_TONE = { Active: 'success', Paused: 'warning', Draft: 'neutral' } as const;

const COLORS: Hue[] = ['amber', 'orange', 'salmon', 'pink', 'violet', 'indigo', 'blue', 'ocean', 'cyan', 'emerald', 'lime', 'yellow', 'slate', 'ink'];
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

const CONDITIONS = [
  { id: 'c1', k: 'Diagnosis is any of', v: 'E11.*', s: 'Type 2 diabetes mellitus' },
  { id: 'c2', k: 'Age is between', v: '18–75', s: 'On the day of the nightly review' },
  { id: 'c3', k: 'Last HbA1c is older than', v: '180 days', s: 'Or the last result is above 8%' },
  { id: 'c4', k: 'Has an office visit within', v: '24 months', s: 'Active patients only' },
  { id: 'c5', k: 'Problem list does not include', v: 'Z51.5', s: 'Encounter for palliative care' },
];
const FILTERS = [
  { id: 'f1', k: 'Location', v: 'Northside Family Medicine' },
  { id: 'f2', k: 'Insurance', v: 'not self-pay' },
  { id: 'f3', k: 'Portal', v: 'any status' },
];
const PROMPT =
  'Flag adults aged 18 to 75 with type 2 diabetes (E11.*) whose most recent HbA1c is older than 180 days, or whose last result was above 8%. Skip patients in hospice or with a lab-only visit already booked. In the summary, quote the last HbA1c value and date, and mention any missed reminders.';

interface NavDef { id: string; label: string; icon: IconType; isNew?: boolean }
const NAV: Array<{ title: string; items: NavDef[] }> = [
  { title: 'Account', items: [{ id: 'profile', label: 'Profile', icon: User }, { id: 'notifications', label: 'Notifications', icon: Bell }, { id: 'security', label: 'Security', icon: Lock }] },
  { title: 'Clinic', items: [{ id: 'locations', label: 'Locations', icon: MapPin }, { id: 'providers', label: 'Providers', icon: Stethoscope }, { id: 'visit-types', label: 'Visit types', icon: CalendarClock }, { id: 'templates', label: 'Templates', icon: FileText }] },
  { title: 'AI copilot', items: [{ id: 'signals', label: 'Care gap signals', icon: Zap }, { id: 'scribe', label: 'Scribe', icon: Mic }, { id: 'messaging', label: 'Patient messaging', icon: MessageSquare }] },
  { title: 'Configuration', items: [{ id: 'integrations', label: 'Integrations', icon: Workflow, isNew: true }, { id: 'api', label: 'API', icon: KeyRound }, { id: 'billing', label: 'Billing', icon: CreditCard }, { id: 'audit', label: 'Audit log', icon: ListChecks }] },
];

const SORTS = ['Patients flagged', 'Name', 'Last edited'];

/* ------------------------------------------------------------- Pieces */

function Swatch({ hue, large }: { hue: Hue; large?: boolean }) {
  return <span className={large ? 'st-swatch st-swatch--lg' : 'st-swatch'} style={{ '--_sw': `var(--tag-${hue})` } as CSSProperties} aria-hidden />;
}

function RuleAvatar({ s }: { s: Signal }) {
  if (s.rule === 'One person') return <Avatar name={s.who.split(',')[0]} size="sm" />;
  return <Avatar name={s.rule} kind="team" icon={RULE_ICON[s.rule]} size="sm" outline />;
}

function TopActions() {
  const { resolved, toggle } = useTheme();
  return (
    <>
      <Tooltip label="Notifications" position="bottom">
        <Button variant="ghost" iconOnly icon={Bell} aria-label="Notifications" />
      </Tooltip>
      <Tooltip label="Theme" position="bottom">
        <Button variant="ghost" iconOnly icon={resolved === 'dark' ? Sun : Moon} aria-label="Toggle theme" onClick={toggle} />
      </Tooltip>
      <Avatar name="Hannah Lee" />
    </>
  );
}

/** Drawer body. Keyed per opening so every edit starts from the saved values. */
function SignalForm({ signal, tab, color, onColor }: { signal: Signal | null; tab: string; color: Hue; onColor: (c: Hue) => void }) {
  const { toast } = useToast();
  const [customPrompt, setCustomPrompt] = useState(true);
  const [conditions, setConditions] = useState(CONDITIONS);
  const [filters, setFilters] = useState(FILTERS);

  return (
    <>
      <div className="st-panel" role="tabpanel" aria-label="Configuration" hidden={tab !== 'config'}>
        <Fieldset title="Appearance" icon={TagIcon}>
          <Field label="Name">
            <Input defaultValue={signal?.n ?? ''} placeholder="e.g. Overdue HbA1c" />
          </Field>
          <Field label="Color" group>
            <Swatches options={COLORS.map((c) => ({ value: c, label: cap(c), hue: c }))} value={color} onChange={(v) => onColor(v as Hue)} />
          </Field>
        </Fieldset>

        <Fieldset title="Configuration" icon={SlidersHorizontal}>
          <Field label="Description">
            <Textarea rows={2} maxLength={100} defaultValue={signal?.d ?? ''} placeholder="What this signal looks for, in one sentence" />
          </Field>
          <Switch
            label="Use custom prompt"
            description="Write the instructions Copilot follows when it reviews each chart."
            checked={customPrompt}
            onChange={(e) => setCustomPrompt(e.target.checked)}
          />
          <Field
            label="Prompt"
            disabled={!customPrompt}
            hint={
              <span className="st-hint">
                <Info aria-hidden />
                Copilot never contacts patients from the prompt alone; outreach still follows the distribution rules.
              </span>
            }
          >
            <Textarea rows={6} defaultValue={PROMPT} disabled={!customPrompt} />
          </Field>
          <Accordion variant="card" icon={SettingsIcon} title="Advanced settings" bodyClassName="u-col u-gap-4">
            <FormGrid>
              <Field label="Look-back window">
                <Select options={['6 months', '12 months', '24 months']} defaultValue="12 months" />
              </Field>
              <Field label="Minimum confidence">
                <Select options={['70%', '80%', '90%']} defaultValue="80%" />
              </Field>
            </FormGrid>
            <Field label="Flag the same patient again after">
              <div className="u-row">
                <NumberStepper defaultValue={30} min={1} unitLabel="days" />
                <span className="u-sm u-muted">days</span>
              </div>
            </Field>
          </Accordion>
        </Fieldset>

        <Fieldset title="Automation rules" icon={Zap}>
          <Switch
            label="Put this signal on autopilot"
            description="Copilot sends the first outreach step during allowed hours. Steps that need a clinician stay in the worklist."
          />
          <Switch label="Tell me when more than 25 patients are flagged in a day" defaultChecked />
        </Fieldset>
      </div>

      <div className="st-panel" role="tabpanel" aria-label="Filters" hidden={tab !== 'filters'}>
        <Fieldset
          title={
            <>
              Conditions <Badge>{conditions.length} {conditions.length === 1 ? 'condition' : 'conditions'}</Badge>
            </>
          }
          icon={ClipboardList}
        >
          <p className="mn-hint u-m-0">A patient is flagged only when all conditions are true.</p>
          <div className="st-conditions">
            {conditions.map((c) => (
              <div className="mn-problem" key={c.id}>
                <IconBox icon={Filter} />
                <div className="mn-problem-name">
                  {c.k} <ICDCode>{c.v}</ICDCode>
                  <small>{c.s}</small>
                </div>
                <Button
                  variant="ghost"
                  size="xs"
                  iconOnly
                  icon={Trash2}
                  aria-label={`Remove condition: ${c.k} ${c.v}`}
                  onClick={() => setConditions((list) => list.filter((x) => x.id !== c.id))}
                />
              </div>
            ))}
          </div>
          <div>
            <Button size="sm" icon={Plus} onClick={() => toast({ title: 'Condition builder opened', tone: 'info' })}>
              Add condition
            </Button>
          </div>
        </Fieldset>
        <Fieldset
          title={
            <>
              Filters <Badge>{filters.length} {filters.length === 1 ? 'filter' : 'filters'}</Badge>
            </>
          }
          icon={Filter}
        >
          <div className="u-row u-wrap">
            {filters.map((f) => (
              <Chip key={f.id} size="sm" field={f.k} onRemove={() => setFilters((list) => list.filter((x) => x.id !== f.id))} removeLabel={`Remove filter: ${f.k}`}>
                {f.v}
              </Chip>
            ))}
            {filters.length === 0 && <span className="u-sm u-muted">No filters. Every patient who meets the conditions is flagged.</span>}
          </div>
        </Fieldset>
      </div>

      <div className="st-panel" role="tabpanel" aria-label="Distribution rules" hidden={tab !== 'dist'}>
        <Fieldset title="Who gets flagged patients" icon={Users}>
          <RadioGroup defaultValue="round" aria-label="Who gets flagged patients">
            <ChoiceCard value="round" title="Round robin" description="Spread evenly across care coordinators: Nina Alvarez, RN and Marcus Webb, MA." />
            <ChoiceCard value="pcp" title="Patient's PCP team" description="Send to the care team of the patient's primary care provider." />
            <ChoiceCard value="one" title="One person" description="Always assign to a single owner, for example a diabetes educator." />
          </RadioGroup>
        </Fieldset>
        <Field label="Daily limit per person">
          <div className="u-row">
            <NumberStepper defaultValue={15} min={1} unitLabel="patients per day" />
            <span className="u-sm u-muted">patients per day</span>
          </div>
        </Field>
      </div>
    </>
  );
}

/* ------------------------------------------------------------- Template */

export default function Settings() {
  const { toast } = useToast();
  const [section, setSection] = useState('signals');
  const [navQuery, setNavQuery] = useState('');
  const [view, setView] = useState('signals');
  const [sort, setSort] = useState(SORTS[0]);

  // Drawer
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<Signal | null>(null);
  const [session, setSession] = useState(0);
  const [tab, setTab] = useState('config');
  const [color, setColor] = useState<Hue>('amber');

  const openSignal = (s: Signal | null) => {
    setEditing(s);
    setColor(s ? s.c : 'blue');
    setTab('config');
    setSession((n) => n + 1);
    setDrawerOpen(true);
  };

  const rows = useMemo(() => {
    const list = [...SIGNALS];
    if (sort === 'Patients flagged') list.sort((a, b) => b.flagged - a.flagged);
    if (sort === 'Name') list.sort((a, b) => a.n.localeCompare(b.n));
    return list;
  }, [sort]);

  const columns: TableColumn<Signal>[] = [
    {
      key: 'n',
      header: 'Signal',
      render: (s) => (
        <span className="u-row">
          <Swatch hue={s.c} />
          <span className="u-col u-gap-0">
            <button type="button" className="st-open mn-cell-strong" onClick={(e) => { e.stopPropagation(); openSignal(s); }}>{s.n}</button>
            <span className="mn-cell-sub">{s.d}</span>
          </span>
        </span>
      ),
    },
    { key: 'cond', header: 'Conditions', render: (s) => <Badge>{s.cond} conditions</Badge> },
    {
      key: 'f',
      header: 'Filters',
      render: (s) => (
        <span className="u-row u-gap-1 u-muted">
          <ListFilter className="mn-icon--sm" aria-hidden />
          {s.f} {s.f === 1 ? 'filter' : 'filters'}
        </span>
      ),
    },
    { key: 'rule', header: 'Distribution rule', render: (s) => <Person name={s.who} label={s.rule} meta={s.who} avatar={<RuleAvatar s={s} />} /> },
    { key: 'st', header: 'Status', render: (s) => <Status tone={STATUS_TONE[s.st]}>{s.st}</Status> },
    { key: 'flagged', header: 'Flagged', numeric: true, render: (s) => (s.flagged ? s.flagged : <span className="u-faint">—</span>) },
    {
      key: 'actions',
      header: '',
      srHeader: 'Actions',
      shrink: true,
      render: (s) => (
        <Button
          variant="ghost"
          size="xs"
          iconOnly
          icon={Ellipsis}
          aria-label={`More for ${s.n}`}
          onClick={(e) => {
            e.stopPropagation();
            openSignal(s);
          }}
        />
      ),
    },
  ];

  const q = navQuery.trim().toLowerCase();
  const navGroups = NAV.map((g) => ({ ...g, items: g.items.filter((it) => !q || it.label.toLowerCase().includes(q)) })).filter((g) => g.items.length);
  const current = NAV.flatMap((g) => g.items.map((it) => ({ ...it, group: g.title }))).find((it) => it.id === section)!;

  return (
    <AppShell>
      <ProductRail active="settings" />

      <SideNav aria-label="Settings sections">
        <SideNavHead>
          <SideNavBack as={Link} to="/templates/patients">Settings</SideNavBack>
        </SideNavHead>
        <SideNavSearch placeholder="Search settings" value={navQuery} onChange={(e) => setNavQuery(e.target.value)} />
        {navGroups.map((g) => (
          <NavGroup key={g.title} title={g.title} collapsible>
            {g.items.map((it) => (
              <NavItem
                key={it.id}
                icon={it.icon}
                active={section === it.id}
                onClick={() => setSection(it.id)}
                badge={it.isNew ? <Badge tone="primary">New</Badge> : undefined}
              >
                {it.label}
              </NavItem>
            ))}
          </NavGroup>
        ))}
        {navGroups.length === 0 && <Text variant="meta" as="p" className="u-m-0">No settings match “{navQuery}”.</Text>}
        <Spacer />
        <NavItem as={Link} to="/" icon={CircleHelp} active={false}>
          Get help
        </NavItem>
      </SideNav>

      <Main>
        <Topbar title={<Breadcrumb items={[{ label: current.group }, { label: current.label }]} />} actions={<TopActions />} />

        <Content>
          {section !== 'signals' ? (
            <Page width="narrow">
              <EmptyState
                illustration="search"
                title={`${current.label} isn't part of this template`}
                text="This preview covers the care gap signals page. Every other section uses the same side nav and page layout."
                actions={<Button onClick={() => setSection('signals')}>Open care gap signals</Button>}
              />
            </Page>
          ) : (
            <Page>
              <PageHeader
                title="Care gap signals"
                description="Signals flag patients who are overdue for care. Copilot reviews each chart overnight, drafts outreach and routes the patient to the right person on the care team."
              />

              <Pills
                aria-label="Signal settings"
                value={view}
                onChange={setView}
                items={[
                  { value: 'signals', label: 'Signals', count: SIGNALS.length },
                  { value: 'outreach', label: 'Outreach rules' },
                  { value: 'quiet', label: 'Quiet hours' },
                ]}
              />

              <div className="u-mt-4">
                {view === 'signals' && (
                  <section aria-label="Signals">
                    <Toolbar className="st-toolbar">
                      <MenuSelect
                        aria-label="Sort signals"
                        options={SORTS}
                        value={sort}
                        onChange={setSort}
                        trigger={(o) => (
                          <Chip icon={ArrowUpDown} caret>
                            Sort {o?.label}
                          </Chip>
                        )}
                      />
                      <Chip icon={ListFilter} toggle>
                        Filters
                      </Chip>
                      <Spacer />
                      <Tooltip label="Search" position="bottom">
                        <Button variant="ghost" iconOnly icon={Search} aria-label="Search signals" />
                      </Tooltip>
                      <Link to="/" className="mn-btn mn-btn--secondary st-hide-sm">
                        Learn more
                        <ArrowUpRight aria-hidden />
                      </Link>
                      <Button variant="primary" icon={Plus} onClick={() => openSignal(null)}>
                        New signal
                      </Button>
                    </Toolbar>
                    <Table
                      className="st-table"
                      caption="Care gap signals"
                      columns={columns}
                      rows={rows}
                      rowKey="id"
                      onRowClick={(s) => openSignal(s)}
                    />
                    <Text variant="caption" as="p" className="u-mt-2 u-m-0">Sample data for illustration.</Text>
                  </section>
                )}

                {view === 'outreach' && (
                  <Card title="Rules for every signal" icon={Send} titleAs="h2">
                    <div className="st-card-body">
                      <Switch defaultChecked label="Limit to 2 messages per patient per week" description="Counts text, portal and email together." />
                      <Switch defaultChecked label="Write in the patient's preferred language" description="Falls back to English when no preference is recorded." />
                      <Switch defaultChecked label="Skip patients with a visit in the next 14 days" description="The visit itself usually closes the gap." />
                      <Switch label="Send messages in the PCP's name" description="Otherwise messages come from Northside Family Medicine." />
                    </div>
                  </Card>
                )}

                {view === 'quiet' && (
                  <Card
                    title="Quiet hours"
                    icon={Moon}
                    titleAs="h2"
                    footer={
                      <>
                        <Spacer />
                        <Button variant="primary" size="sm" onClick={() => toast({ title: 'Quiet hours saved' })}>
                          Save
                        </Button>
                      </>
                    }
                  >
                    <div className="st-card-body">
                      <FormGrid>
                        <Field label="Send after">
                          <Input type="time" defaultValue="08:00" />
                        </Field>
                        <Field label="Send before">
                          <Input type="time" defaultValue="20:00" />
                        </Field>
                      </FormGrid>
                      <Field label="Days" group>
                        <SegmentedControl
                          options={[
                            { value: 'weekdays', label: 'Weekdays' },
                            { value: 'every', label: 'Every day' },
                            { value: 'custom', label: 'Custom' },
                          ]}
                          defaultValue="weekdays"
                        />
                      </Field>
                      <Switch defaultChecked label="Use the patient's local time zone" />
                      <Switch defaultChecked label="Pause outreach on clinic holidays" description="Uses the holiday calendar from Locations." />
                    </div>
                  </Card>
                )}
              </div>
            </Page>
          )}
        </Content>
      </Main>

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={
          <span className="st-drawer-title">
            <Swatch hue={color} large />
            <span className="u-truncate">{editing ? `Editing – ${editing.n}` : 'New signal'}</span>
          </span>
        }
        tabs={
          <Tabs
            aria-label="Signal settings"
            value={tab}
            onChange={setTab}
            items={[
              { value: 'config', label: 'Configuration', step: 1 },
              { value: 'filters', label: 'Filters', step: 2 },
              { value: 'dist', label: 'Distribution rules', step: 3 },
            ]}
          />
        }
        footer={
          <>
            <Button
              variant="primary"
              onClick={() => {
                toast({ title: 'Signal saved', text: "Changes apply from tonight's 2:00 AM chart review." });
                setDrawerOpen(false);
              }}
            >
              Save changes
            </Button>
            <Button onClick={() => setDrawerOpen(false)}>Cancel</Button>
          </>
        }
      >
        <SignalForm key={session} signal={editing} tab={tab} color={color} onColor={setColor} />
      </Drawer>
    </AppShell>
  );
}
