import { useState } from 'react';
import { Calendar, Home, Inbox, MessageSquare, Settings, Users } from 'lucide-react';
import {
  Avatar, BottomNav, Button, ErrorPage, HoverCard, List, ListItem, PageLoader, Progress, SegmentedControl, SplitPane, Switcher, Tag, Tour,
} from '@/zapkart';
import { DoDont, Example, Sub } from '../components/Example';
import type { DocSection } from '../types';

const TABS = [
  { value: 'home', label: 'Today', icon: Home },
  { value: 'pts', label: 'Patients', icon: Users },
  { value: 'cal', label: 'Schedule', icon: Calendar },
  { value: 'inbox', label: 'Inbox', icon: Inbox, badge: 4 },
  { value: 'me', label: 'Settings', icon: Settings },
];

function MobileNavSection() {
  return (
    <>
      <Example sunk>
        <div className="ds-phone">
          <div className="ds-phone-screen" />
          <BottomNav items={TABS} defaultValue="pts" />
        </div>
        <div className="ds-phone">
          <div className="ds-phone-screen" />
          <div style={{ padding: '0 0 16px' }}>
            <BottomNav items={TABS.slice(0, 4)} variant="floating" defaultValue="cal" />
          </div>
        </div>
      </Example>
      <DoDont do={['Keep 3–5 destinations, each a noun.', 'Badge only what needs attention now.']} dont={['Put actions (New, Delete) in the tab bar; use a FAB.', 'Hide labels in the bar variant.']} />
    </>
  );
}

function SwitchersSection() {
  return (
    <>
      <Example sunk>
        <div className="mn-card" style={{ width: 280, padding: 6 }}>
          <Switcher
            heading="Workspaces"
            items={[
              { id: 'n', name: 'Northside Clinic', meta: 'Team · 24 members' },
              { id: 'a', name: 'Austin Heart Partners', meta: 'Organisation · 112 members' },
              { id: 's', name: 'Sandbox', meta: 'Personal' },
            ]}
            createLabel="Create workspace"
          />
        </div>
        <div className="mn-card" style={{ width: 280, padding: 6 }}>
          <Switcher
            kind="person"
            heading="Accounts"
            items={[
              { id: '1', name: 'Hannah Lee', meta: 'hannah@northside.clinic' },
              { id: '2', name: 'Omar Haddad', meta: 'omar@austinheart.org' },
            ]}
            createLabel="Add account"
          />
        </div>
        <div className="mn-card" style={{ width: 280, padding: 6 }}>
          <Switcher
            kind="team"
            heading="Projects"
            items={[
              { id: 'p1', name: 'Diabetes outreach', meta: 'Q1 2027' },
              { id: 'p2', name: 'Prior-auth backlog', meta: 'Ongoing' },
            ]}
          />
        </div>
      </Example>
    </>
  );
}

function SplitPaneSection() {
  return (
    <>
      <Example sunk col>
        <SplitPane defaultSize={38} height={300}>
          <List>
            {['Maria Delgado', 'Robert Chen', 'Priya Nair', 'Thomas Becker'].map((n, i) => (
              <ListItem key={n} leading={<Avatar name={n} size="sm" />} title={n} sub={`MRN 20${481 + i * 36}`} selected={i === 0} />
            ))}
          </List>
          <div className="u-p-5 u-col u-gap-2">
            <strong>Maria Delgado</strong>
            <span className="u-sm u-muted">58 · Female · BlueCross PPO</span>
            <span className="u-row u-gap-2 u-mt-2"><Tag hue="orange">Overdue HbA1c</Tag><Tag hue="blue">Eye exam due</Tag></span>
          </div>
        </SplitPane>
      </Example>
      <Sub>Vertical</Sub>
      <Example sunk col>
        <SplitPane direction="vertical" defaultSize={55} height={280}>
          <div className="u-p-4 u-sm">Note editor</div>
          <div className="u-p-4 u-sm u-muted">Transcript</div>
        </SplitPane>
      </Example>
    </>
  );
}

function HoverCardSection() {
  return (
    <Example>
      <span className="u-sm">
        Referred by{' '}
        <HoverCard trigger={<a href="#hc" onClick={(e) => e.preventDefault()}>Dr. Hannah Lee</a>}>
          <div className="u-row u-gap-3">
            <Avatar name="Hannah Lee" size="lg" />
            <div className="u-col">
              <strong>Dr. Hannah Lee</strong>
              <span className="u-sm u-muted">Internal medicine · Northside Clinic</span>
            </div>
          </div>
          <p className="u-sm u-muted u-mb-2 u-mt-3">Primary care for 412 patients. Accepting referrals on Tuesdays and Thursdays.</p>
          <Button size="sm" block>Message</Button>
        </HoverCard>
        {' '}on Dec 12.
      </span>
    </Example>
  );
}

function TourSection() {
  const [open, setOpen] = useState(false);
  return (
    <Example col>
      <div className="u-row u-gap-2">
        <Button id="tour-a" icon={MessageSquare}>Inbox</Button>
        <Button id="tour-b" icon={Calendar}>Schedule</Button>
        <Button id="tour-c" variant="ai">Draft with AI</Button>
        <span className="mn-spacer" />
        <Button variant="primary" onClick={() => setOpen(true)}>Start tour</Button>
      </div>
      <Tour
        open={open}
        onClose={() => setOpen(false)}
        steps={[
          { target: '#tour-a', title: 'Messages land here', body: 'Patient messages and care-team notes share one inbox, sorted by urgency.' },
          { target: '#tour-b', title: 'Your day at a glance', body: 'Today’s visits, with rooming status updated live by the front desk.' },
          { target: '#tour-c', title: 'Let AI draft the note', body: 'Violet always means AI did the work. You review and sign.' },
        ]}
      />
    </Example>
  );
}

function LoadersSection() {
  const [scope, setScope] = useState('inline');
  return (
    <>
      <Example col>
        <SegmentedControl options={[{ value: 'inline', label: 'Inline' }, { value: 'overlay', label: 'Overlay' }, { value: 'det', label: 'Determinate' }]} value={scope} onChange={setScope} aria-label="Loader" />
        <div className="mn-card" style={{ position: 'relative', minHeight: 200, display: 'grid', placeItems: 'center' }}>
          {scope === 'overlay' && (
            <div className="u-p-5 u-col u-gap-2" style={{ width: '100%' }}>
              <strong>Lab results</strong>
              <Progress value={40} />
              <span className="u-sm u-muted">Chemistry panel · collected Dec 12</span>
            </div>
          )}
          {scope === 'inline' && <PageLoader label="Loading worklist" />}
          {scope === 'overlay' && <PageLoader scope="overlay" label="Refreshing results" />}
          {scope === 'det' && <PageLoader brand progress={64} label="Importing 1,284 records" />}
        </div>
      </Example>
    </>
  );
}

function ErrorPagesSection() {
  const [kind, setKind] = useState<'404' | '403' | '500' | 'offline' | 'maintenance'>('404');
  return (
    <Example col>
      <SegmentedControl
        options={[{ value: '404', label: '404' }, { value: '403', label: '403' }, { value: '500', label: '500' }, { value: 'offline', label: 'Offline' }, { value: 'maintenance', label: 'Maintenance' }]}
        value={kind}
        onChange={(v) => setKind(v as typeof kind)}
        aria-label="Error type"
      />
      <div className="mn-card">
        <ErrorPage
          kind={kind}
          actions={
            <>
              <Button variant="primary">Go to worklist</Button>
              <Button>Contact support</Button>
            </>
          }
        />
      </div>
    </Example>
  );
}

export const navExtra: DocSection[] = [
  { id: 'mobile-navigation', title: 'Mobile navigation', lead: 'A bottom tab bar for 3–5 destinations, or a floating pill that shows only the active label.', Render: MobileNavSection },
  { id: 'switchers', title: 'Switchers', lead: 'Workspace, account and project switchers for the top of a sidebar. Organisations get initials, people get portraits.', Render: SwitchersSection },
];
export const layoutExtra: DocSection[] = [
  { id: 'split-pane', title: 'Split pane', lead: 'Master–detail and editor layouts with a draggable divider. Arrow keys resize by 2%, Home and End jump to the limits.', Render: SplitPaneSection },
];
export const overlaysExtra: DocSection[] = [
  { id: 'hover-card', title: 'Hover card', lead: 'A rich preview of a person or record on hover or focus. Never the only place information lives.', Render: HoverCardSection },
  { id: 'tour', title: 'Product tour', lead: 'Spotlights one element at a time with a short explanation. Escape or Skip ends it.', Render: TourSection },
];
export const feedbackExtra: DocSection[] = [
  { id: 'page-loaders', title: 'Page loaders', lead: 'Inline for a region, overlay when data is already on screen, branded and determinate for long imports.', Render: LoadersSection },
  { id: 'error-pages', title: 'Error pages', lead: 'Not found, no access, server error, offline and maintenance, each saying what happened and what to do next.', Render: ErrorPagesSection },
];
