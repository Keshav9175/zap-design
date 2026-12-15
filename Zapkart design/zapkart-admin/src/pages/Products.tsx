import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { Archive, ArrowDown, ArrowUp, Pencil, Plus, RotateCcw, Trash2, X } from 'lucide-react';
import { Alert, Badge, Button, ButtonLink, Card, Dropzone, Field, IconBox, Input, InputGroup, Modal, plural, ProductImage, rupees, Select, Tabs, TagInput, Textarea, useToast, type Category, type Pack } from '@/zapkart';
import { ConfirmDialog } from '@admin/components/Dialogs';
import { ResourceTable } from '@admin/components/ResourceTable';
import { Screen } from '@admin/components/Screen';
import { DetailSkeleton, LoadError, NotFound, State } from '@admin/components/States';
import { ProductCell } from '@admin/components/Stock';
import { productStatusInfo } from '@admin/data/rules';
import type { CatalogProduct } from '@admin/data/types';
import { useAdmin } from '@admin/state/AdminData';
import { useSession } from '@admin/state/Session';

const priceOf = (p: CatalogProduct) => { const all = p.packs.map((k) => k.price); const [a, b] = [Math.min(...all), Math.max(...all)]; return a === b ? rupees(a) : `${rupees(a)} to ${rupees(b)}`; };
const slug = (s: string) => s.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export default function Products() {
  const { products, categories, inventory, stores, setProductStatus } = useAdmin();
  const { can, user } = useSession();
  const { toast } = useToast();
  const go = useNavigate();
  const [tab, setTab] = useState<CatalogProduct['status']>('live');
  const [archive, setArchive] = useState<{ ids: string[]; clear: () => void } | null>(null);
  const selling = stores.filter((s) => s.status !== 'setup');
  const inStores = (p: CatalogProduct) => selling.filter((s) => p.packs.some((k) => inventory[s.id]?.[`${p.id}/${k.id}`]?.stock)).length;
  const add = <ButtonLink as={Link} to="/products/new" variant="primary" icon={Plus}>Add product</ButtonLink>;
  return (
    <Screen title="Products" needs="products.view" description="The master list. Every store sells these at the same price." actions={can('products.edit') && add}>
      <div className="adm-tabs-row"><Tabs aria-label="Product status" value={tab} onChange={(v) => setTab(v as typeof tab)} items={(['live', 'draft', 'archived'] as const).map((value) => ({ value, label: { live: 'On sale', draft: 'Drafts', archived: 'Archived' }[value], count: products.filter((p) => p.status === value).length }))} /></div>
      <ResourceTable
        key={tab} label="Products" noun="products" rows={products.filter((p) => p.status === tab)} rowKey={(p) => p.id} onRowClick={(p) => go(`/products/${p.id}`)}
        search={{ placeholder: 'Search by name or brand', text: (p) => `${p.name} ${p.brand ?? ''} ${p.keywords?.join(' ') ?? ''}` }}
        filters={[
          { id: 'category', label: 'Category', options: categories.map((c) => ({ value: c.id, label: c.name })), test: (p, v) => p.categoryId === v },
          { id: 'photo', label: 'Photo', options: [{ value: 'no', label: 'Without a photo' }, { value: 'yes', label: 'With a photo' }], test: (p, v) => !!p.image === (v === 'yes') },
        ]}
        columns={[
          { key: 'name', header: 'Product', sortable: true, render: (p) => <ProductCell product={p} meta={p.brand ?? p.subcategory} /> },
          { key: 'category', header: 'Category', hide: 'tablet', sortable: true, sortValue: (p) => p.categoryId, render: (p) => categories.find((c) => c.id === p.categoryId)?.name },
          { key: 'packs', header: 'Sizes', numeric: true, hide: 'phone', render: (p) => p.packs.length },
          { key: 'price', header: 'Price', numeric: true, sortable: true, sortValue: (p) => p.packs[0].price, render: priceOf },
          { key: 'stores', header: 'In stock at', hide: 'phone', sortable: true, sortValue: inStores, render: (p) => { const n = inStores(p); return <span className={n === 0 ? 'adm-bad' : 'u-muted'}>{n} of {plural(selling.length, 'store')}</span>; } },
        ]}
        empty={tab === 'live' ? { art: 'coming-soon', title: 'No products yet', text: 'Add your first product. Stores can stock it right after.', actions: can('products.edit') && add } : { art: 'empty-shelf', title: tab === 'draft' ? 'No drafts' : 'Nothing archived', text: tab === 'draft' ? 'Products you save without publishing wait here.' : 'Archived products can be brought back from here.' }}
        bulkActions={can('products.archive') ? (ids, clear) => (tab === 'archived'
          ? <Button size="sm" variant="ghost" icon={RotateCcw} onClick={() => { setProductStatus(ids, 'draft', user.name); toast({ title: `${plural(ids.length, 'product')} moved to drafts` }); clear(); }}>Bring back</Button>
          : <Button size="sm" variant="ghost" icon={Archive} onClick={() => setArchive({ ids, clear })}>Archive</Button>) : undefined}
      />
      <ConfirmDialog
        open={!!archive} onClose={() => setArchive(null)} icon={Archive} title={`Archive ${plural(archive?.ids.length ?? 0, 'product')}?`} confirm="Archive" text="Customers stop seeing it in every store. Past orders keep it, and you can bring it back later."
        onConfirm={() => { if (!archive) return; setProductStatus(archive.ids, 'archived', user.name); archive.clear(); toast({ title: `${plural(archive.ids.length, 'product')} archived`, action: 'Undo', onAction: () => setProductStatus(archive.ids, tab, user.name) }); }}
      />
    </Screen>
  );
}

/* ------------------------------------------------------------- Add and edit */

export function ProductEdit() {
  const { id } = useParams();
  const { products } = useAdmin();
  const { can, screen } = useSession();
  const product = products.find((p) => p.id === id);
  const back = { to: '/products', label: 'Products' };
  if (id && !product) return <Screen title="Product not found" needs="products.view" back={back}><NotFound what="product" back="/products" backLabel="See all products" /></Screen>;
  if (screen === 'loading' || screen === 'error') return <Screen title={product?.name ?? 'Add product'} needs="products.view" back={back}>{screen === 'loading' ? <DetailSkeleton /> : <LoadError page />}</Screen>;
  return <ProductForm key={id ?? 'new'} product={product} readOnly={!can('products.edit')} />;
}

const blankPack = (): Pack => ({ id: '', label: '', quantity: 1, unit: 'g', price: 0, mrp: 0, stock: 0 });

function ProductForm({ product, readOnly }: { product?: CatalogProduct; readOnly: boolean }) {
  const { categories, saveProduct, setProductStatus } = useAdmin();
  const { user, can } = useSession();
  const { toast } = useToast();
  const go = useNavigate();
  const [draft, setDraft] = useState<CatalogProduct>(() => product ?? { id: '', name: '', categoryId: '', subcategory: '', packs: [blankPack()], rating: 0, ratingCount: 0, description: '', highlights: [], facts: [], status: 'draft' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [archive, setArchive] = useState(false);
  const set = (patch: Partial<CatalogProduct>) => { setDraft((d) => ({ ...d, ...patch })); setErrors({}); };
  const setPack = (i: number, patch: Partial<Pack>) => set({ packs: draft.packs.map((k, n) => (n === i ? { ...k, ...patch } : k)) });
  const category = categories.find((c) => c.id === draft.categoryId);

  const save = (status: CatalogProduct['status']) => {
    const e: Record<string, string> = {};
    if (!draft.name.trim()) e.name = 'Write the product name.';
    if (status === 'live') {
      if (!draft.categoryId) e.category = 'Choose a category.';
      else if (!draft.subcategory) e.sub = 'Choose a sub-category.';
    }
    draft.packs.forEach((k, i) => {
      if (!k.label.trim()) e[`pack${i}`] = 'Write a size, like 500 g.';
      else if (!(k.price > 0)) e[`price${i}`] = 'Add a price.';
      else if (k.mrp < k.price) e[`mrp${i}`] = 'MRP can’t be lower than the price.';
    });
    setErrors(e);
    if (Object.keys(e).length) { toast({ title: 'Some details are missing', text: 'Check the fields marked in red.', tone: 'danger' }); return; }
    const id = product?.id ?? slug(draft.name);
    saveProduct({ ...draft, id, status, categoryId: draft.categoryId || categories[0].id, subcategory: draft.subcategory || categories[0].subcategories[0], packs: draft.packs.map((k) => ({ ...k, id: k.id || slug(k.label) })) }, user.name);
    toast({ title: status === 'live' ? `${draft.name} is on sale` : 'Saved as a draft', text: product ? undefined : 'Stores can add stock now.' });
    go('/products');
  };
  const info = productStatusInfo[draft.status];
  return (
    <Screen
      title={product?.name ?? 'Add product'} needs={product ? 'products.view' : 'products.edit'} badge={product && <Badge tone={info.tone}>{info.label}</Badge>} back={{ to: '/products', label: 'Products' }}
      actions={!readOnly && <>{draft.status !== 'live' && <Button onClick={() => save('draft')}>Save draft</Button>}<Button variant="primary" onClick={() => save('live')}>{draft.status === 'live' ? 'Save changes' : 'Put on sale'}</Button></>}
    >
      <fieldset disabled={readOnly} className="adm-form adm-two">
        <div className="adm-stack">
          {readOnly && <Alert tone="neutral" title="You can look, but not change" text="Ask a catalog manager if something here is wrong." />}
          <Card as="section" title="Details" titleAs="h2">
            <div className="mn-form-grid">
              <Field label="Name" required error={errors.name} full><Input value={draft.name} onChange={(e) => set({ name: e.target.value })} placeholder="Brown bread" /></Field>
              <Field label="Brand"><Input value={draft.brand ?? ''} onChange={(e) => set({ brand: e.target.value })} placeholder="Leave empty for loose items" /></Field>
              <Field label="Food type"><Select value={draft.diet ?? ''} onChange={(e) => set({ diet: (e.target.value || undefined) as CatalogProduct['diet'] })} options={[{ value: '', label: 'Not food' }, { value: 'veg', label: 'Veg' }, { value: 'non-veg', label: 'Non-veg' }]} /></Field>
              <Field label="Category" required error={errors.category}><Select placeholder="Choose" value={draft.categoryId} onChange={(e) => set({ categoryId: e.target.value, subcategory: '' })} options={categories.map((c) => ({ value: c.id, label: c.name }))} /></Field>
              <Field label="Sub-category" required error={errors.sub}><Select placeholder={category ? 'Choose' : 'Choose a category first'} disabled={!category} value={draft.subcategory} onChange={(e) => set({ subcategory: e.target.value })} options={category?.subcategories ?? []} /></Field>
              <Field label="Description" full><Textarea rows={3} maxLength={240} value={draft.description} onChange={(e) => set({ description: e.target.value })} /></Field>
            </div>
          </Card>
          <Card as="section" title="Sizes and prices" titleAs="h2" actions={!readOnly && <Button size="sm" icon={Plus} onClick={() => set({ packs: [...draft.packs, blankPack()] })}>Add size</Button>}>
            <div className="adm-packs">
              {draft.packs.map((k, i) => (
                <div key={i} className="adm-pack">
                  <Field label="Size" error={errors[`pack${i}`]}><Input value={k.label} placeholder="500 g" onChange={(e) => setPack(i, { label: e.target.value })} /></Field>
                  <Field label="Price" error={errors[`price${i}`]}><InputGroup before="₹" inputMode="numeric" value={k.price || ''} onChange={(e) => setPack(i, { price: Number(e.target.value.replace(/\D/g, '')) })} /></Field>
                  <Field label="MRP" error={errors[`mrp${i}`]}><InputGroup before="₹" inputMode="numeric" value={k.mrp || ''} onChange={(e) => setPack(i, { mrp: Number(e.target.value.replace(/\D/g, '')) })} /></Field>
                  {draft.packs.length > 1 && !readOnly && <Button variant="ghost" iconOnly icon={X} aria-label={`Remove size ${k.label || i + 1}`} onClick={() => set({ packs: draft.packs.filter((_, n) => n !== i) })} />}
                </div>
              ))}
            </div>
          </Card>
        </div>
        <div className="adm-stack">
          <Card as="section" title="Photo" titleAs="h2">
            {draft.image || category ? <ProductImage className="adm-photo" src={draft.image} alt={draft.name} tint={category?.tint ?? 'oat'} fallbackIcon={category?.icon ?? Archive} /> : null}
            {!readOnly && <Dropzone accept="image/*" multiple={false} title={draft.image ? 'Change photo' : 'Add a photo'} description="Square, plain background, up to 2 MB" onFiles={(f) => { if (f[0]) toast({ title: 'Photo chosen', text: 'The prototype does not save photos.', tone: 'info' }); }} />}
          </Card>
          <Card as="section" title="Search words" titleAs="h2"><Field label="Other names customers use" hint="Press Enter after each word."><TagInput value={draft.keywords ?? []} onChange={(keywords) => set({ keywords })} placeholder="doodh" disabled={readOnly} /></Field></Card>
          {product && product.status !== 'archived' && can('products.archive') && <Button variant="danger-ghost" icon={Archive} onClick={() => setArchive(true)}>Archive product</Button>}
        </div>
      </fieldset>
      <ConfirmDialog open={archive} onClose={() => setArchive(false)} icon={Archive} title={`Archive ${product?.name}?`} confirm="Archive product" text="Customers stop seeing it in every store. Past orders keep it, and you can bring it back later." onConfirm={() => { if (product) setProductStatus([product.id], 'archived', user.name); toast({ title: 'Product archived' }); go('/products'); }} />
    </Screen>
  );
}

/* -------------------------------------------------------------- Categories */

export function Categories() {
  const { categories, products, moveCategory, deleteCategory, saveCategory } = useAdmin();
  const { user, screen } = useSession();
  const { toast } = useToast();
  const [edit, setEdit] = useState<Category | 'new' | null>(null);
  const [remove, setRemove] = useState<Category | null>(null);
  const count = (c: Category, sub?: string) => products.filter((p) => p.categoryId === c.id && p.status !== 'archived' && (!sub || p.subcategory === sub)).length;
  const inUse = remove ? count(remove) : 0;
  const add = <Button variant="primary" icon={Plus} onClick={() => setEdit('new')}>Add category</Button>;
  return (
    <Screen title="Categories" needs="categories.edit" description="Shown on the website in this order." actions={add} skeleton={<DetailSkeleton />} width="default">
      {screen === 'empty' ? <div className="mn-card"><State art="empty-shelf" title="No categories yet" text="Categories help customers find products." actions={add} /></div> : (
        <ol className="mn-card adm-cats">
          {categories.map((c, i) => (
            <li key={c.id}>
              <ProductImage src={c.image} alt="" tint={c.tint} fallbackIcon={c.icon} />
              <div className="adm-cat-text"><strong>{c.name}</strong><span>{c.subcategories.map((s) => `${s} (${count(c, s)})`).join(', ')}</span></div>
              <span className="u-muted u-num adm-hide-phone">{plural(count(c), 'product')}</span>
              <span className="u-row adm-cat-tools">
                <Button variant="ghost" size="sm" iconOnly icon={ArrowUp} disabled={i === 0} aria-label={`Move ${c.name} up`} onClick={() => moveCategory(c.id, -1)} />
                <Button variant="ghost" size="sm" iconOnly icon={ArrowDown} disabled={i === categories.length - 1} aria-label={`Move ${c.name} down`} onClick={() => moveCategory(c.id, 1)} />
                <Button variant="ghost" size="sm" iconOnly icon={Pencil} aria-label={`Edit ${c.name}`} onClick={() => setEdit(c)} />
                <Button variant="ghost" size="sm" iconOnly icon={Trash2} aria-label={`Delete ${c.name}`} onClick={() => setRemove(c)} />
              </span>
            </li>
          ))}
        </ol>
      )}
      {edit && <CategoryForm category={edit === 'new' ? undefined : edit} used={(sub) => (edit === 'new' ? 0 : count(edit, sub))} onClose={() => setEdit(null)} onSave={(c) => { saveCategory(c, user.name); toast({ title: `${c.name} saved` }); setEdit(null); }} />}
      <Modal open={!!remove && inUse > 0} onClose={() => setRemove(null)} size="sm" icon={<IconBox icon={Trash2} size="lg" />} title={`${remove?.name} still has products`} description={`Move or archive its ${plural(inUse, 'product')} first. Then you can delete it.`} footer={<><Button onClick={() => setRemove(null)}>Close</Button><ButtonLink as={Link} to="/products" variant="primary">Go to products</ButtonLink></>} />
      <ConfirmDialog open={!!remove && inUse === 0} onClose={() => setRemove(null)} icon={Trash2} title={`Delete ${remove?.name}?`} confirm="Delete category" text="It has no products. This can’t be undone." onConfirm={() => { if (remove) { deleteCategory(remove.id, user.name); toast({ title: 'Category deleted' }); } }} />
    </Screen>
  );
}

function CategoryForm({ category, used, onClose, onSave }: { category?: Category; used: (sub: string) => number; onClose: () => void; onSave: (c: Category) => void }) {
  const { categories } = useAdmin();
  const { toast } = useToast();
  const [name, setName] = useState(category?.name ?? '');
  const [subs, setSubs] = useState(category?.subcategories ?? []);
  const [error, setError] = useState('');
  const save = () => {
    const clean = name.trim();
    if (!clean) return setError('Write a name.');
    if (categories.some((c) => c.id !== category?.id && c.name.toLowerCase() === clean.toLowerCase())) return setError('This category already exists.');
    onSave({ id: category?.id ?? slug(clean), shortName: category?.shortName ?? clean, image: category?.image ?? '', icon: category?.icon ?? Archive, tint: category?.tint ?? 'mint', name: clean, subcategories: subs });
  };
  const change = (next: string[]) => {
    const blocked = subs.find((s) => !next.includes(s) && used(s) > 0);
    if (blocked) { toast({ title: `${blocked} still has products`, text: 'Move them to another sub-category first.', tone: 'danger' }); return; }
    setSubs(next);
  };
  return (
    <Modal open onClose={onClose} title={category ? 'Edit category' : 'Add category'} footer={<><Button onClick={onClose}>Cancel</Button><Button variant="primary" onClick={save}>Save category</Button></>}>
      <Field label="Name" required error={error}><Input value={name} onChange={(e) => { setName(e.target.value); setError(''); }} placeholder="Frozen food" /></Field>
      <Field label="Sub-categories" hint="Press Enter after each one."><TagInput value={subs} onChange={change} placeholder="Ice cream" /></Field>
    </Modal>
  );
}
