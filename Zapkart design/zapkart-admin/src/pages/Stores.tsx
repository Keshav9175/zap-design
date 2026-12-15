import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { Pencil, Plus, Rocket } from 'lucide-react';
import { Alert, Avatar, Button, ButtonLink, Card, Checkbox, Checklist, DescriptionList, Field, FormWizard, Input, List, ListItem, Modal, RadioGroup, rupees, Slider, Stat, StatRow, TagInput, useToast } from '@/zapkart';
import { Screen } from '@admin/components/Screen';
import { DashboardSkeleton, DetailSkeleton, NotFound, State } from '@admin/components/States';
import { StoreCard, StoreStatusTag, StoreSwitch } from '@admin/components/Store';
import { clockTime, isActive, stockLevel } from '@admin/data/rules';
import type { StoreRecord } from '@admin/data/types';
import { useStoreTotals } from '@admin/state/metrics';
import { useAdmin } from '@admin/state/AdminData';
import { useSession } from '@admin/state/Session';

export default function Stores() {
  const { shownStores, myStores, can, screen } = useSession();
  const add = can('stores.create') && <ButtonLink as={Link} to="/stores/new" variant="primary" icon={Plus}>Add store</ButtonLink>;
  if (myStores.length === 1 && screen === 'ready') return <StoreView store={myStores[0]} />;
  return (
    <Screen title="Stores" needs="stores.view" actions={add} skeleton={<DashboardSkeleton />}>
      {screen === 'empty' ? <div className="mn-card"><State art="store-ready" title="Open your first store" text="Add an address and delivery area. Then invite a manager." actions={add} /></div> : <div className="adm-store-grid">{shownStores.map((s) => <StoreCard key={s.id} store={s} />)}</div>}
    </Screen>
  );
}

export function StoreDetail() {
  const { id } = useParams();
  const { myStores } = useSession();
  const store = myStores.find((s) => s.id === id);
  if (!store) return <Screen title="Store not found" needs="stores.view" back={{ to: '/stores', label: 'Stores' }}><NotFound what="store" back="/stores" backLabel="See stores" /></Screen>;
  return <StoreView store={store} />;
}

function StoreView({ store }: { store: StoreRecord }) {
  const { orders, staff, roles, inventory, setStoreStatus } = useAdmin();
  const { can, user, myStores } = useSession();
  const { toast } = useToast();
  const [edit, setEdit] = useState(false);
  const today = useStoreTotals([store.id]);
  const team = staff.filter((s) => s.storeIds.includes(store.id) && s.status !== 'off');
  const shelf = Object.values(inventory[store.id] ?? {});
  const refill = shelf.filter((r) => ['low', 'out'].includes(stockLevel(r))).length;
  const setup = store.status === 'setup';
  const ready = { manager: team.some((s) => s.roleId === 'store-manager'), packer: team.some((s) => s.roleId === 'packer'), stock: shelf.some((r) => r.stock > 0) };
  const steps = [{ id: 'address', label: 'Address and delivery area', description: 'Done when the store was created' }, { id: 'manager', label: 'Invite a manager' }, { id: 'packer', label: 'Invite at least one packer' }, { id: 'stock', label: 'Receive the first stock' }];
  return (
    <Screen
      title={store.name} needs="stores.view" badge={<StoreStatusTag store={store} />} description={store.address} back={myStores.length > 1 ? { to: '/stores', label: 'Stores' } : undefined} skeleton={<DetailSkeleton />}
      actions={<>{can('stores.edit') && <Button icon={Pencil} onClick={() => setEdit(true)}>Edit store</Button>}<StoreSwitch store={store} /></>}
    >
      <div className="adm-stack">
        {store.status === 'paused' && <Alert tone="warning" title="Customers can’t order from this store right now" text={`Reason: ${store.pauseReason?.toLowerCase()}`} />}
        {setup ? (
          <Card as="section" title="Before the first order" titleAs="h2" footer={can('stores.edit') && <Button variant="primary" icon={Rocket} disabled={!ready.manager || !ready.packer || !ready.stock} onClick={() => { setStoreStatus(store.id, 'open', user.name); toast({ title: `${store.name} is open` }); }}>Open store</Button>}>
            <Checklist items={steps.map((s) => ({ ...s, disabled: true }))} value={['address', ...(ready.manager ? ['manager'] : []), ...(ready.packer ? ['packer'] : []), ...(ready.stock ? ['stock'] : [])]} />
          </Card>
        ) : (
          <StatRow>
            <Stat label="Orders today" value={today.orders} /><Stat label="Sales today" value={rupees(today.sales)} />
            <Stat label="Waiting now" value={orders.filter((o) => o.storeId === store.id && isActive(o)).length} /><Stat label="Average delivery" value={today.minutes ?? '–'} unit={today.minutes ? 'min' : undefined} /><Stat label="To refill" value={refill} />
          </StatRow>
        )}
        <div className="adm-two">
          <Card as="section" title="Store details" titleAs="h2">
            <DescriptionList items={[{ term: 'Hours', detail: `${clockTime(store.opensAt)} to ${clockTime(store.closesAt)}, every day` }, { term: 'Delivers within', detail: `${store.radiusKm} km` }, { term: 'PIN codes', detail: store.pincodes.join(', ') || 'None yet' }, { term: 'Promised time', detail: `${store.etaMinutes} min` }, { term: 'Phone', detail: store.phone }]} />
          </Card>
          <Card as="section" title="Team" titleAs="h2" flush actions={can('staff.view') && <ButtonLink as={Link} to="/staff" size="sm" variant="ghost">Manage team</ButtonLink>}>
            {team.length === 0 ? <State art="no-team" title="No team yet" text="Invite a manager and a packer to start." /> : <List>{team.map((s) => <ListItem key={s.id} leading={<Avatar name={s.name} size="md" status={s.onShift ? 'online' : false} />} title={s.name} sub={roles.find((r) => r.id === s.roleId)?.name} meta={<span className="u-muted">{s.status === 'invited' ? 'Invited' : s.onShift ? 'On shift' : ''}</span>} />)}</List>}
          </Card>
        </div>
      </div>
      {edit && <StoreForm store={store} onClose={() => setEdit(false)} />}
    </Screen>
  );
}

const pinError = (tag: string) => (/^\d{6}$/.test(tag) ? tag : null);

function StoreForm({ store, onClose }: { store: StoreRecord; onClose: () => void }) {
  const { saveStore } = useAdmin();
  const { user } = useSession();
  const { toast } = useToast();
  const [d, setD] = useState(store);
  const bad = !d.address.trim() ? 'Write the address.' : undefined;
  const hours = d.closesAt <= d.opensAt ? 'Closing time must be after opening time.' : undefined;
  return (
    <Modal open size="lg" onClose={onClose} title={`Edit ${store.name}`} footer={<><Button onClick={onClose}>Cancel</Button><Button variant="primary" disabled={!!bad || !!hours} onClick={() => { saveStore(d, user.name); toast({ title: 'Store saved' }); onClose(); }}>Save store</Button></>}>
      <div className="mn-form-grid">
        <Field label="Address" required full error={bad}><Input value={d.address} onChange={(e) => setD({ ...d, address: e.target.value })} /></Field>
        <Field label="Opens at"><Input type="time" value={d.opensAt} onChange={(e) => setD({ ...d, opensAt: e.target.value })} /></Field>
        <Field label="Closes at" error={hours}><Input type="time" value={d.closesAt} onChange={(e) => setD({ ...d, closesAt: e.target.value })} /></Field>
        <Field label="Delivers within"><Slider min={1} max={8} unit=" km" value={d.radiusKm} onChange={(radiusKm) => setD({ ...d, radiusKm })} /></Field>
        <Field label="Promised time"><Slider min={5} max={30} unit=" min" value={d.etaMinutes} onChange={(etaMinutes) => setD({ ...d, etaMinutes })} /></Field>
        <Field label="PIN codes" full hint="Six digits. Press Enter after each one."><TagInput value={d.pincodes} validate={pinError} onChange={(pincodes) => setD({ ...d, pincodes })} placeholder="560038" /></Field>
      </div>
    </Modal>
  );
}

export function StoreNew() {
  const { stores, staff, saveStore, saveStaff } = useAdmin();
  const { user } = useSession();
  const go = useNavigate();
  const [d, setD] = useState<StoreRecord>({ id: '', name: '', address: '', pincodes: [], phone: '', opensAt: '06:00', closesAt: '23:00', radiusKm: 3, etaMinutes: 12, status: 'setup' });
  const [manager, setManager] = useState('later');
  const [copy, setCopy] = useState(true);
  const [made, setMade] = useState<string | null>(null);
  const taken = stores.find((s) => s.pincodes.some((p) => d.pincodes.includes(p)));
  const managers = staff.filter((s) => s.roleId === 'store-manager' && s.status === 'active');
  const finish = () => {
    const id = d.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
    saveStore({ ...d, id, name: d.name.trim() }, user.name);
    const person = staff.find((s) => s.id === manager);
    if (person) saveStaff({ ...person, storeIds: [...person.storeIds, id] }, user.name);
    setMade(id);
  };
  const back = { to: '/stores', label: 'Stores' };
  if (made) return <Screen title="Store added" needs="stores.create" back={back} width="narrow"><div className="mn-card"><State art="store-ready" title={`${d.name} is ready to set up`} text="Next, add a team and the first stock. Customers see it when you open it." actions={<><ButtonLink as={Link} to="/stores">See all stores</ButtonLink><Button variant="primary" onClick={() => go(`/stores/${made}`)}>Set up store</Button></>} /></div></Screen>;
  return (
    <Screen title="Add store" needs="stores.create" back={back} width="narrow">
      <div className="mn-card adm-wizard">
        <FormWizard finishLabel="Create store" onFinish={finish} steps={[
          { title: 'Store', validate: () => (!d.name.trim() ? 'Write the area name.' : stores.some((s) => s.name.toLowerCase() === d.name.trim().toLowerCase()) ? 'A store with this name already exists.' : !d.address.trim() ? 'Write the address.' : d.closesAt <= d.opensAt ? 'Closing time must be after opening time.' : null), content: (
            <div className="mn-form-grid">
              <Field label="Area name" required full hint="Customers see “ZapKart” before it."><Input value={d.name} placeholder="Malleshwaram" onChange={(e) => setD({ ...d, name: e.target.value })} /></Field>
              <Field label="Address" required full><Input value={d.address} onChange={(e) => setD({ ...d, address: e.target.value })} /></Field>
              <Field label="Opens at"><Input type="time" value={d.opensAt} onChange={(e) => setD({ ...d, opensAt: e.target.value })} /></Field>
              <Field label="Closes at"><Input type="time" value={d.closesAt} onChange={(e) => setD({ ...d, closesAt: e.target.value })} /></Field>
            </div>) },
          { title: 'Delivery area', validate: () => (d.pincodes.length === 0 ? 'Add at least one PIN code.' : taken ? `${taken.name} already delivers to one of these PIN codes.` : null), content: (
            <div className="adm-stack">
              <Field label="PIN codes" required hint="Six digits. Press Enter after each one."><TagInput value={d.pincodes} validate={pinError} onChange={(pincodes) => setD({ ...d, pincodes })} placeholder="560003" /></Field>
              <Field label="Delivers within"><Slider min={1} max={8} unit=" km" value={d.radiusKm} onChange={(radiusKm) => setD({ ...d, radiusKm })} /></Field>
              <Field label="Promised time"><Slider min={5} max={30} unit=" min" value={d.etaMinutes} onChange={(etaMinutes) => setD({ ...d, etaMinutes })} /></Field>
            </div>) },
          { title: 'Manager', content: (
            <div className="adm-stack">
              <Field label="Who will run this store?" group><RadioGroup value={manager} onChange={setManager} options={[{ value: 'later', label: 'Choose later' }, ...managers.map((m) => ({ value: m.id, label: m.name, description: `Runs ${m.storeIds.map((id) => stores.find((s) => s.id === id)?.name).join(' and ')}` }))]} /></Field>
              <Checkbox checked={copy} onChange={(e) => setCopy(e.target.checked)} label="Start with every product" description="Stock starts at zero for each one." />
            </div>) },
        ]} />
      </div>
    </Screen>
  );
}
