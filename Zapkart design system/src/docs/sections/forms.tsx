import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Building2, LayoutGrid, ListChecks, Lock, Phone, Pill, Stethoscope, UserRound, Users, Video } from 'lucide-react';
import {
  Avatar, AvatarUpload, Button, Calendar, Checkbox, ChoiceCard, Combobox, DatePicker, DateRange, Dropzone, Field, FileItem,
  FormGrid, Fieldset, InlineEdit, Input, InputGroup, Kbd, NumberStepper, OTPInput, PasswordInput, Radio, RadioGroup, Rating,
  SearchInput, SegmentedControl, Select, Slider, Swatches, Switch, TagInput, Text, Textarea, TimeSlots, useToast,
  type CalendarRange, type ComboboxOption,
} from '@/zapkart';
import { DoDont, Example, Label, Note, Sub } from '../components/Example';
import type { DocGroup } from '../types';

/* ------------------------------------------------------------ Sample data */

const providers: ComboboxOption[] = [
  { value: 'hlee', label: 'Dr. Hannah Lee', description: 'Family med.', leading: <Avatar name="Hannah Lee" size="xs" /> },
  { value: 'ohaddad', label: 'Dr. Omar Haddad', description: 'Cardiology', leading: <Avatar name="Omar Haddad" size="xs" /> },
  { value: 'spatel', label: 'Dr. Sara Patel', description: 'Endocrinology', leading: <Avatar name="Sara Patel" size="xs" /> },
  { value: 'jmiles', label: 'Jordan Miles, NP', description: 'Primary care', leading: <Avatar name="Jordan Miles" size="xs" /> },
  { value: 'praman', label: 'Dr. Priya Raman', description: 'Nephrology', leading: <Avatar name="Priya Raman" size="xs" /> },
  { value: 'lortega', label: 'Dr. Luis Ortega', description: 'Pulmonology', leading: <Avatar name="Luis Ortega" size="xs" /> },
];

const careTeam: ComboboxOption[] = [
  { value: 'ncm', label: 'Nurse care manager' },
  { value: 'pharm', label: 'Pharmacist' },
  { value: 'sw', label: 'Social worker' },
  { value: 'diet', label: 'Dietitian' },
  { value: 'bh', label: 'Behavioral health' },
];

const diagnoses: ComboboxOption[] = [
  { value: 'E11.9', label: 'Type 2 diabetes mellitus without complications', description: 'E11.9' },
  { value: 'I10', label: 'Essential (primary) hypertension', description: 'I10' },
  { value: 'E78.5', label: 'Hyperlipidemia, unspecified', description: 'E78.5' },
  { value: 'J45.909', label: 'Unspecified asthma, uncomplicated', description: 'J45.909' },
  { value: 'F41.1', label: 'Generalized anxiety disorder', description: 'F41.1' },
  { value: 'K21.9', label: 'Gastro-esophageal reflux disease without esophagitis', description: 'K21.9' },
  { value: 'M54.50', label: 'Low back pain, unspecified', description: 'M54.50' },
];

const pharmacies: ComboboxOption[] = [
  { value: 'northside', label: 'Northside Community Pharmacy', description: '0.4 mi' },
  { value: 'riverbend', label: 'Riverbend Drug', description: '1.2 mi' },
  { value: 'elm', label: 'Elm Street Apothecary', description: '2.8 mi' },
  { value: 'hillcrest', label: 'Hillcrest Mail-Order Pharmacy', description: 'Mail order' },
];

const visitTypes = ['Follow-up', 'Annual physical', 'New patient', 'Telehealth'];

const TODAY = new Date(2026, 11, 14);
const EVENTS = [3, 9, 17, 22].map((d) => new Date(2026, 11, d));

const slots = [
  '8:00 AM',
  { value: '8:30 AM', disabled: true },
  '9:00 AM',
  '9:30 AM',
  { value: '10:00 AM', disabled: true },
  '10:30 AM',
  '1:00 PM',
  '1:30 PM',
  '2:00 PM',
];

/* ------------------------------------------------------------ Text inputs */

function EmailValidationDemo() {
  const [email, setEmail] = useState('');
  const [touched, setTouched] = useState(false);
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const error = touched && !valid ? 'Enter a full email address, like name@example.com.' : undefined;
  return (
    <Field label="Patient email" required hint="Visit summaries are sent here." error={error} style={{ width: 320 }}>
      <Input
        type="email"
        placeholder="name@example.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        onBlur={() => setTouched(true)}
      />
    </Field>
  );
}

function InputsSection() {
  return (
    <>
      <Example>
        <div className="ds-grid-2" style={{ width: '100%' }}>
          <Field label="Full name" required hint="As shown on the insurance card.">
            <Input placeholder="e.g. Maria Delgado" />
          </Field>
          <Field label="Search patients">
            <SearchInput placeholder="Name, MRN or DOB" end={<Kbd>Ctrl K</Kbd>} />
          </Field>
          <Field label="Email" error="Enter a full email address, like name@example.com.">
            <Input defaultValue="maria.delgado@" />
          </Field>
          <Field label="NPI number" success="Verified with the NPI registry.">
            <Input valid defaultValue="1487 650 392" />
          </Field>
          <Field label="Copay">
            <InputGroup before="$" after="USD" defaultValue="25.00" inputMode="decimal" />
          </Field>
          <Field label="Mobile phone">
            <InputGroup before={<><Phone aria-hidden />+1</>} placeholder="(512) 555-0147" inputMode="tel" />
          </Field>
          <Field label="Password">
            <PasswordInput icon={Lock} defaultValue="hunter2hunter" />
          </Field>
          <Field label="Patient ID" hint="Read only — assigned at registration.">
            <Input defaultValue="MRN 204-118-337" readOnly />
          </Field>
          <Field label="Disabled" disabled>
            <Input placeholder="Not editable" />
          </Field>
          <div className="u-col">
            <Label>Sizes</Label>
            <Input size="sm" placeholder="Small 28px" aria-label="Small" />
            <Input placeholder="Medium 32px" aria-label="Medium" />
            <Input size="lg" placeholder="Large 40px" aria-label="Large" />
          </div>
        </div>
      </Example>
      <Sub>Validation on blur</Sub>
      <Example>
        <EmailValidationDemo />
      </Example>
      <Sub>Inline edit</Sub>
      <Example>
        <InlineEdit aria-label="Worklist name" defaultValue="Diabetes follow-ups – A1C over 9" />
      </Example>
      <DoDont
        do={['Validate on blur, then re-check as people type.', 'Say how to fix the error: "Enter a full email address".']}
        dont={['Use placeholder text as the label.', 'Show an error before someone has finished typing.']}
      />
    </>
  );
}

/* --------------------------------------------------------------- Textarea */

function TextareaSection() {
  return (
    <Example col>
      <Field label="Reason for visit">
        <Textarea maxLength={300} defaultValue="Follow-up on blood pressure and medication side effects." />
      </Field>
    </Example>
  );
}

/* -------------------------------------------------------- Select & combobox */

function OrderDemo() {
  const [dx, setDx] = useState<string[]>(['E11.9', 'I10']);
  const [pharmacy, setPharmacy] = useState<string | null>('northside');
  return (
    <div className="ds-grid-2" style={{ width: '100%' }}>
      <Field label="Diagnoses" hint="Search by name or ICD-10 code.">
        <Combobox multiple searchable searchPlaceholder="Search diagnoses" options={diagnoses} value={dx} onChange={setDx} placeholder="Add diagnoses" />
      </Field>
      <Field label="Preferred pharmacy">
        <Combobox searchable icon={Pill} searchPlaceholder="Search pharmacies" options={pharmacies} value={pharmacy} onChange={setPharmacy} />
      </Field>
      <Text variant="meta">Linked codes: {dx.length ? dx.join(', ') : 'none'}</Text>
    </div>
  );
}

function SelectSection() {
  return (
    <>
      <Example>
        <div className="ds-grid-3" style={{ width: '100%' }}>
          <Field label="Visit type">
            <Select options={visitTypes} />
          </Field>
          <Field label="Provider">
            <Combobox searchable icon={Stethoscope} options={providers} placeholder="Choose a provider" searchPlaceholder="Search providers" />
          </Field>
          <Field label="Care team (multi)">
            <Combobox multiple icon={Users} options={careTeam} placeholder="Add members" />
          </Field>
        </div>
      </Example>
      <Sub>Searchable, controlled</Sub>
      <Example>
        <OrderDemo />
      </Example>
      <Note>Arrow keys move through options, Enter picks, Escape closes. Multi-select stays open and Backspace on the trigger removes the last value.</Note>
    </>
  );
}

/* -------------------------------------------------------------- Tag input */

function AllergyDemo() {
  const [allergies, setAllergies] = useState(['Penicillin', 'Latex']);
  return (
    <Field label="Allergies" hint={`${allergies.length} recorded. Press Enter or comma after each one.`}>
      <TagInput
        value={allergies}
        onChange={setAllergies}
        placeholder="Add allergy"
        validate={(t) => t.charAt(0).toUpperCase() + t.slice(1)}
      />
    </Field>
  );
}

function TagInputSection() {
  return (
    <>
      <Example col>
        <Field label="Notify by">
          <TagInput
            defaultValue={['SMS', 'Patient portal', 'Email']}
            tokenTone={(t) => (t === 'Email' ? 'primary' : 'neutral')}
            placeholder="Add channel"
          />
        </Field>
      </Example>
      <Example col>
        <AllergyDemo />
      </Example>
    </>
  );
}

/* ----------------------------------------------------- Checkbox & radio */

const resultTypes = ['Lab results', 'Imaging reports', 'Visit notes'];

function ShareRecordsDemo() {
  const [picked, setPicked] = useState<string[]>(['Lab results']);
  const all = picked.length === resultTypes.length;
  const some = picked.length > 0 && !all;
  return (
    <div className="u-col">
      <Checkbox
        label="Share with patient portal"
        checked={all}
        indeterminate={some}
        onChange={() => setPicked(all ? [] : resultTypes)}
      />
      <div className="u-col" style={{ paddingLeft: 24 }}>
        {resultTypes.map((r) => (
          <Checkbox
            key={r}
            label={r}
            checked={picked.includes(r)}
            onChange={(e) => setPicked(e.target.checked ? [...picked, r] : picked.filter((p) => p !== r))}
          />
        ))}
      </div>
    </div>
  );
}

function ChoiceSection() {
  return (
    <>
      <Example>
        <div className="ds-grid-3" style={{ width: '100%' }}>
          <div className="u-col">
            <Checkbox label="Send visit summary" defaultChecked />
            <Checkbox label="Include follow-ups" description="Adds the next three reminders." />
            <Checkbox label="Disabled option" disabled />
            <Checkbox label="Indeterminate" indeterminate />
          </div>
          <RadioGroup aria-label="Preferred contact" defaultValue="sms">
            <Radio value="sms" label="Text message" />
            <Radio value="call" label="Phone call" />
            <Radio value="portal" label="Portal message" />
          </RadioGroup>
          <RadioGroup aria-label="Visit format" defaultValue="office">
            <ChoiceCard value="office" title="In person" description="Northside clinic, room assigned on arrival" />
            <ChoiceCard value="video" title="Video visit" description="Link sent 15 minutes before" />
          </RadioGroup>
        </div>
      </Example>
      <Sub>Select all and choice cards with icons</Sub>
      <Example>
        <div className="ds-grid-2" style={{ width: '100%' }}>
          <ShareRecordsDemo />
          <Field label="Distribution" group>
            <RadioGroup defaultValue="rr">
              <ChoiceCard value="rr" icon={Users} title="Round robin" description="Spread evenly across care coordinators." />
              <ChoiceCard value="pcp" icon={Building2} title="Patient's PCP team" description="Send to the primary care provider's team." />
              <ChoiceCard value="video" icon={Video} title="Telehealth pool" description="First available video provider." />
            </RadioGroup>
          </Field>
        </div>
      </Example>
    </>
  );
}

/* ----------------------------------------------------------------- Switch */

function SwitchSection() {
  return (
    <>
      <Example col>
        <Switch label="Send appointment reminders" defaultChecked style={{ maxWidth: 420 }} />
        <Switch label="Auto-release normal lab results" style={{ maxWidth: 420 }} />
        <Switch label="Large switch" size="lg" defaultChecked style={{ maxWidth: 420 }} />
        <Switch label="Disabled" disabled style={{ maxWidth: 420 }} />
        <Switch
          label="Out-of-office auto-reply"
          description="Patients see your covering provider."
          style={{ maxWidth: 420 }}
        />
      </Example>
      <DoDont
        do={['Use a switch for settings that save the moment they change.']}
        dont={['Use a switch inside a form that needs a Submit button — use a checkbox.']}
      />
    </>
  );
}

/* ------------------------------------------------- Segmented control & pills */

function ResultsFilterDemo() {
  const [filter, setFilter] = useState('all');
  const counts: Record<string, number> = { all: 24, labs: 17, imaging: 7 };
  return (
    <div className="u-col">
      <SegmentedControl
        variant="pills"
        aria-label="Result type"
        value={filter}
        onChange={setFilter}
        options={[
          { value: 'all', label: 'All results' },
          { value: 'labs', label: 'Labs' },
          { value: 'imaging', label: 'Imaging' },
        ]}
      />
      <Text variant="meta">Showing {counts[filter]} results</Text>
    </div>
  );
}

function SegmentedSection() {
  return (
    <>
      <Example>
        <SegmentedControl
          aria-label="Calendar view"
          options={[
            { value: 'day', label: 'Day' },
            { value: 'week', label: 'Week' },
            { value: 'month', label: 'Month' },
          ]}
        />
        <SegmentedControl
          aria-label="Layout"
          iconOnly
          options={[
            { value: 'list', label: 'List', icon: ListChecks },
            { value: 'grid', label: 'Grid', icon: LayoutGrid },
          ]}
        />
        <SegmentedControl
          variant="pills"
          aria-label="Section"
          options={[
            { value: 'overview', label: 'Overview' },
            { value: 'problems', label: 'Problems' },
            { value: 'medications', label: 'Medications' },
          ]}
        />
      </Example>
      <Example>
        <ResultsFilterDemo />
      </Example>
    </>
  );
}

/* ------------------------------------------------- Number stepper & slider */

function NumberSection() {
  return (
    <Example>
      <Field label="Refills">
        <NumberStepper defaultValue={2} min={0} max={11} unitLabel="refills" />
      </Field>
      <Field label="Days supply">
        <NumberStepper defaultValue={30} min={0} max={90} step={30} unitLabel="days supply" />
      </Field>
      <Field label="Reminder lead time" style={{ flex: 1, minWidth: 220 }}>
        <Slider min={1} max={72} defaultValue={24} unit="h" />
      </Field>
    </Example>
  );
}

/* ---------------------------------------------------------- Date & time */

function SchedulingDemo() {
  const [date, setDate] = useState<Date | null>(new Date(2026, 11, 17));
  const [range, setRange] = useState<CalendarRange>({ start: new Date(2026, 11, 1), end: new Date(2026, 11, 14) });
  const fmt = (d: Date | null) => (d ? d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '…');
  return (
    <>
      <div className="u-col" style={{ minWidth: 240 }}>
        <Field label="Follow-up date" hint="Weekends are closed.">
          <DatePicker
            value={date}
            onChange={setDate}
            today={TODAY}
            isDateDisabled={(d) => d.getDay() === 0 || d.getDay() === 6}
          />
        </Field>
      </div>
      <div className="u-col">
        <Calendar mode="range" value={range} onChange={setRange} today={TODAY} aria-label="Report period" />
        <Text variant="meta">Report period: {fmt(range.start)} – {fmt(range.end)}</Text>
      </div>
    </>
  );
}

function DateTimeSection() {
  return (
    <>
      <Example style={{ alignItems: 'flex-start' }}>
        <div className="u-col" style={{ minWidth: 220 }}>
          <Field label="Date of birth">
            <Input type="date" defaultValue="1971-03-14" />
          </Field>
          <Field label="Time">
            <Input type="time" defaultValue="09:30" />
          </Field>
          <Field label="Date range">
            <DateRange defaultValue={{ from: '2026-12-01', to: '2026-12-14' }} />
          </Field>
        </div>
        <Calendar today={TODAY} defaultValue={new Date(2026, 11, 15)} events={EVENTS} />
        <Field label="Available times · Tue, Dec 15" group style={{ flex: 1, minWidth: 240 }}>
          <TimeSlots slots={slots} defaultValue="9:00 AM" />
        </Field>
      </Example>
      <Sub>Date picker and range</Sub>
      <Example style={{ alignItems: 'flex-start' }}>
        <SchedulingDemo />
      </Example>
      <Note>Use native date inputs for dates people know by heart, like a date of birth. Use the calendar when the choice depends on availability.</Note>
    </>
  );
}

/* ------------------------------------- Verification code, rating, swatches */

function VerifyCodeDemo() {
  const [code, setCode] = useState('');
  const [verified, setVerified] = useState(false);
  return (
    <Field
      label="Enter the 6-digit code"
      group
      hint="Sent to (512) 555-0147."
      success={verified ? 'Code accepted. You can now view results.' : undefined}
    >
      <OTPInput
        value={code}
        onChange={(v) => {
          setCode(v);
          setVerified(false);
        }}
        onComplete={() => setVerified(true)}
      />
    </Field>
  );
}

function OtpSection() {
  return (
    <>
      <Example style={{ gap: 32 }}>
        <Field label="Enter the 6-digit code" group>
          <OTPInput />
        </Field>
        <Field label="Rate your visit" group>
          <Rating defaultValue={4} />
        </Field>
        <Field label="Tag colour" group>
          <Swatches defaultValue="blue" />
        </Field>
      </Example>
      <Example>
        <VerifyCodeDemo />
      </Example>
    </>
  );
}

/* ---------------------------------------------- File upload & avatar upload */

interface PendingUpload {
  id: number;
  name: string;
  size: number;
  progress: number;
}

function UploadDemo() {
  const [files, setFiles] = useState<PendingUpload[]>([]);
  const nextId = useRef(1);
  const mb = (b: number) => `${(b / 1048576).toFixed(1)} MB`;

  useEffect(() => {
    if (!files.some((f) => f.progress < 100)) return;
    const t = window.setInterval(() => {
      setFiles((list) => list.map((f) => (f.progress < 100 ? { ...f, progress: Math.min(100, f.progress + 14) } : f)));
    }, 300);
    return () => window.clearInterval(t);
  }, [files]);

  return (
    <div className="u-col" style={{ width: '100%' }}>
      <Dropzone
        accept=".pdf,.jpg,.jpeg,.png"
        description="PDF, JPG or PNG up to 25 MB · referrals, insurance cards, outside records"
        onFiles={(picked) =>
          setFiles((list) => [...list, ...picked.map((f) => ({ id: nextId.current++, name: f.name, size: f.size, progress: 0 }))])
        }
      />
      {files.map((f) => (
        <FileItem
          key={f.id}
          name={f.name}
          status={f.progress < 100 ? 'uploading' : 'done'}
          progress={f.progress}
          meta={f.progress < 100 ? `${mb((f.size * f.progress) / 100)} of ${mb(f.size)}` : `${mb(f.size)} · Uploaded just now`}
          onRemove={() => setFiles((list) => list.filter((x) => x.id !== f.id))}
        />
      ))}
    </div>
  );
}

function UploadSection() {
  return (
    <>
      <Example col>
        <Dropzone description="PDF, JPG or PNG up to 25 MB · referrals, insurance cards, outside records" />
        <FileItem name="Cardiology referral – Dr. Haddad.pdf" status="uploading" progress={74} meta="1.8 MB of 2.4 MB" onRemove={() => {}} />
        <FileItem name="Insurance card (front).jpg" status="done" meta="320 KB · Uploaded just now" onRemove={() => {}} />
        <FileItem name="Outside records – St. Mary's.pdf" status="error" meta="Over 25 MB. Split the file or upload a smaller scan." onRemove={() => {}} />
        <AvatarUpload name="Hannah Lee" />
      </Example>
      <Sub>Live upload list</Sub>
      <Example col>
        <UploadDemo />
      </Example>
    </>
  );
}

/* ------------------------------------------------------------ Form layout */

function RegisterPatientDemo() {
  const { toast } = useToast();
  const submit = (e: FormEvent) => {
    e.preventDefault();
    toast({ title: 'Patient registered', text: 'MRN 204-118-337 created.' });
  };
  return (
    <form onSubmit={submit} style={{ width: '100%' }}>
      <Fieldset title="Demographics" icon={UserRound}>
        <FormGrid>
          <Field label="First name" required>
            <Input defaultValue="Maria" />
          </Field>
          <Field label="Last name" required>
            <Input defaultValue="Delgado" />
          </Field>
          <Field label="Date of birth">
            <Input type="date" defaultValue="1971-03-14" />
          </Field>
          <Field label="Sex assigned at birth">
            <Select options={['Female', 'Male', 'Intersex', 'Prefer not to say']} />
          </Field>
          <Field label="Address" full>
            <Input defaultValue="1420 Elm Street, Apt 3B, Austin, TX 78704" />
          </Field>
        </FormGrid>
        <div className="u-row u-end u-mt-2">
          <Button type="reset">Reset</Button>
          <Button type="submit" variant="primary">Register patient</Button>
        </div>
      </Fieldset>
    </form>
  );
}

function FormLayoutSection() {
  return (
    <Example col>
      <RegisterPatientDemo />
    </Example>
  );
}

/* ---------------------------------------------------------------- Group */

const group: DocGroup = {
  title: 'Form controls',
  sections: [
    {
      id: 'inputs',
      title: 'Text inputs',
      lead: 'Labels sit above fields in sentence case. Hints go below; errors replace hints and say how to fix the problem. Wrap every control in a Field so the label, hint and error are wired for screen readers.',
      Render: InputsSection,
    },
    {
      id: 'textarea',
      title: 'Textarea',
      lead: 'For free text longer than a line. Set maxLength and the Field label shows a live counter.',
      Render: TextareaSection,
    },
    {
      id: 'select',
      title: 'Select & combobox',
      lead: 'Native select for short lists. Combobox adds search for long lists (providers, diagnoses, pharmacies). Add multiple for multi-select.',
      Render: SelectSection,
    },
    {
      id: 'tag-input',
      title: 'Tag input',
      lead: 'Type and press Enter or comma to add a token; Backspace removes the last one. Use a multi-select combobox instead when the values come from a fixed list.',
      Render: TagInputSection,
    },
    {
      id: 'choice',
      title: 'Checkbox & radio',
      lead: 'Checkboxes for independent yes/no choices, radios for one choice from a short visible list. Choice cards when each option needs a sentence of explanation.',
      Render: ChoiceSection,
    },
    {
      id: 'switch',
      title: 'Switch',
      lead: 'For settings that take effect immediately. Use a checkbox when a form needs to be submitted.',
      Render: SwitchSection,
    },
    {
      id: 'segmented',
      title: 'Segmented control & pills',
      lead: 'Segmented controls switch between views of the same content (day, week, month). Pills filter a list. Keep both to five options or fewer.',
      Render: SegmentedSection,
    },
    {
      id: 'number',
      title: 'Number stepper & slider',
      lead: 'Steppers for small whole numbers like refills. Sliders when an approximate value is fine and the range is known; the value always shows in the label.',
      Render: NumberSection,
    },
    {
      id: 'datetime',
      title: 'Date & time',
      lead: 'Native inputs for known dates, the calendar for scheduling. Taken time slots stay visible but disabled so people can see the day is filling up.',
      Render: DateTimeSection,
    },
    {
      id: 'otp',
      title: 'Verification code, rating & colour swatches',
      lead: 'Verification codes advance as you type and accept a pasted code. Ratings collect visit feedback. Swatches pick a tag colour; tag hues appear only at this size.',
      Render: OtpSection,
    },
    {
      id: 'upload',
      title: 'File upload & avatar upload',
      lead: 'Say which formats and sizes are accepted before people pick a file. Show progress for each file and let them cancel.',
      Render: UploadSection,
    },
    {
      id: 'form-layout',
      title: 'Form layout',
      lead: 'Two columns on desktop, one on mobile. Group related fields under a fieldset title with an icon. Long single values such as an address span both columns.',
      Render: FormLayoutSection,
    },
  ],
};
export default group;
