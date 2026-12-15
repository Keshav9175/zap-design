import { useState } from 'react';
import { Download, RefreshCw, Send, UserPlus } from 'lucide-react';
import { Avatar, Badge, Button, DataTable, EmptyState, SegmentedControl, Table, type DataTableColumn, type TableColumn } from '@/zapkart';
import { DoDont, Example, Sub } from '../components/Example';

/* Sample worklist — invented names and values */
interface Pt {
  mrn: string;
  name: string;
  age: number;
  provider: string;
  risk: 'High' | 'Rising' | 'Stable';
  a1c: number;
  lastVisit: string;
  gap: string;
}

const PATIENTS: Pt[] = [
  { mrn: 'MRN-20481', name: 'Maria Delgado', age: 58, provider: 'Dr. Hannah Lee', risk: 'High', a1c: 9.4, lastVisit: 'Sep 14', gap: 'Eye exam' },
  { mrn: 'MRN-20517', name: 'Robert Chen', age: 66, provider: 'Dr. Omar Haddad', risk: 'Rising', a1c: 7.8, lastVisit: 'Nov 02', gap: 'A1c due' },
  { mrn: 'MRN-20533', name: 'Priya Nair', age: 44, provider: 'Dr. Hannah Lee', risk: 'Stable', a1c: 6.1, lastVisit: 'Dec 01', gap: '—' },
  { mrn: 'MRN-20562', name: 'Thomas Becker', age: 71, provider: 'Dr. Lena Park', risk: 'High', a1c: 10.2, lastVisit: 'Aug 22', gap: 'Foot exam' },
  { mrn: 'MRN-20588', name: 'Grace Kim', age: 39, provider: 'Dr. Omar Haddad', risk: 'Stable', a1c: 5.9, lastVisit: 'Nov 28', gap: '—' },
  { mrn: 'MRN-20604', name: 'Owen Brooks', age: 62, provider: 'Dr. Lena Park', risk: 'Rising', a1c: 8.1, lastVisit: 'Oct 19', gap: 'Statin review' },
  { mrn: 'MRN-20619', name: 'Leo Martins', age: 55, provider: 'Dr. Hannah Lee', risk: 'Rising', a1c: 7.6, lastVisit: 'Oct 30', gap: 'A1c due' },
  { mrn: 'MRN-20640', name: 'Amara Okafor', age: 48, provider: 'Dr. Omar Haddad', risk: 'Stable', a1c: 6.4, lastVisit: 'Dec 06', gap: '—' },
  { mrn: 'MRN-20655', name: 'Daniel Novak', age: 69, provider: 'Dr. Lena Park', risk: 'High', a1c: 9.0, lastVisit: 'Jul 11', gap: 'Eye exam' },
  { mrn: 'MRN-20671', name: 'Sofia Rossi', age: 51, provider: 'Dr. Hannah Lee', risk: 'Stable', a1c: 6.7, lastVisit: 'Nov 15', gap: '—' },
  { mrn: 'MRN-20688', name: 'Kwame Mensah', age: 60, provider: 'Dr. Omar Haddad', risk: 'Rising', a1c: 7.9, lastVisit: 'Sep 27', gap: 'Kidney panel' },
  { mrn: 'MRN-20702', name: 'Elena Varga', age: 73, provider: 'Dr. Lena Park', risk: 'High', a1c: 8.8, lastVisit: 'Aug 05', gap: 'Foot exam' },
];

const RISK_TONE = { High: 'danger', Rising: 'warning', Stable: 'success' } as const;
const riskBadge = (r: Pt['risk']) => <Badge tone={RISK_TONE[r]}>{r}</Badge>;

const cols: TableColumn<Pt>[] = [
  { key: 'name', header: 'Patient', strong: true, sortable: true },
  { key: 'provider', header: 'Provider' },
  { key: 'risk', header: 'Risk', render: (r) => riskBadge(r.risk) },
  { key: 'a1c', header: 'A1c %', numeric: true, sortable: true, render: (r) => r.a1c.toFixed(1) },
];
const few = PATIENTS.slice(0, 4);

/* -------------------------------------------------------------------------- */
/* Styles                                                                     */
/* -------------------------------------------------------------------------- */

const STYLES = [
  { value: 'default', label: 'Standard' },
  { value: 'minimal', label: 'Minimal' },
  { value: 'bordered', label: 'Bordered' },
  { value: 'soft', label: 'Soft rows' },
  { value: 'striped', label: 'Striped' },
];
const DENSITIES = [
  { value: 'compact', label: 'Compact' },
  { value: 'default', label: 'Default' },
  { value: 'comfortable', label: 'Comfortable' },
];

export function TableStylesSection() {
  const [style, setStyle] = useState('default');
  const [density, setDensity] = useState('default');
  const variant = style === 'striped' ? 'default' : (style as 'default' | 'minimal' | 'bordered' | 'soft');
  return (
    <>
      <Example sunk col>
        <div className="u-row u-wrap u-gap-2">
          <SegmentedControl options={STYLES} value={style} onChange={setStyle} aria-label="Table style" />
          <SegmentedControl options={DENSITIES} value={density} onChange={setDensity} aria-label="Density" />
        </div>
        <Table
          columns={cols}
          rows={few}
          rowKey="mrn"
          variant={variant}
          striped={style === 'striped'}
          density={density as 'compact' | 'default' | 'comfortable'}
        />
      </Example>
      <Sub>Minimal, inside a card</Sub>
      <Example sunk col>
        <div className="mn-card">
          <div className="mn-card-body">
            <Table columns={cols.slice(0, 3)} rows={few.slice(0, 3)} rowKey="mrn" variant="minimal" density="compact" />
          </div>
        </div>
      </Example>
      <DoDont
        do={['Use Standard for working lists, Minimal inside cards, Bordered for dense numeric grids.', 'Pick one density per screen.']}
        dont={['Mix striped and bordered; one rhythm cue is enough.', 'Use Soft rows for more than about 20 rows; the gaps cost too much height.']}
      />
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* Features                                                                   */
/* -------------------------------------------------------------------------- */

export function TableFeaturesSection() {
  const [sel, setSel] = useState<string[]>([]);
  return (
    <>
      <Sub>Sorting and row selection</Sub>
      <Example sunk col>
        <Table columns={cols} rows={few} rowKey="mrn" selectable selected={sel} onSelectedChange={setSel} defaultSort={{ key: 'a1c', direction: 'desc' }} />
      </Example>
      <Sub>Expandable rows</Sub>
      <Example sunk col>
        <Table
          columns={cols}
          rows={few}
          rowKey="mrn"
          defaultExpanded={['MRN-20481']}
          renderExpanded={(r) => (
            <div className="u-row u-wrap u-gap-6 u-sm">
              <span><span className="u-muted">MRN </span>{r.mrn}</span>
              <span><span className="u-muted">Age </span>{r.age}</span>
              <span><span className="u-muted">Last visit </span>{r.lastVisit}</span>
              <span><span className="u-muted">Open gap </span>{r.gap}</span>
            </div>
          )}
        />
      </Example>
      <Sub>Rich cells and row click</Sub>
      <Example sunk col>
        <Table
          columns={[
            {
              key: 'name', header: 'Patient', sortable: true,
              render: (r) => (
                <span className="u-row u-gap-2">
                  <Avatar name={r.name} size="sm" />
                  <span className="u-col">
                    <span className="u-medium">{r.name}</span>
                    <span className="u-xs u-muted">{r.mrn}</span>
                  </span>
                </span>
              ),
            },
            { key: 'gap', header: 'Open care gap' },
            { key: 'risk', header: 'Risk', render: (r) => riskBadge(r.risk) },
            { key: 'go', header: '', srHeader: 'Actions', shrink: true, render: () => <Button size="sm" variant="ghost">Open</Button> },
          ]}
          rows={few}
          rowKey="mrn"
          onRowClick={() => undefined}
        />
      </Example>
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* States                                                                     */
/* -------------------------------------------------------------------------- */

const STATES = [
  { value: 'loading', label: 'First load' },
  { value: 'refreshing', label: 'Refreshing' },
  { value: 'empty', label: 'Empty' },
  { value: 'error', label: 'Error' },
];

export function TableStatesSection() {
  const [state, setState] = useState('loading');
  return (
    <Example sunk col>
      <SegmentedControl options={STATES} value={state} onChange={setState} aria-label="Table state" />
      <Table
        columns={cols}
        rows={state === 'refreshing' ? few : []}
        rowKey="mrn"
        loading={state === 'loading' || state === 'refreshing'}
        loadingRows={4}
        empty={
          <EmptyState
            illustration="patients"
            title="No patients on this list yet"
            text="Patients appear here when they match the list's rules."
            actions={<Button size="sm" icon={UserPlus}>Add patient</Button>}
          />
        }
        error={
          state === 'error' ? (
            <EmptyState
              illustration="error"
              title="Couldn't load the worklist"
              text="The connection to the EHR timed out. Your filters are kept."
              actions={<Button size="sm" icon={RefreshCw}>Try again</Button>}
            />
          ) : undefined
        }
      />
    </Example>
  );
}

/* -------------------------------------------------------------------------- */
/* Data table (complete composition)                                          */
/* -------------------------------------------------------------------------- */

const dtCols: DataTableColumn<Pt>[] = [
  { key: 'name', header: 'Patient', strong: true, sortable: true },
  { key: 'mrn', header: 'MRN', defaultHidden: true },
  { key: 'age', header: 'Age', numeric: true, sortable: true },
  { key: 'provider', header: 'Provider', sortable: true },
  { key: 'risk', header: 'Risk', render: (r) => riskBadge(r.risk) },
  { key: 'a1c', header: 'A1c %', numeric: true, sortable: true, shade: true, render: (r) => r.a1c.toFixed(1) },
  { key: 'gap', header: 'Open gap' },
  { key: 'lastVisit', header: 'Last visit' },
];

export function DataTableSection() {
  return (
    <>
      <Example sunk col>
        <DataTable
          columns={dtCols}
          rows={PATIENTS}
          rowKey="mrn"
          noun="patients"
          pageSize={6}
          searchText={(r) => `${r.name} ${r.mrn} ${r.provider}`}
          searchPlaceholder="Search patients"
          filters={[
            { id: 'high', label: 'High risk', test: (r) => r.risk === 'High' },
            { id: 'gap', label: 'Has open gap', test: (r) => r.gap !== '—' },
            { id: 'lee', label: 'Dr. Lee', test: (r) => r.provider === 'Dr. Hannah Lee' },
          ]}
          bulkActions={(_, clear) => (
            <>
              <Button size="sm" variant="ghost" icon={Send} onClick={clear}>Send outreach</Button>
              <Button size="sm" variant="ghost" icon={Download}>Export</Button>
            </>
          )}
          actions={<Button size="sm" variant="primary" icon={UserPlus}>Add patient</Button>}
        />
      </Example>
      <DoDont
        do={['Keep search, filters and view controls in one toolbar above the table.', 'Say how many rows match ("4 of 12 patients") and offer a way to clear filters.']}
        dont={['Hide the first column; it names the row.', 'Paginate under about 20 rows; show them all.']}
      />
    </>
  );
}
