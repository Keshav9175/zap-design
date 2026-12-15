import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { Link } from 'react-router';
import {
  Activity, ChevronRight, Clock, Droplet, Ellipsis, FileCheck, FileText, Gauge, HeartPulse, MapPin, Mic, MicOff, Moon, Pause,
  Play, Scale, Signature, Sparkles, Stethoscope, Sun, Thermometer, User,
} from 'lucide-react';
import {
  AISuggestion, AllergyChip, AppShell, Avatar, Badge, Button, Card, CardActions, CardBody, CardHeader, CardTitle, Checkbox,
  Content, DescriptionList, ICDCode, IconBox, Main, MetaRow, Modal, NoteSection, NoteText, PainScale, PanelSection, Person,
  Problem, Progress, SegmentedControl, SignaturePad, SoapNote, Spacer, Status, Text, Tooltip, Topbar, Transcript,
  TranscriptLine, Vitals, VitalTile, useTheme, useToast, type BadgeTone, type IconType, type LabFlagKind,
} from '@/zapkart';
import { ProductRail } from './_shared/ProductRail';
import './VisitNote.css';

const T = (id: string) => `/templates/${id}`;

/* ------------------------------------------------------------------ data */

const VITALS: { label: string; icon: IconType; value: string; unit: string; flag?: LabFlagKind }[] = [
  { label: 'BP', icon: HeartPulse, value: '148/92', unit: 'mmHg', flag: 'high' },
  { label: 'Heart rate', icon: Activity, value: '78', unit: 'bpm' },
  { label: 'Temp', icon: Thermometer, value: '98.4', unit: '°F' },
  { label: 'SpO₂', icon: Droplet, value: '98', unit: '%' },
  { label: 'Weight', icon: Scale, value: '182', unit: 'lb' },
  { label: 'BMI', icon: Gauge, value: '31.2', unit: 'kg/m²' },
];

interface Dx {
  code: string;
  name: string;
  detail: string;
  status: string;
  tone: BadgeTone;
}

const DX: Dx[] = [
  { code: 'E11.65', name: 'Type 2 diabetes mellitus with hyperglycemia', detail: 'HbA1c 8.1%, improving from 8.4% but above the 7% goal.', status: 'Above goal', tone: 'warning' },
  { code: 'E11.42', name: 'Type 2 diabetes mellitus with diabetic polyneuropathy', detail: 'New. Night-time burning plus reduced monofilament and vibration sense.', status: 'New', tone: 'primary' },
  { code: 'I10', name: 'Essential (primary) hypertension', detail: 'Above goal at 3 of the last 4 readings on lisinopril 20 mg.', status: 'Above goal', tone: 'warning' },
  { code: 'E78.5', name: 'Hyperlipidemia, unspecified', detail: 'LDL 134 mg/dL on atorvastatin 40 mg.', status: 'Not at goal', tone: 'neutral' },
];

const SUGGESTED_DX: Dx = {
  code: 'E11.29',
  name: 'Type 2 diabetes mellitus with other diabetic kidney complication',
  detail: 'Persistent albuminuria, UACR 31 → 42 mg/g. eGFR 76.',
  status: 'New',
  tone: 'primary',
};

const TRANSCRIPT = [
  { time: '03:58', speaker: 'Dr. Lee', text: 'How have the evening doses been going since we talked in June?' },
  { time: '04:06', speaker: 'Maria', text: 'Better. I miss maybe one a week, usually when I work late.' },
  { time: '04:12', speaker: 'Maria', text: 'I walk twenty minutes three times a week since October, and I stopped buying soda.' },
  { time: '07:35', speaker: 'Maria', text: 'My feet burn at night, like pins and needles. Maybe a three out of ten.' },
  { time: '11:40', speaker: 'Maria', text: 'Can I get the foot care sheet in Spanish? Texts in the evening work best for me.' },
  { time: '12:44', speaker: 'Dr. Lee', text: "Let's raise the lisinopril and recheck your kidney labs in two weeks.", live: true },
];

interface Code {
  code: string;
  name: string;
  confidence: number;
}

const CPT: Code[] = [
  { code: '99214', name: 'Office visit, established, moderate complexity', confidence: 93 },
  { code: 'G2211', name: 'Visit complexity add-on, ongoing care', confidence: 78 },
  { code: '2028F', name: 'Foot exam performed', confidence: 86 },
];

const ICD: Code[] = [
  { code: 'E11.65', name: 'Type 2 diabetes with hyperglycemia', confidence: 97 },
  { code: 'E11.42', name: 'Type 2 diabetes with polyneuropathy', confidence: 89 },
  { code: 'I10', name: 'Essential (primary) hypertension', confidence: 95 },
  { code: 'E78.5', name: 'Hyperlipidemia, unspecified', confidence: 91 },
];

const ORDERS = [
  { name: 'Empagliflozin 10 mg tablet, #90', detail: 'e-Prescribe to CVS Pharmacy #4471', on: true },
  { name: 'Lisinopril 40 mg tablet, #90', detail: 'Replaces 20 mg · e-prescribe', on: true },
  { name: 'Atorvastatin 80 mg tablet, #90', detail: 'Replaces 40 mg · e-prescribe', on: true },
  { name: 'Basic metabolic panel in 2 weeks', detail: 'CPT 80048 · Quest Diagnostics', on: true },
  { name: 'Iron panel, ferritin, vitamin B12', detail: 'CPT 83540, 82728, 82607 · with next draw', on: false },
  { name: 'Podiatry referral', detail: 'Capital Foot & Ankle · routine', on: true },
];

const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

/** Add an accepted suggestion to an editable note block as a new paragraph. */
function appendParagraph(ref: RefObject<HTMLDivElement | null>, text: string) {
  const el = ref.current;
  if (!el || !text) return;
  const p = document.createElement('p');
  p.textContent = text;
  el.appendChild(p);
}

/* ------------------------------------------------------------- template */

function CodeRow({ c, checked, onToggle }: { c: Code; checked: boolean; onToggle: () => void }) {
  return (
    <label className="vn-code-row u-sm">
      <Checkbox checked={checked} onChange={onToggle} aria-label={`Use ${c.code}`} />
      <ICDCode>{c.code}</ICDCode>
      <span className="u-truncate" title={c.name}>
        {c.name}
      </span>
      <span className="vn-code-conf">
        <Progress value={c.confidence} tone="ai" size="sm" label={`${c.code} confidence`} />
        <Text variant="caption" className="u-num">
          {c.confidence}%
        </Text>
      </span>
    </label>
  );
}

export default function VisitNote() {
  const { toast } = useToast();
  const { resolved, toggle } = useTheme();

  const [format, setFormat] = useState('soap');
  const [signed, setSigned] = useState(false);
  const [dx, setDx] = useState<Dx[]>(DX);
  const [codes, setCodes] = useState(() => new Set([...CPT, ...ICD].filter((c) => c.confidence >= 85).map((c) => c.code)));
  const [orders, setOrders] = useState(() => ORDERS.map((o) => o.on));

  // Recording
  const [secs, setSecs] = useState(12 * 60 + 48);
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(false);
  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => setSecs((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [paused]);

  // Sign dialog
  const [signOpen, setSignOpen] = useState(false);
  const [attested, setAttested] = useState(false);

  const subjective = useRef<HTMLDivElement>(null);
  const plan = useRef<HTMLDivElement>(null);

  const dismissed = () =>
    toast({ title: 'Suggestion dismissed', text: 'Copilot will not suggest this again for this visit.', tone: 'info' });

  const toggleCode = (code: string) =>
    setCodes((prev) => {
      const next = new Set(prev);
      if (next.has(code)) next.delete(code);
      else next.add(code);
      return next;
    });

  const orderCount = orders.filter(Boolean).length;
  const visitCodes = CPT.filter((c) => codes.has(c.code)).map((c) => c.code);
  const diagnoses = [...ICD.filter((c) => codes.has(c.code)).map((c) => c.code), ...dx.filter((d) => !DX.includes(d)).map((d) => d.code)];

  const sign = () => {
    setSignOpen(false);
    setSigned(true);
    toast({ title: 'Note signed', text: `Locked at 9:52 AM and sent to billing with ${visitCodes[0] ?? '99214'}.` });
  };

  const codeList = (list: string[]) => (
    <span className="u-row u-wrap u-gap-1">
      {list.length ? list.map((c) => <ICDCode key={c}>{c}</ICDCode>) : <span className="u-faint">None selected</span>}
    </span>
  );

  const sections: Record<'S' | 'O' | 'A' | 'P', ReactNode> = {
    S: (
      <NoteSection key="S" letter="S">
        <NoteText ref={subjective} label="Subjective" editable={!signed}>
          <p>
            <b>Chief complaint:</b> diabetes and blood pressure follow-up; tingling in both feet.
          </p>
          <p>
            Maria is a 54-year-old woman with type 2 diabetes, hypertension and hyperlipidemia seen for 6-month follow-up. She has
            taken metformin regularly since September and misses an evening dose about once a week. Fasting home glucose 140–190
            mg/dL, with no readings under 70 since glipizide was stopped in June. Home BP mostly in the 140s/90s.
          </p>
          <p>
            For 2 months she has had burning and tingling in both feet, worse at night. Denies foot wounds, chest pain, shortness
            of breath, vision changes, polyuria or polydipsia.
          </p>
        </NoteText>
        <PainScale className="vn-pain" label="Pain today" hint="Bilateral feet · burning" defaultValue={3} disabled={signed} />
        <AISuggestion
          source="From transcript · 04:12"
          editable
          onAccept={(text) => {
            appendParagraph(subjective, text);
            toast({ title: 'Added to Subjective', text: 'Activity and diet details from the transcript.', tone: 'ai' });
          }}
          onDismiss={dismissed}
        >
          Walks 20 minutes three times a week since October and has stopped buying soda.
        </AISuggestion>
      </NoteSection>
    ),
    O: (
      <NoteSection key="O" letter="O">
        <Vitals compact className="vn-vitals">
          {VITALS.map((v) => (
            <VitalTile key={v.label} label={v.label} icon={v.icon} value={v.value} unit={v.unit} flag={v.flag} />
          ))}
        </Vitals>
        <NoteText label="Objective" editable={!signed}>
          <p>
            <b>General:</b> well-appearing, no distress. <b>Heart:</b> regular rate and rhythm, no murmurs. <b>Lungs:</b> clear
            bilaterally.
          </p>
          <p>
            <b>Feet:</b> skin intact, no ulcers or calluses. Dorsalis pedis and posterior tibial pulses 2+ bilaterally.
            Monofilament sensation absent at 3 of 10 sites on the left and 2 of 10 on the right; vibration sense reduced at both
            great toes.
          </p>
          <p>
            <b>Labs Dec 12:</b> HbA1c 8.1% (was 8.4%), fasting glucose 168 mg/dL, LDL 134 mg/dL, eGFR 76, urine
            albumin/creatinine 42 mg/g (was 31), ALT 41 U/L, hemoglobin 11.0 g/dL.
          </p>
        </NoteText>
      </NoteSection>
    ),
    A: (
      <NoteSection key="A" letter="A">
        <div>
          {dx.map((d) => (
            <Problem key={d.code} code={d.code} name={d.name} detail={d.detail} status={d.status} statusTone={d.tone} />
          ))}
        </div>
        <AISuggestion
          source="Coding suggestion · 91% confidence"
          editable
          onAccept={() => {
            setDx((list) => [...list, SUGGESTED_DX]);
            toast({ title: 'Diagnosis added', text: 'E11.29 added to the assessment and claim.', tone: 'ai' });
          }}
          onDismiss={dismissed}
        >
          Add <ICDCode>E11.29</ICDCode> Type 2 diabetes mellitus with other diabetic kidney complication. Urine albumin/creatinine
          was 31 mg/g in June and 42 mg/g on Dec 12, which supports persistent albuminuria.
        </AISuggestion>
      </NoteSection>
    ),
    P: (
      <NoteSection key="P" letter="P">
        <NoteText ref={plan} label="Plan" editable={!signed}>
          <p>
            <b>Diabetes with neuropathy:</b> start empagliflozin 10 mg every morning for kidney and heart protection; continue
            metformin 1000 mg twice daily. Foot care education given and podiatry referral placed. Repeat HbA1c in 3 months.
          </p>
          <p>
            <b>Hypertension:</b> increase lisinopril from 20 mg to 40 mg daily. Home BP log twice daily for 2 weeks. Basic
            metabolic panel in 2 weeks to recheck potassium and creatinine.
          </p>
          <p>
            <b>Hyperlipidemia:</b> increase atorvastatin to 80 mg at bedtime. Lipid panel and ALT in 3 months.
          </p>
          <p>
            <b>Mild anemia:</b> hemoglobin 11.0 g/dL. Iron studies and vitamin B12 with the next draw, given long-term metformin.
          </p>
          <p>
            <b>Follow-up:</b> 3 months, sooner for any foot wound or glucose under 70 mg/dL. Retinal exam already booked for Jan 8.
          </p>
        </NoteText>
        <AISuggestion
          source="From transcript · 11:40"
          editable
          onAccept={(text) => {
            appendParagraph(plan, text);
            toast({ title: 'Added to Plan', text: 'Patient preferences saved to the plan and the chart.', tone: 'ai' });
          }}
          onDismiss={dismissed}
        >
          Patient asked for Spanish-language foot care handouts and prefers text reminders in the evening.
        </AISuggestion>
      </NoteSection>
    ),
  };
  const order = format === 'soap' ? (['S', 'O', 'A', 'P'] as const) : (['A', 'P', 'S', 'O'] as const);

  return (
    <AppShell>
      <ProductRail active="charts" />
      <Main>
        <Topbar
          leading={<Avatar name="Maria Delgado" size="sm" />}
          title={<span className="u-truncate">Maria Delgado</span>}
          actions={
            <>
              <Button
                icon={FileCheck}
                aria-label="Save draft"
                disabled={signed}
                onClick={() => toast({ title: 'Draft saved', text: 'Saved at 9:44 AM. Only you can see drafts.', tone: 'info' })}
              >
                <span className="vn-hide-sm">Save draft</span>
              </Button>
              <Button variant="primary" icon={Signature} disabled={signed} onClick={() => setSignOpen(true)}>
                Sign note
              </Button>
              <Tooltip label="Theme" position="bottom">
                <Button variant="ghost" iconOnly icon={resolved === 'dark' ? Sun : Moon} aria-label="Theme" onClick={toggle} />
              </Tooltip>
              <Avatar name="Hannah Lee" size="md" className="vn-hide-sm" />
            </>
          }
        >
          <span className="u-truncate vn-sub">Visit note · Dec 14, 2026</span>
          <Badge tone={signed ? 'success' : 'warning'} className="vn-hide-sm">
            {signed ? 'Signed' : 'Draft'}
          </Badge>
        </Topbar>

        <Content page>
          <div className="vn-layout">
            <div className="vn-main">
              {/* Visit context */}
              <Card>
                <CardBody className="u-col u-gap-3">
                  <div className="u-row u-wrap u-gap-3">
                    <Person
                      name="Maria Delgado"
                      size="lg"
                      meta={
                        <>
                          54 · Female · MRN <span className="mn-mono">204-118-337</span>
                        </>
                      }
                    />
                    <Spacer />
                    <Link className="mn-btn mn-btn--ghost mn-btn--sm" to={T('patient-chart')}>
                      <FileText aria-hidden />
                      Open chart
                    </Link>
                  </div>
                  <MetaRow
                    items={[
                      { icon: Stethoscope, label: 'Office visit, established patient' },
                      { icon: User, label: 'Dr. Hannah Lee' },
                      { icon: MapPin, label: 'Northside Family Medicine · Room 4' },
                      { icon: Clock, label: 'Started 9:30 AM' },
                    ]}
                  />
                  <div className="u-row u-wrap">
                    <AllergyChip severity="severe" reaction="anaphylaxis">
                      Penicillin
                    </AllergyChip>
                    <AllergyChip severity="moderate">Latex</AllergyChip>
                    <AllergyChip severity="mild">Sulfa drugs</AllergyChip>
                  </div>
                </CardBody>
              </Card>

              {/* SOAP note */}
              <SoapNote
                aria-label="SOAP note"
                aiDrafted
                actions={
                  <SegmentedControl
                    aria-label="Note format"
                    value={format}
                    onChange={setFormat}
                    options={[
                      { value: 'soap', label: 'SOAP' },
                      { value: 'apso', label: 'APSO' },
                    ]}
                  />
                }
                footer={
                  <>
                    <Clock className="mn-icon--sm" aria-hidden />
                    {signed ? 'Signed 9:52 AM' : 'Autosaved 9:44 AM'}
                    <Spacer />
                    Sample data for illustration.
                  </>
                }
              >
                {order.map((k) => sections[k])}
              </SoapNote>
            </div>

            {/* AI scribe */}
            <aside className="vn-side" aria-label="AI scribe">
              <Card>
                <CardHeader>
                  <IconBox icon={Sparkles} tone="ai" />
                  <CardTitle as="h2">AI scribe</CardTitle>
                  <CardActions>
                    <Button variant="ghost" size="sm" iconOnly icon={Ellipsis} aria-label="Scribe options" />
                  </CardActions>
                </CardHeader>

                <PanelSection>
                  <div className="u-row">
                    <Status tone={paused ? 'warning' : 'danger'}>
                      {paused ? 'Paused' : 'Recording'} <span className="mn-mono">{fmt(secs)}</span>
                    </Status>
                    <Spacer />
                    <Tooltip label={muted ? 'Muted' : 'Mute'} position="bottom">
                      <Button
                        variant={muted ? 'danger-ghost' : 'secondary'}
                        size="sm"
                        iconOnly
                        icon={muted ? MicOff : Mic}
                        aria-pressed={muted}
                        aria-label={muted ? 'Unmute microphone' : 'Mute microphone'}
                        onClick={() => setMuted((m) => !m)}
                      />
                    </Tooltip>
                    <Button size="sm" icon={paused ? Play : Pause} onClick={() => setPaused((p) => !p)}>
                      {paused ? 'Resume' : 'Pause'}
                    </Button>
                  </div>
                  <Text as="p" variant="caption" className="u-mt-2">
                    Patient consented to recording at 9:31 AM. Audio is deleted once the note is signed.
                  </Text>
                </PanelSection>

                <PanelSection
                  title="Transcript"
                  actions={
                    <Button variant="ghost" size="xs" iconEnd={ChevronRight}>
                      Full transcript
                    </Button>
                  }
                >
                  <Transcript>
                    {TRANSCRIPT.map((l) => (
                      <TranscriptLine key={l.time} time={l.time} speaker={l.speaker} live={l.live}>
                        {l.text}
                      </TranscriptLine>
                    ))}
                  </Transcript>
                </PanelSection>

                <PanelSection
                  title={
                    <>
                      Suggested codes <Badge tone="ai">{CPT.length + ICD.length}</Badge>
                    </>
                  }
                >
                  <div className="mn-overline">Procedures (CPT)</div>
                  <div className="vn-codes">
                    {CPT.map((c) => (
                      <CodeRow key={c.code} c={c} checked={codes.has(c.code)} onToggle={() => toggleCode(c.code)} />
                    ))}
                  </div>
                  <div className="mn-overline">Diagnoses (ICD-10)</div>
                  <div className="vn-codes">
                    {ICD.map((c) => (
                      <CodeRow key={c.code} c={c} checked={codes.has(c.code)} onToggle={() => toggleCode(c.code)} />
                    ))}
                  </div>
                </PanelSection>

                <PanelSection title="Orders from this visit">
                  <div className="u-col u-gap-3">
                    {ORDERS.map((o, i) => (
                      <Checkbox
                        key={o.name}
                        label={o.name}
                        description={o.detail}
                        checked={orders[i]}
                        onChange={() => setOrders((list) => list.map((v, j) => (j === i ? !v : v)))}
                      />
                    ))}
                  </div>
                  <Button
                    variant="primary"
                    block
                    className="u-mt-4"
                    disabled={orderCount === 0}
                    onClick={() => toast({ title: `${orderCount} orders queued`, text: 'They will be sent when the note is signed.', tone: 'success' })}
                  >
                    Queue {orderCount} order{orderCount === 1 ? '' : 's'}
                  </Button>
                </PanelSection>
              </Card>
            </aside>
          </div>
        </Content>
      </Main>

      <Modal
        open={signOpen}
        onClose={() => setSignOpen(false)}
        icon={<IconBox icon={Signature} tone="primary" size="lg" />}
        title="Sign and lock this note?"
        description="After signing, changes are added as addenda. The claim goes to billing with the codes below."
        footer={
          <>
            <Button onClick={() => setSignOpen(false)}>Cancel</Button>
            <Button variant="primary" disabled={!attested} onClick={sign}>
              Sign note
            </Button>
          </>
        }
      >
        <div className="u-col u-gap-4">
          <DescriptionList
            items={[
              {
                term: 'Patient',
                detail: (
                  <>
                    Maria Delgado · MRN <span className="mn-mono">204-118-337</span>
                  </>
                ),
              },
              { term: 'Encounter', detail: 'Office visit · Dec 14, 2026' },
              { term: 'Visit codes', detail: codeList(visitCodes) },
              { term: 'Diagnoses', detail: codeList(diagnoses) },
            ]}
          />
          <Checkbox
            label="I reviewed all AI-drafted content and it reflects this visit."
            description="Required before signing."
            checked={attested}
            onChange={(e) => setAttested(e.target.checked)}
          />
          <SignaturePad />
        </div>
      </Modal>
    </AppShell>
  );
}
