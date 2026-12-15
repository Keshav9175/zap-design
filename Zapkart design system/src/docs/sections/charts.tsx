import { useState } from 'react';
import { BarList, Card, ColumnChart, Donut, Legend, LineChart, SegmentedControl, Sparkline, Stat, StatRow, Delta } from '@/zapkart';
import { DoDont, Example, Note, Sub } from '../components/Example';
import type { DocGroup } from '../types';

const visitTypes = [
  { label: 'Follow-up', value: 64 },
  { label: 'Annual physical', value: 37 },
  { label: 'Telehealth', value: 28 },
  { label: 'New patient', value: 14 },
];

const newPatients = [
  { label: 'Jun', value: 40 },
  { label: 'Jul', value: 55 },
  { label: 'Aug', value: 48 },
  { label: 'Sep', value: 62 },
  { label: 'Oct', value: 70 },
  { label: 'Nov', value: 86 },
  { label: 'Dec', value: 30, muted: true },
];

const a1c = [8.4, 8.1, 7.8, 8.0, 7.4, 7.1];
const a1cLabels = ['Dec ’25', 'Feb', 'Apr', 'Jun', 'Aug', 'Oct'];

/* -------------------------------------------------------------------------- */
/* Overview                                                                   */
/* -------------------------------------------------------------------------- */

function OverviewSection() {
  return (
    <>
      <Example col>
        <div className="ds-grid-2">
          <Card title="Visits by type · this week" plainHeader>
            <BarList data={visitTypes} aria-label="Visits by type this week" />
          </Card>
          <Card title="Payer mix" plainHeader>
            <Donut
              legend
              value="1,284"
              caption="claims"
              total={100}
              restLabel="Self-pay"
              aria-label="Payer mix"
              data={[
                { label: 'Commercial', value: 42 },
                { label: 'Medicare', value: 31 },
                { label: 'Medicaid', value: 17 },
              ]}
            />
          </Card>
          <Card title="New patients by month" plainHeader>
            <ColumnChart data={newPatients} aria-label="New patients by month" />
          </Card>
          <Card title="HbA1c trend" plainHeader actions={<span className="mn-caption">Goal band 4.0–7.0%</span>}>
            <LineChart data={a1c} name="HbA1c" labels={a1cLabels} band={[4, 7]} formatY={(v) => `${v}%`} aria-label="HbA1c over 12 months" />
          </Card>
        </div>
      </Example>
      <DoDont
        do={['Start neutral. Add colour only to call out one thing or to tell two series apart.', 'Label values directly; a legend is only needed with two or more series.']}
        dont={['Use violet in a chart unless the series is AI output.', 'Use green or red for a series that is not a status.', 'Use a donut for more than four parts; use a bar list.']}
      />
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* Bar lists                                                                  */
/* -------------------------------------------------------------------------- */

function BarListDemo() {
  const [period, setPeriod] = useState('this');
  const data =
    period === 'this'
      ? visitTypes
      : [
          { label: 'Follow-up', value: 58 },
          { label: 'Annual physical', value: 41 },
          { label: 'Telehealth', value: 22 },
          { label: 'New patient', value: 19 },
        ];
  return (
    <div className="u-col u-gap-4" style={{ maxWidth: 480 }}>
      <SegmentedControl
        style={{ alignSelf: 'flex-start' }}
        aria-label="Period"
        value={period}
        onChange={setPeriod}
        options={[
          { value: 'this', label: 'This week' },
          { value: 'last', label: 'Last week' },
        ]}
      />
      <BarList data={data} max={70} aria-label="Visits by type" />
    </div>
  );
}

function BarListSection() {
  return (
    <>
      <Example col>
        <BarListDemo />
      </Example>
      <Sub>Call out one bar</Sub>
      <Example col>
        <BarList
          style={{ maxWidth: 480 }}
          aria-label="Denials by reason"
          format={(v) => `${v}%`}
          data={[
            { label: 'Missing modifier', value: 38, color: 'primary' },
            { label: 'Eligibility', value: 24 },
            { label: 'Prior auth', value: 19 },
            { label: 'Duplicate', value: 11 },
            { label: 'Other', value: 8, color: 'muted' },
          ]}
        />
      </Example>
      <Note>Blue marks the bar the reader should act on (it is also the filter applied below the chart). Everything else stays neutral.</Note>
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* Column charts                                                              */
/* -------------------------------------------------------------------------- */

function ColumnSection() {
  return (
    <>
      <Example col>
        <ColumnChart data={newPatients} aria-label="New patients by month" style={{ maxWidth: 520 }} />
      </Example>
      <Note>December is still in progress, so its column is muted. Never compare a partial period at full strength.</Note>
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* Donut                                                                      */
/* -------------------------------------------------------------------------- */

function DonutSection() {
  return (
    <>
      <Example>
        <Donut
          legend
          value="1,284"
          caption="claims"
          total={100}
          restLabel="Self-pay"
          aria-label="Payer mix"
          data={[
            { label: 'Commercial', value: 42 },
            { label: 'Medicare', value: 31 },
            { label: 'Medicaid', value: 17 },
          ]}
        />
        <Donut
          value="72%"
          caption="screened"
          aria-label="Depression screening completion"
          total={100}
          data={[{ label: 'Screened', value: 72, color: 'primary' }]}
        />
      </Example>
      <Sub>Categorical colours</Sub>
      <Example>
        <Donut
          legend
          value="318"
          caption="referrals"
          aria-label="Referrals by specialty"
          data={[
            { label: 'Cardiology', value: 132, color: 1 },
            { label: 'Endocrinology', value: 96, color: 3 },
            { label: 'Orthopedics', value: 58, color: 4 },
            { label: 'Other', value: 32, color: 'muted' },
          ]}
        />
      </Example>
      <Note>With no colours given, segments use a neutral ramp from darkest (largest) to the muted track. Use the categorical sequence only when parts must be matched to another chart.</Note>
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* Line charts                                                                */
/* -------------------------------------------------------------------------- */

function LineSection() {
  return (
    <>
      <Example col>
        <LineChart data={a1c} name="HbA1c" labels={a1cLabels} band={[4, 7]} formatY={(v) => `${v}%`} aria-label="HbA1c over 12 months" />
      </Example>
      <Sub>Two series</Sub>
      <Example col>
        <LineChart
          height={200}
          labels={['Mon', 'Tue', 'Wed', 'Thu', 'Fri']}
          formatY={(v) => `${v} min`}
          aria-label="Average wait by weekday"
          series={[
            { name: 'This week', data: [14, 12, 16, 11, 9], color: 1 },
            { name: 'Last week', data: [18, 15, 17, 14, 13], color: 'neutral' },
          ]}
        />
      </Example>
      <Sub>Without a y axis</Sub>
      <Example col>
        <LineChart
          yAxis={false}
          height={120}
          data={[118, 124, 131, 126, 122, 119, 121, 117]}
          name="Systolic BP"
          labels={['Oct 2', 'Oct 16', 'Oct 30', 'Nov 13', 'Nov 27', 'Dec 11']}
          band={[90, 130]}
          aria-label="Systolic blood pressure, home readings"
        />
      </Example>
      <Note>The SVG scales to its container; strokes stay 2px at any width. The green band is a normal or goal range, a status, so it is the one place a status tint appears by default.</Note>
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* Sparklines & legends                                                       */
/* -------------------------------------------------------------------------- */

function SparkSection() {
  return (
    <>
      <Example sunk col>
        <StatRow>
          <Stat label="Days in A/R" value="31" delta={<Delta meaning="good" direction="down">2 days</Delta>} spark={[38, 36, 35, 36, 34, 33, 31]} />
          <Stat label="Denial rate" value="6.2" unit="%" delta={<Delta meaning="bad">0.8 pts</Delta>} spark={[4.9, 5.1, 5.4, 5.2, 5.8, 6.0, 6.2]} />
          <Stat label="No-show rate" value="7" unit="%" spark={[9, 8, 8, 7, 8, 7, 7]} />
        </StatRow>
      </Example>
      <Sub>Standalone</Sub>
      <Example>
        <div style={{ width: 160 }}>
          <Sparkline data={[3, 5, 4, 6, 8, 7, 9]} />
        </div>
        <div style={{ width: 160 }}>
          <Sparkline data={[3, 5, 4, 6, 8, 7, 9]} area={false} />
        </div>
        <div style={{ width: 160 }}>
          <Sparkline data={[9, 8, 8, 6, 7, 5, 4]} color="danger" aria-label="Eligibility checks failing more often" />
        </div>
        <Legend
          items={[
            { label: 'This week', color: 1 },
            { label: 'Last week', color: 'neutral' },
            { label: 'Goal range', swatch: 'var(--success-subtle)' },
          ]}
        />
      </Example>
    </>
  );
}

const group: DocGroup = {
  title: 'Charts',
  sections: [
    {
      id: 'charts',
      title: 'Charts',
      lead: 'Token-driven and dependency-free: HTML bars, a CSS donut and an SVG line with a normal-range band. Every chart is neutral until you give a series a colour, and colours follow the same rules as the rest of the system.',
      Render: OverviewSection,
    },
    {
      id: 'bar-lists',
      title: 'Bar lists',
      lead: 'Horizontal bars with the label on the left and the value on the right. The best default for comparing categories; labels never rotate.',
      Render: BarListSection,
    },
    {
      id: 'column-charts',
      title: 'Column charts',
      lead: 'One series over time, oldest on the left. Mute an unfinished period.',
      Render: ColumnSection,
    },
    {
      id: 'donut-charts',
      title: 'Donut charts',
      lead: 'Part-to-whole for two to four parts, with the total in the centre. Beyond four parts, use a bar list.',
      Render: DonutSection,
    },
    {
      id: 'line-charts',
      title: 'Line charts',
      lead: 'Trends over time with tidy y ticks, x labels from first to last point and an optional goal band. Two series get a legend automatically.',
      Render: LineSection,
    },
    {
      id: 'sparklines',
      title: 'Sparklines & legends',
      lead: 'Sparklines show the shape of a trend inside a KPI tile; they are decorative unless labelled. Legends explain colours when two or more series share a chart.',
      Render: SparkSection,
    },
  ],
};
export default group;
