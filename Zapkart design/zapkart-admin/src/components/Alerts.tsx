import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { Bell, Boxes, Clock3, PackageX, RotateCcw, Sparkle, Store, UserPlus } from 'lucide-react';
import { Button, Count, Notification, NotificationList, Popover, plural, type IconType, type NotificationProps } from '@/zapkart';
import type { Permission } from '@admin/access/permissions';
import { ago, minutesSince, MINUTE } from '@admin/data/clock';
import { isLate, stockLevel } from '@admin/data/rules';
import { useAdmin } from '@admin/state/AdminData';
import { useSession } from '@admin/state/Session';
import { State } from './States';

export interface AlertItem {
  id: string;
  icon: IconType;
  tone: NotificationProps['tone'];
  text: string;
  meta?: string;
  at: number;
  to: string;
  needs: Permission;
}

/** Things that need this person, worst first. Used by the bell and by the home pages. */
export function useAlerts(): AlertItem[] {
  const { orders, inventory, products, staff, now, settings, customers } = useAdmin();
  const { shownStores, can, screen } = useSession();
  return useMemo(() => {
    if (screen === 'empty') return [];
    const list: AlertItem[] = [];
    for (const store of shownStores) {
      const mine = orders.filter((o) => o.storeId === store.id);
      const many = shownStores.length > 1;
      const at = many ? ` at ${store.name}` : '';
      mine.filter((o) => isLate(o, now, settings)).forEach((o) => list.push({ id: `late-${o.id}`, icon: Clock3, tone: 'danger', text: `${o.id} is late${at}`, meta: `Waiting ${minutesSince(o.placedAt, now)} min, promised ${store.etaMinutes} min`, at: o.placedAt, to: `/orders/${o.id}`, needs: 'orders.view' }));
      const waiting = mine.filter((o) => o.status === 'placed' && minutesSince(o.placedAt, now) >= 2);
      if (waiting.length) list.push({ id: `new-${store.id}-${waiting.length}`, icon: Sparkle, tone: 'warning', text: `${plural(waiting.length, 'new order')} not accepted${at}`, meta: 'Waiting more than 2 min', at: waiting[0].placedAt, to: '/orders', needs: 'orders.view' });
      mine.filter((o) => o.payment.state === 'refund-requested').forEach((o) => list.push({ id: `refund-${o.id}`, icon: RotateCcw, tone: 'warning', text: `Refund asked for ${o.id}`, meta: customers.find((c) => c.id === o.customerId)?.name, at: o.events.at(-1)?.at ?? o.placedAt, to: `/orders/${o.id}`, needs: 'orders.refund' }));
      if (store.status === 'paused') list.push({ id: `paused-${store.id}`, icon: Store, tone: 'warning', text: `${store.name} is not taking orders`, meta: store.pauseReason, at: now - 28 * MINUTE, to: `/stores/${store.id}`, needs: 'stores.view' });
      if (store.status === 'setup') continue;
      const gone = Object.entries(inventory[store.id] ?? {}).filter(([, r]) => stockLevel(r) === 'out').map(([sku]) => products.find((p) => p.id === sku.split('/')[0])?.name);
      if (gone.length) list.push({ id: `out-${store.id}-${gone.length}`, icon: gone.length > 3 ? PackageX : Boxes, tone: 'danger', text: `${plural(gone.length, 'item')} out of stock${at}`, meta: [...new Set(gone)].slice(0, 3).join(', '), at: now - 34 * MINUTE, to: '/inventory?level=out', needs: 'inventory.view' });
    }
    const invited = staff.filter((s) => s.status === 'invited' && s.storeIds.some((id) => shownStores.some((x) => x.id === id)));
    if (invited.length) list.push({ id: `invited-${invited.length}`, icon: UserPlus, tone: 'neutral', text: `${plural(invited.length, 'invite')} not accepted yet`, meta: invited.map((s) => s.name).join(', '), at: now - 60 * 20 * MINUTE, to: '/staff', needs: 'staff.manage' });
    const rank = { danger: 0, warning: 1, neutral: 2, primary: 2, success: 3, ai: 3 };
    return list.filter((a) => can(a.needs)).sort((a, b) => rank[a.tone ?? 'neutral'] - rank[b.tone ?? 'neutral'] || Number(b.id.startsWith('late')) - Number(a.id.startsWith('late')) || a.at - b.at);
  }, [orders, inventory, products, staff, now, settings, customers, shownStores, can, screen]);
}

/** The bell in the top bar. */
export function AlertsBell() {
  const alerts = useAlerts();
  const { now } = useAdmin();
  const go = useNavigate();
  const [read, setRead] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const unread = alerts.filter((a) => !read.includes(a.id)).length;
  return (
    <Popover
      align="end" open={open} onOpenChange={setOpen} panelClassName="adm-alerts"
      trigger={<Button variant="ghost" iconOnly icon={Bell} aria-label={unread ? `Alerts, ${unread} new` : 'Alerts'} className="adm-bell">{unread > 0 && <Count tone="danger" aria-hidden>{unread > 9 ? '9+' : unread}</Count>}</Button>}
    >
      <NotificationList title="Alerts" unreadCount={unread} onMarkAllRead={() => setRead(alerts.map((a) => a.id))}>
        {alerts.length === 0 && <State art="all-done" title="Nothing needs you" text="New problems show up here." />}
        {alerts.map((a) => (
          <Notification key={a.id} icon={a.icon} tone={a.tone} time={ago(a.at, now)} unread={!read.includes(a.id)} onClick={() => { setRead([...read, a.id]); setOpen(false); go(a.to); }}>
            <strong>{a.text}</strong>{a.meta && <span className="adm-alert-meta">{a.meta}</span>}
          </Notification>
        ))}
      </NotificationList>
    </Popover>
  );
}
