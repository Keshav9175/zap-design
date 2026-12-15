import { useMemo } from 'react';
import type { NavCount } from '@admin/access/navigation';
import { stockLevel } from '@admin/data/rules';
import { useAdmin } from './AdminData';
import { useSession } from './Session';

/** Numbers next to the menu entries: things that need someone now. */
export function useNavCounts(): Record<NavCount, number> {
  const { orders, inventory } = useAdmin();
  const { shownStores, screen } = useSession();
  return useMemo(() => {
    if (screen === 'empty') return { orders: 0, stock: 0 };
    const ids = shownStores.map((s) => s.id);
    return {
      orders: orders.filter((o) => o.status === 'placed' && ids.includes(o.storeId)).length,
      stock: shownStores.filter((s) => s.status !== 'setup').reduce((n, s) => n + Object.values(inventory[s.id] ?? {}).filter((r) => stockLevel(r) === 'out').length, 0),
    };
  }, [orders, inventory, shownStores, screen]);
}
