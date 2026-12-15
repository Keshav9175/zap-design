import { useMemo, useState, type FormEvent } from 'react';
import { Bell, Calendar as CalendarIcon, CalendarPlus, Check, ChevronLeft, ChevronRight, Clock, Moon, Search, Stethoscope, Sun } from 'lucide-react';
import {
  AppShell, Appointment, Avatar, Button, Calendar, Card, CardActions, CardHeader, CardTitle, Chip, Content, Count, Field,
  FormGrid, FormGridCell, IconBox, Input, List, ListItem, Main, MenuSelect, Modal, Schedule as DaySchedule, SegmentedControl,
  Select, Spacer, Switch, Text, Textarea, Toolbar, Tooltip, Topbar, useTheme, useToast,
  type AppointmentTone, type ScheduleAppointment, type ScheduleColumn,
} from '@/zapkart';
import { ProductRail } from './_shared/ProductRail';
import './Schedule.css';

/* ------------------------------------------------------------------ data */

const CHART = '#/templates/patient-chart';
const TODAY = new Date(2026, 11, 14);
/** Hours after 8 AM (10:24 AM). */
const NOW = 2.4;

type Row = [start: number, duration: number, title: string, detail: string, tone?: AppointmentTone];

const appts = (rows: Row[]): ScheduleAppointment[] =>
  rows.map(([start, duration, title, detail, tone = 'visit']) => ({
    start,
    duration,
    title,
    detail,
    tone,
    href: tone === 'neutral' ? undefined : CHART,
  }));

// visit = office visit · virtual = telehealth · success = annual physical · warning = same-day · neutral = blocked
const PROVIDERS: ScheduleColumn[] = [
  {
    id: 'Dr. Hannah Lee',
    name: 'Dr. Hannah Lee',
    count: true,
    appointments: appts([
      [0, 0.5, 'Linda Morales', 'Hypertension follow-up'],
      [0.5, 0.5, 'Robert Chen', 'Diabetes follow-up'],
      [1.25, 0.75, 'Aisha Rahman', 'Annual physical', 'success'],
      [2, 0.5, 'Daniel Kim', 'Post-discharge follow-up'],
      [2.5, 0.5, 'Grace Okafor', 'Medication review'],
      [3, 0.5, 'Priya Nair', 'Telehealth · lab review', 'virtual'],
      [3.5, 0.5, 'Thomas Becker', 'Same-day · low back pain', 'warning'],
      [4, 1, 'Lunch', 'Blocked', 'neutral'],
      [5, 0.5, 'Maria Delgado', 'Diabetes follow-up'],
      [5.67, 0.5, 'Sofia Rossi', 'Prenatal visit · 24 weeks'],
      [6.5, 0.75, 'Harold Price', 'Annual physical', 'success'],
      [7.5, 0.5, 'Kevin Walsh', 'Telehealth follow-up', 'virtual'],
      [8.5, 1, 'Charting', 'Blocked · admin time', 'neutral'],
    ]),
  },
  {
    id: 'Dr. Omar Haddad',
    name: 'Dr. Omar Haddad',
    count: true,
    appointments: appts([
      [0, 0.75, 'Evelyn Brooks', 'Annual physical', 'success'],
      [1, 0.5, 'Samuel Ortiz', 'COPD follow-up'],
      [1.5, 0.5, 'Nora Lindqvist', 'Same-day · UTI symptoms', 'warning'],
      [2.25, 0.5, 'Victor Huang', 'Telehealth · BP check', 'virtual'],
      [3, 0.5, 'Ruth Adeyemi', 'Heart failure follow-up'],
      [4, 1, 'Lunch', 'Blocked', 'neutral'],
      [5, 0.5, 'George Mitchell', 'Diabetes follow-up'],
      [5.5, 0.5, 'Peer review', 'Blocked', 'neutral'],
      [6.25, 0.75, 'Lena Fischer', 'New patient visit'],
      [7.5, 0.5, 'Ahmed Saleh', 'Same-day · cough, fever', 'warning'],
    ]),
  },
  {
    id: 'Priya Shah, NP',
    name: 'Priya Shah, NP',
    count: true,
    appointments: appts([
      [0.5, 0.5, 'Hannah Cole', 'Prenatal visit · 32 weeks'],
      [1.25, 0.5, 'Mei Tanaka', 'Telehealth · contraception', 'virtual'],
      [2, 0.75, 'Olivia Grant', 'Annual well-woman exam', 'success'],
      [3, 0.5, 'Camila Reyes', 'Same-day · pelvic pain', 'warning'],
      [4.5, 1, 'Lunch', 'Blocked', 'neutral'],
      [5.5, 0.5, 'Zoe Martin', 'IUD check'],
      [6.5, 0.5, 'Fatima Noor', 'Telehealth · postpartum', 'virtual'],
      [7.25, 0.75, 'Rachel Stein', 'Annual well-woman exam', 'success'],
    ]),
  },
  {
    id: 'Jordan Ellis, PA',
    name: 'Jordan Ellis, PA',
    count: true,
    appointments: appts([
      [0, 0.5, 'Ben Carter', 'Same-day · sore throat', 'warning'],
      [0.5, 0.5, 'Lily Evans', 'Same-day · ear pain', 'warning'],
      [1, 0.5, 'Marcus Johnson', 'Follow-up · PHQ-9'],
      [1.75, 0.5, 'Ivy Morgan', 'Same-day · ankle sprain', 'warning'],
      [2.5, 1, 'Walk-in hold', 'Blocked for same-day', 'neutral'],
      [3.5, 0.5, 'Paul Novak', 'Wound check'],
      [4.5, 0.5, 'Lunch', 'Blocked', 'neutral'],
      [5, 0.5, 'Chloe Bennett', 'Same-day · rash', 'warning'],
      [6, 0.5, 'Isaac Romero', 'Telehealth · cold symptoms', 'virtual'],
      [7, 0.5, 'Ana Silva', 'Follow-up · asthma'],
    ]),
  },
];

const PROVIDER_OPTIONS = [
  { value: 'all', label: 'All providers' },
  { value: 'Dr. Hannah Lee', label: 'Dr. Hannah Lee (You)' },
  { value: 'Dr. Omar Haddad', label: 'Dr. Omar Haddad' },
  { value: 'Priya Shah, NP', label: 'Priya Shah, NP' },
  { value: 'Jordan Ellis, PA', label: 'Jordan Ellis, PA' },
];

const EVENTS = [3, 8, 14, 16, 18, 22].map((d) => new Date(2026, 11, d));

const WAITLIST = [
  { name: 'Evelyn Brooks', detail: 'Follow-up · any morning', slot: '11:30 AM' },
  { name: 'Carlos Mendes', detail: 'New patient · afternoons', slot: '3:00 PM' },
  { name: 'Nadia Petrov', detail: 'Telehealth · med check', slot: '4:30 PM' },
  { name: 'Frank Osei', detail: 'Same-day if open · knee pain', slot: '12:30 PM' },
];

const PATIENTS = [
  'Maria Delgado · MRN 204-118-337',
  'Robert Chen · MRN 204-552-019',
  'Aisha Rahman · MRN 207-003-884',
  'Thomas Becker · MRN 203-887-145',
  'Grace Okafor · MRN 205-221-908',
];
const VISIT_TYPES = ['Follow-up', 'Annual physical', 'New patient', 'Same-day / urgent', 'Telehealth', 'Procedure'];
const DURATIONS = ['15 min', '20 min', '30 min', '40 min', '60 min'];
const ROOMS = ['Exam 1', 'Exam 2', 'Exam 3', 'Exam 4', 'Procedure room', 'Virtual (telehealth)'];

const TYPE_TONE: Record<string, AppointmentTone> = {
  'Annual physical': 'success',
  'Same-day / urgent': 'warning',
  Telehealth: 'virtual',
};

/* --------------------------------------------------------------- helpers */

const sameDay = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const clock12 = (hh: number, mm: number) => `${((hh + 11) % 12) + 1}:${String(mm).padStart(2, '0')} ${hh < 12 ? 'AM' : 'PM'}`;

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

export default function Schedule() {
  const { toast } = useToast();
  const [date, setDate] = useState(TODAY);
  const [month, setMonth] = useState(TODAY);
  const [view, setView] = useState('day');
  const [provider, setProvider] = useState('all');
  const [columns, setColumns] = useState(PROVIDERS);
  const [booking, setBooking] = useState(false);
  const [patientError, setPatientError] = useState(false);
  const [formKey, setFormKey] = useState(0);

  const goTo = (d: Date) => {
    setDate(d);
    setMonth(d);
  };

  const isToday = sameDay(date, TODAY);
  const shown = useMemo(() => (provider === 'all' ? columns : columns.filter((c) => c.id === provider)), [columns, provider]);

  const closeBooking = () => {
    setBooking(false);
    setPatientError(false);
  };

  const book = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const who = String(data.get('patient') ?? '').trim();
    if (!who) {
      setPatientError(true);
      form.querySelector<HTMLInputElement>('[name="patient"]')?.focus();
      return;
    }
    const type = String(data.get('type'));
    const doc = String(data.get('provider'));
    const [y, m, d] = String(data.get('date') || '2026-12-14').split('-').map(Number);
    const [hh, mm] = String(data.get('time') || '14:30').split(':').map(Number);
    const day = new Date(y, m - 1, d);
    const when = `${day.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })} at ${clock12(hh, mm)}`;
    const name = who.split(' · ')[0];
    const sms = data.get('sms') !== null;

    // Put it on the grid when it falls on the day being shown.
    const start = hh + mm / 60 - 8;
    if (sameDay(day, date) && start >= 0 && start < 10) {
      const duration = parseInt(String(data.get('duration')), 10) / 60;
      const tone = TYPE_TONE[type] ?? 'visit';
      setColumns((cols) =>
        cols.map((c) =>
          c.id === doc
            ? { ...c, appointments: [...c.appointments, { id: `new-${Date.now()}`, start, duration, title: name, detail: type, tone, href: CHART }] }
            : c,
        ),
      );
    }

    closeBooking();
    toast({ title: 'Appointment booked', text: `${name} · ${type} with ${doc}, ${when}.${sms ? ' SMS reminder on.' : ''}` });
    setFormKey((k) => k + 1);
  };

  return (
    <AppShell>
      <ProductRail active="schedule" />
      <Main>
        <Topbar title="Schedule" icon={CalendarIcon} actions={<TopActions />} />
        <Content>
          <div className="sc-layout">
            <section className="sc-main" aria-label="Day schedule">
              <Toolbar bordered>
                <Button size="sm" onClick={() => goTo(TODAY)}>
                  Today
                </Button>
                <Button variant="ghost" size="sm" iconOnly icon={ChevronLeft} aria-label="Previous day" onClick={() => goTo(addDays(date, -1))} />
                <Button variant="ghost" size="sm" iconOnly icon={ChevronRight} aria-label="Next day" onClick={() => goTo(addDays(date, 1))} />
                <Text as="h2" variant="item-title" className="sc-date" aria-live="polite">
                  {date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
                </Text>
                <Spacer />
                <SegmentedControl
                  aria-label="Calendar view"
                  value={view}
                  onChange={setView}
                  options={[
                    { value: 'day', label: 'Day' },
                    { value: 'week', label: 'Week' },
                    { value: 'month', label: 'Month' },
                  ]}
                />
                <MenuSelect
                  aria-label="Providers"
                  align="end"
                  options={PROVIDER_OPTIONS}
                  value={provider}
                  onChange={setProvider}
                  trigger={(sel) => (
                    <Chip icon={Stethoscope} field="Providers" caret>
                      {sel?.label}
                    </Chip>
                  )}
                />
                <Button variant="primary" size="sm" icon={CalendarPlus} onClick={() => setBooking(true)}>
                  New appointment
                </Button>
              </Toolbar>

              <div className="sc-scroll" tabIndex={0} aria-label="Appointments by provider, scrollable">
                <DaySchedule columns={shown} hourHeight={104} now={isToday ? NOW : null} />
              </div>
            </section>

            <aside className="sc-side" aria-label="Calendar and waitlist">
              <Calendar
                value={date}
                onChange={goTo}
                month={month}
                onMonthChange={setMonth}
                today={TODAY}
                events={EVENTS}
              />

              <Card as="section" aria-labelledby="sc-wait-title">
                <CardHeader>
                  <CardTitle as="h2" icon={Clock} id="sc-wait-title">
                    Waitlist
                  </CardTitle>
                  <CardActions>
                    <Count>{WAITLIST.length}</Count>
                  </CardActions>
                </CardHeader>
                <List>
                  {WAITLIST.map((w) => (
                    <ListItem
                      key={w.name}
                      title={w.name}
                      sub={w.detail}
                      leading={<Avatar name={w.name} size="md" />}
                      meta={
                        <Button
                          size="xs"
                          onClick={() => toast({ title: 'Slot offered', text: `${w.name} was sent the ${w.slot} opening by SMS.` })}
                        >
                          Offer
                        </Button>
                      }
                    />
                  ))}
                </List>
              </Card>

              <Card subtle className="u-p-4" aria-label="Legend" as="section">
                <div className="sc-legend">
                  <Appointment chip as="span" title="Visit" />
                  <Appointment chip as="span" tone="virtual" title="Telehealth" />
                  <Appointment chip as="span" tone="success" title="Annual physical" />
                  <Appointment chip as="span" tone="warning" title="Same-day" />
                  <Appointment chip as="span" tone="neutral" title="Blocked" />
                </div>
              </Card>

              <Text as="p" variant="caption">
                Sample data for illustration.
              </Text>
            </aside>
          </div>
        </Content>
      </Main>

      <Modal
        open={booking}
        onClose={closeBooking}
        size="lg"
        icon={<IconBox icon={CalendarPlus} tone="primary" size="lg" />}
        title="New appointment"
        description="Book a visit at Northside Family Medicine."
        footer={
          <>
            <Button onClick={closeBooking}>Cancel</Button>
            <Button variant="primary" type="submit" form="sc-book-form" icon={Check}>
              Book appointment
            </Button>
          </>
        }
      >
        <form id="sc-book-form" key={formKey} onSubmit={book} noValidate>
          <FormGrid>
            <Field label="Patient" full required error={patientError ? 'Choose a patient to book this visit.' : undefined}>
              <Input
                name="patient"
                type="search"
                icon={Search}
                list="sc-patient-options"
                placeholder="Search by name, MRN or phone"
                autoComplete="off"
                onInput={() => setPatientError(false)}
              />
            </Field>
            <datalist id="sc-patient-options">
              {PATIENTS.map((p) => (
                <option key={p} value={p} />
              ))}
            </datalist>
            <Field label="Visit type">
              <Select name="type" options={VISIT_TYPES} defaultValue="Follow-up" />
            </Field>
            <Field label="Provider">
              <Select name="provider" options={PROVIDERS.map((p) => p.name)} defaultValue="Dr. Hannah Lee" />
            </Field>
            <Field label="Date">
              <Input name="date" type="date" defaultValue="2026-12-14" />
            </Field>
            <Field label="Time">
              <Input name="time" type="time" defaultValue="14:30" step={300} />
            </Field>
            <Field label="Duration">
              <Select name="duration" options={DURATIONS} defaultValue="30 min" />
            </Field>
            <Field label="Room">
              <Select name="room" options={ROOMS} defaultValue="Exam 3" />
            </Field>
            <Field label="Notes for the care team" full>
              <Textarea name="notes" maxLength={500} placeholder="Reason for visit, interpreter needs, prep instructions" />
            </Field>
            <FormGridCell full>
              <Switch name="sms" defaultChecked label="Send reminder by SMS" description="24 hours before the visit, to the mobile number on file." />
            </FormGridCell>
          </FormGrid>
        </form>
      </Modal>
    </AppShell>
  );
}
