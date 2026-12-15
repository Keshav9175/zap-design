import { useState } from 'react';
import {
  Archive, ArrowUpDown, ArrowUpRight, Bell, Bookmark, Bot, Calendar, CalendarPlus, ChartColumn, ChevronDown, ChevronRight,
  CircleHelp, Clock, Copy, Download, ExternalLink, FileText, FlaskConical, Hash, House, Inbox, Info, MessageSquare, Pencil,
  Phone, Pill, Plus, Printer, RefreshCw, Search, Send, Settings, ShieldCheck, SlidersHorizontal, Star, Stethoscope, Trash2,
  User, UserPlus, Users, Workflow,
} from 'lucide-react';
import {
  AppShell, Avatar, Badge, Breadcrumb, BulkBar, Button, CommandPalette, Content, ContextMenu, Dropdown, Logo, Main, Menu,
  MenuItem, MenuLabel, MenuSearch, MenuSelect, MenuSeparator, NavGroup, NavItem, Navbar, Page, PageHeader, Pagination,
  PanelHead, PanelSection, Popover, Rail, RailButton, RailLogo, RailSeparator, RailSpacer, Shortcuts, SideNav, SideNavBack,
  SideNavHead, SideNavSearch, Spacer, Split, SplitButton, StaticTooltip, Stepper, Subbar, Tabs, Text, Toolbar, Tooltip, Topbar,
  useCommandPalette, useToast, type CommandItem,
} from '@/zapkart';
import { DoDont, Example, Label, Note, Sub } from '../components/Example';
import type { DocGroup } from '../types';

/* ------------------------------------------------------------------ Tabs */

const worklistTabs = [
  { value: 'pending', label: 'Pending action', count: 37, content: <Text variant="meta" as="p">37 patients waiting for review.</Text> },
  { value: 'autopilot', label: 'On autopilot', count: 0, content: <Text variant="meta" as="p">Nothing is on autopilot yet.</Text> },
  { value: 'labs', label: 'Labs', icon: FlaskConical, content: <Text variant="meta" as="p">No new lab results.</Text> },
];

function TabsSection() {
  return (
    <Example col>
      <Tabs items={worklistTabs} panelClassName="u-mt-3" aria-label="Worklist" />
      <Label>Numbered (wizard) and primary-coloured</Label>
      <Tabs
        aria-label="Signal setup"
        defaultValue="filters"
        items={[
          { value: 'config', label: 'Configuration', step: 1, done: true },
          { value: 'filters', label: 'Filters', step: 2 },
          { value: 'rules', label: 'Distribution rules', step: 3 },
        ]}
      />
      <Tabs
        variant="primary"
        aria-label="Chart"
        items={[
          { value: 'summary', label: 'Summary' },
          { value: 'visits', label: 'Visits' },
          { value: 'labs', label: 'Labs' },
          { value: 'meds', label: 'Medications' },
        ]}
      />
    </Example>
  );
}

/* ------------------------------------------------------ Breadcrumb, pages */

function PaginationDemo() {
  const [page, setPage] = useState(1);
  return (
    <>
      <Breadcrumb
        items={[
          { label: 'Patients', onClick: () => setPage(1) },
          { label: 'Maria Delgado', onClick: () => setPage(1) },
          { label: 'Visit note' },
        ]}
      />
      <Pagination page={page} onChange={setPage} total={248} pageSize={10} />
    </>
  );
}

function BreadcrumbSection() {
  return (
    <>
      <Example style={{ justifyContent: 'space-between' }}>
        <PaginationDemo />
      </Example>
      <Note>
        With react-router, pass <code>as: Link, to: '/patients'</code> per item. Pagination is controlled with{' '}
        <code>page</code> / <code>onChange</code>; give it <code>total</code> and it writes the “1–10 of 248” summary.
      </Note>
    </>
  );
}

/* --------------------------------------------------------------- Stepper */

const intakeSteps = ['Demographics', 'Insurance', 'Medical history', 'Consent'];

function StepperDemo() {
  const [step, setStep] = useState(2);
  return (
    <>
      <Stepper steps={intakeSteps} current={step} aria-label="Intake progress" />
      <Spacer />
      <Button size="sm" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</Button>
      <Button size="sm" variant="primary" disabled={step === intakeSteps.length - 1} onClick={() => setStep(step + 1)}>Continue</Button>
    </>
  );
}

function StepperSection() {
  return (
    <Example>
      <StepperDemo />
    </Example>
  );
}

/* ------------------------------------------------------------- App shell */

function ShellDemo() {
  const [area, setArea] = useState('copilot');
  const [section, setSection] = useState('copilot');
  const sections: Record<string, string> = {
    profile: 'Profile', calendar: 'Calendar', messaging: 'Messaging settings', copilot: 'Copilot', inbox: 'Inbox',
    integrations: 'Integrations', api: 'API',
  };
  return (
    <AppShell style={{ height: 440, width: '100%' }}>
      <Rail aria-label="Demo rail">
        <RailLogo />
        <RailButton variant="add" icon={Plus} label="New patient" />
        <RailButton icon={House} label="Home" active={area === 'home'} onClick={() => setArea('home')} />
        <RailButton icon={Bot} label="Copilot" badge="9+" active={area === 'copilot'} onClick={() => setArea('copilot')} />
        <RailButton icon={Users} label="Worklist" active={area === 'worklist'} onClick={() => setArea('worklist')} />
        <RailButton icon={Bookmark} label="Lists" dot active={area === 'lists'} onClick={() => setArea('lists')} />
        <RailSeparator />
        <RailButton icon={Send} label="Sequences" active={area === 'sequences'} onClick={() => setArea('sequences')} />
        <RailButton icon={Phone} label="Calls" active={area === 'calls'} onClick={() => setArea('calls')} />
        <RailSpacer />
        <RailButton icon={Settings} label="Settings" active={area === 'settings'} onClick={() => setArea('settings')} />
      </Rail>

      <SideNav aria-label="Settings sections">
        <SideNavHead>
          <SideNavBack onClick={() => setArea('home')}>Settings</SideNavBack>
        </SideNavHead>
        <SideNavSearch placeholder="Search settings" />
        <NavGroup title="Account" collapsible>
          <NavItem icon={User} active={section === 'profile'} onClick={() => setSection('profile')}>Profile</NavItem>
          <NavItem icon={Calendar} active={section === 'calendar'} onClick={() => setSection('calendar')}>Calendar</NavItem>
        </NavGroup>
        <NavGroup title="AI control center" collapsible>
          <NavItem icon={Pencil} active={section === 'messaging'} onClick={() => setSection('messaging')}>Messaging settings</NavItem>
          <NavItem icon={Bot} active={section === 'copilot'} onClick={() => setSection('copilot')}>Copilot</NavItem>
          <NavItem icon={Inbox} count={12} active={section === 'inbox'} onClick={() => setSection('inbox')}>Inbox</NavItem>
        </NavGroup>
        <NavGroup title="Configuration" collapsible>
          <NavItem icon={Workflow} badge={<Badge tone="primary">New</Badge>} active={section === 'integrations'} onClick={() => setSection('integrations')}>Integrations</NavItem>
          <NavItem icon={Hash} active={section === 'api'} onClick={() => setSection('api')}>API</NavItem>
        </NavGroup>
      </SideNav>

      <Main>
        <Topbar
          icon={Bot}
          title={sections[section]}
          actions={
            <>
              <Tooltip label="Search ⌘K" position="bottom">
                <Button variant="ghost" iconOnly icon={Search} aria-label="Search" />
              </Tooltip>
              <Tooltip label="Download" position="bottom">
                <Button variant="ghost" iconOnly icon={Download} aria-label="Download" />
              </Tooltip>
              <Avatar name="Hannah Lee" />
            </>
          }
        />
        <Toolbar bordered>
          <MenuSelect
            aria-label="Sort by"
            options={['Last updated', 'Patient name', 'Due date']}
            trigger={(o) => (
              <button className="mn-chip" type="button">
                <ArrowUpDown aria-hidden />Sort by {o?.label}<ChevronDown aria-hidden />
              </button>
            )}
          />
          <button className="mn-chip" type="button"><SlidersHorizontal aria-hidden />Filters</button>
          <Spacer />
          <Button iconEnd={ArrowUpRight}>Learn more</Button>
          <Button variant="primary" icon={Plus}>New signal</Button>
        </Toolbar>
        <Content page>
          <Page width="narrow">
            <PageHeader
              title={sections[section]}
              description="Choose what Copilot drafts for your review. Nothing is sent to a patient until you approve it."
            />
          </Page>
        </Content>
      </Main>
    </AppShell>
  );
}

const worklist = [
  { name: 'Maria Delgado', meta: '54 · Female · MRN 204-118-337', gap: 'HbA1c overdue' },
  { name: 'Adam Delaney', meta: '61 · Male · MRN 209-552-410', gap: 'Colorectal screening' },
  { name: 'Priya Raman', meta: '47 · Female · MRN 211-047-826', gap: 'Mammogram due' },
];

function SplitDemo() {
  const [tab, setTab] = useState('needs');
  const [selected, setSelected] = useState(0);
  const [checked, setChecked] = useState<number[]>([]);
  const p = worklist[selected];
  return (
    <div className="mn-main" style={{ height: 400, width: '100%' }}>
      <Subbar>
        <Tabs
          aria-label="Worklist"
          value={tab}
          onChange={setTab}
          items={[
            { value: 'needs', label: 'Needs outreach', count: 24 },
            { value: 'auto', label: 'On autopilot', count: 8 },
            { value: 'closed', label: 'Closed', count: 86 },
          ]}
        />
        <Spacer />
        <Button size="sm" icon={CircleHelp}>How Copilot works</Button>
        <Button variant="ghost" size="sm" iconOnly icon={ChartColumn} aria-label="Analytics" />
      </Subbar>
      <Content>
        <Split>
          <section aria-label="Patients">
            <Toolbar>
              <MenuSelect
                aria-label="Provider"
                options={['Dr. Hannah Lee (You)', 'Dr. Omar Haddad', 'All providers']}
                trigger={(o) => (
                  <button className="mn-chip" type="button">
                    <Stethoscope aria-hidden /><span className="mn-chip-key">Provider:</span> {o?.label}<ChevronDown aria-hidden />
                  </button>
                )}
              />
            </Toolbar>
            <ul className="mn-list">
              {worklist.map((w, i) => (
                <li key={w.name} className={i === selected ? 'mn-list-item is-selected' : 'mn-list-item'} onClick={() => setSelected(i)}>
                  <input
                    className="mn-checkbox"
                    type="checkbox"
                    aria-label={`Select ${w.name}`}
                    checked={checked.includes(i)}
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) => setChecked(e.target.checked ? [...checked, i] : checked.filter((c) => c !== i))}
                  />
                  <Avatar name={w.name} />
                  <div className="mn-person-text">
                    <span className="mn-person-name">{w.name}</span>
                    <span className="mn-person-meta">{w.gap}</span>
                  </div>
                </li>
              ))}
            </ul>
            <div style={{ padding: 12 }}>
              <BulkBar count={checked.length} onClear={() => setChecked([])}>
                <Button variant="ghost" size="sm" icon={Send}>Send outreach</Button>
                <Button variant="ghost" size="sm" icon={UserPlus}>Assign</Button>
              </BulkBar>
            </div>
          </section>
          <section aria-label="Patient detail">
            <PanelHead>
              <Avatar name={p.name} size="lg" />
              <div className="mn-person-text u-grow">
                <span className="mn-person-name">{p.name}</span>
                <span className="mn-person-meta">{p.meta}</span>
              </div>
              <Button variant="ghost" size="sm" icon={ChevronRight}>Open chart</Button>
            </PanelHead>
            <PanelSection title="Care gap details" actions={<Button variant="ghost" size="xs" iconOnly icon={Copy} aria-label="Copy" />}>
              <Text variant="body">{p.gap}. Last addressed 14 months ago.</Text>
            </PanelSection>
            <PanelSection title="Recommended outreach">
              <Text variant="meta" as="p">SMS reminder, then a call from the care coordinator after 3 days.</Text>
            </PanelSection>
          </section>
        </Split>
      </Content>
    </div>
  );
}

function ShellSection() {
  return (
    <>
      <Example flush>
        <ShellDemo />
      </Example>
      <Note>
        Below 900px the side nav slides in from the Topbar menu button; below 640px the rail does too. Choosing a nav
        item, clicking outside or pressing Escape closes it. With react-router, pass <code>as={'{NavLink}'}</code> and{' '}
        <code>to</code> to <code>RailButton</code> and <code>NavItem</code> and leave <code>active</code> unset.
      </Note>
      <Sub>Sub-bar, split panes and bulk actions</Sub>
      <Example flush>
        <SplitDemo />
      </Example>
      <Sub>Navbar (patient portal or marketing)</Sub>
      <Example flush col>
        <Navbar
          brand={<Logo mark={false}>Northside Care</Logo>}
          links={
            <>
              <a href="#appointments" onClick={(e) => e.preventDefault()}>Appointments</a>
              <a href="#messages" onClick={(e) => e.preventDefault()}>Messages</a>
              <a href="#billing" onClick={(e) => e.preventDefault()}>Billing</a>
            </>
          }
          actions={
            <>
              <Button variant="soft">Sign in</Button>
              <Button variant="inverse">Book a visit</Button>
            </>
          }
        />
      </Example>
      <DoDont
        do={['Put product areas in the rail and sections of one area in the side nav.', 'Name the current view in the Topbar; keep one primary action there.']}
        dont={['Nest more than two levels of navigation.', 'Use the Navbar inside the clinician app.']}
      />
    </>
  );
}

/* ----------------------------------------------------------------- Menus */

function MenusDemo() {
  const { toast } = useToast();
  return (
    <>
      <Dropdown trigger={<Button iconEnd={ChevronDown}>Actions</Button>}>
        <Menu aria-label="Patient actions">
          <MenuLabel>Patient</MenuLabel>
          <MenuItem icon={CalendarPlus} shortcut="B" onClick={() => toast({ title: 'Booking opened' })}>Book appointment</MenuItem>
          <MenuItem icon={MessageSquare} shortcut="M">Send message</MenuItem>
          <MenuItem icon={Printer}>Print summary</MenuItem>
          <MenuSeparator />
          <MenuItem icon={Archive} danger>Mark inactive</MenuItem>
        </Menu>
      </Dropdown>

      <MenuSelect
        aria-label="Domains"
        options={['All', 'northside.care', 'northside-health.com']}
        trigger={(o) => (
          <button className="mn-chip" type="button">
            <User aria-hidden /><span className="mn-chip-key">Domains:</span> {o?.label}<ChevronDown aria-hidden />
          </button>
        )}
      />

      <ContextMenu
        className="mn-card u-p-4 u-sm u-muted"
        style={{ flex: 1, minWidth: 220, textAlign: 'center', borderStyle: 'dashed' }}
        tabIndex={0}
        menuLabel="Patient row"
        menu={
          <>
            <MenuItem icon={Copy} onClick={() => toast({ title: 'MRN copied', tone: 'info' })}>Copy MRN</MenuItem>
            <MenuItem icon={ExternalLink}>Open in new tab</MenuItem>
            <MenuItem icon={Star}>Add to favourites</MenuItem>
          </>
        }
      >
        Right-click here for a context menu
      </ContextMenu>
    </>
  );
}

const providers = ['Dr. Hannah Lee', 'Dr. Omar Haddad', 'Dr. Sofia Marquez', 'Nina Alvarez, RN', 'Jordan Pike, PA-C', 'Leah Okafor, NP'];

function AssignDemo() {
  const [q, setQ] = useState('');
  const [who, setWho] = useState('Dr. Hannah Lee');
  const shown = providers.filter((p) => p.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <Dropdown trigger={<Button icon={UserPlus} iconEnd={ChevronDown}>{who}</Button>} onOpenChange={(o) => !o && setQ('')}>
      <Menu aria-label="Assign to">
        <MenuSearch placeholder="Search providers" value={q} onChange={(e) => setQ(e.target.value)} />
        {shown.map((p) => (
          <MenuItem key={p} leading={<Avatar name={p} size="xs" />} selected={p === who} onClick={() => setWho(p)}>{p}</MenuItem>
        ))}
        {shown.length === 0 && <MenuLabel>No matching providers</MenuLabel>}
      </Menu>
    </Dropdown>
  );
}

function SplitButtonDemo() {
  const { toast } = useToast();
  return (
    <SplitButton
      icon={Send}
      menuLabel="More send options"
      onClick={() => toast({ title: 'Message sent', text: 'Maria Delgado · SMS' })}
      menu={
        <>
          <MenuItem icon={Clock}>Schedule send</MenuItem>
          <MenuItem icon={FileText}>Save as template</MenuItem>
        </>
      }
    >
      Send
    </SplitButton>
  );
}

function MenusSection() {
  return (
    <>
      <Example style={{ minHeight: 260, alignItems: 'flex-start' }}>
        <MenusDemo />
      </Example>
      <Sub>Search inside a menu, split button, opening upward</Sub>
      <Example style={{ minHeight: 320, alignItems: 'flex-start' }}>
        <AssignDemo />
        <SplitButtonDemo />
        <Dropdown align="end" trigger={<Button variant="ghost" iconOnly icon={Settings} aria-label="View options" />}>
          <Menu aria-label="View options">
            <MenuItem icon={RefreshCw}>Refresh</MenuItem>
            <MenuItem icon={Download}>Export CSV</MenuItem>
          </Menu>
        </Dropdown>
      </Example>
      <Example style={{ minHeight: 200, alignItems: 'flex-end' }}>
        <Dropdown placement="up" trigger={<Button icon={Pill} iconEnd={ChevronDown}>Refill</Button>}>
          <Menu aria-label="Refill">
            <MenuItem>30 days</MenuItem>
            <MenuItem>90 days</MenuItem>
            <MenuItem danger>Deny refill</MenuItem>
          </Menu>
        </Dropdown>
      </Example>
      <DoDont
        do={['Group items with a label; keep destructive items last, after a separator.', 'Show the current choice with a check in select-style menus.']}
        dont={['Hide the only way to do something in a context menu.', 'Put more than about ten items in one menu; add search instead.']}
      />
    </>
  );
}

/* -------------------------------------------------------- Command palette */

const commands: CommandItem[] = [
  { id: 'p-md', group: 'Patients', label: 'Maria Delgado', leading: <Avatar name="Maria Delgado" size="xs" />, description: 'MRN 204-118-337' },
  { id: 'p-ad', group: 'Patients', label: 'Adam Delaney', leading: <Avatar name="Adam Delaney" size="xs" />, description: 'MRN 209-552-410' },
  { id: 'p-pr', group: 'Patients', label: 'Priya Raman', leading: <Avatar name="Priya Raman" size="xs" />, description: 'MRN 211-047-826' },
  { id: 'a-del', group: 'Actions', label: 'Delete draft note', icon: Trash2 },
  { id: 'a-book', group: 'Actions', label: 'Book appointment', icon: CalendarPlus, shortcut: 'B' },
  { id: 'a-msg', group: 'Actions', label: 'Send message', icon: MessageSquare, shortcut: 'M' },
  { id: 's-del', group: 'Settings', label: 'Delivery schedule', icon: Settings },
  { id: 's-notif', group: 'Settings', label: 'Notification preferences', icon: Bell, keywords: 'alerts email sms' },
];

function CommandDemo() {
  const palette = useCommandPalette();
  const { toast } = useToast();
  return (
    <>
      <Button icon={Search} shortcut="Ctrl K" onClick={palette.show}>Search</Button>
      <CommandPalette
        items={commands}
        open={palette.open}
        onClose={palette.close}
        onSelect={(item) => toast({ title: item.label, text: item.group, tone: 'info' })}
      />
    </>
  );
}

function CommandSection() {
  return (
    <>
      <Example sunk style={{ justifyContent: 'center' }}>
        <CommandPalette inline items={commands} defaultQuery="del" />
      </Example>
      <Example>
        <CommandDemo />
      </Example>
    </>
  );
}

/* ---------------------------------------------------- Tooltip & popover */

function TooltipsSection() {
  return (
    <>
      <Example style={{ paddingTop: 48, minHeight: 260, alignItems: 'flex-start' }}>
        <Tooltip label="Excludes cancelled visits">
          <Button>Hover me</Button>
        </Tooltip>
        <Tooltip label="Bottom tooltip" position="bottom">
          <Button variant="ghost" iconOnly icon={Info} aria-label="Info" />
        </Tooltip>
        <StaticTooltip>Copilot drafts outreach for open care gaps</StaticTooltip>
        <Popover trigger={<Button icon={ShieldCheck}>Coverage</Button>} title="BlueCross PPO">
          <p className="u-muted u-m-0">Active through Dec 31, 2026. $25 copay for primary care; deductible $1,500 ($640 met).</p>
          <div className="u-row u-mt-3">
            <Button size="sm">Re-verify</Button>
          </div>
        </Popover>
      </Example>
      <Sub>Keyboard shortcuts</Sub>
      <Example col>
        <Shortcuts
          style={{ maxWidth: 420 }}
          items={[
            { label: 'Search everything', keys: ['Ctrl', 'K'] },
            { label: 'Send sequence', keys: ['Ctrl', '↵'] },
            { label: 'Next patient', keys: ['J'] },
            { label: 'Close panel', keys: ['Esc'] },
          ]}
        />
      </Example>
      <DoDont
        do={['Name every icon-only button with a tooltip and an aria-label.', 'Use a popover for detail people check, then dismiss.']}
        dont={['Put essential information or actions in a tooltip.', 'Use a popover for long forms; open a drawer instead.']}
      />
    </>
  );
}

const group: DocGroup = {
  title: 'Navigation',
  sections: [
    {
      id: 'tabs',
      title: 'Tabs',
      lead: 'Switch between views of the same thing. Counts tell people where the work is. Use numbered tabs for a short setup flow and the primary variant inside records and charts.',
      Render: TabsSection,
    },
    {
      id: 'breadcrumb',
      title: 'Breadcrumb & pagination',
      lead: 'A breadcrumb shows where a deep page sits; skip it on top-level views. Pagination sits under tables with the row range first.',
      Render: BreadcrumbSection,
    },
    {
      id: 'stepper',
      title: 'Stepper',
      lead: 'Progress through a fixed sequence such as patient intake. Completed steps turn green; the current one is blue. It is not navigation: use tabs when people jump around.',
      Render: StepperSection,
    },
    {
      id: 'shell',
      title: 'App shell',
      lead: 'The icon rail holds product areas; the side nav holds sections inside settings or a module; the top bar names the current view; the toolbar holds filters and the view’s actions.',
      Render: ShellSection,
    },
    {
      id: 'menus',
      title: 'Menus & context menu',
      lead: 'Menus hold secondary actions and short single-choice lists. Arrow keys move, Enter chooses, Escape closes and returns focus. Split buttons pair one main action with close alternatives.',
      Render: MenusSection,
    },
    {
      id: 'command',
      title: 'Command palette',
      lead: 'Opened with Ctrl K (⌘ K on Mac). Searches patients, actions and settings from anywhere. Keep results grouped and short.',
      Render: CommandSection,
    },
    {
      id: 'tooltips',
      title: 'Tooltip & popover',
      lead: 'Tooltips name icon buttons and explain numbers on hover and focus. Popovers hold a little more detail and a follow-up action.',
      Render: TooltipsSection,
    },
  ],
};
export default group;
