import { CalendarClock, ClipboardList, HeartPulse, Search } from 'lucide-react';
import { Accordion, AccordionGroup, Checklist, FilterPanel, FilterSection, PlanCard } from '@/zapkart';
import { DoDont, Example, Note, Sub } from '../components/Example';
import type { DocGroup } from '../types';

function AccordionSection() {
  return (
    <>
      <Example style={{ alignItems: 'flex-start' }}>
        <AccordionGroup variant="card" style={{ flex: 1, minWidth: 260 }}>
          <Accordion title="Advanced settings" defaultOpen>
            Limit to patients seen in the last 24 months and exclude hospice enrollees.
          </Accordion>
          <Accordion title="Quiet hours">No outreach between 8 PM and 8 AM patient local time.</Accordion>
        </AccordionGroup>
        <AccordionGroup exclusive style={{ flex: 1, minWidth: 260 }}>
          <Accordion title="Visit summary" defaultOpen>
            Follow-up for type 2 diabetes. A1c 7.2%, down from 7.9%. Foot exam shows mild neuropathy.
          </Accordion>
          <Accordion title="Medications">Metformin 1000 mg twice daily · Lisinopril 20 mg daily.</Accordion>
          <Accordion title="Care plan">Recheck kidney labs in two weeks. Podiatry referral sent.</Accordion>
        </AccordionGroup>
      </Example>
      <Note>exclusive keeps one item open at a time (native details name), useful for long summaries on small screens.</Note>
      <DoDont
        do={['Use the card variant for optional settings inside a form.', 'Keep summaries short enough to scan when everything is closed.']}
        dont={['Hide required fields inside a closed accordion.', 'Nest accordions more than one level deep.']}
      />
    </>
  );
}

function FilterPanelSection() {
  return (
    <Example style={{ alignItems: 'flex-start' }}>
      <FilterPanel label="Patient filters">
        <FilterSection label="Patients">
          <Accordion title="Conditions" icon={HeartPulse}>
            <label className="mn-check"><input className="mn-checkbox" type="checkbox" />Type 2 diabetes</label>
            <label className="mn-check"><input className="mn-checkbox" type="checkbox" />Hypertension</label>
            <label className="mn-check"><input className="mn-checkbox" type="checkbox" />CKD stage 3</label>
          </Accordion>
          <Accordion title="Care gaps" icon={ClipboardList} defaultOpen>
            <div className="mn-input-group">
              <Search aria-hidden />
              <input className="mn-input mn-input--sm" placeholder="Search care gaps…" aria-label="Search care gaps" />
            </div>
            <label className="mn-check"><input className="mn-checkbox" type="checkbox" defaultChecked />A1c overdue</label>
            <label className="mn-check"><input className="mn-checkbox" type="checkbox" />Diabetic eye exam due</label>
            <label className="mn-check"><input className="mn-checkbox" type="checkbox" />Foot exam due</label>
          </Accordion>
        </FilterSection>
        <FilterSection label="Activity">
          <Accordion title="Last visit" icon={CalendarClock}>
            <label className="mn-check"><input className="mn-radio" type="radio" name="last-visit" defaultChecked />Within 6 months</label>
            <label className="mn-check"><input className="mn-radio" type="radio" name="last-visit" />6 to 12 months</label>
            <label className="mn-check"><input className="mn-radio" type="radio" name="last-visit" />Over 12 months</label>
          </Accordion>
        </FilterSection>
      </FilterPanel>
    </Example>
  );
}

function ChecklistSection() {
  return (
    <>
      <Example style={{ alignItems: 'flex-start' }}>
        <Checklist
          title="Pre-visit prep · Maria Delgado"
          style={{ width: 360, maxWidth: '100%' }}
          defaultValue={['intake', 'meds']}
          items={[
            { id: 'intake', label: 'Intake form received' },
            { id: 'meds', label: 'Medication list reconciled' },
            { id: 'labs', label: 'A1c and kidney labs resulted', description: 'Drawn Dec 10 at Elm Street lab' },
            { id: 'interp', label: 'Spanish interpreter booked' },
            { id: 'consent', label: 'Recording consent on file' },
          ]}
        />
      </Example>
      <Sub>Read-only</Sub>
      <Example>
        <Checklist
          readOnly
          items={[
            { id: 'a', label: 'Bring your glucose meter' },
            { id: 'b', label: 'No fasting needed for this visit' },
            { id: 'c', label: 'Arrive 10 minutes early to check in' },
          ]}
        />
      </Example>
      <Note>The bar turns green only when every item is done. Read-only lists use the same green check as plan features.</Note>
    </>
  );
}

function PlansSection() {
  return (
    <Example sunk col>
      <div className="ds-grid-3">
        <PlanCard
          name="Clinic"
          price="$89"
          period="/ provider / mo"
          current
          features={['Charting & e-prescribing', 'Scheduling & reminders', 'Patient portal']}
        />
        <PlanCard
          name="Practice"
          price="$149"
          period="/ provider / mo"
          recommended
          badge="Popular"
          actionLabel="Start free trial"
          features={['Everything in Clinic', 'AI scribe & care-gap Copilot', 'Revenue cycle tools']}
        />
        <PlanCard
          name="Health system"
          price="Custom"
          actionLabel="Talk to us"
          features={['SSO & audit exports', 'FHIR & HL7 integrations', 'Dedicated success team']}
        />
      </div>
    </Example>
  );
}

const group: DocGroup = {
  title: 'Layout',
  sections: [
    {
      id: 'accordion',
      title: 'Accordion',
      lead: 'Progressive disclosure for secondary content. Plain rows for side panels, the card variant for optional settings inside forms.',
      Render: AccordionSection,
    },
    {
      id: 'filter-panel',
      title: 'Filter panel',
      lead: 'A narrow left column of grouped, collapsible filters for worklists and patient lists. Icons name each filter; open the group people use most.',
      Render: FilterPanelSection,
    },
    {
      id: 'checklist',
      title: 'Checklist',
      lead: 'Tasks people tick off, with progress. Use for prep and onboarding steps that can happen in any order; use a stepper when order matters.',
      Render: ChecklistSection,
    },
    {
      id: 'plans',
      title: 'Plan cards',
      lead: 'Pricing tiers side by side. Recommend at most one plan, mark the current one, and keep feature lists parallel so they compare line by line.',
      Render: PlansSection,
    },
  ],
};
export default group;
