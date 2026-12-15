import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { MapPin, Phone, Rows3, SquareKanban, Store, Lock } from 'lucide-react';
import { Alert, Avatar, Card, Kanban, KanbanColumn, plural, rupees, SegmentedControl, Tabs } from '@/zapkart';
import { AdvanceButton, Amounts, OrderAge, OrderCard, OrderProblemButtons, OrderStatusTag, OrderSteps, PaymentTag } from '@admin/components/Order';
import { ResourceTable, type ResourceColumn } from '@admin/components/ResourceTable';
import { Screen } from '@admin/components/Screen';
import { DetailSkeleton, NotFound } from '@admin/components/States';
import { ProductCell } from '@admin/components/Stock';
import { timeOf } from '@admin/data/clock';
import { flow, isActive, isLate, itemCount, lineInfo, orderTotal, statusInfo } from '@admin/data/rules';
import type { Order } from '@admin/data/types';
import { useAdmin, useNow } from '@admin/state/AdminData';
import { useSession } from '@admin/state/Session';

type Tab = 'active' | 'late' | 'refunds' | 'done' | 'cancelled';

export default function Orders() {
  const { orders, customers, stores, products, settings } = useAdmin();
  const now = useNow();
  const { shownStores } = useSession();
  const go = useNavigate();
  const [tab, setTab] = useState<Tab>('active');
  const [view, setView] = useState('board');
  const many = shownStores.length > 1;
  const mine = orders.filter((o) => shownStores.some((s) => s.id === o.storeId));
  const tests: Record<Tab, (o: Order) => boolean> = {
    active: isActive, late: (o) => isLate(o, now, settings), refunds: (o) => o.payment.state === 'refund-requested', done: (o) => o.status === 'delivered', cancelled: (o) => o.status === 'cancelled',
  };
  const tabs: [Tab, string][] = [['active', 'In progress'], ['late', 'Late'], ['refunds', 'Refunds asked'], ['done', 'Delivered'], ['cancelled', 'Cancelled']];
  const name = (o: Order) => customers.find((c) => c.id === o.customerId)?.name ?? '';
  const storeName = (o: Order) => stores.find((s) => s.id === o.storeId)?.name ?? '';
  const board = tab === 'active' && view === 'board';

  const columns: ResourceColumn<Order>[] = [
    { key: 'id', header: 'Order', strong: true, sortable: true, render: (o) => <Link to={`/orders/${o.id}`} className="u-num" onClick={(e) => e.stopPropagation()}>{o.id}</Link> },
    { key: 'customer', header: 'Shopper', className: 'adm-read', render: (o) => name(o) },
    ...(many ? [{ key: 'store', header: 'Store', sortable: true, sortValue: storeName, render: storeName, hide: 'phone' as const }] : []),
    { key: 'items', header: 'Items', numeric: true, hide: 'tablet', render: itemCount, sortable: true, sortValue: itemCount },
    { key: 'total', header: 'Total', numeric: true, className: 'adm-key', hide: 'phone', sortable: true, sortValue: (o) => orderTotal(o, products, settings).total, render: (o) => rupees(orderTotal(o, products, settings).total) },
    { key: 'pay', header: 'Payment', hide: 'tablet', render: (o) => <PaymentTag order={o} /> },
    { key: 'status', header: 'Status', render: (o) => <OrderStatusTag status={o.status} /> },
    { key: 'age', header: 'Time', hide: 'phone', sortable: true, sortValue: (o) => -o.placedAt, render: (o) => <OrderAge order={o} /> },
    { key: 'act', header: '', srHeader: 'Next step', width: 176, hide: 'phone', render: (o) => <AdvanceButton order={o} size="sm" variant={o.status === 'placed' ? 'primary' : 'secondary'} /> },
  ];
  const empties = {
    active: { art: 'all-done', title: 'No orders in progress', text: 'New orders show up here by themselves.' }, late: { art: 'all-done', title: 'Nothing is late', text: `Orders that take more than ${settings.deliverWithin} minutes show up here.` },
    refunds: { art: 'all-done', title: 'No refunds waiting', text: 'Requests from shoppers show up here.' }, done: { art: 'no-orders', title: 'No orders delivered yet today' }, cancelled: { art: 'all-done', title: 'No cancelled orders today' },
  } as const;

  return (
    <Screen title="Orders" needs="orders.view">
      <div className="adm-tabs-row">
        <Tabs aria-label="Orders" value={tab} onChange={(v) => setTab(v as Tab)} items={tabs.map(([value, label]) => ({ value, label, count: mine.filter(tests[value]).length }))} />
        {tab === 'active' && <SegmentedControl iconOnly aria-label="View" value={view} onChange={setView} options={[{ value: 'board', label: 'Board', icon: SquareKanban }, { value: 'list', label: 'List', icon: Rows3 }]} />}
      </div>
      <ResourceTable
        view={tab} uses={[customers, stores, products, settings, many]} label="Orders" noun="orders" rows={mine.filter(tests[tab])} columns={columns} rowKey={(o) => o.id} onRowClick={(o) => go(`/orders/${o.id}`)} empty={empties[tab]}
        search={{ placeholder: 'Search by order number or shopper', text: (o) => `${o.id} ${name(o)} ${storeName(o)}` }}
        filters={[{ id: 'pay', label: 'Payment', options: ['UPI', 'Card', 'Cash on delivery'].map((v) => ({ value: v, label: v })), test: (o, v) => o.payment.method === v }]}
        render={board ? (rows) => (
          <Kanban className="adm-board">
            {flow.slice(0, 4).map((s) => {
              const list = rows.filter((o) => o.status === s).sort((a, b) => a.placedAt - b.placedAt);
              return <KanbanColumn key={s} title={statusInfo[s].label} count={list.length}>{list.length === 0 && <p className="adm-col-empty">No orders here</p>}{list.map((o) => <OrderCard key={o.id} order={o} showStore={many} />)}</KanbanColumn>;
            })}
          </Kanban>
        ) : undefined}
      />
    </Screen>
  );
}

export function OrderDetail() {
  const { id } = useParams();
  const { orders, customers, stores, products, settings } = useAdmin();
  const now = useNow();
  const { inScope, can, screen } = useSession();
  const order = orders.find((o) => o.id === id);
  const back = { to: '/orders', label: 'Orders' };
  // Another store's order looks exactly like an order that does not exist
  if (!order || !inScope(order.storeId) || screen === 'empty') return <Screen title={can('orders.view') ? 'Order not found' : 'Order'} needs="orders.view" back={back}><NotFound what="order" back="/orders" backLabel="See all orders" /></Screen>;
  const customer = customers.find((c) => c.id === order.customerId);
  const bill = orderTotal(order, products, settings);
  const store = stores.find((s) => s.id === order.storeId);
  const contact = can('customers.contact') || isActive(order);
  return (
    <Screen
      title={order.id} badge={<OrderStatusTag status={order.status} />} needs="orders.view" back={back} skeleton={<DetailSkeleton />}
      actions={<><OrderProblemButtons order={order} /><AdvanceButton order={order} variant="primary" /></>}
    >
      <div className="adm-stack">
        {order.status === 'cancelled' && <Alert tone="neutral" title="This order was cancelled" text={order.cancelReason} />}
        {order.payment.state === 'refund-requested' && <Alert tone="warning" title="The shopper is waiting for a refund" text={can('orders.refund') ? 'Check the items below, then refund.' : 'Support will check it.'} />}
        {isLate(order, now, settings) && <Alert tone="danger" title="This order is late" text={`The shopper was promised ${store?.etaMinutes} minutes.${order.rider ? ` ${order.rider} is on the way with it.` : ' Pack it first.'}`} />}
        {order.status !== 'cancelled' && <div className="mn-card"><OrderSteps order={order} /></div>}
        <div className="adm-two">
          <div className="adm-stack">
            <Card as="section" title={plural(itemCount(order), 'item')} titleAs="h2">
              {order.note && <p className="adm-note">{order.note}</p>}
              <ul className="adm-pick">{lineInfo(order, products).map((l) => <li key={l.productId}><ProductCell product={l.product} meta={`${l.pack.label} · ${rupees(l.pack.price)}`} /><strong className="adm-qty">× {l.quantity}</strong><span className="u-num adm-line-total">{rupees(l.amount)}</span></li>)}</ul>
              <Amounts rows={[['Items', rupees(bill.items)], ['Delivery', bill.delivery ? rupees(bill.delivery) : 'Free'], ['Handling', rupees(bill.handling)]]} total={['Total', rupees(bill.total)]} />
            </Card>
          </div>
          <div className="adm-stack">
            <Card as="section" title="Shopper" titleAs="h2">
              <div className="adm-person"><Avatar name={customer?.name ?? ''} size="md" /><div><strong>{customer?.name}</strong><span>{plural((customer?.pastOrders ?? 0) + 1, 'order')} so far</span></div></div>
              {contact ? <ul className="adm-facts"><li><Phone aria-hidden />{customer?.phone}</li><li><MapPin aria-hidden />{customer?.address}</li></ul> : <ul className="adm-facts"><li><Lock aria-hidden />Phone and address are hidden once an order is finished.</li></ul>}
            </Card>
            <Card as="section" title="Payment" titleAs="h2" actions={<PaymentTag order={order} />}><p className="u-m-0">{order.payment.method}</p></Card>
            <Card as="section" title="Packed at" titleAs="h2"><ul className="adm-facts adm-facts--top"><li><Store aria-hidden />{store?.name} store</li></ul></Card>
            <Card as="section" title="History" titleAs="h2"><ol className="adm-history">{[...order.events].reverse().map((e, i) => <li key={i}><strong>{e.label}</strong><span>{e.by}, {timeOf(e.at)}</span></li>)}</ol></Card>
          </div>
        </div>
      </div>
    </Screen>
  );
}

