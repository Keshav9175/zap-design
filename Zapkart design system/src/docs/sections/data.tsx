import { useState } from 'react';
import {
  ArrowUpDown, ArrowUpRight, Briefcase, Building2, CircleAlert, CircleCheck, ClipboardList, Clock, Download, Ellipsis,
  FileCheck, FileText, FlaskConical, Folder, Gauge, Info, MapPin, Pill as PillIcon, Plus, RefreshCw, SlidersHorizontal,
  Stethoscope, UserPlus, Users,
} from 'lucide-react';
import {
  Avatar, AvatarCombo, AvatarStack, Badge, BulkBar, Button, Card, CardBody, CardFooter, CardGrid, CardText, CardTitle,
  Chip, ChipGroup, Code, CopyField, Count, Delta, DescriptionList, Divider, Dot, Health, Kanban, KanbanCard, KanbanColumn,
  Kbd, Keys, List, ListGroup, ListItem, MetaRow, Pagination, Person, Pills, ReadMore, ShortcutList, Stat, StatRow, Status,
  Table, Tag, Token, Tree, type Hue, type TableColumn, type TreeNode,
} from '@/zapkart';
import { DoDont, Example, Label, Note, Sub } from '../components/Example';
import type { DocGroup } from '../types';
import { DataTableSection, TableFeaturesSection, TableStatesSection, TableStylesSection } from './tables';

/* -------------------------------------------------------------------------- */
/* Badges, counts & status                                                    */
/* -------------------------------------------------------------------------- */

function BadgesSection() {
  return (
    <>
      <Example>
        <Badge>Draft</Badge>
        <Badge tone="primary">New</Badge>
        <Badge tone="success">Paid</Badge>
        <Badge tone="warning" icon={CircleAlert}>4 steps</Badge>
        <Badge tone="danger">Denied</Badge>
        <Badge tone="outline">Archived</Badge>
        <Badge tone="solid">Beta</Badge>
        <Badge tone="solid-danger">STAT</Badge>
        <Badge tone="primary" size="lg">Large</Badge>
        <Badge tone="success" round>Round</Badge>
        <Label>Counts and dots</Label>
        <Count>37</Count>
        <Count tone="primary">9+</Count>
        <Count tone="danger">3</Count>
        <Count dot aria-label="Unread" />
        <Dot />
        <Dot tone="primary" aria-label="New" />
        <Dot tone="success" aria-label="Active" />
        <Dot tone="warning" aria-label="Pending" />
        <Dot tone="danger" aria-label="Overdue" />
        <Label>Status (queue states)</Label>
        <Status>Scheduled</Status>
        <Status tone="primary">Checked in</Status>
        <Status tone="primary">Roomed</Status>
        <Status tone="warning">With provider</Status>
        <Status tone="success">Ready for checkout</Status>
        <Status tone="danger">No-show</Status>
      </Example>
      <DoDont
        do={['Keep badges to one or two words: "Denied", "Needs info".', 'Use Status for where a patient is in a queue; Badge for the state of a record.']}
        dont={['Colour a badge for emphasis. Green, amber and red only describe outcomes.', 'Use the violet `ai` tone for anything a person wrote.']}
      />
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* Signal tags                                                                */
/* -------------------------------------------------------------------------- */

const signals: Array<[Hue, string]> = [
  ['amber', 'Overdue HbA1c'],
  ['orange', 'BP above goal'],
  ['salmon', 'Fall risk flagged'],
  ['pink', 'Due for mammogram'],
  ['yellow', 'Colonoscopy overdue'],
  ['indigo', 'Depression screen due'],
  ['violet', 'Post-discharge follow-up'],
  ['blue', 'New lab results'],
  ['ocean', 'Telehealth requested'],
  ['cyan', 'Prenatal visit due'],
  ['emerald', 'Goal met'],
  ['green', 'Care plan signed'],
  ['lime', 'Enrolled in RPM'],
  ['ink', 'ER visit · 3 days ago'],
  ['slate', 'Portal message'],
  ['stone', 'Inactive'],
];

function TagsSection() {
  return (
    <>
      <Example>
        {signals.map(([hue, text]) => (
          <Tag key={hue} hue={hue}>{text}</Tag>
        ))}
        <Label>Plain tag with icon (link)</Label>
        <Tag plain icon={FlaskConical} iconEnd={ArrowUpRight} href="#lists">Sources</Tag>
      </Example>
      <Note>The hue only ever fills the 10px swatch. The label stays neutral ink, so a row of tags never turns into a rainbow.</Note>
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* Filter chips, pills, tokens                                                */
/* -------------------------------------------------------------------------- */

function ChipsDemo() {
  const [filters, setFilters] = useState([
    { field: 'Status', value: 'Denied' },
    { field: 'Payer', value: 'Aetna' },
  ]);
  return (
    <ChipGroup aria-label="Claim filters">
      <Chip icon={ArrowUpDown} caret>Sort by Date of service</Chip>
      <Chip icon={SlidersHorizontal} toggle>Filters</Chip>
      <Chip icon={Stethoscope} field="Provider" caret>Dr. Hannah Lee (You)</Chip>
      {filters.map((f) => (
        <Chip
          key={f.field}
          size="sm"
          active
          field={f.field}
          onRemove={() => setFilters((all) => all.filter((x) => x !== f))}
          removeLabel={`Remove ${f.field} filter`}
        >
          {f.value}
        </Chip>
      ))}
      <Chip size="sm" icon={Plus}>Add filter</Chip>
    </ChipGroup>
  );
}

function PillsDemo() {
  const [view, setView] = useState('mine');
  return (
    <Pills
      aria-label="Saved views"
      value={view}
      onChange={setView}
      items={[
        { value: 'mine', label: 'My patients', count: 24 },
        { value: 'gaps', label: 'Open care gaps', count: 138 },
        { value: 'discharged', label: 'Recently discharged' },
        { value: 'all', label: 'All patients' },
      ]}
    />
  );
}

function TokensDemo() {
  const [codes, setCodes] = useState(['E11.65', 'I10', 'Z79.4']);
  return (
    <>
      {codes.map((c) => (
        <Token key={c} onRemove={() => setCodes((all) => all.filter((x) => x !== c))}>{c}</Token>
      ))}
      <Token tone="primary">Selected</Token>
    </>
  );
}

function ChipsSection() {
  return (
    <>
      <Example>
        <ChipsDemo />
      </Example>
      <Sub>Pills</Sub>
      <Example>
        <PillsDemo />
      </Example>
      <Sub>Tokens</Sub>
      <Example>
        <TokensDemo />
      </Example>
      <DoDont
        do={['Show applied filters as removable chips so the current scope is always visible.', 'Lead with the field name: "Payer: Aetna".']}
        dont={['Use chips as navigation; use Pills or Tabs.', 'Mix more than one filter bar on a screen.']}
      />
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* Avatars                                                                    */
/* -------------------------------------------------------------------------- */

function AvatarsSection() {
  return (
    <>
      <Example>
        <Avatar name="Hannah Lee" size="xs" />
        <Avatar name="Sam Patel" size="sm" />
        <Avatar name="Omar Haddad" />
        <Avatar name="Julia Moreno" size="lg" />
        <Avatar name="Maria Delgado" size="xl" />
        <Avatar name="Robert Chen" size="2xl" />
        <Label>Organisations and teams: initials or an icon, never a face</Label>
        <Avatar name="Northside Family Medicine" kind="org" size="lg" />
        <Avatar name="BlueCross PPO" kind="org" />
        <Avatar name="Care coordination" kind="team" icon={Users} size="lg" />
        <Avatar name="Cardiology" kind="team" icon={Stethoscope} />
        <Label>Initials only, outline, presence, combo, stack</Label>
        <Avatar name="Grace Okafor" initialsOnly size="lg" />
        <Avatar name="Bianca Alves" outline />
        <Avatar name="Hannah Lee" size="lg" status="online" />
        <AvatarCombo org="Austin Heart Clinic" person="Teresa Condeixa" />
        <AvatarStack names={['Hannah Lee', 'Omar Haddad', 'Sam Patel', 'Nina Alvarez', 'Lucas Grant', 'Priya Nair']} size="md" max={3} />
        <Label>Person</Label>
        <Person name="Maria Delgado" meta="54 · Female · MRN 204-118-337" size="lg" />
        <Person name="Hannah Lee" label="Dr. Hannah Lee (You)" meta="Primary care · Northside" online />
      </Example>
      <Note>People get an illustrated portrait. Use initials only when a patient has not consented to imagery, and for organisations and teams.</Note>
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* Cards                                                                      */
/* -------------------------------------------------------------------------- */

function CardsSection() {
  return (
    <>
      <Example sunk col>
        <CardGrid>
          <Card interactive>
            <CardBody>
              <CardTitle>Patient asks for a one-pager</CardTitle>
              <CardText>Reply with the clinic overview PDF and offer two appointment slots for next week. Keep the tone warm and brief, and include the portal link.</CardText>
            </CardBody>
            <CardFooter>
              <Avatar name="Bianca Alves" size="sm" />
              Updated 8 seconds ago
            </CardFooter>
          </Card>
          <Card interactive>
            <CardBody>
              <CardTitle>Unsubscribe or stop</CardTitle>
              <CardText>Confirm the patient has been removed from marketing messages. Clinical reminders continue unless they opt out in the portal.</CardText>
            </CardBody>
            <CardFooter>
              <Avatar name="Julia Castro" size="sm" />
              Created 2 months ago
            </CardFooter>
          </Card>
          <Card
            title="Active medications"
            icon={PillIcon}
            actions={<Button variant="ghost" size="xs" iconOnly icon={Ellipsis} aria-label="More" />}
            footer={
              <>
                Reconciled Jun 2 by Dr. Lee
                <span className="mn-spacer" />
                <ReadMore href="#cards">View all</ReadMore>
              </>
            }
          >
            <span className="u-sm">Metformin 1000 mg · Lisinopril 20 mg · Atorvastatin 40 mg</span>
          </Card>
          <Card subtle>
            <CardBody>
              <CardTitle>Subtle card</CardTitle>
              <CardText>For grouped content inside a white panel.</CardText>
            </CardBody>
          </Card>
        </CardGrid>
      </Example>
      <DoDont
        do={['Make the whole card interactive only when it opens one thing.', 'Use the `title` / `actions` / `footer` props for dashboard panels.']}
        dont={['Nest cards inside cards; use a subtle card or a divider instead.', 'Put more than one primary button in a card.']}
      />
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* Stats & KPIs                                                               */
/* -------------------------------------------------------------------------- */

function StatsSection() {
  return (
    <>
      <Example sunk col>
        <StatRow>
          <Stat label="Patients today" icon={Users} value="24" delta={<Delta meaning="good">12%</Delta>} foot="vs last Monday" />
          <Stat label="Open care gaps" icon={ClipboardList} value="138" delta={<Delta meaning="good" direction="down">4%</Delta>} foot="fewer this week" />
          <Stat label="Avg. wait" icon={Clock} value="11" unit="min" delta={<Delta>0%</Delta>} foot="steady" />
          <Stat label="Clean claim rate" icon={Gauge} value="96.4" unit="%" spark={[91.2, 92.8, 92.1, 94.6, 94, 95.8, 95.2, 96.4]} />
        </StatRow>
      </Example>
      <Sub>Delta is named by meaning</Sub>
      <Example>
        <Delta meaning="good">12%</Delta>
        <Delta meaning="good" direction="down">8 min wait</Delta>
        <Delta meaning="bad">3 denials</Delta>
        <Delta meaning="bad" direction="up">Days in A/R +4</Delta>
        <Delta>0%</Delta>
      </Example>
      <Note>"Wait time went down" is good news, so it is green with a down arrow. Choose `meaning` from the reader's point of view and set `direction` separately.</Note>
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* Lists                                                                      */
/* -------------------------------------------------------------------------- */

const worklist: Array<{ id: string; name: string; meta: string; tag: string; hue: Hue; isNew?: boolean }> = [
  { id: 'p1', name: 'Maria Delgado', meta: '54 · Female · MRN 204-118-337', tag: 'Overdue HbA1c', hue: 'amber', isNew: true },
  { id: 'p2', name: 'Robert Chen', meta: '61 · Male · MRN 203-442-918', tag: 'BP above goal', hue: 'orange' },
  { id: 'p3', name: 'Sofia Rossi', meta: '29 · Female · MRN 208-650-233', tag: 'Prenatal visit due', hue: 'cyan', isNew: true },
  { id: 'p4', name: 'William Hart', meta: '81 · Male · MRN 200-145-776', tag: 'Fall risk flagged', hue: 'salmon' },
];

function ListDemo() {
  const [open, setOpen] = useState('p1');
  const [checked, setChecked] = useState<string[]>([]);
  return (
    <List value={open} onChange={setOpen} checkable checked={checked} onCheckedChange={setChecked} aria-label="Worklist" style={{ padding: 8 }}>
      <ListGroup title="Due this week" collapsible>
        {worklist.map((p) => (
          <ListItem
            key={p.id}
            value={p.id}
            leading={<Avatar name={p.name} />}
            title={p.name}
            dot={p.isNew}
            sub={p.meta}
            meta={<Tag hue={p.hue}>{p.tag}</Tag>}
          />
        ))}
      </ListGroup>
    </List>
  );
}

const visits = [
  { id: 'v1', time: '10:00 AM', name: 'Daniel Kim', visit: 'Post-discharge follow-up · 30 min', status: 'Roomed' },
  { id: 'v2', time: '10:30 AM', name: 'Grace Okafor', visit: 'Medication review · 20 min', status: 'Checked in' },
  { id: 'v3', time: '11:00 AM', name: 'Priya Nair', visit: 'Telehealth · lab results review · 15 min', status: 'Scheduled' },
];

function SimpleListDemo() {
  const [open, setOpen] = useState('v1');
  return (
    <List value={open} onChange={setOpen} aria-label="Today's schedule">
      {visits.map((v) => (
        <ListItem
          key={v.id}
          value={v.id}
          leading={
            <span className="u-row u-gap-3">
              <span className="u-xs u-muted u-num">{v.time}</span>
              <Avatar name={v.name} />
            </span>
          }
          title={v.name}
          sub={v.visit}
          meta={<Status tone={v.status === 'Scheduled' ? 'neutral' : 'primary'}>{v.status}</Status>}
        />
      ))}
    </List>
  );
}

function ListsSection() {
  return (
    <>
      <Example flush col>
        <ListDemo />
      </Example>
      <Sub>Simple rows (no checkbox)</Sub>
      <Example flush col style={{ padding: 8 }}>
        <SimpleListDemo />
      </Example>
      <Note>Click or press Enter to open a row; arrow keys move between rows. The group checkbox selects every row in the group and shows a dash when only some are selected.</Note>
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* Tables                                                                     */
/* -------------------------------------------------------------------------- */

interface Claim {
  id: string;
  patient: string;
  dos: string;
  payer: string;
  codes: string;
  status: 'Paid' | 'Pending' | 'Denied' | 'Needs info';
  reason?: string;
  eligibility: 'success' | 'warning' | 'danger';
  eligibilityText: string;
  billed: number;
  allowed?: number;
  paid?: number;
  owner: string;
  next: string;
}

const claims: Claim[] = [
  { id: 'CLM-26-118310', patient: 'Grace Okafor', dos: '2026-12-05', payer: 'Medicare Part B', codes: 'G0439', status: 'Paid', eligibility: 'success', eligibilityText: 'Active', billed: 178, allowed: 132.17, paid: 132.17, owner: 'Hannah Lee', next: 'No patient balance' },
  { id: 'CLM-26-118298', patient: 'Daniel Kim', dos: '2026-12-05', payer: 'BlueCross PPO', codes: '99495', status: 'Pending', eligibility: 'warning', eligibilityText: 'Verify', billed: 254, owner: 'Hannah Lee', next: 'Check status Dec 19' },
  { id: 'CLM-26-118285', patient: 'Sofia Rossi', dos: '2026-12-04', payer: 'Texas Medicaid', codes: '59425', status: 'Needs info', reason: 'Coverage ended Nov 30', eligibility: 'danger', eligibilityText: 'Inactive', billed: 780, owner: 'Nina Alvarez', next: 'Call patient re: coverage' },
  { id: 'CLM-26-118270', patient: 'William Hart', dos: '2026-12-03', payer: 'Medicare Part B', codes: '99214, G2211', status: 'Denied', reason: 'CO-4 · modifier 25 needed', eligibility: 'success', eligibilityText: 'Active', billed: 268, allowed: 0, paid: 0, owner: 'Lucas Grant', next: 'Fix ready to review' },
];

const statusTone = { Paid: 'success', Pending: 'warning', Denied: 'danger', 'Needs info': 'warning' } as const;
const statusIcon = { Paid: CircleCheck, Pending: Clock, Denied: CircleAlert, 'Needs info': Info };
const money = (n?: number) =>
  n === undefined ? <span className="u-faint">—</span> : `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const date = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

const claimColumns: TableColumn<Claim>[] = [
  {
    key: 'patient',
    header: 'Patient · claim ID',
    sortable: true,
    render: (c) => (
      <>
        <span className="mn-cell-strong">{c.patient}</span>
        <span className="mn-cell-sub mn-mono">{c.id}</span>
      </>
    ),
  },
  { key: 'dos', header: 'Date of service', sortable: true, render: (c) => <span className="u-num">{date(c.dos)}</span> },
  { key: 'payer', header: 'Payer · codes', render: (c) => <>{c.payer}<span className="mn-cell-sub">{c.codes}</span></> },
  {
    key: 'status',
    header: 'Status',
    divider: true,
    render: (c) => (
      <>
        <Badge tone={statusTone[c.status]} icon={statusIcon[c.status]}>{c.status}</Badge>
        {c.reason && <span className="mn-cell-sub">{c.reason}</span>}
      </>
    ),
  },
  {
    key: 'eligibility',
    header: 'Eligibility',
    render: (c) => (
      <span className="u-row">
        <Health tone={c.eligibility} label={`Eligibility ${c.eligibilityText.toLowerCase()}`} />
        <span className="u-xs u-muted">{c.eligibilityText}</span>
      </span>
    ),
  },
  { key: 'billed', header: 'Billed', numeric: true, sortable: true, shade: true, divider: true, render: (c) => money(c.billed) },
  { key: 'allowed', header: 'Allowed', numeric: true, shade: true, render: (c) => money(c.allowed) },
  { key: 'paid', header: 'Paid', numeric: true, shade: true, render: (c) => <span className={c.paid ? 'mn-cell-strong' : undefined}>{money(c.paid)}</span> },
  { key: 'owner', header: 'Owner · next step', divider: true, render: (c) => <Person name={c.owner} meta={c.next} size="sm" /> },
];

function ClaimsTableDemo() {
  const [selected, setSelected] = useState<string[]>(['CLM-26-118270']);
  return (
    <>
      <Table
        columns={claimColumns}
        rows={claims}
        rowKey="id"
        caption="Claims, December 1 to 14"
        selectable
        selected={selected}
        onSelectedChange={setSelected}
        defaultSort={{ key: 'dos', direction: 'desc' }}
        headerGroups={[
          { header: 'Claim', span: 3 },
          { header: 'Payer response', span: 2, divider: true },
          { header: 'Amounts', span: 3, divider: true, shade: true },
          { header: 'Follow-up', span: 1, divider: true },
        ]}
        footer={
          <>
            <span>{claims.length} claims</span>
            <Pagination total={claims.length} pageSize={10} />
          </>
        }
      />
      <BulkBar count={selected.length} onClear={() => setSelected([])} style={{ alignSelf: 'center' }}>
        <Button variant="ghost" size="sm" icon={RefreshCw}>Resubmit</Button>
        <Button variant="ghost" size="sm" icon={UserPlus}>Assign</Button>
        <Button variant="ghost" size="sm" icon={Download}>Export</Button>
      </BulkBar>
    </>
  );
}

interface LabRow {
  test: string;
  panel: string;
  value: number;
  unit: string;
  range: string;
  flag?: 'high' | 'low';
  previous: number;
}

const labs: LabRow[] = [
  { test: 'Glucose', panel: 'Chemistry', value: 162, unit: 'mg/dL', range: '70–99', flag: 'high', previous: 171 },
  { test: 'Creatinine', panel: 'Chemistry', value: 0.9, unit: 'mg/dL', range: '0.6–1.1', previous: 0.8 },
  { test: 'Potassium', panel: 'Chemistry', value: 4.2, unit: 'mmol/L', range: '3.5–5.1', previous: 4.4 },
  { test: 'HbA1c', panel: 'Diabetes', value: 7.8, unit: '%', range: '4.0–5.6', flag: 'high', previous: 8.4 },
  { test: 'LDL cholesterol', panel: 'Lipids', value: 64, unit: 'mg/dL', range: '< 100', flag: 'low', previous: 92 },
];

const labColumns: TableColumn<LabRow>[] = [
  { key: 'test', header: 'Test', strong: true },
  { key: 'value', header: 'Result', numeric: true, render: (r) => <>{r.value} <span className="u-faint u-xs">{r.unit}</span></> },
  {
    key: 'flag',
    header: '',
    srHeader: 'Flag',
    shrink: true,
    render: (r) => (r.flag ? <span className={`mn-flag mn-flag--${r.flag}`}>{r.flag === 'high' ? 'H' : 'L'}</span> : null),
  },
  { key: 'range', header: 'Reference range', render: (r) => <span className="u-muted">{r.range} {r.unit}</span> },
  { key: 'previous', header: 'Previous', numeric: true, render: (r) => <span className="u-muted">{r.previous}</span> },
];

function TablesSection() {
  return (
    <>
      <Example sunk col>
        <ClaimsTableDemo />
      </Example>
      <Sub>Group rows, compact density</Sub>
      <Example sunk col>
        <Table columns={labColumns} rows={labs} rowKey="test" groupBy={(r) => r.panel} density="compact" caption="Results, collected Dec 12" />
      </Example>
      <Sub>Striped, comfortable, no sticky header</Sub>
      <Example sunk col>
        <Table
          columns={[
            { key: 'payer', header: 'Payer', strong: true },
            { key: 'claims', header: 'Claims', numeric: true, sortable: true },
            { key: 'days', header: 'Avg. days to pay', numeric: true, sortable: true },
          ]}
          rows={[
            { payer: 'BlueCross PPO', claims: 412, days: 14 },
            { payer: 'Medicare Part B', claims: 386, days: 12 },
            { payer: 'Aetna', claims: 201, days: 19 },
            { payer: 'Texas Medicaid', claims: 164, days: 27 },
          ]}
          rowKey="payer"
          striped
          density="comfortable"
          stickyHeader={false}
        />
      </Example>
      <DoDont
        do={['Right-align every number you compare down a column (`numeric`).', 'Shade the one column people compare most.', 'Put the row name first and make it the strongest text.']}
        dont={['Colour whole rows by status; a badge in a status column is enough.', 'Hide sort state: the active column shows a direction arrow.']}
      />
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* Detail lists & meta rows                                                   */
/* -------------------------------------------------------------------------- */

function DetailsSection() {
  return (
    <Example col>
      <MetaRow
        items={[
          { icon: Building2, label: 'Austin Heart Clinic' },
          { icon: Briefcase, label: 'Cardiology referral partner' },
          { icon: MapPin, label: 'Austin, TX' },
          { icon: Users, label: '12 providers' },
        ]}
      />
      <DescriptionList
        items={[
          { term: 'Primary care', detail: 'Dr. Hannah Lee' },
          { term: 'Insurance', detail: 'BlueCross PPO · Member W2049-118' },
          { term: 'Preferred pharmacy', detail: 'Walgreens #04821, S Lamar Blvd' },
          { term: 'Emergency contact', detail: 'Luis Delgado (spouse) · (512) 555-0182' },
        ]}
      />
      <DescriptionList
        layout="stack"
        items={[
          { term: 'Last visit', detail: 'Jun 2, 2026' },
          { term: 'Next visit', detail: 'Dec 18, 2026' },
          { term: 'Code status', detail: 'Full code' },
          { term: 'Language', detail: 'Spanish, English' },
        ]}
      />
    </Example>
  );
}

/* -------------------------------------------------------------------------- */
/* Tree                                                                       */
/* -------------------------------------------------------------------------- */

const documents: TreeNode[] = [
  {
    id: 'docs',
    label: 'Documents',
    icon: Folder,
    children: [
      {
        id: 'referrals',
        label: 'Referrals',
        icon: Folder,
        children: [
          { id: 'ref-cardio', label: 'Cardiology – Dec 2026', icon: FileText },
          { id: 'ref-endo', label: 'Endocrinology – Aug 2026', icon: FileText },
        ],
      },
      { id: 'imaging', label: 'Imaging', icon: Folder, children: [{ id: 'cxr', label: 'Chest X-ray', icon: FileText }] },
      { id: 'consent', label: 'Consent – HIPAA', icon: FileCheck },
    ],
  },
];

function TreeDemo() {
  const [doc, setDoc] = useState('ref-cardio');
  return (
    <div className="u-row-top u-gap-6 u-wrap">
      <Tree items={documents} value={doc} onChange={(id) => setDoc(id)} defaultExpanded={['docs', 'referrals']} style={{ minWidth: 260 }} aria-label="Documents" />
      <span className="u-sm u-muted">Open: {doc}</span>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Kanban                                                                     */
/* -------------------------------------------------------------------------- */

function KanbanSection() {
  return (
    <Example col>
      <Kanban>
        <KanbanColumn title="Prior auth requested" count={3}>
          <KanbanCard title="MRI lumbar spine" sub="Thomas Becker · Aetna" footer={<Tag hue="amber">Due in 2 days</Tag>} />
          <KanbanCard title="Ozempic 0.5 mg" sub="Maria Delgado · BlueCross" footer={<Tag hue="blue">Docs attached</Tag>} />
        </KanbanColumn>
        <KanbanColumn title="Pending payer" count={2}>
          <KanbanCard
            title="Sleep study"
            sub="William Hart · Medicare"
            footer={
              <>
                <Tag hue="slate">Submitted Dec 9</Tag>
                <Avatar name="Sam Patel" size="xs" />
              </>
            }
          />
        </KanbanColumn>
        <KanbanColumn title="Approved" count={5}>
          <KanbanCard title="Cardiac stress test" sub="Robert Chen · UnitedHealthcare" footer={<Tag hue="emerald">Approved · 90 days</Tag>} />
        </KanbanColumn>
      </Kanban>
    </Example>
  );
}

/* -------------------------------------------------------------------------- */
/* Keyboard keys, code, copy field                                            */
/* -------------------------------------------------------------------------- */

function MiscSection() {
  return (
    <>
      <Example>
        <Kbd>Esc</Kbd>
        <Keys keys={['Ctrl', 'K']} />
        <Code>--primary</Code>
        <CopyField value="https://portal.northside.care/r/8KQ2" label="Copy link" style={{ width: 320 }} />
        <Label>Read more, health, divider</Label>
        <ReadMore href="#misc">View all results</ReadMore>
        <ReadMore onClick={() => undefined}>Read more</ReadMore>
        <Health label="Eligibility active" />
        <Health tone="warning" label="Eligibility needs verification" />
        <Health tone="danger" label="Eligibility inactive" />
        <span className="u-row">
          Left
          <Divider vertical />
          Right
        </span>
      </Example>
      <Example col>
        <ShortcutList
          style={{ maxWidth: 420 }}
          items={[
            { label: 'Search everything', keys: ['Ctrl', 'K'] },
            { label: 'Sign note', keys: ['Ctrl', '↵'] },
            { label: 'Next patient', keys: ['J'] },
            { label: 'Close panel', keys: ['Esc'] },
          ]}
        />
        <Divider />
        <span className="u-sm u-muted">A horizontal divider sits between blocks with 16px above and below.</span>
      </Example>
    </>
  );
}

/* -------------------------------------------------------------------------- */

const group: DocGroup = {
  title: 'Data display',
  sections: [
    {
      id: 'badges',
      title: 'Badges, counts & status',
      lead: 'Badges label the state of a record, counts sit next to a label, and Status shows where a patient is in a queue. Neutral is the default; green, amber and red only describe outcomes.',
      Render: BadgesSection,
    },
    {
      id: 'tags',
      title: 'Signal tags',
      lead: 'A rounded colour square plus a short label. Use one tag per row to say why the item needs attention. Pick a hue per signal type and keep it stable across the product.',
      Render: TagsSection,
    },
    {
      id: 'chips',
      title: 'Filter chips, pills & tokens',
      lead: 'Chips scope a list: open a menu, toggle a filter, or clear an applied one. Pills switch between saved views. Tokens are values inside an input.',
      Render: ChipsSection,
    },
    {
      id: 'avatars',
      title: 'Avatars',
      lead: 'People get illustrated portraits; organisations and teams get initials or an icon on a square tile. Use Person when the name should sit next to the face.',
      Render: AvatarsSection,
    },
    {
      id: 'cards',
      title: 'Cards',
      lead: 'One unit of content on a white surface. Compose the parts, or pass title, actions and footer for dashboard panels. Interactive cards lift on hover and open one thing.',
      Render: CardsSection,
    },
    {
      id: 'stats',
      title: 'Stats & KPIs',
      lead: 'A label, one big number and a comparison. Deltas are coloured by what the change means for the reader, not by which way the number moved. Sparklines are neutral.',
      Render: StatsSection,
    },
    {
      id: 'lists',
      title: 'Lists',
      lead: 'Entity rows: checkbox, avatar or logo, two lines of text and one signal on the right. Group with a soft header row and a count. Use a table instead when people compare values across rows.',
      Render: ListsSection,
    },
    {
      id: 'tables',
      title: 'Tables',
      lead: 'Typed columns with sticky headers, hairline rows and right-aligned numbers. Grouped headers with dividers and a shaded column handle wide tables; group rows split long ones.',
      Render: TablesSection,
    },
    {
      id: 'table-styles',
      title: 'Table styles',
      lead: 'Standard, minimal, bordered, soft rows and striped, each in three densities. One table component; the variant only changes the frame and the row rhythm.',
      Render: TableStylesSection,
    },
    {
      id: 'table-features',
      title: 'Table features',
      lead: 'Sorting, selection with select-all, expandable detail rows, rich cells and row click. Each feature is one prop.',
      Render: TableFeaturesSection,
    },
    {
      id: 'table-states',
      title: 'Table states',
      lead: 'Skeleton rows on first load, a refresh bar when data is already showing, and full-width empty and error rows that say what to do next.',
      Render: TableStatesSection,
    },
    {
      id: 'data-table',
      title: 'Data table',
      lead: 'The complete composition: search, filter chips, density, column manager, selection with a bulk bar, match count and pagination.',
      Render: DataTableSection,
    },
    {
      id: 'details',
      title: 'Detail lists & meta rows',
      lead: 'Key–value facts for a record. Inline for a side panel, stacked for a summary strip. Meta rows put a few icon-led facts under a title.',
      Render: DetailsSection,
    },
    {
      id: 'tree',
      title: 'Tree view',
      lead: 'Folders and files that expand in place. Keep it to three levels; deeper hierarchies need search.',
      Render: () => (
        <Example>
          <TreeDemo />
        </Example>
      ),
    },
    {
      id: 'kanban',
      title: 'Kanban board',
      lead: 'Work grouped by stage, read left to right. Each card names the item, the person and one signal.',
      Render: KanbanSection,
    },
    {
      id: 'misc',
      title: 'Keys, code, copy field & more',
      lead: 'Small display helpers: keyboard keys, inline code, a copyable value, read-more links, health bars and dividers.',
      Render: MiscSection,
    },
  ],
};
export default group;
