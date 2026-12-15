import { useMemo, useState, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { BulkBar, Button, Chip, cx, MenuSelect, Pagination, SearchInput, Table, type TableColumn, type TableSort } from '@/zapkart';
import { useSession } from '@admin/state/Session';
import { LoadError, State, type StateProps } from './States';

export interface ResourceColumn<T> extends TableColumn<T> {
  /** Leave the column out on small screens. */
  hide?: 'phone' | 'tablet';
}

export interface ResourceFilter<T> {
  id: string;
  label: string;
  options: { value: string; label: string }[];
  test: (row: T, value: string) => boolean;
}

export interface ResourceTableProps<T> {
  /** Read by screen readers. */
  label: string;
  /** "orders", "products": used in counts and messages. */
  noun: string;
  rows: T[];
  columns: ResourceColumn<T>[];
  rowKey: (row: T) => string;
  search?: { placeholder: string; text: (row: T) => string };
  filters?: ResourceFilter<T>[];
  /** Filters that start switched on. */
  defaultFilters?: Record<string, string>;
  defaultSort?: TableSort;
  pageSize?: number;
  onRowClick?: (row: T) => void;
  rowClassName?: (row: T) => string | undefined;
  bulkActions?: (keys: string[], clear: () => void) => ReactNode;
  /** Right end of the toolbar. */
  tools?: ReactNode;
  /** Nothing to show at all (not a filter result). */
  empty: StateProps;
  /** Replaces the table, for a board or a grid that shares the same search and filters. */
  render?: (rows: T[]) => ReactNode;
}

const ALL = 'all';

/**
 * The list behind every module: search, filters, sorting, selection, pages, and the four
 * moments a list can be in (loading, empty, nothing found, failed).
 */
export function ResourceTable<T>({
  label, noun, rows: given, columns, rowKey, search, filters = [], defaultFilters = {}, defaultSort, pageSize = 10, onRowClick, rowClassName, bulkActions, tools, empty, render,
}: ResourceTableProps<T>) {
  const { screen } = useSession();
  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState<Record<string, string>>(defaultFilters);
  const [sort, setSort] = useState<TableSort | null>(defaultSort ?? null);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<string[]>([]);

  const rows = screen === 'empty' ? [] : given;
  const loading = screen === 'loading';
  const failed = screen === 'error';
  const active = filters.filter((f) => (picked[f.id] ?? ALL) !== ALL);

  const found = useMemo(() => {
    const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const list = rows.filter((r) => {
      const text = search && words.length ? search.text(r).toLowerCase() : '';
      return words.every((w) => text.includes(w)) && active.every((f) => f.test(r, picked[f.id]));
    });
    const col = sort && columns.find((c) => c.key === sort.key);
    if (!col) return list;
    const val = (r: T) => (col.sortValue ? col.sortValue(r) : (r as Record<string, unknown>)[col.key]);
    const dir = sort.direction === 'asc' ? 1 : -1;
    return [...list].sort((a, b) => {
      const [x, y] = [val(a), val(b)];
      return (typeof x === 'number' && typeof y === 'number' ? x - y : String(x ?? '').localeCompare(String(y ?? ''), 'en', { numeric: true })) * dir;
    });
  }, [rows, query, search, active, picked, sort, columns]);

  const pages = Math.max(1, Math.ceil(found.length / pageSize));
  const current = Math.min(page, pages);
  const shown = found.slice((current - 1) * pageSize, current * pageSize);
  const narrowed = query.trim() !== '' || active.length > 0;
  const clearAll = () => { setQuery(''); setPicked(Object.fromEntries(filters.map((f) => [f.id, ALL]))); setPage(1); };

  if (!loading && !failed && rows.length === 0) return <div className="mn-card adm-list"><State {...empty} /></div>;

  const cols = columns.map(({ hide, className, ...c }) => ({ ...c, className: cx(className, hide && `adm-hide-${hide}`) }));
  const nothing = <State art="no-results" title={`No ${noun} match`} text={query.trim() ? `Nothing matches “${query.trim()}”${active.length ? ' with these filters' : ''}. Check the spelling or clear the search.` : 'Try removing a filter.'} actions={<Button onClick={clearAll}>Clear search and filters</Button>} />;

  return (
    <div className={cx('adm-list', !render && 'mn-card')}>
      <div className={cx('adm-list-bar', render && 'adm-list-bar--loose')}>
        {search && (
          <SearchInput wrapperClassName="adm-list-search" value={query} placeholder={search.placeholder} aria-label={search.placeholder} onChange={(e) => { setQuery(e.target.value); setPage(1); }} />
        )}
        {filters.map((f) => {
          const value = picked[f.id] ?? ALL;
          const on = value !== ALL;
          return (
            <MenuSelect
              key={f.id} aria-label={f.label} value={value}
              options={[{ value: ALL, label: 'All' }, ...f.options]}
              onChange={(v) => { setPicked({ ...picked, [f.id]: v }); setPage(1); }}
              trigger={(o) => <Chip caret active={on} field={on ? f.label : undefined}>{on ? o?.label : f.label}</Chip>}
            />
          );
        })}
        {narrowed && <Button variant="ghost" icon={X} onClick={clearAll}>Clear</Button>}
        {tools && <div className="adm-list-tools">{tools}</div>}
      </div>
      {bulkActions && selected.length > 0 && (
        <div className="adm-list-bulk"><BulkBar count={selected.length} onClear={() => setSelected([])}>{bulkActions(selected, () => setSelected([]))}</BulkBar></div>
      )}
      {render && !loading && !failed ? (found.length ? render(found) : <div className="mn-card">{nothing}</div>) : (
        <>
          <Table
            caption={label} columns={cols} rows={failed || loading ? [] : shown} rowKey={(r) => rowKey(r)} wrap="flush" manualSort sort={sort}
            onSortChange={(s) => { setSort(s); setPage(1); }} loading={loading} loadingRows={8} selectable={!!bulkActions} selected={selected} onSelectedChange={setSelected}
            onRowClick={onRowClick} rowClassName={rowClassName} error={failed ? <LoadError what={noun} /> : undefined} empty={nothing}
          />
          {!loading && !failed && found.length > 0 && (
            <div className="adm-list-foot">
              <span>{narrowed ? `${found.length} of ${rows.length} ${noun}` : `${rows.length} ${noun}`}</span>
              {pages > 1 && <Pagination page={current} onChange={setPage} pageCount={pages} summary={false} />}
            </div>
          )}
        </>
      )}
    </div>
  );
}
