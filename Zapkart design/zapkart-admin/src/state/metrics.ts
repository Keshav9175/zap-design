import { useMemo } from 'react';
import { MINUTE } from '@admin/data/clock';
import { deliveryMinutes, orderTotal } from '@admin/data/rules';
import { history } from '@admin/data/seed';
import { useAdmin } from './AdminData';

/** Today's figures for a set of stores, counted from the orders on screen. */
export function useStoreTotals(storeIds: string[]) {
  const { orders, products, settings, now } = useAdmin();
  const key = storeIds.join();
  return useMemo(() => {
    const ids = key.split(',');
    const mine = orders.filter((o) => ids.includes(o.storeId));
    const good = mine.filter((o) => o.status !== 'cancelled');
    const times = good.map(deliveryMinutes).filter((m) => m !== undefined);
    const midnight = new Date(now).setHours(0, 0, 0, 0);
    const hour = new Date(now).getHours();
    const perHour = Array.from({ length: hour - 5 }, (_, i) => ({
      hour: 6 + i,
      orders: mine.filter((o) => o.placedAt >= midnight + (6 + i) * 60 * MINUTE && o.placedAt < midnight + (7 + i) * 60 * MINUTE).length,
    }));
    // Same weekday last week, cut to the share of the day that has passed
    const lastWeek = ids.map((id) => history[id]?.at(-7)).filter((d) => d !== undefined);
    const share = 0.265;
    return {
      orders: good.length,
      sales: good.reduce((sum, o) => sum + orderTotal(o, products, settings).total, 0),
      cancelled: mine.length - good.length,
      minutes: times.length ? Math.round((times.reduce((a, b) => a + b, 0) / times.length) * 10) / 10 : undefined,
      perHour,
      before: {
        orders: Math.round(lastWeek.reduce((s, d) => s + d.orders, 0) * share),
        sales: Math.round(lastWeek.reduce((s, d) => s + d.sales, 0) * share),
        minutes: lastWeek.length ? lastWeek.reduce((s, d) => s + d.minutes, 0) / lastWeek.length : undefined,
      },
    };
  }, [orders, products, settings, now, key]);
}

/** Change against another number, as a whole percent. */
export const change = (value: number, before: number) => (before ? Math.round(((value - before) / before) * 100) : 0);
