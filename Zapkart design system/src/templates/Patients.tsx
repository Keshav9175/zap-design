import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import {
  ArrowUpDown, ArrowUpRight, Bell, Bookmark, BookmarkCheck, Building2, CalendarPlus, ChartColumn, ChevronRight, CircleHelp,
  Copy, Ellipsis, FlaskConical, Mail, MessageSquare, Moon, Phone, RefreshCw, Search, Send, Settings, ShieldCheck, SlidersHorizontal,
  Sparkles, Stethoscope, Sun, Users, X,
} from 'lucide-react';
import {
  AppShell, Avatar, Badge, BulkBar, Button, Chip, CommandPalette, Content, List, ListGroup, ListItem, Main, MenuSelect, MetaRow,
  PanelHead, PanelSection, Popover, Sequence, SequenceStep, Spacer, Split, Subbar, Tabs, Tag, Text, Toolbar, Tooltip, Topbar,
  useCommandPalette, useTheme, useToast, type BadgeTone, type Hue,
} from '@/zapkart';
import { ProductRail } from './_shared/ProductRail';
import './Patients.css';

/* ------------------------------------------------------------------ Data */

type Risk = 'High risk' | 'Rising risk' | 'Routine';

interface Patient {
  id: string;
  name: string;
  age: number;
  sex: 'Female' | 'Male';
  mrn: string;
  /** The signal: why this patient is on the worklist. */
  tag: string;
  hue: Hue;
  risk: Risk;
  isNew?: boolean;
  phone: string;
  insurance: string;
  summary: string;
  gap: string;
  /** Middle sentence of the step-1 text message. */
  ask: string;
  subject: string;
  portal: string;
  call: string;
  book: string;
}

const RISK_TONE: Record<Risk, BadgeTone> = { 'High risk': 'danger', 'Rising risk': 'warning', Routine: 'neutral' };
const RISK_RANK: Record<Risk, number> = { 'High risk': 0, 'Rising risk': 1, Routine: 2 };

// Sample patients for illustration only: invented names, MRNs and values.
const PATIENTS: Patient[] = [
  {
    id: 'p1', name: 'Maria Delgado', age: 54, sex: 'Female', mrn: '204-118-337', tag: 'Overdue HbA1c', hue: 'amber', risk: 'High risk', isNew: true,
    phone: '(512) 555-0147', insurance: 'BlueCross PPO',
    summary: 'Type 2 diabetes, hypertension. Last visit Jun 2 with Dr. Lee. Prefers SMS in the evening, Spanish or English.',
    gap: 'Last HbA1c was 8.4% on Jun 2, six months ago. Two reminders were sent without a reply. A lab-only visit closes this gap and counts toward the diabetes quality measure.',
    ask: "You're due for a quick A1c blood test.",
    subject: 'Your diabetes check-in is due',
    portal: "We'd like to check how you're doing and update your A1c. You can book a lab slot directly from this message.",
    call: 'Call script: confirm preferred lab location, check medication adherence (metformin 1000 mg BID), offer transport help.',
    book: "Auto-book the next open lab slot at Northside and send a confirmation by the patient's preferred channel.",
  },
  {
    id: 'p2', name: 'Robert Chen', age: 67, sex: 'Male', mrn: '204-552-019', tag: 'BP above goal ×3', hue: 'orange', risk: 'High risk', isNew: true,
    phone: '(512) 555-0163', insurance: 'Medicare Advantage',
    summary: 'Hypertension, CKD stage 3a. Last visit Nov 18 with Dr. Lee. Prefers phone calls in the morning.',
    gap: 'Three home readings above 140/90 in the last 30 days, the highest 162/96 on Dec 9. Lisinopril was raised to 20 mg in October. A nurse BP check shows whether treatment needs to change.',
    ask: 'Your recent blood pressure readings are above goal and Dr. Lee would like a quick nurse check.',
    subject: "Let's check your blood pressure",
    portal: 'Your home readings have been above 140/90. A 15-minute nurse visit helps us decide whether to adjust your medicine.',
    call: 'Call script: review home readings, confirm lisinopril 20 mg daily, ask about dizziness or swelling, offer a nurse BP visit.',
    book: 'Book the next nurse BP slot at Northside and send a reminder the day before.',
  },
  {
    id: 'p3', name: 'Aisha Rahman', age: 41, sex: 'Female', mrn: '207-003-884', tag: 'Due for mammogram', hue: 'pink', risk: 'Routine',
    phone: '(512) 555-0129', insurance: 'Aetna HMO',
    summary: 'No chronic conditions. Annual physical today with Dr. Lee. Prefers portal messages.',
    gap: 'No screening mammogram on file since turning 40. Screening every two years is recommended from age 40, and imaging can be booked without a visit.',
    ask: "You're due for a screening mammogram.",
    subject: 'Time for your screening mammogram',
    portal: 'Screening every two years helps find problems early. You can pick a time at Northside Imaging from this message.',
    call: 'Call script: explain the screening interval, answer questions about the test, offer an early-morning or Saturday slot.',
    book: 'Book the next open slot at Northside Imaging and send a confirmation by portal message.',
  },
  {
    id: 'p4', name: "James O'Neill", age: 72, sex: 'Male', mrn: '201-774-260', tag: 'ER visit · 3 days ago', hue: 'ink', risk: 'High risk', isNew: true,
    phone: '(512) 555-0195', insurance: 'Medicare',
    summary: 'BPH, hypertension, one fall in 2025. ER visit Dec 11 for urinary retention. Prefers phone calls.',
    gap: 'Seen in the ER on Dec 11 and started on tamsulosin. A follow-up within 7 days of an ER visit lowers the chance of a return visit. He reported dizziness on standing this morning.',
    ask: 'Dr. Lee would like to see you this week after your ER visit.',
    subject: 'Follow-up after your ER visit',
    portal: "We'd like to check how you're feeling since the ER and review your new medicine. Pick a visit time from this message.",
    call: 'Call script: ask about dizziness and falls, review when he takes tamsulosin, check home BP if possible, offer a visit within 48 hours.',
    book: 'Book a 20-minute follow-up with Dr. Lee and arrange transport if needed.',
  },
  {
    id: 'p5', name: 'Priya Nair', age: 35, sex: 'Female', mrn: '209-410-552', tag: 'New lab results', hue: 'blue', risk: 'Routine',
    phone: '(512) 555-0114', insurance: 'UnitedHealthcare',
    summary: 'Hypothyroidism on levothyroxine 75 mcg. Telehealth review today at 11:00 AM. Prefers SMS.',
    gap: 'Thyroid panel from Dec 11 is back and in range (TSH 2.1, down from 5.8). The result needs a clinician note and a message to the patient.',
    ask: 'Your thyroid results are ready in the patient portal.',
    subject: 'Your thyroid results are ready',
    portal: 'Your TSH is now in the normal range on the current dose. Dr. Lee has added a short note to your results.',
    call: 'Call script: only if the portal message is unread after 2 days. Confirm she has seen her results and the plan.',
    book: 'Add a 6-month thyroid recheck to her lab orders and send the booking link.',
  },
  {
    id: 'p6', name: 'Thomas Becker', age: 58, sex: 'Male', mrn: '203-887-145', tag: 'Missed appointment', hue: 'slate', risk: 'Rising risk',
    phone: '(512) 555-0136', insurance: 'Cigna PPO',
    summary: 'Hyperlipidemia on atorvastatin 40 mg, prediabetes. Missed his Dec 5 visit. Prefers email.',
    gap: 'Missed the Dec 5 annual visit and has not rebooked. His lipid panel and A1c are both due. Rebooking within 30 days keeps him on track for the prevention measures.',
    ask: 'We missed you on Dec 5 and would like to find a new time for your annual visit.',
    subject: "Let's find a new time for your annual visit",
    portal: 'Your annual visit is a good time to recheck cholesterol and blood sugar. Choose a time that works for you from this message.',
    call: 'Call script: ask what got in the way, offer evening or telehealth options, order fasting labs before the visit.',
    book: 'Book the first open annual-visit slot with Dr. Lee and add the lab orders.',
  },
  {
    id: 'p7', name: 'Grace Okafor', age: 63, sex: 'Female', mrn: '205-221-908', tag: 'Refill requested', hue: 'lime', risk: 'Routine', isNew: true,
    phone: '(512) 555-0172', insurance: 'BlueCross PPO',
    summary: 'Hypertension on lisinopril 20 mg. Last visit Sep 15 with Dr. Lee. Prefers SMS.',
    gap: 'CVS requested a 90-day lisinopril refill. Last BP was 128/78 and potassium 4.4 on Sep 15, so the refill is safe to send. A BP check is due in January.',
    ask: 'Your lisinopril refill is approved, and your next blood pressure check is due in January.',
    subject: 'Your refill and next BP check',
    portal: 'Your lisinopril refill has been sent to CVS on Burnet Road. You can book your January blood pressure check from this message.',
    call: 'Call script: confirm she picked up the refill, ask about side effects, offer a January BP visit.',
    book: 'Book a January nurse BP visit and send a reminder a week before.',
  },
  {
    id: 'p8', name: 'Daniel Kim', age: 46, sex: 'Male', mrn: '206-338-471', tag: 'Post-discharge follow-up', hue: 'violet', risk: 'Rising risk',
    phone: '(512) 555-0121', insurance: 'BlueCross PPO',
    summary: 'Type 2 diabetes, obesity. Discharged Dec 10 after pneumonia. Prefers phone calls.',
    gap: 'Discharged on Dec 10. Transitional care needs contact within 2 business days and a visit within 14 days. Contact was made on Dec 11; the visit is not booked yet.',
    ask: 'Dr. Lee would like to see you before Dec 24 to check how you are recovering.',
    subject: 'Your follow-up after the hospital',
    portal: 'A visit in the next two weeks helps make sure your recovery stays on track. Pick a time from this message.',
    call: 'Call script: check breathing and fever, review discharge medicines, confirm the antibiotic course is finished.',
    book: 'Book a transitional care visit with Dr. Lee before Dec 24.',
  },
  {
    id: 'p9', name: 'Sofia Rossi', age: 29, sex: 'Female', mrn: '208-650-233', tag: 'Prenatal visit due', hue: 'cyan', risk: 'Routine',
    phone: '(512) 555-0158', insurance: 'Aetna HMO',
    summary: 'Pregnant, 26 weeks. Visit today with Dr. Lee. Prefers portal messages.',
    gap: 'The one-hour glucose test is due between 24 and 28 weeks and is not booked yet. It can be done at the lab before her next prenatal visit.',
    ask: 'Your one-hour glucose test is due in the next two weeks.',
    subject: 'Booking your glucose test',
    portal: 'No fasting is needed. Plan for about 90 minutes at the lab. You can book a time from this message.',
    call: 'Call script: explain the test, confirm no fasting is needed, offer a lab slot before her next prenatal visit.',
    book: 'Book a lab slot at Northside before Dec 28 and send a confirmation by portal message.',
  },
  {
    id: 'p10', name: 'William Hart', age: 81, sex: 'Male', mrn: '200-145-776', tag: 'Fall risk flagged', hue: 'salmon', risk: 'High risk',
    phone: '(512) 555-0188', insurance: 'Medicare Advantage',
    summary: 'Atrial fibrillation on apixaban, new anemia. Last visit Nov 20. His daughter helps with appointments.',
    gap: 'Positive fall screen on Nov 20 while on a blood thinner. A home safety review and a balance therapy referral are recommended within 30 days.',
    ask: 'Dr. Lee recommends a home safety review to help prevent falls.',
    subject: 'Staying safe at home',
    portal: 'A short home safety visit and a few balance sessions can lower the chance of a fall. Reply to choose a time.',
    call: 'Call the patient and his daughter: ask about recent falls, review apixaban, offer a home safety visit and PT referral.',
    book: 'Book the home safety review and send the PT referral to Northside Rehab.',
  },
  {
    id: 'p11', name: 'Elena Petrova', age: 52, sex: 'Female', mrn: '204-990-312', tag: 'Colonoscopy overdue', hue: 'yellow', risk: 'Routine',
    phone: '(512) 555-0109', insurance: 'Cigna PPO',
    summary: 'No chronic conditions. Last visit Dec 1 with Dr. Lee. Prefers email.',
    gap: 'No colorectal cancer screening on file. A stool-based test can be mailed home as an alternative to colonoscopy.',
    ask: "You're due for colon cancer screening, and we can mail a test kit to your home.",
    subject: 'Colon cancer screening',
    portal: 'You can choose a colonoscopy or a simple test you do at home. Reply with your choice and we will set it up.',
    call: 'Call script: explain both options, answer questions about the prep, confirm her mailing address.',
    book: 'Mail a FIT kit or refer to Austin GI, depending on her choice.',
  },
  {
    id: 'p12', name: 'Marcus Johnson', age: 39, sex: 'Male', mrn: '207-561-089', tag: 'Depression screen due', hue: 'indigo', risk: 'Rising risk',
    phone: '(512) 555-0177', insurance: 'UnitedHealthcare',
    summary: 'Anxiety, insomnia. Last visit Dec 3 with Dr. Lee. Prefers portal messages.',
    gap: 'No PHQ-9 in the last 12 months. The screen can be completed in the portal before his January visit.',
    ask: 'Please complete a short wellbeing questionnaire before your January visit.',
    subject: 'A short questionnaire before your visit',
    portal: 'The questionnaire takes about 3 minutes. Your answers help Dr. Lee make the most of your visit.',
    call: 'Call script: only if the questionnaire is not completed in 3 days. Offer to complete it by phone.',
    book: 'Attach the PHQ-9 to his January visit and remind him 2 days before.',
  },
];

const SORTS = ['Due date', 'Risk score', 'Last visit', 'Patient name'];
const PROVIDERS = ['Dr. Hannah Lee (You)', 'Dr. Omar Haddad', 'All providers'];
const DELAYS = ['After 1 day', 'After 2 days', 'After 3 days', 'After 1 week'];

const smsFor = (p: Patient) =>
  `Hi ${p.name.split(' ')[0]}, this is Dr. Lee's office at Northside Family Medicine. ${p.ask} Reply 1 to book a visit this week, or call (512) 555-0100.`;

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

export default function Patients() {
  const { toast } = useToast();
  const palette = useCommandPalette();
  const [view, setView] = useState('outreach');
  const [sort, setSort] = useState(SORTS[0]);
  const [provider, setProvider] = useState(PROVIDERS[0]);
  const [selected, setSelected] = useState(PATIENTS[0].id);
  const [checked, setChecked] = useState<string[]>([]);
  const [saved, setSaved] = useState<string[]>([]);
  const [delays, setDelays] = useState([0, 1, 2]);

  const rows = useMemo(() => {
    const list = [...PATIENTS];
    if (sort === 'Risk score') list.sort((a, b) => RISK_RANK[a.risk] - RISK_RANK[b.risk]);
    if (sort === 'Patient name') list.sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [sort]);

  const p = PATIENTS.find((x) => x.id === selected) ?? PATIENTS[0];
  const isSaved = saved.includes(p.id);

  const startOutreach = () => toast({ title: 'Outreach started', text: `Step 1 to ${p.name} sends tonight at 6:00 PM.` });
  const dismiss = () => toast({ title: 'Care gap dismissed', text: `${p.tag} for ${p.name}.`, tone: 'info', action: 'Undo' });

  // Ctrl/⌘ + Enter starts outreach for the open patient.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        toast({ title: 'Outreach started', text: `Step 1 to ${p.name} sends tonight at 6:00 PM.` });
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [p.name, toast]);

  const choose = (id: string) => {
    setSelected(id);
    setDelays([0, 1, 2]);
  };

  const copyDetails = async () => {
    const text = `${p.name} · ${p.age} · ${p.sex} · MRN ${p.mrn}\nDr. Hannah Lee · Northside Family Medicine · ${p.phone} · ${p.insurance}`;
    try {
      await navigator.clipboard.writeText(text);
      toast({ title: 'Patient details copied', tone: 'info' });
    } catch {
      toast({ title: 'Copy blocked', text: 'Select the details and copy them manually.', tone: 'danger' });
    }
  };

  const nextDelay = (i: number) => setDelays((d) => d.map((v, k) => (k === i ? (v + 1) % DELAYS.length : v)));

  return (
    <AppShell>
      <ProductRail active="worklist" />
      <Main>
        <Topbar title="Care gap worklist" icon={Users} actions={<TopActions onSearch={palette.show} />} />

        <Subbar>
          <Tabs
            aria-label="Worklist views"
            value={view}
            onChange={setView}
            items={[
              { value: 'outreach', label: 'Needs outreach', count: 24 },
              { value: 'autopilot', label: 'On autopilot', count: 8 },
              { value: 'closed', label: 'Closed', count: 86 },
            ]}
          />
          <Spacer />
          <Popover align="end" title="How Copilot works" trigger={<Button size="sm" icon={CircleHelp}>How Copilot works</Button>}>
            <Text variant="meta" as="p" className="u-m-0">
              Every night Copilot reviews each chart against your care gap signals, flags patients who are overdue and drafts an
              outreach sequence. Nothing is sent until someone on the care team starts it.
            </Text>
          </Popover>
          <Tooltip label="Analytics" position="bottom">
            <Link to="/templates/dashboard" className="mn-btn mn-btn--ghost mn-btn--icon mn-btn--sm" aria-label="Analytics">
              <ChartColumn aria-hidden />
            </Link>
          </Tooltip>
          <Tooltip label="Worklist settings" position="bottom">
            <Link to="/templates/settings" className="mn-btn mn-btn--ghost mn-btn--icon mn-btn--sm" aria-label="Worklist settings">
              <Settings aria-hidden />
            </Link>
          </Tooltip>
        </Subbar>

        <Content>
          <Split>
            {/* List */}
            <section aria-label="Patients">
              <Toolbar>
                <MenuSelect
                  aria-label="Sort by"
                  options={SORTS}
                  value={sort}
                  onChange={setSort}
                  trigger={(o) => (
                    <Chip icon={ArrowUpDown} caret>
                      Sort by {o?.label}
                    </Chip>
                  )}
                />
                <Chip icon={SlidersHorizontal} toggle>
                  Filters
                </Chip>
                <MenuSelect
                  aria-label="Provider"
                  options={PROVIDERS}
                  value={provider}
                  onChange={setProvider}
                  trigger={(o) => (
                    <Chip icon={Stethoscope} field="Provider" caret>
                      {o?.label}
                    </Chip>
                  )}
                />
              </Toolbar>

              <BulkBar count={checked.length} noun="patients selected" onClear={() => setChecked([])}>
                <Button
                  variant="ghost"
                  size="sm"
                  icon={Send}
                  onClick={() => {
                    toast({ title: `Outreach started for ${checked.length} patients`, text: 'First steps send tonight at 6:00 PM.' });
                    setChecked([]);
                  }}
                >
                  Start outreach
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  icon={X}
                  onClick={() => {
                    toast({ title: `${checked.length} care gaps dismissed`, tone: 'info', action: 'Undo' });
                    setChecked([]);
                  }}
                >
                  Dismiss
                </Button>
              </BulkBar>

              <List aria-label="Patients" value={selected} onChange={choose} checkable checked={checked} onCheckedChange={setChecked}>
                <ListGroup title="Due this week" collapsible>
                  {rows.map((r) => (
                    <ListItem
                      key={r.id}
                      value={r.id}
                      title={r.name}
                      sub={`${r.age} · ${r.sex} · MRN ${r.mrn}`}
                      leading={<Avatar name={r.name} />}
                      dot={r.isNew}
                      meta={<Tag hue={r.hue}>{r.tag}</Tag>}
                    />
                  ))}
                </ListGroup>
              </List>
              <Text variant="caption" as="p" className="pt-note">Sample patients for illustration only.</Text>
            </section>

            {/* Detail */}
            <section aria-label="Patient detail" className="pt-detail" aria-live="polite">
              <PanelHead>
                <Avatar name={p.name} size="lg" />
                <div className="mn-person-text u-grow">
                  <div className="u-row">
                    <span className="mn-person-name">{p.name}</span>
                    <Badge tone={RISK_TONE[p.risk]}>{p.risk}</Badge>
                  </div>
                  <span className="mn-person-meta">{`${p.age} · ${p.sex} · MRN ${p.mrn}`}</span>
                </div>
                <Link to="/templates/patient-chart" className="mn-btn mn-btn--ghost mn-btn--sm">
                  <ChevronRight aria-hidden />
                  Open chart
                </Link>
                <Tooltip label={isSaved ? 'Remove bookmark' : 'Bookmark'} position="left">
                  <Button
                    variant="ghost"
                    size="sm"
                    iconOnly
                    icon={isSaved ? BookmarkCheck : Bookmark}
                    aria-label="Bookmark"
                    aria-pressed={isSaved}
                    onClick={() => setSaved((s) => (isSaved ? s.filter((x) => x !== p.id) : [...s, p.id]))}
                  />
                </Tooltip>
              </PanelHead>

              <PanelSection
                title="Patient details"
                actions={<Button variant="ghost" size="xs" iconOnly icon={Copy} aria-label="Copy patient details" onClick={copyDetails} />}
              >
                <MetaRow
                  items={[
                    { icon: Stethoscope, label: 'Dr. Hannah Lee' },
                    { icon: Building2, label: 'Northside Family Medicine' },
                    { icon: Phone, label: p.phone },
                    { icon: ShieldCheck, label: p.insurance },
                  ]}
                />
                <p className="u-muted u-sm u-mt-3 u-m-0">
                  {p.summary}{' '}
                  <Link to="/templates/patient-chart" className="mn-readmore">Read more</Link>
                </p>
              </PanelSection>

              <PanelSection title="Care gap details">
                <div className="u-row u-wrap pt-gap-tags">
                  <Tag hue={p.hue}>{p.tag}</Tag>
                  <Link to="/templates/patient-chart" className="mn-tag mn-tag--plain">
                    <FlaskConical aria-hidden />
                    <span>Sources</span>
                    <ArrowUpRight aria-hidden />
                  </Link>
                </div>
                <p className="u-sm u-m-0">{p.gap}</p>
              </PanelSection>

              <PanelSection
                title={
                  <>
                    Recommended outreach <Badge>4 steps</Badge>
                  </>
                }
                actions={
                  <Button
                    size="xs"
                    icon={RefreshCw}
                    onClick={() => toast({ title: 'Assigned by care team rotation', text: 'Nina Alvarez, RN owns this outreach.', tone: 'info' })}
                  >
                    Care team rotation
                  </Button>
                }
              >
                <Sequence key={p.id}>
                  <SequenceStep
                    icon={MessageSquare}
                    step={1}
                    title="Text message"
                    menu={<Button variant="ghost" size="xs" iconOnly icon={Ellipsis} aria-label="Step options" />}
                  >
                    <p>{p.id === 'p1' ? `Hi Maria, this is Dr. Lee's office at Northside Family Medicine. You're due for a quick A1c blood test. Reply 1 to book a lab-only visit this week, or call (512) 555-0100.` : smsFor(p)}</p>
                  </SequenceStep>
                  <SequenceStep
                    icon={Mail}
                    step={2}
                    title="Portal message"
                    when={DELAYS[delays[0]]}
                    onWhenClick={() => nextDelay(0)}
                    fields={[{ label: 'Subject:', value: p.subject }]}
                  >
                    <p>{p.portal}</p>
                  </SequenceStep>
                  <SequenceStep icon={Phone} step={3} title="Care coordinator call" when={DELAYS[delays[1]]} onWhenClick={() => nextDelay(1)}>
                    <p>{p.call}</p>
                  </SequenceStep>
                  <SequenceStep icon={CalendarPlus} step={4} title="Schedule visit" when={DELAYS[delays[2]]} onWhenClick={() => nextDelay(2)}>
                    <p>{p.book}</p>
                  </SequenceStep>
                </Sequence>
              </PanelSection>

              <div className="pt-foot">
                <Tooltip label="Regenerate">
                  <Button
                    iconOnly
                    icon={Sparkles}
                    aria-label="Regenerate with AI"
                    onClick={() => toast({ title: 'Outreach regenerated', text: `New drafts for ${p.name}.`, tone: 'ai' })}
                  />
                </Tooltip>
                <Button icon={X} onClick={dismiss}>
                  Dismiss
                </Button>
                <Button variant="primary" icon={Send} shortcut="Ctrl ↵" onClick={startOutreach}>
                  Start outreach
                </Button>
              </div>
            </section>
          </Split>
        </Content>
      </Main>

      <CommandPalette
        open={palette.open}
        onClose={palette.close}
        placeholder="Search patients"
        items={PATIENTS.map((x) => ({
          id: x.id,
          label: x.name,
          group: 'Patients',
          description: `${x.tag} · MRN ${x.mrn}`,
          keywords: x.mrn,
          leading: <Avatar name={x.name} size="xs" />,
          onSelect: () => choose(x.id),
        }))}
      />
    </AppShell>
  );
}
