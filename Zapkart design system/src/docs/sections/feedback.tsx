import { useState } from 'react';
import { Play, Siren, Sparkles } from 'lucide-react';
import {
  Alert, Banner, Button, EmptyState, HealthBar, Illustration, LoadingOverlay, Progress, Ring, Segments, Skeleton, Spinner,
  Toast, illustrationNames, useToast, type IllustrationName,
} from '@/zapkart';
import { DoDont, Example, Label, Note, Sub } from '../components/Example';
import type { DocGroup } from '../types';

function AlertsSection() {
  return (
    <>
      <Example col>
        <Alert dismissible title="Insurance re-verification due" text="Coverage was last checked 92 days ago." />
        <Alert tone="success" title="Claim accepted" text="Clearinghouse returned 277CA with no errors." />
        <Alert
          tone="warning"
          title="Possible drug interaction"
          text="Lisinopril with potassium supplements may raise potassium levels."
          actions={
            <>
              <Button size="sm">Review</Button>
              <Button variant="ghost" size="sm">Override</Button>
            </>
          }
        />
        <Alert tone="danger" icon={Siren} title="Critical result: potassium 6.4 mmol/L" text="Called to Dr. Lee at 10:42 AM. Acknowledge within 30 minutes." />
        <Alert tone="ai" title="3 visit summaries drafted" text="AI outputs can be misleading or wrong. Review before signing." />
      </Example>
      <Sub>Banners</Sub>
      <Example col>
        <Banner>
          Scheduled maintenance Sunday 2–3 AM CT. <a href="#alerts">Details</a>
        </Banner>
        <Banner tone="primary" icon={Sparkles}>
          The State of Agentic Care 2026 report is out. <a href="#alerts">Read report</a>
        </Banner>
        <Banner tone="warning" dismissible>
          e-Prescribing is running slowly. Orders still go through. <a href="#alerts">Status page</a>
        </Banner>
      </Example>
      <DoDont
        do={['Say what happened in the title and what to do in the text.', 'Use danger only for results or failures that need action now.']}
        dont={['Stack several alerts in one panel; merge them or use a list.', 'Use the ai tone for anything a person wrote.']}
      />
    </>
  );
}

function ToastDemo() {
  const { toast } = useToast();
  return (
    <>
      <Button onClick={() => toast({ title: 'Note signed', text: 'Visit note sent to the chart.' })}>Success toast</Button>
      <Button
        onClick={() =>
          toast({
            title: 'Message archived',
            tone: 'info',
            action: 'Undo',
            onAction: () => toast({ title: 'Message restored', tone: 'info' }),
          })
        }
      >
        With undo
      </Button>
      <Button onClick={() => toast({ title: "Couldn't reach the pharmacy", text: "We'll retry in 5 minutes.", tone: 'danger' })}>Error toast</Button>
      <Button onClick={() => toast({ title: 'Summary drafted', tone: 'ai' })}>AI toast</Button>
    </>
  );
}

function ToastsSection() {
  return (
    <>
      <Example>
        <ToastDemo />
      </Example>
      <Example>
        <Toast static title="Outreach started" text="Step 1 sends tonight at 6:00 PM." style={{ width: 340 }} />
      </Example>
    </>
  );
}

function ProgressSection() {
  return (
    <>
      <Example col>
        <Progress value={64} label="Chart import" />
        <Progress value={92} tone="success" size="sm" label="Claims accepted" />
        <Progress value={38} tone="ai" size="lg" label="Copilot summarising visits" />
      </Example>
      <Example>
        <Spinner />
        <Spinner size="lg" />
        <Ring value={72} label="Care gaps closed" />
        <Ring value={40} tone="warning" label="Outreach response rate" />
        <HealthBar label="Eligibility active" />
        <HealthBar tone="warning" label="Eligibility needs review" />
        <HealthBar tone="danger" label="Eligibility inactive" />
        <Segments value={3} total={4} label="Outreach steps sent" style={{ width: 140 }} />
      </Example>
      <Sub>Skeleton and loading</Sub>
      <Example col>
        <div className="u-row u-gap-3">
          <Skeleton circle width={36} />
          <div className="u-col u-grow">
            <Skeleton width="40%" />
            <Skeleton width="70%" />
          </div>
        </div>
        <LoadingOverlay className="mn-card" style={{ height: 90 }} label="Loading results">
          <div className="mn-card-body u-muted">Loading results…</div>
        </LoadingOverlay>
      </Example>
      <Note>Show a spinner only after about 300 ms, and pair it with text when the wait is longer than a second. Use skeletons when you know the shape of what is coming.</Note>
    </>
  );
}

const ILLO_LABELS: Record<IllustrationName, string> = {
  patients: 'Worklist clear',
  inbox: 'Inbox zero',
  calendar: 'No appointments',
  search: 'No results',
  lab: 'Results pending',
  ai: 'AI drafting',
  success: 'Success',
  error: 'Connection lost',
};

function EmptySection() {
  return (
    <>
      <Example>
        <div className="ds-grid-2" style={{ width: '100%' }}>
          <EmptyState
            illustration="patients"
            title="37 patients are ready"
            text="Pick one from the list to review their care gap and outreach plan."
            actions={<Button variant="primary" size="sm" icon={Play}>See how Copilot works</Button>}
          />
          <EmptyState
            illustration="error"
            code="404"
            title="We can't find that chart"
            text="It may have been merged with another record, or you may not have access."
            actions={
              <>
                <Button size="sm">Go back</Button>
                <Button variant="primary" size="sm">Search patients</Button>
              </>
            }
          />
        </div>
      </Example>
      <Sub>Illustration set</Sub>
      <Note>One line weight (1.6), one paper fill, one accent per drawing. Lines follow the text colour, so they invert in dark mode. Use them only for empty, success and error moments, never as decoration.</Note>
      <Example>
        <div className="mn-card-grid" style={{ width: '100%' }}>
          {illustrationNames.map((name) => (
            <figure key={name} className="u-col u-center u-m-0">
              <div className="mn-empty-art" style={{ margin: 0 }}>
                <Illustration name={name} />
              </div>
              <figcaption className="mn-t-meta">
                <span className="mn-code">{name}</span> {ILLO_LABELS[name]}
              </figcaption>
            </figure>
          ))}
        </div>
      </Example>
    </>
  );
}

function DismissDemo() {
  const [key, setKey] = useState(0);
  return (
    <>
      <Alert key={key} tone="neutral" dismissible title="Insurance re-verification due" text="Coverage was last checked 92 days ago." onDismiss={() => window.setTimeout(() => setKey((k) => k + 1), 1600)} />
      <Label>Dismissed alerts come back here after a moment so you can try again.</Label>
    </>
  );
}

const group: DocGroup = {
  title: 'Feedback',
  sections: [
    {
      id: 'alerts',
      title: 'Alerts & banners',
      lead: 'Alerts sit inside the content they describe; banners span the app for system-wide notices. Tone is status, so pick it by outcome: neutral for information, emerald for done, amber for needs attention, orange-red for failed or critical, violet only for AI output.',
      Render: () => (
        <>
          <AlertsSection />
          <Sub>Dismissible</Sub>
          <Example col>
            <DismissDemo />
          </Example>
        </>
      ),
    },
    {
      id: 'toasts',
      title: 'Toasts',
      lead: 'Dark, bottom-right, auto-dismiss after about four seconds. Offer Undo for reversible actions instead of a confirm dialog. Call useToast().toast({ title, text, tone, action }).',
      Render: ToastsSection,
    },
    {
      id: 'progress',
      title: 'Progress, spinner, skeleton & loading',
      lead: 'Use a bar when you know how far along the work is, a spinner when you do not, and a skeleton when you know the shape of the result. Every bar is a labelled progressbar for screen readers.',
      Render: ProgressSection,
    },
    {
      id: 'empty',
      title: 'Empty & error states',
      lead: 'Say what is missing and what to do next, with one clear action. Spot illustrations belong only here and in success moments.',
      Render: EmptySection,
    },
  ],
};
export default group;
