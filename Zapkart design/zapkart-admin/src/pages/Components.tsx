import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { Plus } from 'lucide-react';
import { Art, Button, DatePicker, DateRange, Field, Kanban, Logo, Page, PageHeader, Person, Select, Status, TimePicker, type ArtName } from '@/zapkart';
import { defaultRoles } from '@admin/access/permissions';
import { Amounts, OrderAge, OrderCard, OrderProblemButtons, OrderStatusTag, OrderSteps, PaymentTag } from '@admin/components/Order';
import { DashboardSkeleton, LoadError, State } from '@admin/components/States';
import { ProductCell, StockLevel, StockTag } from '@admin/components/Stock';
import { StoreCard, StoreStatusTag, StoreSwitch } from '@admin/components/Store';
import { TrendChart } from '@admin/components/TrendChart';
import { flow, staffStatusInfo } from '@admin/data/rules';
import { useAdmin } from '@admin/state/AdminData';
import { SessionProvider } from '@admin/state/Session';

const arts: ArtName[] = ['all-done', 'empty-shelf', 'no-results', 'no-orders', 'no-data', 'no-team', 'store-ready', 'coming-soon', 'no-access', 'load-error'];
const Part = ({ name, use, children }: { name: string; use: string; children: ReactNode }) => <section className="adm-part"><h2>{name}</h2><p>{use}</p><div className="mn-card adm-part-box">{children}</div></section>;

/** Every dashboard component in one place. Not linked from the product. */
export default function Components() {
  const { staff, orders, products, stores } = useAdmin();
  const active = flow.map((s) => orders.find((o) => o.status === s)!);
  const order = active[1];
  return (
    <SessionProvider user={staff[0]} role={defaultRoles[0]}>
      <Page width="wide">
        <Link to="/" className="adm-logo"><Logo alt="ZapKart" /></Link>
        <PageHeader title="Components" description="Built once from the ZapKart design system and reused on every page." />
        <Part name="Order status" use="OrderStatusTag, PaymentTag, OrderAge. Colour only means status."><div className="adm-row">{[...flow, 'cancelled' as const].map((s) => <OrderStatusTag key={s} status={s} />)}</div><div className="adm-row">{active.map((o) => <OrderAge key={o.id} order={o} />)}<PaymentTag order={order} /></div></Part>
        <Part name="Order steps and actions" use="OrderSteps, OrderProblemButtons. Buttons appear only if the role and the order allow them."><OrderSteps order={order} /><div className="adm-row"><OrderProblemButtons order={order} /></div></Part>
        <Part name="Order card" use="OrderCard, for the board."><Kanban>{active.slice(0, 3).map((o) => <OrderCard key={o.id} order={o} showStore />)}</Kanban></Part>
        <Part name="Product and stock" use="ProductCell, StockLevel, StockTag. The small line marks the alert level."><div className="adm-row">{[{ stock: 34, reorderAt: 10, hidden: false }, { stock: 6, reorderAt: 10, hidden: false }, { stock: 0, reorderAt: 10, hidden: false }, { stock: 20, reorderAt: 8, hidden: true }].map((r, i) => <span key={i} className="adm-row"><ProductCell product={products[i]} meta={products[i].packs[0].label} /><StockLevel record={r} /><StockTag record={r} /></span>)}</div></Part>
        <Part name="Store" use="StoreCard, StoreStatusTag, StoreSwitch."><div className="adm-store-grid">{stores.slice(0, 3).map((s) => <StoreCard key={s.id} store={s} />)}</div><div className="adm-row">{stores.slice(1, 3).map((s) => <span key={s.id} className="adm-row"><StoreStatusTag store={s} /><StoreSwitch store={s} /></span>)}</div></Part>
        <Part name="People" use="Person and Status from the design system."><div className="adm-row">{staff.slice(0, 3).map((s) => <Person key={s.id} name={s.name} meta={s.email} />)}{Object.values(staffStatusInfo).map((i) => <Status key={i.label} tone={i.tone}>{i.label}</Status>)}</div></Part>
        <Part name="Choose from a list, a date or a time" use="Select, DatePicker, DateRange, TimePicker. Our own lists and calendar, never the browser's.">
          <div className="adm-row adm-fields-demo">
            <Field label="List"><Select options={['Veg', 'Non-veg', 'Not food']} /></Field><Field label="Long list"><Select placeholder="Choose" options={stores.flatMap((s) => s.pincodes)} searchable /></Field>
            <Field label="Date"><DatePicker /></Field><Field label="From and to"><DateRange /></Field><Field label="Time"><TimePicker defaultValue="06:00" /></Field>
          </div>
        </Part>
        <Part name="Trend chart" use="TrendChart. Point at it to read a day, or switch to a table."><TrendChart label="Example" valueName="This week" beforeName="Last week" format={String} points={[42, 51, 47, 60, 58, 71, 66].map((value, i) => ({ label: `${8 + i} Dec`, value, before: value - 6 + (i % 3) * 3 }))} /></Part>
        <Part name="Bill" use="Amounts."><Amounts rows={[['Items', '₹240'], ['Delivery', 'Free'], ['Handling', '₹5']]} total={['Total', '₹245']} /></Part>
        <Part name="States" use="State, LoadError, DashboardSkeleton. One drawing, one sentence, one way forward."><State art="empty-shelf" title="No stock here yet" text="Receive the first delivery to start selling." actions={<Button variant="primary" icon={Plus}>Receive stock</Button>} /><LoadError /><DashboardSkeleton /></Part>
        <Part name="Drawings" use="Art. Only for empty, finished, locked and failed moments."><div className="adm-arts">{arts.map((a) => <figure key={a}><Art name={a} /><figcaption>{a}</figcaption></figure>)}</div></Part>
      </Page>
    </SessionProvider>
  );
}
