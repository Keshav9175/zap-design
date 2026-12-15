import { useState } from 'react';
import { Briefcase, CalendarPlus, Ellipsis, Mail, MessageSquare, Mic, Phone, Play, RefreshCw, Sparkles } from 'lucide-react';
import {
  AISuggestion, AskBar, Avatar, Button, Sequence, SequenceStep, SuggestionChip, Suggestions, Text, TypingIndicator, VoiceWave,
  useToast, type SuggestionItem,
} from '@/zapkart';
import { DoDont, Example, Label, Note, Sub } from '../components/Example';
import type { DocGroup } from '../types';

const SUGGESTIONS: SuggestionItem[] = [
  {
    title: 'Uncontrolled hypertension',
    text: 'Patients with three or more readings above 140/90 in the last 90 days and no visit scheduled.',
    prompt: 'Patients with 3+ BP readings above 140/90 in 90 days and no visit scheduled',
  },
  {
    title: 'Overdue cancer screenings',
    text: 'Women 50–74 without a mammogram in two years.',
    swatch: ['#fff7a8', '#d8ffcf'],
    prompt: 'Women 50–74 without a mammogram in two years',
  },
  {
    title: 'Recent ER visits',
    text: 'Discharged in the last 7 days without a follow-up booked.',
    swatch: ['#d8ffcf', '#99fff9'],
    prompt: 'ER discharges in the last 7 days with no follow-up booked',
  },
  {
    title: 'Rising-risk diabetics',
    text: 'A1c trending up across the last three results.',
    swatch: ['#d1e3fd', '#f0c0ff'],
    prompt: 'Diabetic patients with A1c rising across the last three results',
  },
];

function AskDemo() {
  const [query, setQuery] = useState('');
  const [busy, setBusy] = useState(false);
  const { toast } = useToast();
  const run = (q: string) => {
    setBusy(true);
    window.setTimeout(() => {
      setBusy(false);
      toast({ title: '24 patients match', text: q, tone: 'ai' });
    }, 1200);
  };
  return (
    <>
      <Text variant="page-title" as="h3" style={{ textAlign: 'center' }}>How would you describe the patients you want to find?</Text>
      <AskBar
        value={query}
        onChange={setQuery}
        onSubmit={run}
        busy={busy}
        label="Describe patients"
        placeholder="Diabetic patients over 50 with no A1c in 6 months"
      />
      <Suggestions label="Suggestions tailored for you" items={SUGGESTIONS} onSelect={(item) => setQuery(item.prompt ?? '')} />
      <Text variant="caption" style={{ textAlign: 'center' }}>AI outputs can be misleading or wrong.</Text>
    </>
  );
}

function AskSection() {
  return (
    <>
      <Example col>
        <AskDemo />
      </Example>
      <Sub>Single suggestion chip</Sub>
      <Example>
        <SuggestionChip
          title="Rising-risk diabetics"
          text="A1c trending up across the last three results."
          swatch={['#d1e3fd', '#f0c0ff']}
          style={{ maxWidth: 320 }}
        />
      </Example>
      <DoDont
        do={['Write the placeholder as a real example query.', 'Fill the bar from a suggestion so people can edit it before running.']}
        dont={['Run a suggestion straight away without showing the query.', 'Drop the "AI outputs can be wrong" caption.']}
      />
    </>
  );
}

function SequenceDemo() {
  const [delay, setDelay] = useState(1);
  return (
    <Sequence aria-label="Outreach plan">
      <SequenceStep
        icon={Mail}
        step={1}
        title="Email"
        menu={<Button variant="ghost" size="xs" iconOnly icon={Ellipsis} aria-label="More" />}
        fields={[{ label: 'Subject:', value: 'Saw you liked the event post' }]}
      >
        <p>Hi Mike,</p>
        <p>Saw your post about attending HumanX. Would you be open to meeting up?</p>
      </SequenceStep>
      <SequenceStep icon={Briefcase} step={2} title="Social connection" when="After 0 days">
        <textarea className="mn-textarea" placeholder="Write your message here…" aria-label="Connection note" maxLength={300} style={{ minHeight: 60 }} />
        <div className="u-row u-end u-mt-1 mn-counter">0 / 300</div>
      </SequenceStep>
      <SequenceStep
        icon={Mic}
        step={3}
        title="AI voice message"
        when={`After ${delay} day${delay === 1 ? '' : 's'}`}
        onWhenClick={() => setDelay((d) => (d % 3) + 1)}
      >
        <p>Hi Mike, just sent you an email about HumanX. Let me know if you can meet there.</p>
        <div className="mn-audio u-mt-2">
          <Button variant="ghost" size="xs" iconOnly icon={Play} aria-label="Play" />
          <span>00:00 / 00:03</span>
          <span className="mn-spacer" />
          <Sparkles className="mn-icon--sm" aria-hidden />
        </div>
      </SequenceStep>
    </Sequence>
  );
}

function SequenceSection() {
  return (
    <>
      <Example col>
        <SequenceDemo />
      </Example>
      <Sub>Care-gap outreach with progress</Sub>
      <Example col sunk>
        <Sequence aria-label="Recommended outreach">
          <SequenceStep icon={MessageSquare} step={1} title="Text message" done>
            <p>Hi Maria, this is Dr. Lee's office at Northside Family Medicine. You're due for a quick A1c blood test. Reply 1 to book a lab-only visit this week, or call (512) 555-0100.</p>
          </SequenceStep>
          <SequenceStep icon={Mail} step={2} title="Portal message" when="After 1 day" active fields={[{ label: 'Subject:', value: 'Your diabetes check-in is due' }]}>
            <p>We'd like to check how you're doing and update your A1c. You can book a lab slot directly from this message.</p>
          </SequenceStep>
          <SequenceStep icon={Phone} step={3} title="Care coordinator call" when="After 2 days">
            <p>Call script: confirm preferred lab location, check medication adherence (metformin 1000 mg BID), offer transport help.</p>
          </SequenceStep>
          <SequenceStep icon={CalendarPlus} step={4} title="Schedule lab visit" when="After 3 days">
            <p>Auto-book the next open lab slot at Northside and send a confirmation by the patient's preferred channel.</p>
          </SequenceStep>
        </Sequence>
      </Example>
      <Note>Done steps turn the icon box emerald; the step being edited gets a blue ring. Pass onWhenClick to make the delay a control.</Note>
    </>
  );
}

function SuggestionDemo() {
  const [subjective, setSubjective] = useState<string[]>(['Six-month diabetes follow-up. Burning and tingling in both feet for 2 months, worse at night.']);
  const { toast } = useToast();
  return (
    <div className="u-col" style={{ maxWidth: 560 }}>
      <Text variant="label">Subjective</Text>
      {subjective.map((p, i) => (
        <Text key={i}>{p}</Text>
      ))}
      <AISuggestion
        source="From transcript · 04:12"
        editable
        onAccept={(text) => {
          setSubjective((s) => [...s, text]);
          toast({ title: 'Added to Subjective', text: 'Activity and diet details from the transcript.', tone: 'ai' });
        }}
        onDismiss={() => toast({ title: 'Suggestion dismissed', text: 'Copilot will not suggest this again for this visit.', tone: 'info' })}
      >
        Walks 20 minutes three times a week since October and has stopped buying soda.
      </AISuggestion>
    </div>
  );
}

function SuggestionSection() {
  return (
    <>
      <Example col>
        <SuggestionDemo />
      </Example>
      <Sub>Custom actions and read-only draft</Sub>
      <Example col>
        <AISuggestion
          source="Copilot drafted a reply from these results and the last visit note"
          style={{ maxWidth: 560 }}
          actions={
            <>
              <Button variant="ai" size="xs">Use draft</Button>
              <Button variant="ghost" size="xs" icon={RefreshCw}>Regenerate</Button>
            </>
          }
        >
          Hi Maria, your A1c came back at 8.1%, a little better than last time. Dr. Lee would like to start a new medicine to protect your kidneys. Reply here with any questions.
        </AISuggestion>
        <AISuggestion source="Copilot draft" className="u-m-0" style={{ maxWidth: 560 }}>
          Outreach message ready. It explains the lab order and offers three slots this week.
        </AISuggestion>
      </Example>
      <DoDont
        do={['Name the source: transcript time, confidence or the records used.', 'Let people edit before accepting.']}
        dont={['Insert AI text into the record without an accept.', 'Use the violet dashed card for human-written content.']}
      />
    </>
  );
}

function StatusSection() {
  return (
    <>
      <Example>
        <div className="mn-msg">
          <Avatar name="Maria Delgado" size="sm" />
          <TypingIndicator label="Maria Delgado is typing" />
        </div>
        <TypingIndicator label="Copilot is drafting" />
      </Example>
      <Label>Voice message</Label>
      <Example>
        <div className="mn-audio" style={{ width: 320 }}>
          <Button variant="primary" size="sm" iconOnly icon={Play} aria-label="Play" />
          <VoiceWave progress={30} label="Voice message, 12 seconds" />
          <span>0:03 / 0:12</span>
        </div>
      </Example>
    </>
  );
}

const group: DocGroup = {
  title: 'AI patterns',
  sections: [
    {
      id: 'ask',
      title: 'Ask bar & suggestions',
      lead: 'Natural-language search with tailored starting points. Always show the "AI outputs can be wrong" note beneath.',
      Render: AskSection,
    },
    {
      id: 'sequence',
      title: 'Sequence',
      lead: 'Multi-step plans connected by a node line. Each step has a violet icon box, a delay control and a menu. Use it for outreach and follow-up plans Copilot proposes, not for generic steppers.',
      Render: SequenceSection,
    },
    {
      id: 'ai-suggestion',
      title: 'AI suggestion',
      lead: 'Inline proposals in violet with a dashed border. Nothing enters the record until a person accepts it; dismissing tells Copilot not to suggest it again.',
      Render: SuggestionSection,
    },
    {
      id: 'ai-status',
      title: 'Typing & voice',
      lead: 'Show that someone, or Copilot, is composing, and render voice messages as a waveform beside a play button.',
      Render: StatusSection,
    },
  ],
};
export default group;
