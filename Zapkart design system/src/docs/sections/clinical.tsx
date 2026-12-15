import { useRef, useState } from 'react';
import {
  Activity, CalendarClock, Check, Ellipsis, FlaskConical, Footprints, Globe, HeartPulse, MessageSquare, NotebookPen,
  Pill, RefreshCw, Scale, Sparkles, Thermometer, TriangleAlert, Wind, X,
} from 'lucide-react';
import {
  Acuity, AllergyChip, Appointment, Badge, Button, ICDCode, InsuranceCard, LabFlag, LabValue, Medication, NoteSection,
  NoteText, OrderItem, PainScale, PatientBanner, Problem, QueueStatus, RangeBar, Schedule, SignaturePad, SoapNote,
  Timeline, TimelineItem, VitalTile, Vitals, labFlagFor, useToast, type LabFlagKind, type SignaturePadHandle,
} from '@/zapkart';
import { Example, Note, Sub } from '../components/Example';
import type { DocGroup } from '../types';

/* ----------------------------------------------------------------- Patient */

function BannerSection() {
  return (
    <Example flush col>
      <PatientBanner
        name="Maria Delgado"
        badges={
          <>
            <Badge tone="danger">High risk</Badge>
            <Badge tone="outline">Diabetes registry</Badge>
          </>
        }
        dob="03/08/1972"
        age={54}
        sex="Female · she/her"
        mrn="204-118-337"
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
            <Badge tone="warning" size="lg" icon={TriangleAlert}>Fall risk</Badge>
            <Badge tone="outline" size="lg" icon={Globe}>Spanish, English</Badge>
          </>
        }
        actions={
          <>
            <Button size="sm" icon={MessageSquare}>Message</Button>
            <a className="mn-btn mn-btn--primary mn-btn--sm" href="#/templates/visit-note">
              <NotebookPen aria-hidden />
              Open visit note
            </a>
          </>
        }
      />
    </Example>
  );
}

function AllergiesSection() {
  return (
    <Example>
      <AllergyChip severity="severe" reaction="anaphylaxis">Penicillin</AllergyChip>
      <AllergyChip severity="moderate" reaction="hives">Latex</AllergyChip>
      <AllergyChip severity="mild" reaction="rash">Sulfa drugs</AllergyChip>
      <AllergyChip severity="none" />
    </Example>
  );
}

function InsuranceSection() {
  return (
    <Example sunk>
      <InsuranceCard
        style={{ width: 'min(100%, 380px)' }}
        plan="BlueCross BlueShield of Texas"
        detail="Blue Choice PPO · primary"
        eligibility="eligible"
        memberId="XWB 884 201 337"
        fields={[
          { label: 'Group', value: '104226' },
          { label: 'PCP copay', value: '$25' },
          { label: 'Deductible', value: '$1,120 / $1,500' },
          { label: 'Verified', value: 'Today 8:02 AM' },
        ]}
      />
    </Example>
  );
}

/* ------------------------------------------------------------ Observations */

function VitalsSection() {
  return (
    <>
      <Example sunk col>
        <Vitals>
          <VitalTile icon={HeartPulse} label="Blood pressure" value="142/91" unit="mmHg" flag="high" trend={[128, 134, 131, 139, 142]} reference="Goal < 130/80" note="Today 9:04" />
          <VitalTile icon={Activity} label="Heart rate" value="78" unit="bpm" trend={[74, 80, 76, 79, 78]} reference="60–100" note="Today 9:04" />
          <VitalTile icon={Thermometer} label="Temperature" value="98.4" unit="°F" trend={[98.1, 98.6, 98.2, 98.5, 98.4]} reference="97.0–99.0" note="Today 9:04" />
          <VitalTile icon={Wind} label="SpO₂" value="97" unit="%" trend={[98, 97, 98, 96, 97]} reference="≥ 95" note="Today 9:04" />
          <VitalTile icon={Scale} label="Weight" value="186" unit="lb" status="warn" trend={[193, 191, 190, 188, 186]} trendTone="success" reference="BMI 31.2" note="−7 lb since Mar" />
        </Vitals>
      </Example>
      <Sub>Compact, inside a note</Sub>
      <Example col>
        <Vitals compact>
          <VitalTile icon={HeartPulse} label="BP" value="148/92" unit="mmHg" flag="high" />
          <VitalTile icon={Activity} label="Heart rate" value="78" unit="bpm" />
          <VitalTile icon={Thermometer} label="Temp" value="98.4" unit="°F" />
          <VitalTile icon={Scale} label="Weight" value="182" unit="lb" />
        </Vitals>
      </Example>
    </>
  );
}

interface LabRow {
  name: string;
  value: number;
  unit: string;
  low: number;
  high: number;
  critical?: { low?: number; high?: number };
}

const LAB_GROUPS: Array<{ group: string; rows: LabRow[] }> = [
  {
    group: 'Diabetes',
    rows: [
      { name: 'Hemoglobin A1c', value: 8.1, unit: '%', low: 4.0, high: 5.6 },
      { name: 'Glucose, fasting', value: 168, unit: 'mg/dL', low: 70, high: 99 },
    ],
  },
  {
    group: 'Chemistry',
    rows: [
      { name: 'Potassium', value: 6.4, unit: 'mmol/L', low: 3.5, high: 5.1, critical: { low: 2.8, high: 6.2 } },
      { name: 'Sodium', value: 139, unit: 'mmol/L', low: 136, high: 145 },
      { name: 'eGFR', value: 58, unit: 'mL/min', low: 60, high: 120 },
    ],
  },
];

function LabResultsDemo() {
  return (
    <div className="mn-table-wrap mn-table-wrap--flush">
      <table className="mn-table">
        <thead>
          <tr>
            <th>Test</th>
            <th className="is-num">Result</th>
            <th><span className="u-sr">Flag</span></th>
            <th>Reference</th>
            <th>Range</th>
            <th>Collected</th>
          </tr>
        </thead>
        <tbody>
          {LAB_GROUPS.map((g) => [
            <tr className="is-group" key={g.group}>
              <td colSpan={6}>{g.group}</td>
            </tr>,
            ...g.rows.map((r) => {
              const flag: LabFlagKind | undefined = labFlagFor(r.value, r.low, r.high, r.critical);
              return (
                <tr key={r.name}>
                  <td className="mn-cell-strong">{r.name}</td>
                  <td className="is-num"><LabValue value={r.value} unit={r.unit} out={!!flag} /></td>
                  <td className="is-shrink">{flag && <LabFlag kind={flag} />}</td>
                  <td className="mn-t-meta">{r.low}–{r.high}</td>
                  <td><RangeBar value={r.value} low={r.low} high={r.high} /></td>
                  <td className="mn-t-caption">Dec 12 · 7:40 AM</td>
                </tr>
              );
            }),
          ])}
        </tbody>
      </table>
    </div>
  );
}

function LabsSection() {
  return (
    <>
      <Example flush col>
        <LabResultsDemo />
      </Example>
      <Example>
        <LabFlag kind="high" /><span className="mn-t-meta">High</span>
        <LabFlag kind="low" /><span className="mn-t-meta">Low</span>
        <LabFlag kind="crit" /><span className="mn-t-meta">Critical</span>
        <LabFlag kind="abn" /><span className="mn-t-meta">Abnormal</span>
        <LabFlag kind="ok" /><span className="mn-t-meta">Normal</span>
      </Example>
    </>
  );
}

function PainScaleDemo() {
  const [score, setScore] = useState<number | null>(3);
  return (
    <>
      <PainScale label="Pain today" hint="Bilateral feet · burning" value={score} onChange={setScore} />
      <span className="mn-t-meta">Recorded score: {score ?? 'none'}</span>
    </>
  );
}

function PainSection() {
  return (
    <Example col style={{ maxWidth: 520 }}>
      <PainScaleDemo />
    </Example>
  );
}

/* --------------------------------------------------------------- Care plan */

function ProblemsSection() {
  return (
    <Example col>
      <Problem code="E11.65" name="Type 2 diabetes mellitus with hyperglycemia" detail="Since 2017 · HbA1c 8.1% on Dec 12" status="Above goal" statusTone="warning" />
      <Problem code="I10" name="Essential (primary) hypertension" detail="Since 2015 · lisinopril 20 mg" status="Above goal" statusTone="warning" />
      <Problem code="E78.5" name="Hyperlipidemia, unspecified" detail="Since 2018 · LDL 134 mg/dL" status="Monitoring" />
      <Problem code="K21.9" name="Gastro-esophageal reflux disease without esophagitis" detail="Controlled on omeprazole as needed" status="Stable" statusTone="success" />
    </Example>
  );
}

function MedicationsDemo() {
  const { toast } = useToast();
  const more = (name: string) => <Button variant="ghost" size="sm" iconOnly icon={Ellipsis} aria-label={`More for ${name}`} />;
  return (
    <>
      <Medication
        name="Metformin"
        dose="1000 mg tablet"
        sig="Take 1 tablet by mouth twice daily with meals · #180 · 1 refill left"
        meta="Last fill Nov 18"
        actions={more('Metformin')}
      />
      <Medication
        name="Lisinopril"
        dose="20 mg tablet"
        sig="Take 1 tablet by mouth once daily · #90 · no refills left"
        status="Refill due"
        statusTone="warning"
        meta="Runs out Dec 20"
        actions={
          <>
            <Button size="sm" icon={RefreshCw} onClick={() => toast({ title: 'Refill sent', text: 'Lisinopril 20 mg to CVS Pharmacy.' })}>
              Refill
            </Button>
            {more('Lisinopril')}
          </>
        }
      />
      <Medication
        name="Empagliflozin"
        dose="10 mg tablet"
        sig="Take 1 tablet by mouth every morning · #90 · 3 refills"
        status="Prior auth pending"
        statusTone="warning"
        meta="Sent Dec 14"
        actions={more('Empagliflozin')}
      />
      <Medication
        name="Glipizide"
        dose="5 mg tablet"
        sig="Stopped Jun 2, 2026 after two hypoglycemia episodes"
        status="Discontinued"
        meta="By Dr. Hannah Lee"
        discontinued
        actions={more('Glipizide')}
      />
    </>
  );
}

function MedicationsSection() {
  return (
    <Example col>
      <MedicationsDemo />
    </Example>
  );
}

function OrdersDemo() {
  const { toast } = useToast();
  const [signed, setSigned] = useState(false);
  return (
    <>
      <OrderItem
        icon={FlaskConical}
        title="Comprehensive metabolic panel"
        code="CPT 80053"
        status="Resulted"
        statusTone="success"
        sub="Collected Dec 12 · Quest Diagnostics"
        action={<Button size="sm">View</Button>}
      />
      <OrderItem
        icon={Footprints}
        title="Referral to podiatry"
        code="Z76.89"
        status={signed ? 'Signed' : 'Unsigned'}
        statusTone={signed ? 'success' : 'warning'}
        sub="Diabetic foot exam and neuropathy evaluation"
        action={
          signed ? (
            <Button size="sm">View</Button>
          ) : (
            <Button
              size="sm"
              variant="primary"
              onClick={() => {
                setSigned(true);
                toast({ title: 'Referral signed' });
              }}
            >
              Sign
            </Button>
          )
        }
      />
      <OrderItem
        icon={CalendarClock}
        title="Hemoglobin A1c, repeat"
        code="CPT 83036"
        status="Future"
        sub="Standing order · due Mar 14, 2027"
        action={<Button size="sm">Edit</Button>}
      />
    </>
  );
}

function OrdersSection() {
  return (
    <Example col>
      <OrdersDemo />
    </Example>
  );
}

function TimelineSection() {
  return (
    <Example col style={{ maxWidth: 560 }}>
      <Timeline>
        <TimelineItem icon={FlaskConical} tone="primary" title="Lab results received" time="Dec 12">
          CMP, CBC, lipid panel, HbA1c and UACR. 4 results out of range.
        </TimelineItem>
        <TimelineItem icon={Sparkles} tone="ai" title="Copilot closed a care gap" time="Dec 10">
          Overdue HbA1c resolved after the patient booked a lab-only visit by text message.
        </TimelineItem>
        <TimelineItem icon={MessageSquare} title="Portal message from patient" time="Dec 3">
          Asked about tingling in both feet at night. Routed to Dr. Lee.
        </TimelineItem>
        <TimelineItem icon={Pill} tone="success" title="Refill sent" time="Nov 18">
          Metformin 1000 mg, 90-day supply.
        </TimelineItem>
      </Timeline>
    </Example>
  );
}

/* ---------------------------------------------------------------- Workflow */

function TriageSection() {
  return (
    <>
      <Example>
        <Acuity level={1} />
        <Acuity level={2} />
        <Acuity level={3} />
        <Acuity level={4} />
        <Acuity level={5} />
      </Example>
      <Example>
        <QueueStatus stage="scheduled" />
        <QueueStatus stage="checked-in" />
        <QueueStatus stage="roomed" />
        <QueueStatus stage="with-provider" />
        <QueueStatus stage="ready" />
        <QueueStatus stage="no-show" />
      </Example>
    </>
  );
}

function AppointmentsSection() {
  return (
    <>
      <Example sunk>
        <div className="ds-grid-3" style={{ width: '100%' }}>
          <Appointment time="9:00 AM" title="Maria Delgado" detail="Diabetes follow-up" />
          <Appointment tone="virtual" time="9:30 AM" title="Priya Nair" detail="Telehealth · lab review" />
          <Appointment tone="success" time="10:00 AM" title="Owen Brooks" detail="Annual physical" />
          <Appointment tone="warning" time="11:15 AM" title="Grace Kim" detail="Same-day · sore throat" />
          <Appointment tone="ai" time="Jan 8 · 10:30 AM" title="Diabetic retinal exam" detail="Booked by Copilot" />
          <Appointment tone="neutral" time="12:00 PM" title="Lunch" detail="Blocked" />
        </div>
      </Example>
      <Sub>Legend chips</Sub>
      <Example>
        <Appointment chip as="span" title="Visit" />
        <Appointment chip as="span" tone="virtual" title="Telehealth" />
        <Appointment chip as="span" tone="success" title="Annual physical" />
        <Appointment chip as="span" tone="warning" title="Same-day" />
        <Appointment chip as="span" tone="neutral" title="Blocked" />
      </Example>
    </>
  );
}

function ScheduleSection() {
  return (
    <>
      <Example flush style={{ overflow: 'auto' }}>
        <Schedule
          style={{ width: '100%' }}
          startHour={8}
          hours={4}
          hourHeight={72}
          now={1.4}
          layout="stacked"
          shortTimes
          columns={[
            {
              name: 'Dr. Hannah Lee',
              appointments: [
                { start: 0.25, duration: 0.5, title: 'Leo Martins', detail: 'BP check' },
                { start: 1, duration: 0.75, title: 'Maria Delgado', detail: 'Diabetes follow-up' },
                { start: 2, duration: 1, tone: 'success', title: 'Owen Brooks', detail: 'Annual physical' },
              ],
            },
            {
              name: 'Dr. Samuel Ortiz',
              appointments: [
                { start: 0.5, duration: 0.5, tone: 'virtual', title: 'Priya Nair', detail: 'Telehealth' },
                { start: 1.5, duration: 1, tone: 'neutral', title: 'Admin time', detail: 'Blocked' },
                { start: 3, duration: 0.5, tone: 'warning', title: 'Grace Kim', detail: 'Same-day' },
              ],
            },
          ]}
        />
      </Example>
      <Note>
        In React, <code className="mn-code">start</code>, <code className="mn-code">duration</code> and <code className="mn-code">now</code> set
        those properties for you. Appointments that ended before the now line dim on their own; pass <code className="mn-code">now="live"</code> to
        follow the clock, and <code className="mn-code">href</code> on an appointment to make it a link to the chart.
      </Note>
    </>
  );
}

/* ----------------------------------------------------------- Documentation */

function SoapNoteDemo() {
  const { toast } = useToast();
  const subjective = useRef<HTMLDivElement>(null);
  const [suggestion, setSuggestion] = useState(true);
  const accept = () => {
    const p = document.createElement('p');
    p.className = 'u-m-0';
    p.textContent = 'Walks 20 minutes three times a week since October and has stopped buying soda.';
    subjective.current?.append(p);
    setSuggestion(false);
    toast({ title: 'Added to Subjective', tone: 'ai' });
  };
  return (
    <SoapNote aiDrafted style={{ width: 'min(100%, 680px)' }}>
      <NoteSection letter="S">
        <NoteText label="Subjective" ref={subjective}>
          <p className="u-m-0">Six-month diabetes follow-up. Burning and tingling in both feet for 2 months, worse at night.</p>
        </NoteText>
        {suggestion && (
          <div className="mn-ai-suggestion">
            <div className="mn-ai-suggestion-head"><Sparkles aria-hidden />From transcript · 04:12</div>
            <p className="u-m-0">Walks 20 minutes three times a week since October and has stopped buying soda.</p>
            <div className="mn-ai-suggestion-actions">
              <Button variant="ai" size="xs" icon={Check} onClick={accept}>Accept</Button>
              <Button variant="ghost" size="xs" icon={X} onClick={() => setSuggestion(false)}>Dismiss</Button>
            </div>
          </div>
        )}
      </NoteSection>
      <NoteSection letter="O">
        <NoteText label="Objective">
          <p className="u-m-0">BP 142/91, HR 78, BMI 31.2. Monofilament sensation reduced at both great toes.</p>
        </NoteText>
      </NoteSection>
      <NoteSection letter="A">
        <NoteText label="Assessment">
          <p className="u-m-0">
            <ICDCode>E11.65</ICDCode> Type 2 diabetes with hyperglycemia, HbA1c 8.1%. <ICDCode>I10</ICDCode> Hypertension above goal.
          </p>
        </NoteText>
      </NoteSection>
      <NoteSection letter="P">
        <NoteText label="Plan">
          <p className="u-m-0">Start empagliflozin 10 mg daily. Podiatry referral. Repeat HbA1c in 3 months.</p>
        </NoteText>
      </NoteSection>
    </SoapNote>
  );
}

function NoteSectionDocs() {
  return (
    <>
      <Example sunk>
        <SoapNoteDemo />
      </Example>
      <Sub>Assessment as a problem list</Sub>
      <Example sunk>
        <SoapNote title="Assessment" icon={null} style={{ width: 'min(100%, 680px)' }}>
          <NoteSection letter="A">
            <Problem code="E11.65" name="Type 2 diabetes mellitus with hyperglycemia" detail="HbA1c 8.1%, improving from 8.4% but above the 7% goal." status="Above goal" statusTone="warning" />
            <Problem code="E11.42" name="Type 2 diabetes mellitus with diabetic polyneuropathy" detail="New. Night-time burning plus reduced monofilament and vibration sense." status="New" statusTone="primary" />
          </NoteSection>
        </SoapNote>
      </Example>
    </>
  );
}

function SignatureDemo() {
  const { toast } = useToast();
  const pad = useRef<SignaturePadHandle>(null);
  const [attested, setAttested] = useState(false);
  const [hasSignature, setHasSignature] = useState(false);
  const [signed, setSigned] = useState(false);
  const reset = () => {
    pad.current?.clear();
    setAttested(false);
    setSigned(false);
  };
  return (
    <>
      <SignaturePad ref={pad} locked={signed} onChange={setHasSignature} />
      <label className="mn-check">
        <input className="mn-checkbox" type="checkbox" checked={attested} disabled={signed} onChange={(e) => setAttested(e.target.checked)} />
        <span>I attest that I personally performed this visit and reviewed the documentation.</span>
      </label>
      <div className="u-row u-end" style={{ gap: 8 }}>
        {signed && <Badge tone="success" icon={Check}>Signed 9:52 AM</Badge>}
        <Button variant="ghost" onClick={reset}>{signed ? 'Reset demo' : 'Cancel'}</Button>
        <Button
          variant="primary"
          disabled={!attested || !hasSignature || signed}
          onClick={() => {
            setSigned(true);
            toast({ title: 'Note signed', text: 'Locked and sent to billing.' });
          }}
        >
          Sign note
        </Button>
      </div>
    </>
  );
}

function SignatureSection() {
  return (
    <Example col style={{ maxWidth: 460 }}>
      <SignatureDemo />
    </Example>
  );
}

/* ------------------------------------------------------------------ Groups */

const groups: DocGroup[] = [
  {
    title: 'Patient',
    sections: [
      {
        id: 'banner',
        title: 'Patient banner',
        lead: 'Pinned at the top of every chart screen. Identity (P1) and the two-identifier check (DOB + MRN) come first. Care facts sit on the right, and safety alerts take their own row so they are never cropped.',
        Render: BannerSection,
      },
      {
        id: 'allergies',
        title: 'Allergies & alerts',
        lead: 'Severity sets the colour: severe is danger, moderate is warning, mild is neutral. "No known allergies" is shown in green, because an empty space would be ambiguous.',
        Render: AllergiesSection,
      },
      {
        id: 'insurance',
        title: 'Insurance card',
        lead: 'Eligibility is the P1 fact, so it sits top right as a status badge. The member ID uses mono figures so it can be read aloud over the phone.',
        Render: InsuranceSection,
      },
    ],
  },
  {
    title: 'Observations',
    sections: [
      {
        id: 'vitals',
        title: 'Vitals',
        lead: "The value is P1, the label is P3 and the trend is supporting context. An out-of-range value changes only the number's colour and adds a flag. The card itself stays quiet, so it reads correctly in a grid of twelve.",
        Render: VitalsSection,
      },
      {
        id: 'labs',
        title: 'Lab results',
        lead: 'Flags use letters as well as colour (H, L, C) so they still work in print and for colour-blind users. The range bar shows the reference interval in green and the result as a dot.',
        Render: LabsSection,
      },
      {
        id: 'pain',
        title: 'Pain scale',
        lead: 'A 0–10 numeric rating scale that moves from green to red. The selected step fills with its colour and uses high-contrast ink.',
        Render: PainSection,
      },
    ],
  },
  {
    title: 'Care plan',
    sections: [
      {
        id: 'problems',
        title: 'Problem list',
        lead: 'The ICD-10 code leads in mono so coders can scan it. The problem name is P2, onset and context are P3, and control status is a status badge.',
        Render: ProblemsSection,
      },
      {
        id: 'meds',
        title: 'Medications',
        lead: 'The drug and strength are P2, and the sig (directions) is P3. Only states that need action get a colour: refill due, prior auth, discontinued. Active is the normal state, so it stays quiet.',
        Render: MedicationsSection,
      },
      {
        id: 'orders',
        title: 'Orders',
        lead: 'Each order gets one action. Unsigned orders use the primary button, because signing is what completes them.',
        Render: OrdersSection,
      },
      {
        id: 'timeline',
        title: 'Activity timeline',
        lead: 'Node colour follows the colour roles: blue for events a user can open, violet only for Copilot actions, green for completed steps.',
        Render: TimelineSection,
      },
    ],
  },
  {
    title: 'Workflow',
    sections: [
      {
        id: 'triage',
        title: 'Triage & queue',
        lead: 'ESI acuity runs from 1 (resuscitation) to 5 (non-urgent). Queue statuses follow the patient\'s journey through the clinic, and only "No-show" is shown in red.',
        Render: TriageSection,
      },
      {
        id: 'appointments',
        title: 'Appointments',
        lead: 'Visit type sets the block colour: office visits in blue, virtual in ocean, annual physicals in green, same-day in amber and blocked time in neutral. Violet is used only when Copilot booked the visit.',
        Render: AppointmentsSection,
      },
      {
        id: 'schedule',
        title: 'Day schedule',
        lead: (
          <>
            Positioned with three custom properties: <code className="mn-code">--start</code> and <code className="mn-code">--dur</code> in hours from
            the first row, and <code className="mn-code">--at</code> for the now line. The full provider grid is in the{' '}
            <a href="#/templates/schedule">schedule template</a>.
          </>
        ),
        Render: ScheduleSection,
      },
    ],
  },
  {
    title: 'Documentation',
    sections: [
      {
        id: 'note',
        title: 'SOAP note',
        lead: 'The section letter anchors each block. Text is editable in place. AI scribe suggestions show up inline in violet with a dashed border, and nothing goes into the note until the clinician accepts it.',
        Render: NoteSectionDocs,
      },
      {
        id: 'signature',
        title: 'Signature',
        lead: (
          <>
            Signing is the P1 action of a note, and it stays disabled until the attestation is ticked. The full signing flow is in the{' '}
            <a href="#/templates/visit-note">visit note template</a>.
          </>
        ),
        Render: SignatureSection,
      },
    ],
  },
];

export default groups;
