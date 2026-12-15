import { useState } from 'react';
import {
  Bell, Building2, Calendar, CalendarClock, CircleAlert, CircleCheck, Clock, Download, Ellipsis, Info, Moon, Plus,
  Receipt, RefreshCw, Search, Send, SlidersHorizontal, Sparkles, Sun, UserPlus,
} from 'lucide-react';
import {
  Alert, AppShell, Avatar, Badge, BulkBar, Button, Card, Chip, Content, Delta, EmptyState, Health, Main, MenuSelect,
  Page, PageHeader, Pagination, Person, SearchInput, Spacer, Stat, StatRow, Table, Toolbar, Tooltip, Topbar,
  useTheme, useToast,
  type BadgeTone, type IconType, type TableColumn, type TableHeaderGroup,
} from '@/zapkart';
import { ProductRail } from './_shared/ProductRail';
import './Billing.css';

/* -------------------------------------------------------------------------- */
/* Sample data (invented)                                                     */
/* -------------------------------------------------------------------------- */

type ClaimStatus = 'Paid' | 'Pending' | 'Denied' | 'Needs info';
type EligTone = 'success' | 'warning' | 'danger';

interface Claim {
  patient: string; id: string; dos: string; payer: string; codes: string; status: ClaimStatus; reason?: string;
  elig: EligTone; eligText: string; billed: number; allowed?: number; paid?: number;
  /** Person who owns the follow-up; empty when the system posted it. */
  owner?: string; ownerText?: string; next: string;
}

const CLAIMS: Claim[] = [
  { patient: 'Maria Delgado', id: 'CLM-26-118402', dos: 'Dec 12, 2026', payer: 'BlueCross PPO', codes: '99214, 83036', status: 'Paid', elig: 'success', eligText: 'Active', billed: 245, allowed: 182.4, paid: 157.4, ownerText: 'Auto-posted', next: 'ERA posted Dec 13' },
  { patient: 'Robert Chen', id: 'CLM-26-118395', dos: 'Dec 11, 2026', payer: 'Medicare Part B', codes: '99215, 93000', status: 'Pending', elig: 'success', eligText: 'Active', billed: 386, owner: 'Nina Alvarez', next: 'In adjudication · day 6' },
  { patient: 'Aisha Rahman', id: 'CLM-26-118377', dos: 'Dec 10, 2026', payer: 'Aetna Choice POS II', codes: '77067', status: 'Denied', reason: 'CO-197 · precert absent', elig: 'warning', eligText: 'Verify', billed: 312, allowed: 0, paid: 0, owner: 'Lucas Grant', next: 'Appeal by Feb 8' },
  { patient: "James O'Neill", id: 'CLM-26-118361', dos: 'Dec 9, 2026', payer: 'Humana Gold Plus', codes: '99496', status: 'Needs info', reason: 'Discharge date missing', elig: 'success', eligText: 'Active', billed: 298, owner: 'Nina Alvarez', next: "Request from St. David's" },
  { patient: 'Priya Nair', id: 'CLM-26-118340', dos: 'Dec 9, 2026', payer: 'UnitedHealthcare', codes: '99213, 80053', status: 'Paid', elig: 'success', eligText: 'Active', billed: 214, allowed: 158.22, paid: 133.22, ownerText: 'Auto-posted', next: '$25 copay collected' },
  { patient: 'Thomas Becker', id: 'CLM-26-118322', dos: 'Dec 8, 2026', payer: 'Cigna Open Access', codes: '99214, 96127', status: 'Denied', reason: 'CO-4 · modifier 25 needed', elig: 'success', eligText: 'Active', billed: 231, allowed: 0, paid: 0, owner: 'Lucas Grant', next: 'Copilot fix ready' },
  { patient: 'Grace Okafor', id: 'CLM-26-118310', dos: 'Dec 5, 2026', payer: 'Medicare Part B', codes: 'G0439', status: 'Paid', elig: 'success', eligText: 'Active', billed: 178, allowed: 132.17, paid: 132.17, ownerText: 'Auto-posted', next: 'No patient balance' },
  { patient: 'Daniel Kim', id: 'CLM-26-118298', dos: 'Dec 5, 2026', payer: 'BlueCross PPO', codes: '99495', status: 'Pending', elig: 'warning', eligText: 'Verify', billed: 254, owner: 'Hannah Lee', next: 'Check status Dec 19' },
  { patient: 'Sofia Rossi', id: 'CLM-26-118285', dos: 'Dec 4, 2026', payer: 'Texas Medicaid', codes: '59425', status: 'Needs info', reason: 'Coverage ended Nov 30', elig: 'danger', eligText: 'Inactive', billed: 780, owner: 'Nina Alvarez', next: 'Call patient re: coverage' },
  { patient: 'William Hart', id: 'CLM-26-118270', dos: 'Dec 3, 2026', payer: 'Medicare Part B', codes: '99214, G2211', status: 'Denied', reason: 'CO-4 · modifier 25 needed', elig: 'success', eligText: 'Active', billed: 268, allowed: 0, paid: 0, owner: 'Lucas Grant', next: 'Copilot fix ready' },
];

const STATUS_TONE: Record<ClaimStatus, BadgeTone> = { Paid: 'success', Pending: 'warning', Denied: 'danger', 'Needs info': 'warning' };
const STATUS_ICON: Record<ClaimStatus, IconType> = { Paid: CircleCheck, Pending: Clock, Denied: CircleAlert, 'Needs info': Info };

const STATUS_OPTIONS = ['All', 'Paid', 'Pending', 'Denied', 'Needs info'];
const PAYER_OPTIONS = ['All payers', 'BlueCross PPO', 'Medicare Part B', 'Aetna', 'UnitedHealthcare', 'Cigna', 'Humana', 'Texas Medicaid'];
const DATE_OPTIONS = ['Last 7 days', 'Dec 1 – 14, 2026', 'Last 30 days', 'This quarter'];

const money = (n: number | undefined) =>
  n === undefined ? <span className="u-faint">—</span> : `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const HEADER_GROUPS: TableHeaderGroup[] = [
  { header: 'Claim', span: 3 },
  { header: 'Payer response', span: 2, divider: true },
  { header: 'Amounts', span: 3, divider: true, shade: true },
  { header: 'Follow-up', span: 2, divider: true },
];

/* -------------------------------------------------------------------------- */
/* Template                                                                   */
/* -------------------------------------------------------------------------- */

export default function Billing() {
  const { toast } = useToast();
  const { resolved, toggle } = useTheme();

  const [status, setStatusRaw] = useState('All');
  const [payer, setPayerRaw] = useState('All payers');
  const [dateRange, setDateRange] = useState('Dec 1 – 14, 2026');
  const [query, setQueryRaw] = useState('');
  const [selected, setSelected] = useState<string[]>([]);
  const [showFixes, setShowFixes] = useState(true);
  const [page, setPage] = useState(1);

  // Changing a filter re-renders the rows, which clears the selection (as in the HTML version).
  const setStatus = (v: string) => { setStatusRaw(v); setSelected([]); };
  const setPayer = (v: string) => { setPayerRaw(v); setSelected([]); };
  const setQuery = (v: string) => { setQueryRaw(v); setSelected([]); };

  const q = query.trim().toLowerCase();
  const rows = CLAIMS.filter((c) =>
    (status === 'All' || c.status === status) &&
    (payer === 'All payers' || c.payer.startsWith(payer.split(' ')[0])) &&
    (!q || `${c.patient} ${c.id}`.toLowerCase().includes(q)));
  const unfiltered = status === 'All' && payer === 'All payers' && !q;

  const bulk = (label: string) => {
    const n = selected.length;
    toast({ title: `${label} · ${n} claim${n === 1 ? '' : 's'}`, tone: 'success', action: 'Undo' });
    setSelected([]);
  };

  const columns: TableColumn<Claim>[] = [
    {
      key: 'patient', header: 'Patient · claim ID', sortable: true, sortValue: (c) => c.patient,
      render: (c) => <><span className="mn-cell-strong">{c.patient}</span><span className="mn-cell-sub mn-mono">{c.id}</span></>,
    },
    { key: 'dos', header: 'Date of service', sortable: true, sortValue: (c) => Date.parse(c.dos), className: 'u-num' },
    { key: 'payer', header: 'Payer · codes', render: (c) => <>{c.payer}<span className="mn-cell-sub">{c.codes}</span></> },
    {
      key: 'status', header: 'Status', divider: true,
      render: (c) => (
        <>
          <Badge tone={STATUS_TONE[c.status]} icon={STATUS_ICON[c.status]}>{c.status}</Badge>
          {c.reason && <span className="mn-cell-sub">{c.reason}</span>}
        </>
      ),
    },
    {
      key: 'elig', header: 'Eligibility',
      render: (c) => (
        <span className="claims-elig">
          <Health tone={c.elig} label={`Eligibility ${c.eligText.toLowerCase()}`} />
          <span className="u-xs u-muted">{c.eligText}</span>
        </span>
      ),
    },
    { key: 'billed', header: 'Billed', numeric: true, divider: true, shade: true, render: (c) => money(c.billed) },
    { key: 'allowed', header: 'Allowed', numeric: true, shade: true, render: (c) => money(c.allowed) },
    {
      key: 'paid', header: 'Paid', numeric: true, shade: true,
      render: (c) => (c.paid ? <span className="mn-cell-strong">{money(c.paid)}</span> : money(c.paid)),
    },
    {
      key: 'owner', header: 'Owner · next step', divider: true,
      render: (c) =>
        c.owner ? (
          <Person name={c.owner} size="sm" meta={c.next} />
        ) : (
          <><span className="u-muted">{c.ownerText}</span><span className="mn-cell-sub">{c.next}</span></>
        ),
    },
    {
      key: 'actions', header: '', srHeader: 'Actions', shrink: true,
      render: (c) =>
        c.status === 'Denied' ? (
          <Button
            size="xs"
            icon={RefreshCw}
            onClick={() => toast({ title: 'Claim resubmitted', text: `${c.id} sent to ${c.payer}.` })}
          >
            Resubmit
          </Button>
        ) : (
          <Button variant="ghost" size="xs" iconOnly icon={Ellipsis} aria-label={`More for ${c.id}`} />
        ),
    },
  ];

  return (
    <AppShell>
      <ProductRail active="billing" />
      <Main>
        <Topbar
          title="Billing"
          icon={Receipt}
          actions={
            <>
              <Tooltip label="Search ⌘K" position="bottom">
                <Button variant="ghost" iconOnly icon={Search} aria-label="Search" />
              </Tooltip>
              <Tooltip label="Notifications" position="bottom">
                <Button variant="ghost" iconOnly icon={Bell} aria-label="Notifications" />
              </Tooltip>
              <Tooltip label="Theme" position="bottom">
                <Button variant="ghost" iconOnly icon={resolved === 'dark' ? Sun : Moon} aria-label="Theme" onClick={toggle} />
              </Tooltip>
              <Avatar name="Hannah Lee" size="md" />
            </>
          }
        />

        <Content page>
          <Page width="wide">
            <PageHeader
              title="Claims"
              description="Track submissions, payer responses and denials for Northside Family Medicine. Copilot checks every claim for missing information before it goes out."
              actions={
                <>
                  <Button
                    icon={Download}
                    onClick={() => toast({ title: 'Export started', text: "248 claims · CSV. We'll email you when it's ready.", tone: 'info' })}
                  >
                    Export
                  </Button>
                  <Button variant="primary" icon={Plus}>New claim</Button>
                </>
              }
            />

            <StatRow>
              <Stat
                label="Claims submitted" icon={Send} value="1,284" unit="this month"
                delta={<Delta meaning="good">6.2%</Delta>} foot="vs November"
                spark={[1080, 1122, 1150, 1190, 1210, 1236, 1284]}
              />
              <Stat
                label="Clean claim rate" icon={CircleCheck} value="94.8" unit="%"
                delta={<Delta meaning="good">1.1 pts</Delta>} foot="Target 95%"
                spark={[92.1, 92.8, 93.0, 93.4, 93.2, 93.7, 94.8]} sparkColor="success"
              />
              <Stat
                label="Denials" icon={CircleAlert} value="37" unit="2.9%"
                delta={<Delta meaning="bad" direction="up">+4</Delta>} foot="mostly missing precert"
                spark={[28, 31, 30, 33, 29, 33, 37]} sparkColor="danger"
              />
              <Stat
                label="A/R days" icon={CalendarClock} value="31.4" unit="days"
                delta={<Delta meaning="good" direction="down">2.1 days</Delta>} foot="faster than Nov"
                spark={[36.2, 35.8, 34.9, 34.1, 33.5, 32.9, 31.4]} sparkColor="success"
              />
            </StatRow>

            {showFixes && (
              <Alert
                tone="ai"
                className="u-mt-4"
                title="Copilot can fix 3 denied claims"
                text="Two need a modifier 25 on the visit code and one needs the precertification number from the referral on file."
                actions={
                  <>
                    <Button
                      variant="ai"
                      size="sm"
                      icon={Sparkles}
                      onClick={() => toast({ title: '3 fixes ready to review', text: 'Open each claim to approve the change before resubmitting.', tone: 'ai' })}
                    >
                      Review fixes
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => setShowFixes(false)}>Not now</Button>
                  </>
                }
              />
            )}

            <Toolbar className="claims-toolbar">
              <MenuSelect
                aria-label="Status"
                options={STATUS_OPTIONS}
                value={status}
                onChange={setStatus}
                trigger={(sel) => <Chip icon={CircleCheck} field="Status" caret>{sel?.label}</Chip>}
              />
              <MenuSelect
                aria-label="Payer"
                options={PAYER_OPTIONS}
                value={payer}
                onChange={setPayer}
                trigger={(sel) => <Chip icon={Building2} field="Payer" caret>{sel?.label}</Chip>}
              />
              <MenuSelect
                aria-label="Date of service"
                options={DATE_OPTIONS}
                value={dateRange}
                onChange={setDateRange}
                trigger={(sel) => <Chip icon={Calendar} field="Date of service" caret>{sel?.label}</Chip>}
              />
              <Chip icon={SlidersHorizontal} toggle>More filters</Chip>
              <Spacer />
              <SearchInput
                wrapperClassName="claims-search"
                placeholder="Search patient or claim ID"
                aria-label="Search claims"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </Toolbar>

            <Card className="claims-card">
              <Table
                className="claims-table"
                wrap="flush"
                columns={columns}
                rows={rows}
                rowKey="id"
                headerGroups={HEADER_GROUPS}
                selectable
                selected={selected}
                onSelectedChange={setSelected}
                caption="Claims"
                empty={<EmptyState title="No claims match" text="Try another status, payer or search term." />}
                footer={
                  <div className="claims-foot">
                    <span>
                      {unfiltered ? `${(page - 1) * 10 + 1}–${page * 10} of 248` : `${rows.length} of ${rows.length}`} claims
                      <span className="claims-hide-sm"> · Sample data for illustration.</span>
                    </span>
                    {unfiltered && <Pagination page={page} onChange={setPage} pageCount={25} summary={false} />}
                  </div>
                }
              />
            </Card>
          </Page>
        </Content>
      </Main>

      <BulkBar floating className="claims-bulk" count={selected.length} onClear={() => setSelected([])}>
        <Button variant="ghost" size="sm" icon={RefreshCw} onClick={() => bulk('Resubmitted')}>Resubmit</Button>
        <Button variant="ghost" size="sm" icon={UserPlus} onClick={() => bulk('Assigned to Nina Alvarez')}>Assign</Button>
        <Button variant="ghost" size="sm" icon={Download} onClick={() => bulk('Exported')}>Export</Button>
      </BulkBar>
    </AppShell>
  );
}
