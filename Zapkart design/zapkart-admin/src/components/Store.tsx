import { useState } from 'react';
import { Link } from 'react-router';
import { Clock3, MapPin, Pause, Play, UserRound } from 'lucide-react';
import { Badge, Button, MetaRow, rupees, Status, useToast } from '@/zapkart';
import { clockTime, isActive, isLate, stockLevel, storeStatusInfo } from '@admin/data/rules';
import type { StoreRecord } from '@admin/data/types';
import { useStoreTotals } from '@admin/state/metrics';
import { useAdmin } from '@admin/state/AdminData';
import { useSession } from '@admin/state/Session';
import { ReasonDialog } from './Dialogs';

export function StoreStatusTag({ store }: { store: StoreRecord }) {
  const info = storeStatusInfo[store.status];
  return <Status tone={info.tone}>{info.label}</Status>;
}

/** Pause or resume new orders for one store. */
export function StoreSwitch({ store, size }: { store: StoreRecord; size?: 'sm' | 'md' }) {
  const { setStoreStatus } = useAdmin();
  const { user, can } = useSession();
  const { toast } = useToast();
  const [ask, setAsk] = useState(false);
  if (!can('stores.open') || store.status === 'setup') return null;
  const resume = () => {
    setStoreStatus(store.id, 'open', user.name);
    toast({ title: `${store.name} is taking orders` });
  };
  return (
    <>
      {store.status === 'open'
        ? <Button size={size} icon={Pause} onClick={() => setAsk(true)}>Pause orders</Button>
        : <Button size={size} variant="primary" icon={Play} onClick={resume}>Take orders again</Button>}
      <ReasonDialog
        open={ask} onClose={() => setAsk(false)} icon={Pause} danger={false} title={`Pause orders at ${store.name}?`} label="Why are you pausing?" confirm="Pause orders"
        text="Customers near this store can’t place new orders until you start again. Orders already placed still need to be packed."
        reasons={['Too many orders', 'Not enough staff', 'Power cut', 'Heavy rain']}
        onConfirm={(r) => { setStoreStatus(store.id, 'paused', user.name, r); toast({ title: `Orders paused at ${store.name}`, text: r, tone: 'info' }); }}
      />
    </>
  );
}

/** One store at a glance, for the stores page. */
export function StoreCard({ store }: { store: StoreRecord }) {
  const { staff, orders, inventory, now, settings } = useAdmin();
  const today = useStoreTotals([store.id]);
  const manager = staff.find((s) => s.roleId === 'store-manager' && s.storeIds.includes(store.id) && s.status !== 'off');
  const mine = orders.filter((o) => o.storeId === store.id);
  const late = mine.filter((o) => isLate(o, now, settings)).length;
  const low = Object.values(inventory[store.id] ?? {}).filter((r) => ['low', 'out'].includes(stockLevel(r))).length;
  const setup = store.status === 'setup';
  return (
    <article className="mn-card adm-store-card">
      <div className="adm-store-head">
        <h2><Link to={`/stores/${store.id}`}>{store.name}</Link></h2>
        <StoreStatusTag store={store} />
      </div>
      <MetaRow items={[{ icon: MapPin, label: store.pincodes.join(', ') || 'No PIN codes yet' }, { icon: Clock3, label: `${clockTime(store.opensAt)} to ${clockTime(store.closesAt)}` }, { icon: UserRound, label: manager?.name ?? 'No manager yet' }]} />
      {setup ? (
        <p className="adm-store-note">Add stock and a team, then start taking orders.</p>
      ) : (
        <dl className="adm-store-nums">
          <div><dt>Orders today</dt><dd>{today.orders}</dd></div>
          <div><dt>Sales today</dt><dd>{rupees(today.sales)}</dd></div>
          <div><dt>Waiting now</dt><dd>{mine.filter(isActive).length}</dd></div>
        </dl>
      )}
      {(late > 0 || low > 0 || store.pauseReason) && !setup && (
        <div className="adm-store-flags">
          {store.pauseReason && <Badge tone="warning">{store.pauseReason}</Badge>}
          {late > 0 && <Badge tone="danger">{late} late</Badge>}
          {low > 0 && <Badge>{low} to refill</Badge>}
        </div>
      )}
    </article>
  );
}
