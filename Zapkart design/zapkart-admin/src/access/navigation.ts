import { Boxes, ChartColumn, House, History, LayoutList, ReceiptText, Settings, ShieldCheck, ShoppingBasket, Store, UserCog, Users } from 'lucide-react';
import type { IconType } from '@/zapkart';
import type { Permission, Scope } from './permissions';

export type NavCount = 'orders' | 'stock';

export interface NavEntry {
  to: string;
  label: string;
  /** Label when the person works at one store. */
  storeLabel?: string;
  icon: IconType;
  /** Hidden without this permission. */
  needs?: Permission;
  count?: NavCount;
}

export interface NavSection {
  id: string;
  title?: string;
  items: NavEntry[];
}

/** The whole product. Each person only sees the entries their role allows. */
export const navigation: NavSection[] = [
  { id: 'home', items: [{ to: '/', label: 'Home', icon: House }] },
  {
    id: 'operations', title: 'Operations', items: [
      { to: '/orders', label: 'Orders', icon: ReceiptText, needs: 'orders.view', count: 'orders' },
      { to: '/inventory', label: 'Inventory', icon: Boxes, needs: 'inventory.view', count: 'stock' },
      { to: '/stores', label: 'Stores', storeLabel: 'My store', icon: Store, needs: 'stores.view' },
    ],
  },
  {
    id: 'catalog', title: 'Catalog', items: [
      { to: '/products', label: 'Products', icon: ShoppingBasket, needs: 'products.view' },
      { to: '/categories', label: 'Categories', icon: LayoutList, needs: 'categories.edit' },
    ],
  },
  {
    id: 'people', title: 'People', items: [
      { to: '/customers', label: 'Customers', icon: Users, needs: 'customers.view' },
      { to: '/staff', label: 'Staff', storeLabel: 'My team', icon: UserCog, needs: 'staff.view' },
      { to: '/roles', label: 'Roles', icon: ShieldCheck, needs: 'roles.manage' },
    ],
  },
  {
    id: 'insights', title: 'Insights', items: [
      { to: '/reports', label: 'Reports', icon: ChartColumn, needs: 'reports.view' },
      { to: '/activity', label: 'Activity log', icon: History, needs: 'activity.view' },
    ],
  },
  { id: 'settings', items: [{ to: '/settings', label: 'Settings', icon: Settings, needs: 'settings.manage' }] },
];

export const visibleNavigation = (permissions: readonly Permission[]) =>
  navigation
    .map((s) => ({ ...s, items: s.items.filter((i) => !i.needs || permissions.includes(i.needs)) }))
    .filter((s) => s.items.length > 0);

export const navLabel = (entry: NavEntry, scope: Scope) => (scope === 'store' && entry.storeLabel ? entry.storeLabel : entry.label);
