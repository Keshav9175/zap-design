import { useState } from 'react';
import { Archive, Bold, Download, Italic, Pin, Plus, Star, Trash2, Underline, Upload } from 'lucide-react';
import {
  Button, CopyButton, Count, CurrencyInput, DropdownButton, ErrorSummary, Fab, Field, FloatingInput, FormWizard, HoldButton, Input,
  LanguageSelect, Menu, MenuItem, PhoneInput, ProgressButton, SegmentedControl, TimezoneSelect, ToggleButton, UrlInput, useToast,
} from '@/zapkart';
import { DoDont, Example, Label, Sub } from '../components/Example';
import type { DocSection } from '../types';

/* ------------------------------------------------------------ Button patterns */

function ProgressDemo() {
  const [p, setP] = useState<number | null>(null);
  const run = () => {
    setP(0);
    let v = 0;
    const t = window.setInterval(() => {
      v += 8;
      setP(v);
      if (v >= 100) {
        window.clearInterval(t);
        window.setTimeout(() => setP(null), 600);
      }
    }, 120);
  };
  return (
    <ProgressButton icon={Upload} progress={p} onClick={run}>
      {p == null ? 'Upload records' : p >= 100 ? 'Uploaded' : `Uploading ${p}%`}
    </ProgressButton>
  );
}

function ButtonPatternsSection() {
  const { toast } = useToast();
  return (
    <>
      <Example>
        <DropdownButton label="Export">
          <Menu aria-label="Export as">
            <MenuItem icon={Download}>CSV</MenuItem>
            <MenuItem icon={Download}>PDF summary</MenuItem>
            <MenuItem icon={Download}>FHIR bundle</MenuItem>
          </Menu>
        </DropdownButton>
        <CopyButton value="MRN-204-118-337">Copy MRN</CopyButton>
        <CopyButton value="MRN-204-118-337" iconOnly variant="ghost" />
        <Button>
          Inbox <Count tone="primary">12</Count>
        </Button>
      </Example>
      <Sub>Toggle buttons</Sub>
      <Example>
        <ToggleButton icon={Pin} defaultPressed>Pinned</ToggleButton>
        <ToggleButton icon={Star}>Follow</ToggleButton>
        <span className="u-row u-gap-1">
          <ToggleButton icon={Bold} iconOnly variant="ghost" aria-label="Bold" defaultPressed />
          <ToggleButton icon={Italic} iconOnly variant="ghost" aria-label="Italic" />
          <ToggleButton icon={Underline} iconOnly variant="ghost" aria-label="Underline" />
        </span>
      </Example>
      <Sub>Hold to confirm and progress</Sub>
      <Example>
        <HoldButton icon={Trash2} onConfirm={() => toast({ title: 'Draft deleted' })}>Hold to delete</HoldButton>
        <HoldButton variant="secondary" icon={Archive} duration={800} onConfirm={() => toast({ title: 'Chart archived' })}>Hold to archive</HoldButton>
        <ProgressDemo />
      </Example>
      <Sub>Floating action button</Sub>
      <Example>
        <Fab icon={Plus} label="New patient" />
        <Fab icon={Plus} label="New patient" extended />
        <Fab icon={Plus} label="New note" variant="secondary" size="md" />
      </Example>
      <DoDont
        do={['Use hold-to-confirm for destructive actions that cannot be undone and happen often enough that a dialog would annoy.', 'Give every icon-only button an aria-label.']}
        dont={['Put more than one FAB on a screen.', 'Use a toggle button for a one-off action; it must stay on.']}
      />
    </>
  );
}

/* ------------------------------------------------------------ Specialised inputs */

function SpecialInputsSection() {
  const [amount, setAmount] = useState<number | null>(1250);
  return (
    <>
      <Example col>
        <div className="ds-grid-2">
          <Field label="Copay" hint={amount == null ? 'Empty' : `Stored as ${amount}`}>
            <CurrencyInput value={amount} onValueChange={setAmount} />
          </Field>
          <Field label="Claim amount (EUR)">
            <CurrencyInput currency="EUR" locale="de-DE" defaultValue={89.5} />
          </Field>
          <Field label="Mobile phone">
            <PhoneInput placeholder="(512) 555-0182" />
          </Field>
          <Field label="Practice website">
            <UrlInput placeholder="northsideclinic.com" />
          </Field>
          <Field label="Email">
            <Input type="email" placeholder="name@clinic.org" autoComplete="email" />
          </Field>
          <Field label="Time zone">
            <TimezoneSelect defaultValue="America/Chicago" />
          </Field>
        </div>
      </Example>
      <Sub>Language selector</Sub>
      <Example>
        <LanguageSelect defaultValue="en" aria-label="Language" />
        <LanguageSelect defaultValue="es" size="sm" aria-label="Language" />
      </Example>
    </>
  );
}

/* ------------------------------------------------------------ Floating labels */

function FloatingSection() {
  return (
    <Example col>
      <div className="ds-grid-2">
        <FloatingInput label="First name" defaultValue="Maria" />
        <FloatingInput label="Last name" />
        <FloatingInput label="Email" type="email" />
        <FloatingInput label="Member ID" invalid defaultValue="W2049" />
      </div>
    </Example>
  );
}

/* ------------------------------------------------------------ Validation summary */

function ErrorSummarySection() {
  return (
    <Example col>
      <ErrorSummary
        errors={[
          { field: 'es-dob', message: 'Enter date of birth as MM/DD/YYYY' },
          { field: 'es-member', message: 'Member ID must be 9 characters' },
        ]}
      />
      <div className="ds-grid-2">
        <Field label="Date of birth" error="Enter date of birth as MM/DD/YYYY">
          <Input id="es-dob" defaultValue="13/45/1968" />
        </Field>
        <Field label="Member ID" error="Member ID must be 9 characters">
          <Input id="es-member" defaultValue="W2049" />
        </Field>
      </div>
    </Example>
  );
}

/* ------------------------------------------------------------ Form wizard */

function WizardSection() {
  const [name, setName] = useState('');
  const [plan, setPlan] = useState('team');
  const { toast } = useToast();
  return (
    <Example sunk col>
      <FormWizard
        onFinish={() => toast({ title: 'Workspace created' })}
        finishLabel="Create workspace"
        steps={[
          {
            title: 'Workspace',
            description: 'What your team will see in the sidebar.',
            content: (
              <Field label="Workspace name">
                <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Northside Clinic" />
              </Field>
            ),
            validate: () => (name.trim() ? null : 'Name the workspace to continue.'),
          },
          {
            title: 'Plan',
            description: 'You can change this later.',
            content: (
              <>
                <Label>Plan</Label>
                <SegmentedControl options={[{ value: 'solo', label: 'Solo' }, { value: 'team', label: 'Team' }, { value: 'org', label: 'Organisation' }]} value={plan} onChange={setPlan} aria-label="Plan" />
              </>
            ),
          },
          {
            title: 'Review',
            content: (
              <p className="u-sm u-m-0">
                <span className="u-muted">Workspace</span> {name || '—'} · <span className="u-muted">Plan</span> {plan}
              </p>
            ),
          },
        ]}
      />
    </Example>
  );
}

export const actionsExtra: DocSection[] = [
  {
    id: 'button-patterns',
    title: 'Button patterns',
    lead: 'Dropdown, copy, badge, toggle, hold-to-confirm, progress and floating action buttons. All are Button underneath, so sizes and variants carry over.',
    Render: ButtonPatternsSection,
  },
];

export const formsExtra: DocSection[] = [
  {
    id: 'specialized-inputs',
    title: 'Specialised inputs',
    lead: 'Currency with grouped digits, phone with country code, URL with a fixed scheme, email, time zone and language.',
    Render: SpecialInputsSection,
  },
  {
    id: 'floating-labels',
    title: 'Floating labels',
    lead: 'For short, spacious forms such as sign-in and onboarding. Use top labels in dense working forms.',
    Render: FloatingSection,
  },
  {
    id: 'validation',
    title: 'Validation summary',
    lead: 'On submit, list every error at the top and link each to its field. Field messages stay in place.',
    Render: ErrorSummarySection,
  },
  {
    id: 'form-wizard',
    title: 'Form wizard',
    lead: 'One step at a time with a stepper, per-step validation and Back / Continue in a fixed footer.',
    Render: WizardSection,
  },
];
