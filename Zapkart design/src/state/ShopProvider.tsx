import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { billRules, coupons, findProduct, maxPerItem, places, stores } from '@/data/shop';
import { computeBill } from '@/zapkart/store/format';
import type { CartLine, DeliveryLocation, Pack, Product, StoreBranch } from '@/zapkart/store/types';
import { ShopContext, type ShopState } from './shop-context';

interface Entry {
  productId: string;
  packId: string;
  quantity: number;
}

/** Cart and delivery location for the whole prototype. Kept in memory: a refresh starts over. */
export function ShopProvider({ children }: { children: ReactNode }) {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [location, setLocation] = useState<DeliveryLocation>(places[0]);
  const [store, setStore] = useState<StoreBranch>(stores[0]);
  const [code, setCoupon] = useState<string | null>(null);
  const coupon = coupons.find((c) => c.code === code);
  const [cartOpen, setCartOpen] = useState(false);
  const [locationOpen, setLocationOpen] = useState(false);

  const inStore = useCallback(
    (product: Product): Product =>
      store.unavailable.includes(product.id) ? { ...product, packs: product.packs.map((p) => ({ ...p, stock: 0 })) } : product,
    [store],
  );

  const lines = useMemo<CartLine[]>(
    () =>
      entries.flatMap(({ productId, packId, quantity }) => {
        const product = findProduct(productId);
        const pack = product?.packs.find((p) => p.id === packId);
        return product && pack ? [{ product, pack, quantity }] : [];
      }),
    [entries],
  );

  const setQuantity = useCallback((product: Product, pack: Pack, quantity: number) => {
    setEntries((prev) => {
      const same = (e: Entry) => e.productId === product.id && e.packId === pack.id;
      if (quantity <= 0) return prev.filter((e) => !same(e));
      if (prev.some(same)) return prev.map((e) => (same(e) ? { ...e, quantity } : e));
      return [...prev, { productId: product.id, packId: pack.id, quantity }];
    });
  }, []);

  const changeLocation = useCallback((next: DeliveryLocation, nextStore: StoreBranch) => {
    setLocation(next);
    setStore(nextStore);
    setEntries((prev) => prev.filter((e) => !nextStore.unavailable.includes(e.productId)));
  }, []);

  const state = useMemo<ShopState>(
    () => ({
      location,
      store,
      lines,
      bill: computeBill(lines, billRules, coupon),
      coupon,
      setCoupon,
      cartOpen,
      locationOpen,
      openCart: () => setCartOpen(true),
      closeCart: () => setCartOpen(false),
      openLocation: () => setLocationOpen(true),
      closeLocation: () => setLocationOpen(false),
      inStore,
      quantityOf: (productId, packId) => entries.find((e) => e.productId === productId && e.packId === packId)?.quantity ?? 0,
      limitOf: (pack) => Math.min(pack.stock, maxPerItem),
      setQuantity,
      missingAt: (other) => lines.map((l) => l.product).filter((p, i, all) => other.unavailable.includes(p.id) && all.indexOf(p) === i),
      changeLocation,
    }),
    [location, store, lines, coupon, entries, cartOpen, locationOpen, inStore, setQuantity, changeLocation],
  );

  return <ShopContext.Provider value={state}>{children}</ShopContext.Provider>;
}
