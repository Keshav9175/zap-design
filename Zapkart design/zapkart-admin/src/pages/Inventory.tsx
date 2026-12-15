import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { Eye, EyeOff, Ellipsis, PackagePlus } from 'lucide-react';
import { Button, Dropdown, Menu, MenuItem, plural, SegmentedControl, Tabs, useToast } from '@/zapkart';
import { ResourceTable, type ResourceColumn } from '@admin/components/ResourceTable';
import { Screen } from '@admin/components/Screen';
import { ProductCell, StockDialog, StockLevel, StockTag, type StockTarget } from '@admin/components/Stock';
import { stockLevel } from '@admin/data/rules';
import type { StockRecord } from '@admin/data/types';
import { useAdmin } from '@admin/state/AdminData';
import { useSession } from '@admin/state/Session';

interface Row extends StockTarget { key: string; sku: string; record: StockRecord }

export default function Inventory() {
  const { inventory, products, categories, stores, setHidden } = useAdmin();
  const { shownStores, can, user } = useSession();
  const { toast } = useToast();
  const [params, setParams] = useSearchParams();
  const level = params.get('level') ?? 'all';
  const [target, setTarget] = useState<StockTarget | null>(null);
  const [view, setView] = useState('list');
  const live = shownStores.filter((s) => s.status !== 'setup' || shownStores.length === 1);
  const many = live.length > 1;
  const compare = many && view === 'compare';
  const sellable = products.filter((p) => p.status === 'live');

  const rows: Row[] = live.flatMap((s) => sellable.flatMap((product) => product.packs.flatMap((pack) => {
    const sku = `${product.id}/${pack.id}`;
    const record = inventory[s.id]?.[sku];
    return record ? [{ key: `${s.id}|${sku}`, sku, storeId: s.id, product, pack, record }] : [];
  })));
  const at = (l: string) => (l === 'all' ? rows : rows.filter((r) => stockLevel(r.record) === l));
  const storeName = (id: string) => stores.find((s) => s.id === id)?.name ?? '';
  const hide = (list: Row[], hidden: boolean) => {
    for (const s of live) { const skus = list.filter((r) => r.storeId === s.id).map((r) => r.sku); if (skus.length) setHidden(s.id, skus, hidden, user.name); }
    toast({ title: hidden ? `${plural(list.length, 'item')} hidden from customers` : `Customers can buy ${plural(list.length, 'item')} again` });
  };

  const columns: ResourceColumn<Row>[] = [
    { key: 'product', header: 'Product', sortable: true, sortValue: (r) => r.product.name, render: (r) => <ProductCell product={r.product} meta={r.pack.label} /> },
    ...(many ? [{ key: 'store', header: 'Store', sortable: true, sortValue: (r: Row) => storeName(r.storeId), render: (r: Row) => storeName(r.storeId), hide: 'phone' as const }] : []),
    { key: 'category', header: 'Category', hide: 'tablet', render: (r) => <span className="u-muted">{r.product.subcategory}</span> },
    { key: 'left', header: 'On the shelf', sortable: true, sortValue: (r) => r.record.stock, render: (r) => <StockLevel record={r.record} /> },
    { key: 'status', header: 'Status', hide: 'phone', render: (r) => <StockTag record={r.record} /> },
    {
      key: 'act', header: '', srHeader: 'Actions', shrink: true, render: (r) => (
        <span className="u-row">
          {can('inventory.adjust') && <Button size="sm" onClick={() => setTarget(r)}>Update</Button>}
          {can('inventory.hide') && (
            <Dropdown align="end" trigger={<Button size="sm" variant="ghost" iconOnly icon={Ellipsis} aria-label={`More for ${r.product.name}`} />}>
              <Menu>{r.record.hidden ? <MenuItem icon={Eye} onClick={() => hide([r], false)}>Show to customers</MenuItem> : <MenuItem icon={EyeOff} onClick={() => hide([r], true)}>Hide from customers</MenuItem>}</Menu>
            </Dropdown>
          )}
        </span>
      ),
    },
  ];

  const search = { placeholder: 'Search products', text: (r: { product: Row['product'] }) => `${r.product.name} ${r.product.brand ?? ''} ${r.product.keywords?.join(' ') ?? ''}` };
  const categoryFilter = { id: 'category', label: 'Category', options: categories.map((c) => ({ value: c.id, label: c.name })), test: (r: { product: Row['product'] }, v: string) => r.product.categoryId === v };
  const empty = level === 'all'
    ? { art: 'empty-shelf', title: 'No stock here yet', text: can('inventory.adjust') ? 'Receive the first delivery to start selling.' : 'Stock shows up after the store receives its first delivery.', actions: can('inventory.adjust') && rows[0] ? <Button variant="primary" icon={PackagePlus} onClick={() => setTarget(rows[0])}>Receive stock</Button> : undefined } as const
    : { art: 'all-done', title: level === 'hidden' ? 'No hidden products' : level === 'out' ? 'Nothing is out of stock' : 'Nothing is running low', text: 'Good work. You can check all stock any time.' } as const;

  return (
    <Screen title="Inventory" needs="inventory.view" description={many ? 'Stock in every store. Each store keeps its own count.' : `Stock at ${live[0]?.name ?? 'your store'}.`}>
      <div className="adm-tabs-row">
        {compare ? <span /> : <Tabs aria-label="Stock level" value={level} onChange={(v) => setParams(v === 'all' ? {} : { level: v }, { replace: true })} items={[['all', 'All'], ['out', 'Out of stock'], ['low', 'Running low'], ['hidden', 'Hidden']].map(([value, label]) => ({ value, label, count: at(value).length }))} />}
        {many && <SegmentedControl aria-label="View" value={view} onChange={setView} options={[{ value: 'list', label: 'List' }, { value: 'compare', label: 'Compare stores' }]} />}
      </div>
      {compare ? (
        <ResourceTable
          key="compare" label="Stock in each store" noun="products" rowKey={(r) => r.key} search={search} filters={[categoryFilter]} empty={{ art: 'empty-shelf', title: 'No stock to compare yet' }}
          rows={sellable.flatMap((product) => product.packs.map((pack) => ({ key: `${product.id}/${pack.id}`, product, pack })))}
          columns={[
            { key: 'product', header: 'Product', sortable: true, sortValue: (r) => r.product.name, render: (r) => <ProductCell product={r.product} meta={r.pack.label} /> },
            ...live.map((s): ResourceColumn<{ key: string; product: Row['product']; pack: Row['pack'] }> => ({
              key: s.id, header: s.name, numeric: true, sortable: true, sortValue: (r) => inventory[s.id]?.[r.key]?.stock ?? 0,
              render: (r) => { const rec = inventory[s.id]?.[r.key]; return rec && <button type="button" className={`adm-cell is-${stockLevel(rec)}`} disabled={!can('inventory.adjust')} onClick={() => setTarget({ storeId: s.id, product: r.product, pack: r.pack })} aria-label={`${r.product.name} at ${s.name}: ${rec.hidden ? 'hidden' : `${rec.stock} left`}`}>{rec.hidden ? 'Hidden' : rec.stock}</button>; },
            })),
          ]}
        />
      ) : (
        <ResourceTable
          key={level} label="Stock" noun="items" rows={at(level)} rowKey={(r) => r.key} columns={columns} search={search} filters={[categoryFilter]} empty={empty} defaultSort={level === 'all' ? undefined : { key: 'left', direction: 'asc' }}
          bulkActions={can('inventory.hide') ? (keys, clear) => {
            const list = rows.filter((r) => keys.includes(r.key));
            return <><Button size="sm" variant="ghost" icon={EyeOff} onClick={() => { hide(list, true); clear(); }}>Hide</Button><Button size="sm" variant="ghost" icon={Eye} onClick={() => { hide(list, false); clear(); }}>Show</Button></>;
          } : undefined}
        />
      )}
      <StockDialog target={target} onClose={() => setTarget(null)} />
    </Screen>
  );
}
