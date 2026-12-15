import { useState } from 'react';
import { Link } from 'react-router';
import {
  Bell, Calendar, ChartColumn, ChevronRight, ClipboardList, Clock, FileText, FlaskConical, Gauge, House, Inbox,
  MessageSquare, Moon, Pill, Search, ShieldCheck, Signature, Sparkles, Stethoscope, Sun, Users,
} from 'lucide-react';
import {
  Alert, AppShell, Avatar, Badge, BarList, Button, Card, CardActions, CardBody, CardFooter, CardHeader, CardTitle, Content,
  Count, Delta, IconBox, List, ListItem, Main, NavItem, Page, PageHeader, Person, Progress, QueueStatus, SegmentedControl,
  Stat, StatRow, Text, Tooltip, Topbar, useTheme, type IconType, type QueueStage, type QueueStatusTone,
} from '@/zapkart';
import { ProductRail } from './_shared/ProductRail';
import './Dashboard.css';

const T = (id: string) => `/templates/${id}`;

/* ------------------------------------------------------------------ data */

interface Visit {
  time: string;
  name: string;
  detail: string;
  stage: QueueStage;
}

const VISITS: Visit[] = [
  { time: '8:00 AM', name: 'Linda Morales', detail: 'Hypertension follow-up · 20 min', stage: 'ready' },
  { time: '8:30 AM', name: 'Robert Chen', detail: 'Diabetes follow-up · 20 min', stage: 'ready' },
  { time: '9:15 AM', name: 'Aisha Rahman', detail: 'Annual physical · 40 min', stage: 'with-provider' },
  { time: '10:00 AM', name: 'Daniel Kim', detail: 'Post-discharge follow-up · 30 min', stage: 'roomed' },
  { time: '10:30 AM', name: 'Grace Okafor', detail: 'Medication review · 20 min', stage: 'checked-in' },
  { time: '11:00 AM', name: 'Priya Nair', detail: 'Telehealth · lab results review · 15 min', stage: 'scheduled' },
  { time: '11:30 AM', name: 'Thomas Becker', detail: 'Same-day · low back pain · 20 min', stage: 'scheduled' },
  { time: '1:00 PM', name: 'Maria Delgado', detail: 'Diabetes follow-up · HbA1c · 20 min', stage: 'scheduled' },
  { time: '1:40 PM', name: 'Sofia Rossi', detail: 'Prenatal visit · 24 weeks · 30 min', stage: 'scheduled' },
];

/** The dashboard's own stage colours (the library defaults differ for these two stages). */
const STAGE_TONE: Partial<Record<QueueStage, QueueStatusTone>> = {
  'with-provider': 'success',
  'checked-in': 'warning',
};

const DRAFTS = [
  { name: 'Linda Morales', detail: 'Hypertension follow-up · 8:00 AM' },
  { name: 'Robert Chen', detail: 'Diabetes follow-up · 8:30 AM' },
  { name: 'Kevin Walsh', detail: 'Telehealth · Fri, Dec 11' },
];

const TASKS: { icon: IconType; label: string; count: number; flag?: string }[] = [
  { icon: FlaskConical, label: 'Results to sign', count: 12, flag: '2 critical' },
  { icon: Pill, label: 'Refill requests', count: 5 },
  { icon: MessageSquare, label: 'Patient messages', count: 8 },
  { icon: ShieldCheck, label: 'Prior authorizations', count: 3 },
  { icon: Signature, label: 'Notes to sign', count: 4 },
];

const VISIT_TYPES = {
  this: {
    footer: '116 visits Monday to Friday across 4 providers',
    data: [
      { label: 'Follow-up', value: 42 },
      { label: 'Annual physical', value: 26 },
      { label: 'Telehealth', value: 19 },
      { label: 'Same-day', value: 14 },
      { label: 'New patient', value: 9 },
      { label: 'Procedure', value: 6 },
    ],
  },
  last: {
    footer: '108 visits Monday to Friday across 4 providers',
    data: [
      { label: 'Follow-up', value: 39 },
      { label: 'Annual physical', value: 22 },
      { label: 'Telehealth', value: 21 },
      { label: 'Same-day', value: 12 },
      { label: 'New patient', value: 8 },
      { label: 'Procedure', value: 6 },
    ],
  },
} as const;

const MEASURES = [
  { label: 'HbA1c control below 8%', value: 71, goal: 75 },
  { label: 'Blood pressure below 140/90', value: 68, goal: 70 },
  { label: 'Breast cancer screening', value: 82, goal: 80 },
  { label: 'Colorectal cancer screening', value: 64, goal: 70 },
  { label: 'Depression screening', value: 88, goal: 85 },
];

/* ------------------------------------------------------------- template */

function TopActions() {
  const { resolved, toggle } = useTheme();
  return (
    <>
      <Tooltip label="Search ⌘K" position="bottom">
        <Button variant="ghost" iconOnly icon={Search} aria-label="Search" />
      </Tooltip>
      <Tooltip label="Notifications" position="bottom">
        <Button variant="ghost" iconOnly icon={Bell} aria-label="Notifications" />
      </Tooltip>
      <Tooltip label="Theme" position="bottom">
        <Button variant="ghost" iconOnly icon={resolved === 'dark' ? Sun : Moon} aria-label="Theme" onClick={toggle} />
      </Tooltip>
      <Avatar name="Hannah Lee" size="md" />
    </>
  );
}

export default function Dashboard() {
  const [selected, setSelected] = useState<string>();
  const [period, setPeriod] = useState<'this' | 'last'>('this');
  const bars = VISIT_TYPES[period];

  return (
    <AppShell>
      <ProductRail active="home" />
      <Main>
        <Topbar title="Home" icon={House} actions={<TopActions />} />
        <Content page>
          <Page width="wide">
            <PageHeader
              eyebrow="Monday, December 14 · Northside Family Medicine"
              title="Good morning, Dr. Lee"
              description="You have 18 patients today. Four are in clinic now and your next visit starts at 10:30 AM."
              actions={
                <>
                  <Link className="mn-btn mn-btn--secondary" to={T('schedule')}>
                    <Calendar aria-hidden />
                    Open schedule
                  </Link>
                  <Link className="mn-btn mn-btn--primary" to={T('patient-chart')}>
                    <Stethoscope aria-hidden />
                    Start next visit
                  </Link>
                </>
              }
            />

            <StatRow role="region" aria-label="Today at a glance">
              <Stat label="Patients today" icon={Users} value="18" delta={<Delta meaning="good">+2</Delta>} foot="vs. last Monday" />
              <Stat
                label="Open care gaps"
                icon={ClipboardList}
                value="46"
                delta={<Delta meaning="bad" direction="up">+5</Delta>}
                foot="since last week"
              />
              <Stat label="Results to review" icon={FlaskConical} value="12" delta={<Delta>0</Delta>} foot="vs. yesterday · 2 critical" />
              <Stat
                label="Avg. wait time"
                icon={Clock}
                value="12"
                unit="min"
                delta={<Delta meaning="good" direction="down">−3 min</Delta>}
                foot="vs. last week"
              />
            </StatRow>

            <div className="db-grid">
              <div className="db-col">
                {/* Today's schedule */}
                <Card as="section" aria-labelledby="db-sched-title">
                  <CardHeader>
                    <CardTitle as="h2" icon={Calendar} id="db-sched-title">
                      Today's schedule
                    </CardTitle>
                    <Badge>18 visits</Badge>
                    <CardActions>
                      <Link className="mn-btn mn-btn--ghost mn-btn--sm" to={T('schedule')}>
                        Full schedule
                        <ChevronRight aria-hidden />
                      </Link>
                    </CardActions>
                  </CardHeader>
                  <List className="db-card-list" value={selected} onChange={setSelected} aria-label="Today's visits">
                    {VISITS.map((v) => (
                      <ListItem
                        key={v.name}
                        value={v.name}
                        title={v.name}
                        sub={v.detail}
                        leading={
                          <div className="u-row u-gap-3">
                            <Text as="time" variant="label" className="db-time">
                              {v.time}
                            </Text>
                            <Avatar name={v.name} size="md" />
                          </div>
                        }
                        meta={<QueueStatus stage={v.stage} tone={STAGE_TONE[v.stage]} />}
                      />
                    ))}
                  </List>
                </Card>

                {/* Visits by type */}
                <Card as="section" aria-labelledby="db-visits-title">
                  <CardHeader>
                    <CardTitle as="h2" icon={ChartColumn} id="db-visits-title">
                      Visits by type
                    </CardTitle>
                    <CardActions>
                      <SegmentedControl
                        aria-label="Period"
                        value={period}
                        onChange={(v) => setPeriod(v as 'this' | 'last')}
                        options={[
                          { value: 'this', label: 'This week' },
                          { value: 'last', label: 'Last week' },
                        ]}
                      />
                    </CardActions>
                  </CardHeader>
                  <CardBody>
                    <BarList data={[...bars.data]} aria-label={`Visits by type ${period === 'this' ? 'this' : 'last'} week`} />
                  </CardBody>
                  <CardFooter>{bars.footer}</CardFooter>
                </Card>
              </div>

              <div className="db-col">
                {/* Copilot */}
                <Card as="section" aria-labelledby="db-ai-title">
                  <CardHeader>
                    <IconBox icon={Sparkles} tone="ai" />
                    <CardTitle as="h2" id="db-ai-title">
                      Copilot
                    </CardTitle>
                    <CardActions>
                      <Badge tone="ai">3 drafts</Badge>
                    </CardActions>
                  </CardHeader>
                  <CardBody>
                    <Alert
                      tone="ai"
                      title="3 visit summaries drafted"
                      text="Written from this morning's ambient notes. Review each one before it is signed into the chart."
                    />
                    <div className="u-mt-2">
                      {DRAFTS.map((d) => (
                        <div className="db-draft" key={d.name}>
                          <Person name={d.name} meta={d.detail} className="u-grow" />
                          <Link className="mn-btn mn-btn--secondary mn-btn--xs" to={T('patient-chart')}>
                            <FileText aria-hidden />
                            Review
                          </Link>
                        </div>
                      ))}
                    </div>
                  </CardBody>
                </Card>

                {/* Inbox tasks */}
                <Card as="section" aria-labelledby="db-tasks-title">
                  <CardHeader>
                    <CardTitle as="h2" icon={Inbox} id="db-tasks-title">
                      Inbox
                    </CardTitle>
                    <CardActions>
                      <Link className="mn-btn mn-btn--ghost mn-btn--sm" to={T('inbox')}>
                        Open inbox
                        <ChevronRight aria-hidden />
                      </Link>
                    </CardActions>
                  </CardHeader>
                  <nav className="u-col u-gap-0 db-card-list" aria-label="Inbox tasks">
                    {TASKS.map((t) => (
                      <NavItem
                        key={t.label}
                        as={Link}
                        to={T('inbox')}
                        active={false}
                        icon={t.icon}
                        badge={
                          <span className="db-task-end">
                            {t.flag && <Badge tone="danger">{t.flag}</Badge>}
                            <Count>{t.count}</Count>
                          </span>
                        }
                      >
                        {t.label}
                      </NavItem>
                    ))}
                  </nav>
                </Card>

                {/* Quality measures */}
                <Card as="section" aria-labelledby="db-quality-title">
                  <CardHeader>
                    <CardTitle as="h2" icon={Gauge} id="db-quality-title">
                      Quality measures
                    </CardTitle>
                    <CardActions>
                      <Text variant="caption">Your panel · 2026 YTD</Text>
                    </CardActions>
                  </CardHeader>
                  <CardBody>
                    {MEASURES.map((m) => {
                      const met = m.value >= m.goal;
                      return (
                        <div className="db-measure" key={m.label}>
                          <div className="u-row u-between">
                            <span className="u-sm u-medium u-truncate">{m.label}</span>
                            <span className="u-sm u-num">
                              <span className="u-strong">{m.value}%</span> <span className="u-faint">/ {m.goal}%</span>
                            </span>
                          </div>
                          <Progress
                            value={m.value}
                            tone={met ? 'success' : 'warning'}
                            label={`${m.label}: ${m.value}%, goal ${m.goal}%`}
                          />
                        </div>
                      );
                    })}
                  </CardBody>
                </Card>
              </div>
            </div>

            <Text as="p" variant="caption" className="u-mt-6">
              Sample data for illustration.
            </Text>
          </Page>
        </Content>
      </Main>
    </AppShell>
  );
}
