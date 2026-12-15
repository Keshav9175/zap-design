import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import {
  Activity, Archive, ArrowUpDown, Bell, Check, Ellipsis, FileText, FlaskConical, Forward, ListFilter, Mail, MessageSquare, Moon,
  NotebookPen, Paperclip, Pill, Printer, RefreshCw, Reply, Search, Send, ShieldCheck, Signature, Sparkles, Sun,
  Inbox as InboxIcon,
} from 'lucide-react';
import {
  AISuggestion, AllergyChip, AppShell, Avatar, Badge, Button, Checkbox, Content, Count, Dropdown, Field, LabFlag, LabValue, List,
  ListItem, Main, Menu, MenuItem, MenuSelect, NavGroup, NavGroupTitle, NavItem, PanelHead, PanelSection, PatientBanner, RangeBar,
  SectionTitle, SideNav, SideNavHead, SideNavSearch, Spacer, Split, Table, Text, Textarea, Tooltip, Topbar, useTheme, useToast,
  type IconType, type LabFlagKind, type TableColumn,
} from '@/zapkart';
import { ProductRail } from './_shared/ProductRail';
import './Inbox.css';

/* ------------------------------------------------------------------ Data */

type Folder = 'results' | 'refills' | 'messages' | 'auth' | 'signed' | 'archived';

interface LabRow {
  t: string;
  v: number;
  u: string;
  lo: number;
  hi: number;
  /** Printed range when it is one-sided, e.g. "<200". */
  ref?: string;
  p: string;
  crit?: boolean;
}

interface Msg {
  id: string;
  f: Folder;
  n: string;
  age: number;
  sex: string;
  dob: string;
  mrn: string;
  ph: string;
  last: string;
  al: string;
  s: string;
  time: string;
  unread: boolean;
  tags: Array<[LabFlagKind, string]>;
  from: string;
  col: string;
  body: string;
  r: LabRow[];
  draft: string;
}

// Sample data for illustration: invented patients, MRNs and values.
const MSGS: Msg[] = [
  { id: 'm1', f: 'results', n: 'Robert Chen', age: 67, sex: 'Male', dob: '03/11/1959', mrn: '204-552-019', ph: '(512) 555-0163', last: 'Today, 8:30 AM', al: 'Sulfa drugs',
    s: 'Comprehensive metabolic panel', time: '7:42 AM', unread: true, tags: [['crit', 'Critical'], ['high', 'Abnormal']],
    from: 'From Quest Diagnostics · Received today, 7:42 AM · Ordered by Dr. Hannah Lee', col: 'Collected Dec 14, 6:50 AM',
    body: 'Critical potassium called in by the lab at 7:40 AM and acknowledged by RN Kelly Moss. Creatinine is up from 1.21 three months ago. Patient takes lisinopril 20 mg daily and a potassium supplement.',
    r: [ { t: 'Potassium', v: 6.1, u: 'mmol/L', lo: 3.5, hi: 5.1, p: '4.8', crit: true }, { t: 'Sodium', v: 137, u: 'mmol/L', lo: 135, hi: 145, p: '139' },
         { t: 'Creatinine', v: 1.62, u: 'mg/dL', lo: 0.7, hi: 1.3, p: '1.21' }, { t: 'eGFR', v: 44, u: 'mL/min/1.73m²', lo: 60, hi: 120, ref: '>60', p: '61' },
         { t: 'BUN', v: 31, u: 'mg/dL', lo: 7, hi: 20, p: '18' }, { t: 'Glucose', v: 182, u: 'mg/dL', lo: 70, hi: 99, p: '164' } ],
    draft: "Hi Robert, your blood test this morning showed a high potassium level (6.1) and your kidney numbers are a little lower than last time. Please stop your potassium supplement and skip tonight's lisinopril. Our nurse will call you within the hour to arrange a repeat test and an ECG today. If you notice chest pain, a racing heartbeat or new weakness, call 911. Dr. Lee" },
  { id: 'm2', f: 'results', n: 'Maria Delgado', age: 54, sex: 'Female', dob: '08/22/1972', mrn: '204-118-337', ph: '(512) 555-0147', last: 'Jun 2, 2026', al: '',
    s: 'Hemoglobin A1c', time: '7:15 AM', unread: true, tags: [['high', 'Abnormal']],
    from: 'From Northside lab · Received today, 7:15 AM · Ordered by Dr. Hannah Lee', col: 'Collected Dec 12, 9:05 AM',
    body: 'HbA1c rose from 8.4% in June. Current regimen is metformin 1000 mg twice daily. Care gap for diabetes control stays open.',
    r: [ { t: 'Hemoglobin A1c', v: 8.9, u: '%', lo: 4.0, hi: 5.6, p: '8.4' }, { t: 'Est. average glucose', v: 209, u: 'mg/dL', lo: 68, hi: 114, p: '194' },
         { t: 'Fasting glucose', v: 164, u: 'mg/dL', lo: 70, hi: 99, p: '151' } ],
    draft: 'Hi Maria, your A1c came back at 8.9%, a bit higher than in June. This is common in winter and we can work on it together. I would like to see you in the next two weeks to talk about adding a second medicine. You can book a visit from this message or call (512) 555-0100. Dr. Lee' },
  { id: 'm3', f: 'results', n: 'Aisha Rahman', age: 41, sex: 'Female', dob: '01/30/1985', mrn: '207-003-884', ph: '(512) 555-0129', last: 'Today, 9:15 AM', al: '',
    s: 'Lipid panel', time: 'Yesterday', unread: false, tags: [['high', 'Abnormal']],
    from: 'From Quest Diagnostics · Received Dec 13, 4:20 PM · Ordered by Dr. Hannah Lee', col: 'Collected Dec 13, 8:10 AM',
    body: "Fasting lipid panel ahead of today's annual physical. 10-year ASCVD risk estimated at 4.1%.",
    r: [ { t: 'Total cholesterol', v: 252, u: 'mg/dL', lo: 125, hi: 199, ref: '<200', p: '231' }, { t: 'LDL cholesterol', v: 168, u: 'mg/dL', lo: 0, hi: 99, ref: '<100', p: '149' },
         { t: 'HDL cholesterol', v: 48, u: 'mg/dL', lo: 40, hi: 90, ref: '>40', p: '51' }, { t: 'Triglycerides', v: 180, u: 'mg/dL', lo: 0, hi: 149, ref: '<150', p: '155' } ],
    draft: "Hi Aisha, your cholesterol results are in. Your LDL is 168, above the goal of under 100. We talked about diet and exercise today; let's recheck in three months and decide then whether a medicine makes sense. Dr. Lee" },
  { id: 'm4', f: 'results', n: 'William Hart', age: 81, sex: 'Male', dob: '11/02/1945', mrn: '200-145-776', ph: '(512) 555-0188', last: 'Nov 20, 2026', al: 'Penicillin',
    s: 'CBC with differential', time: 'Yesterday', unread: false, tags: [['low', 'Low']],
    from: 'From Northside lab · Received Dec 13, 11:02 AM · Ordered by Dr. Hannah Lee', col: 'Collected Dec 13, 7:45 AM',
    body: 'Microcytic anemia, new since August. Patient reports fatigue. On apixaban for atrial fibrillation.',
    r: [ { t: 'WBC', v: 6.8, u: 'K/µL', lo: 4.0, hi: 10.5, p: '7.1' }, { t: 'Hemoglobin', v: 10.9, u: 'g/dL', lo: 13.2, hi: 17.1, p: '12.8' },
         { t: 'Hematocrit', v: 33.1, u: '%', lo: 38.5, hi: 50, p: '38.9' }, { t: 'MCV', v: 76, u: 'fL', lo: 80, hi: 100, p: '84' },
         { t: 'Platelets', v: 245, u: 'K/µL', lo: 150, hi: 400, p: '262' } ],
    draft: 'Hi William, your blood count shows mild anemia, which can explain feeling tired. Because you take a blood thinner, I would like to check your iron and a stool test. Our team will call you to set up a lab visit this week. Dr. Lee' },
  { id: 'm5', f: 'results', n: 'Priya Nair', age: 35, sex: 'Female', dob: '05/17/1991', mrn: '209-410-552', ph: '(512) 555-0114', last: 'Oct 8, 2026', al: '',
    s: 'Thyroid panel', time: 'Fri', unread: false, tags: [['ok', 'Normal']],
    from: 'From Quest Diagnostics · Received Dec 11, 2:35 PM · Ordered by Dr. Hannah Lee', col: 'Collected Dec 11, 8:30 AM',
    body: 'Follow-up thyroid check on levothyroxine 75 mcg daily. Telehealth review booked for today at 11:00 AM.',
    r: [ { t: 'TSH', v: 2.1, u: 'mIU/L', lo: 0.45, hi: 4.5, p: '5.8' }, { t: 'Free T4', v: 1.2, u: 'ng/dL', lo: 0.8, hi: 1.8, p: '0.9' } ],
    draft: 'Hi Priya, good news: your thyroid levels are now in the normal range on the current dose. Keep taking levothyroxine 75 mcg each morning, and we will recheck in six months. Dr. Lee' },
  { id: 'm6', f: 'refills', n: 'Grace Okafor', age: 63, sex: 'Female', dob: '02/09/1963', mrn: '205-221-908', ph: '(512) 555-0172', last: 'Sep 15, 2026', al: '',
    s: 'Refill: lisinopril 20 mg', time: '8:05 AM', unread: true, tags: [['high', 'Due today']],
    from: 'From CVS Pharmacy #4471 · Received today, 8:05 AM', col: '',
    body: 'Lisinopril 20 mg tablet, 1 daily, #90 with 1 refill requested. Last BP 128/78 on Sep 15. Last BMP Sep 15: potassium 4.4, creatinine 0.9.',
    r: [], draft: 'Hi Grace, your lisinopril refill has been sent to CVS on Burnet Road. You are also due for a blood pressure check in January, so we will send you a booking link. Dr. Lee' },
  { id: 'm7', f: 'refills', n: 'Thomas Becker', age: 58, sex: 'Male', dob: '07/04/1968', mrn: '203-887-145', ph: '(512) 555-0136', last: 'Aug 30, 2026', al: '',
    s: 'Refill: atorvastatin 40 mg', time: 'Yesterday', unread: false, tags: [],
    from: 'From Walgreens #1189 · Received Dec 13, 5:12 PM', col: '',
    body: 'Atorvastatin 40 mg tablet, 1 at bedtime, #90 requested. Lipid panel last done Mar 2026, LDL 88.',
    r: [], draft: 'Hi Thomas, your atorvastatin refill is on its way to Walgreens. Your cholesterol is due for a recheck, so please add a lipid panel to your next lab visit. Dr. Lee' },
  { id: 'm8', f: 'messages', n: "James O'Neill", age: 72, sex: 'Male', dob: '12/01/1954', mrn: '201-774-260', ph: '(512) 555-0195', last: 'ER, Dec 11', al: 'Codeine',
    s: 'Dizzy since starting new medicine', time: '6:58 AM', unread: true, tags: [['crit', 'Urgent']],
    from: 'Portal message from the patient · Received today, 6:58 AM', col: '',
    body: '"I started the tamsulosin from the ER on Friday and I get very dizzy when I stand up. I almost fell this morning. Should I keep taking it?"',
    r: [], draft: "Hi James, thank you for letting us know. Dizziness on standing is a known side effect of tamsulosin. Please do not take tonight's dose, stand up slowly, and sit down if you feel lightheaded. Our nurse will call you this morning to check your blood pressure. If you fall or faint, call 911. Dr. Lee" },
  { id: 'm9', f: 'messages', n: 'Sofia Rossi', age: 29, sex: 'Female', dob: '04/25/1997', mrn: '208-650-233', ph: '(512) 555-0158', last: 'Nov 30, 2026', al: '',
    s: 'Question about the glucose test', time: '8:31 AM', unread: true, tags: [],
    from: 'Portal message from the patient · Received today, 8:31 AM', col: '',
    body: '"Do I need to fast before my glucose tolerance test next week? And how long will it take?"',
    r: [], draft: 'Hi Sofia, for the one-hour glucose test you do not need to fast. You will drink a sweet drink, wait one hour, then have a blood draw, so plan for about 90 minutes. See you at your visit today. Dr. Lee' },
  { id: 'm10', f: 'auth', n: 'Daniel Kim', age: 46, sex: 'Male', dob: '09/14/1980', mrn: '206-338-471', ph: '(512) 555-0121', last: 'Today, 10:00 AM', al: '',
    s: 'Prior auth: semaglutide 0.5 mg, more info requested', time: 'Fri', unread: false, tags: [['high', 'Due Dec 16']],
    from: 'From BlueCross PPO pharmacy review · Received Dec 11, 3:48 PM', col: '',
    body: 'Plan requests documentation of a 90-day metformin trial and the most recent HbA1c (7.8% on Nov 2). Response is due by Dec 16.',
    r: [], draft: 'Hi Daniel, your insurance asked for more details before approving semaglutide. We are sending them today and expect an answer within 3 business days. We will message you as soon as we hear back. Dr. Lee' },
  { id: 'm11', f: 'signed', n: 'Elena Petrova', age: 52, sex: 'Female', dob: '06/03/1974', mrn: '204-990-312', ph: '(512) 555-0109', last: 'Dec 1, 2026', al: '',
    s: 'Colonoscopy pathology', time: 'Dec 10', unread: false, tags: [['ok', 'Signed']],
    from: 'From Austin GI pathology · Signed by Dr. Hannah Lee, Dec 10', col: '',
    body: 'Two tubular adenomas under 10 mm, completely removed. Repeat colonoscopy recommended in 7 years.',
    r: [], draft: 'Hi Elena, your colonoscopy results are reassuring. The two small polyps were fully removed and were not cancer. You will be due for your next colonoscopy in 2033. Dr. Lee' },
  { id: 'm12', f: 'archived', n: 'Marcus Johnson', age: 39, sex: 'Male', dob: '10/19/1987', mrn: '207-561-089', ph: '(512) 555-0177', last: 'Dec 3, 2026', al: '',
    s: 'PHQ-9 screening results', time: 'Dec 3', unread: false, tags: [],
    from: 'From pre-visit questionnaire · Archived Dec 4', col: '',
    body: 'PHQ-9 score 11, moderate. Discussed at the visit; referred to behavioral health and follow-up booked for January.',
    r: [], draft: 'Hi Marcus, thank you for completing the questionnaire. Our behavioral health team will contact you this week to schedule your first session. Dr. Lee' },
];

const FOLDER_NAMES: Record<Folder, string> = {
  results: 'Results to review', refills: 'Refill requests', messages: 'Patient messages', auth: 'Prior auth', signed: 'Signed', archived: 'Archived',
};

const SORTS = ['Newest first', 'Critical first', 'Patient name'];
const FLAG_RANK: Record<LabFlagKind, number> = { crit: 0, high: 1, low: 1, abn: 1, ok: 2 };
const SIGNATURE = '\n\nDr. Hannah Lee, MD\nNorthside Family Medicine';

/* --------------------------------------------------------------- Helpers */

const dp = (x: number) => (String(x).split('.')[1] ?? '').length;
const rangeText = (r: LabRow) => {
  if (r.ref) return r.ref;
  const d = Math.max(dp(r.lo), dp(r.hi));
  return `${r.lo.toFixed(d)}–${r.hi.toFixed(d)}`;
};
const flagOf = (r: LabRow): LabFlagKind | undefined => (r.crit ? 'crit' : r.v > r.hi ? 'high' : r.v < r.lo ? 'low' : undefined);
const rankOf = (m: Msg) => Math.min(2, ...m.tags.map(([k]) => FLAG_RANK[k]));

const LAB_COLUMNS: TableColumn<LabRow>[] = [
  { key: 't', header: 'Test', strong: true },
  { key: 'v', header: 'Result', numeric: true, render: (r) => <LabValue value={r.v} unit={r.u} out={!!flagOf(r)} /> },
  { key: 'flag', header: 'Flag', shrink: true, render: (r) => { const f = flagOf(r); return f ? <LabFlag kind={f} /> : null; } },
  { key: 'ref', header: 'Reference range', className: 'u-muted', render: (r) => `${rangeText(r)} ${r.u}` },
  { key: 'pos', header: '', srHeader: 'Position in range', shrink: true, render: (r) => <RangeBar value={r.v} low={r.lo} high={r.hi} out={!!flagOf(r)} /> },
  { key: 'p', header: 'Previous', numeric: true, className: 'u-muted' },
];

/* -------------------------------------------------------------- Top bar */

function TopActions({ onSearch }: { onSearch: () => void }) {
  const { resolved, toggle } = useTheme();
  return (
    <>
      <Tooltip label="Search ⌘K" position="bottom">
        <Button variant="ghost" iconOnly icon={Search} aria-label="Search" onClick={onSearch} />
      </Tooltip>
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

/* ------------------------------------------------------------- Template */

export default function Inbox() {
  const { toast } = useToast();
  const navigate = useNavigate();
  const focusSearch = () => document.getElementById('ib-search')?.focus();
  const replyRef = useRef<HTMLTextAreaElement>(null);

  const [folder, setFolder] = useState<Folder>('results');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState(SORTS[0]);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [selected, setSelected] = useState(MSGS[0].id);
  const [read, setRead] = useState<string[]>([]);
  const [reply, setReply] = useState('');
  const [alsoSms, setAlsoSms] = useState(false);

  const isUnread = (m: Msg) => m.unread && !read.includes(m.id);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = MSGS.filter(
      (m) => m.f === folder && (!q || `${m.n} ${m.s} ${m.mrn}`.toLowerCase().includes(q)) && (!unreadOnly || (m.unread && !read.includes(m.id))),
    );
    if (sort === 'Critical first') list.sort((a, b) => rankOf(a) - rankOf(b));
    if (sort === 'Patient name') list.sort((a, b) => a.n.localeCompare(b.n));
    return list;
  }, [folder, query, sort, unreadOnly, read]);

  const m = MSGS.find((x) => x.id === selected) ?? MSGS[0];

  const open = (id: string) => {
    setSelected(id);
    setRead((r) => (r.includes(id) ? r : [...r, id]));
    setReply('');
  };

  const openFolder = (f: Folder) => {
    setFolder(f);
    const first = MSGS.find((x) => x.f === f);
    if (first) {
      setSelected(first.id);
      setReply('');
    }
  };

  // Ctrl/⌘ K focuses the inbox search, as in the HTML version.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        focusSearch();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const insertDraft = (text: string) => {
    setReply(text);
    replyRef.current?.focus();
  };

  const send = () => {
    if (!reply.trim()) {
      toast({ title: 'Write a message first', text: 'Or insert the Copilot draft.', tone: 'danger' });
      replyRef.current?.focus();
      return;
    }
    toast({ title: 'Reply sent', text: `Portal message sent to ${m.n}${alsoSms ? ' with an SMS alert' : ''}.` });
    setReply('');
  };

  const canSign = m.f !== 'signed' && m.f !== 'archived';

  const folderItem = (f: Folder, icon: IconType, count?: number, danger?: boolean) => (
    <NavItem icon={icon} active={folder === f} onClick={() => openFolder(f)} count={count} countTone={danger ? 'danger' : 'neutral'}>
      {FOLDER_NAMES[f]}
    </NavItem>
  );

  return (
    <AppShell>
      <ProductRail active="inbox" />

      <SideNav aria-label="Inbox folders">
        <SideNavHead>Clinical inbox</SideNavHead>
        <SideNavSearch id="ib-search" placeholder="Search inbox" value={query} onChange={(e) => setQuery(e.target.value)} />
        <NavGroup title="Needs action" aria-label="Folders">
          {folderItem('results', FlaskConical, 12, true)}
          {folderItem('refills', Pill, 5)}
          {folderItem('messages', MessageSquare, 8)}
          {folderItem('auth', ShieldCheck, 3)}
          <NavGroupTitle>Done</NavGroupTitle>
          {folderItem('signed', Signature)}
          {folderItem('archived', Archive)}
        </NavGroup>
      </SideNav>

      <Main>
        <Topbar title="Inbox" icon={InboxIcon} actions={<TopActions onSearch={() => focusSearch()} />} />

        <Content>
          <Split className="ib-split">
            {/* Message list */}
            <section aria-labelledby="ib-list-title">
              <PanelHead>
                <h2 className="mn-h5" id="ib-list-title">{FOLDER_NAMES[folder]}</h2>
                <Count>{items.length}</Count>
                <Spacer />
                <MenuSelect
                  align="end"
                  aria-label="Sort messages"
                  options={SORTS}
                  value={sort}
                  onChange={setSort}
                  trigger={() => <Button variant="ghost" size="sm" iconOnly icon={ArrowUpDown} aria-label="Sort messages" />}
                />
                <Tooltip label={unreadOnly ? 'Showing unread only' : 'Unread only'} position="left">
                  <Button
                    variant="ghost"
                    size="sm"
                    iconOnly
                    icon={ListFilter}
                    aria-label="Unread only"
                    aria-pressed={unreadOnly}
                    className={unreadOnly ? 'is-active' : undefined}
                    onClick={() => setUnreadOnly((v) => !v)}
                  />
                </Tooltip>
              </PanelHead>

              {items.length ? (
                <List className="u-mt-1" aria-label="Messages" value={selected} onChange={open}>
                  {items.map((x) => (
                    <ListItem
                      key={x.id}
                      value={x.id}
                      className={isUnread(x) ? 'is-unread' : undefined}
                      leading={<Avatar name={x.n} />}
                      title={x.n}
                      sub={x.s}
                      dot={isUnread(x) ? 'Unread' : false}
                      meta={<span className="ib-time">{x.time}</span>}
                    >
                      {x.tags.length > 0 && (
                        <div className="ib-flags">
                          {x.tags.map(([k, label]) => (
                            <LabFlag key={label} kind={k} aria-label={label} title={label}>
                              {label}
                            </LabFlag>
                          ))}
                        </div>
                      )}
                    </ListItem>
                  ))}
                </List>
              ) : (
                <Text variant="meta" as="p" className="ib-note u-mt-4">No messages match.</Text>
              )}
              <Text variant="caption" as="p" className="ib-note">Sample data for illustration.</Text>
            </section>

            {/* Reading pane */}
            <section aria-label="Message">
              <PanelHead className="ib-read-head">
                <div className="ib-read-text">
                  <h2 className="mn-h5 u-truncate">{m.s}</h2>
                  <Text variant="caption">{m.from}</Text>
                </div>
                <div className="ib-read-actions">
                  {canSign && (
                    <Button
                      size="sm"
                      icon={Signature}
                      onClick={() => toast({ title: 'Result signed', text: `${m.s} for ${m.n}.`, action: 'Undo' })}
                    >
                      Sign
                    </Button>
                  )}
                  <Tooltip label="Forward" position="bottom">
                    <Button variant="ghost" size="sm" iconOnly icon={Forward} aria-label="Forward" />
                  </Tooltip>
                  <Tooltip label="Archive" position="bottom">
                    <Button
                      variant="ghost"
                      size="sm"
                      iconOnly
                      icon={Archive}
                      aria-label="Archive"
                      onClick={() => toast({ title: 'Message archived', tone: 'info', action: 'Undo' })}
                    />
                  </Tooltip>
                  <Dropdown align="end" trigger={<Button variant="ghost" size="sm" iconOnly icon={Ellipsis} aria-label="More actions" />}>
                    <Menu aria-label="More actions">
                      <MenuItem icon={Mail} onClick={() => setRead((r) => r.filter((x) => x !== m.id))}>Mark as unread</MenuItem>
                      <MenuItem icon={FileText} onClick={() => navigate('/templates/patient-chart')}>Open chart</MenuItem>
                      <MenuItem icon={Printer} onClick={() => window.print()}>Print</MenuItem>
                    </Menu>
                  </Dropdown>
                </div>
              </PanelHead>

              <PatientBanner
                name={m.n}
                avatar={<Avatar name={m.n} size="lg" />}
                badges={m.al ? <AllergyChip detail={false}>{m.al}</AllergyChip> : undefined}
                age={m.age}
                sex={m.sex}
                dob={m.dob}
                mrn={m.mrn}
                facts={[
                  { label: 'PCP', value: 'Dr. Hannah Lee' },
                  { label: 'Phone', value: m.ph },
                  { label: 'Last visit', value: m.last },
                ]}
              />

              <PanelSection>
                <p className="ib-body">{m.body}</p>
              </PanelSection>

              {m.r.length > 0 && (
                <PanelSection
                  title={
                    <>
                      Results <Badge>{m.col}</Badge>
                    </>
                  }
                  actions={
                    <Link to="/templates/patient-chart" className="mn-btn mn-btn--ghost mn-btn--xs">
                      <Activity aria-hidden />
                      Trends
                    </Link>
                  }
                >
                  <Table columns={LAB_COLUMNS} rows={m.r} rowKey="t" caption={`${m.s} results`} stickyHeader={false} />
                </PanelSection>
              )}

              <PanelSection>
                <SectionTitle>
                  <Reply aria-hidden className="ib-section-icon" />
                  Reply to patient
                </SectionTitle>
                <AISuggestion
                  key={m.id}
                  source="Copilot drafted a reply from these results and the last visit note"
                  actions={
                    <>
                      <Button variant="ai" size="xs" icon={Check} onClick={() => insertDraft(m.draft)}>
                        Use draft
                      </Button>
                      <Button variant="ghost" size="xs" icon={RefreshCw} onClick={() => toast({ title: 'Draft regenerated', tone: 'ai' })}>
                        Regenerate
                      </Button>
                    </>
                  }
                >
                  {m.draft}
                </AISuggestion>
                <Field label="Message" className="u-mt-4">
                  <Textarea
                    ref={replyRef}
                    maxLength={1000}
                    value={reply}
                    onChange={(e) => setReply(e.target.value)}
                    placeholder="Write a portal message to the patient"
                  />
                </Field>
                <div className="ib-composer">
                  <Tooltip label="Attach">
                    <Button variant="ghost" size="sm" iconOnly icon={Paperclip} aria-label="Attach file" />
                  </Tooltip>
                  <Tooltip label="Templates">
                    <Button variant="ghost" size="sm" iconOnly icon={NotebookPen} aria-label="Insert template" />
                  </Tooltip>
                  <Tooltip label="Signature">
                    <Button
                      variant="ghost"
                      size="sm"
                      iconOnly
                      icon={Signature}
                      aria-label="Insert signature"
                      onClick={() => setReply((r) => (r.includes(SIGNATURE.trim()) ? r : `${r.trimEnd()}${SIGNATURE}`.slice(0, 1000)))}
                    />
                  </Tooltip>
                  <Tooltip label="Rewrite">
                    <Button
                      variant="ghost"
                      size="sm"
                      iconOnly
                      icon={Sparkles}
                      aria-label="Rewrite with Copilot"
                      onClick={() => toast({ title: 'Rewritten in plain language', tone: 'ai' })}
                    />
                  </Tooltip>
                  <Spacer />
                  <Checkbox className="u-sm" label="Also notify by SMS" checked={alsoSms} onChange={(e) => setAlsoSms(e.target.checked)} />
                  <Button variant="primary" size="sm" icon={Send} onClick={send}>
                    Send
                  </Button>
                </div>
              </PanelSection>
            </section>
          </Split>
        </Content>
      </Main>
    </AppShell>
  );
}
