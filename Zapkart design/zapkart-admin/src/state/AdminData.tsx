import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { categories as initialCategories } from '@/data/shop';
import { rupees, type Category } from '@/zapkart';
import { defaultRoles, type Role } from '@admin/access/permissions';
import { START } from '@admin/data/clock';
import { initialCustomers, initialStaff, riders } from '@admin/data/people';
import { initialActivity, initialProducts, initialSettings, seedInventory, seedOrders } from '@admin/data/seed';
import { initialStores } from '@admin/data/stores';
import type { Activity, ActivityArea, CatalogProduct, Customer, Inventory, Order, OrderStatus, PlatformSettings, Staff, StoreRecord, StoreStatus } from '@admin/data/types';
import { nextStatus, orderTotal, statusInfo } from '@admin/data/rules';

/**
 * All prototype data lives in memory. Changes feel real while you click around and
 * reset when the page reloads. Nothing is sent anywhere.
 */
interface AdminDataValue {
  now: number;
  stores: StoreRecord[];
  staff: Staff[];
  roles: Role[];
  orders: Order[];
  inventory: Inventory;
  products: CatalogProduct[];
  categories: Category[];
  customers: Customer[];
  activity: Activity[];
  settings: PlatformSettings;

  advanceOrder: (id: string, by: string) => void;
  cancelOrder: (id: string, reason: string, by: string) => void;
  refundOrder: (id: string, by: string) => void;
  restoreOrder: (order: Order) => void;

  setStock: (storeId: string, sku: string, stock: number, why: { by: string; text: string }) => void;
  setReorderAt: (storeId: string, sku: string, reorderAt: number) => void;
  setHidden: (storeId: string, skus: string[], hidden: boolean, by: string) => void;

  setStoreStatus: (id: string, status: StoreStatus, by: string, reason?: string) => void;
  saveStore: (store: StoreRecord, by: string) => void;

  saveProduct: (product: CatalogProduct, by: string) => void;
  setProductStatus: (ids: string[], status: CatalogProduct['status'], by: string) => void;
  saveCategory: (category: Category, by: string) => void;
  moveCategory: (id: string, step: -1 | 1) => void;
  deleteCategory: (id: string, by: string) => void;

  saveStaff: (person: Staff, by: string) => void;
  saveRole: (role: Role, by: string) => void;
  deleteRole: (id: string, by: string) => void;
  setBlocked: (customerId: string, blocked: boolean, by: string) => void;
  saveSettings: (settings: PlatformSettings, by: string) => void;
}

const Ctx = createContext<AdminDataValue | null>(null);

export function useAdmin(): AdminDataValue {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAdmin must be used inside <AdminDataProvider>.');
  return v;
}

const upsert = <T extends { id: string }>(list: T[], item: T) => (list.some((x) => x.id === item.id) ? list.map((x) => (x.id === item.id ? item : x)) : [item, ...list]);

export function AdminDataProvider({ children }: { children: ReactNode }) {
  const [now, setNow] = useState(START);
  const clock = useRef(START);
  const [stores, setStores] = useState(initialStores);
  const [staff, setStaff] = useState(initialStaff);
  const [roles, setRoles] = useState(defaultRoles);
  const [orders, setOrders] = useState(seedOrders);
  const [inventory, setInventory] = useState(seedInventory);
  const [products, setProducts] = useState(initialProducts);
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [customers, setCustomers] = useState(initialCustomers);
  const [activity, setActivity] = useState(initialActivity);
  const [settings, setSettings] = useState(initialSettings);
  const seq = useRef(0);

  // Time moves on while the page is open, so waiting orders really get older.
  useEffect(() => {
    const opened = Date.now();
    const id = window.setInterval(() => {
      clock.current = START + (Date.now() - opened);
      setNow(clock.current);
    }, 15_000);
    return () => window.clearInterval(id);
  }, []);

  const log = useCallback((who: string, text: string, area: ActivityArea, storeId?: string) => {
    seq.current += 1;
    const id = `new-${seq.current}`;
    setActivity((list) => [{ id, who, text, area, storeId, at: clock.current }, ...list]);
  }, []);

  const value = useMemo<AdminDataValue>(() => {
    const storeName = (id: string) => stores.find((s) => s.id === id)?.name ?? id;
    const putBack = (order: Order) => setInventory((inv) => {
      const shelf = { ...inv[order.storeId] };
      order.lines.forEach((l) => {
        const sku = `${l.productId}/${l.packId}`;
        if (shelf[sku]) shelf[sku] = { ...shelf[sku], stock: shelf[sku].stock + l.quantity };
      });
      return { ...inv, [order.storeId]: shelf };
    });

    return {
      now, stores, staff, roles, orders, inventory, products, categories, customers, activity, settings,

      advanceOrder: (id, by) => {
        const order = orders.find((o) => o.id === id);
        const to = order && nextStatus(order.status);
        if (!order || !to) return;
        const rider = to === 'out_for_delivery' ? riders[Number(id.slice(-1)) % riders.length] : order.rider;
        setOrders((list) => list.map((o): Order => (o.id === id ? {
          ...o, status: to, rider,
          payment: to === 'delivered' && o.payment.state === 'due' ? { ...o.payment, state: 'paid' } : o.payment,
          events: [...o.events, { label: statusInfo[to].event, at: clock.current, by: to === 'delivered' && rider ? rider : by }],
        } : o)));
      },
      cancelOrder: (id, reason, by) => {
        const order = orders.find((o) => o.id === id);
        if (!order) return;
        setOrders((list) => list.map((o): Order => (o.id === id ? {
          ...o, status: 'cancelled' as OrderStatus, cancelReason: reason,
          payment: o.payment.state === 'paid' ? { ...o.payment, state: 'refund-requested' } : o.payment,
          events: [...o.events, { label: `Cancelled: ${reason.toLowerCase()}`, at: clock.current, by }],
        } : o)));
        putBack(order);
        log(by, `Cancelled ${id}: ${reason.toLowerCase()}`, 'orders', order.storeId);
      },
      refundOrder: (id, by) => {
        const order = orders.find((o) => o.id === id);
        if (!order) return;
        const amount = rupees(orderTotal(order, products, settings).total);
        setOrders((list) => list.map((o): Order => (o.id === id ? { ...o, payment: { ...o.payment, state: 'refunded' }, events: [...o.events, { label: `Refunded ${amount}`, at: clock.current, by }] } : o)));
        log(by, `Refunded ${amount} for ${id}`, 'orders', order.storeId);
      },
      restoreOrder: (order) => setOrders((list) => list.map((o) => (o.id === order.id ? order : o))),

      setStock: (storeId, sku, stock, { by, text }) => {
        setInventory((inv) => ({ ...inv, [storeId]: { ...inv[storeId], [sku]: { ...inv[storeId][sku], stock: Math.max(0, stock) } } }));
        log(by, text, 'inventory', storeId);
      },
      setReorderAt: (storeId, sku, reorderAt) => setInventory((inv) => ({ ...inv, [storeId]: { ...inv[storeId], [sku]: { ...inv[storeId][sku], reorderAt } } })),
      setHidden: (storeId, skus, hidden, by) => {
        setInventory((inv) => {
          const shelf = { ...inv[storeId] };
          skus.forEach((s) => { shelf[s] = { ...shelf[s], hidden }; });
          return { ...inv, [storeId]: shelf };
        });
        const first = products.find((p) => p.id === skus[0]?.split('/')[0])?.name ?? 'an item';
        log(by, `${hidden ? 'Hid' : 'Showed'} ${skus.length > 1 ? `${skus.length} items` : first} ${hidden ? 'from' : 'to'} customers`, 'inventory', storeId);
      },

      setStoreStatus: (id, status, by, reason) => {
        setStores((list) => list.map((s) => (s.id === id ? { ...s, status, pauseReason: status === 'paused' ? reason : undefined } : s)));
        log(by, status === 'paused' ? `Paused orders at ${storeName(id)}: ${(reason ?? 'no reason given').toLowerCase()}` : `Started taking orders at ${storeName(id)}`, 'stores', id);
      },
      saveStore: (store, by) => {
        const isNew = !stores.some((s) => s.id === store.id);
        setStores((list) => (isNew ? [...list, store] : upsert(list, store)));
        if (isNew) {
          setInventory((inv) => ({ ...inv, [store.id]: Object.fromEntries(products.flatMap((p) => p.packs.map((k) => [`${p.id}/${k.id}`, { stock: 0, reorderAt: 5, hidden: false }]))) }));
        }
        log(by, isNew ? `Created the store ${store.name}` : `Updated details of ${store.name}`, 'stores', store.id);
      },

      saveProduct: (product, by) => {
        const isNew = !products.some((p) => p.id === product.id);
        setProducts((list) => upsert(list, product));
        // Every store gets an empty shelf for a new pack size
        setInventory((inv) => Object.fromEntries(Object.entries(inv).map(([storeId, shelf]) => [storeId, {
          ...Object.fromEntries(product.packs.map((k) => [`${product.id}/${k.id}`, { stock: 0, reorderAt: 5, hidden: false }])), ...shelf,
        }])));
        log(by, `${isNew ? 'Added' : 'Updated'} ${product.name}`, 'products');
      },
      setProductStatus: (ids, status, by) => {
        setProducts((list) => list.map((p) => (ids.includes(p.id) ? { ...p, status } : p)));
        const what = ids.length > 1 ? `${ids.length} products` : products.find((p) => p.id === ids[0])?.name ?? 'a product';
        log(by, `${{ live: 'Put on sale', draft: 'Moved to draft', archived: 'Archived' }[status]}: ${what}`, 'products');
      },
      saveCategory: (category, by) => {
        const isNew = !categories.some((c) => c.id === category.id);
        setCategories((list) => (isNew ? [...list, category] : upsert(list, category)));
        log(by, `${isNew ? 'Added' : 'Updated'} the category ${category.name}`, 'products');
      },
      moveCategory: (id, step) => setCategories((list) => {
        const i = list.findIndex((c) => c.id === id);
        const j = i + step;
        if (i < 0 || j < 0 || j >= list.length) return list;
        const next = [...list];
        [next[i], next[j]] = [next[j], next[i]];
        return next;
      }),
      deleteCategory: (id, by) => {
        log(by, `Deleted the category ${categories.find((c) => c.id === id)?.name ?? id}`, 'products');
        setCategories((list) => list.filter((c) => c.id !== id));
      },

      saveStaff: (person, by) => {
        const before = staff.find((s) => s.id === person.id);
        setStaff((list) => upsert(list, person));
        const role = roles.find((r) => r.id === person.roleId)?.name ?? 'staff';
        const text = !before ? `Invited ${person.name} as ${role}`
          : before.status !== person.status && person.status === 'off' ? `Turned off access for ${person.name}`
          : before.status === 'off' && person.status === 'active' ? `Turned on access for ${person.name}`
          : `Updated ${person.name}: ${role}`;
        log(by, text, 'staff', person.storeIds[0]);
      },
      saveRole: (role, by) => {
        const isNew = !roles.some((r) => r.id === role.id);
        setRoles((list) => (isNew ? [...list, role] : upsert(list, role)));
        log(by, `${isNew ? 'Created' : 'Updated'} the role ${role.name}`, 'staff');
      },
      deleteRole: (id, by) => {
        log(by, `Deleted the role ${roles.find((r) => r.id === id)?.name ?? id}`, 'staff');
        setRoles((list) => list.filter((r) => r.id !== id));
      },
      setBlocked: (id, blocked, by) => {
        setCustomers((list) => list.map((c) => (c.id === id ? { ...c, blocked } : c)));
        log(by, `${blocked ? 'Blocked' : 'Unblocked'} ${customers.find((c) => c.id === id)?.name ?? 'a customer'}`, 'orders');
      },
      saveSettings: (next, by) => {
        setSettings(next);
        log(by, 'Changed platform settings', 'settings');
      },
    };
  }, [now, stores, staff, roles, orders, inventory, products, categories, customers, activity, settings, log]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
