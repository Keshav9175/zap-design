import { createContext, useContext } from 'react';
import type { Bill, CartLine, Coupon, DeliveryLocation, Pack, Product, StoreBranch } from '@/zapkart/store/types';

export interface ShopState {
  location: DeliveryLocation;
  store: StoreBranch;
  lines: CartLine[];
  bill: Bill;
  coupon?: Coupon;
  /** null takes the coupon off. */
  setCoupon: (code: string | null) => void;
  cartOpen: boolean;
  locationOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  openLocation: () => void;
  closeLocation: () => void;
  /** The same product, marked sold out when the current store does not carry it. */
  inStore: (product: Product) => Product;
  quantityOf: (productId: string, packId: string) => number;
  /** Most units of this pack that can be in the cart. */
  limitOf: (pack: Pack) => number;
  /** 0 removes the line. */
  setQuantity: (product: Product, pack: Pack, quantity: number) => void;
  /** Cart products that a different store does not carry. */
  missingAt: (store: StoreBranch) => Product[];
  /** Switches store and drops the cart lines it cannot deliver. */
  changeLocation: (location: DeliveryLocation, store: StoreBranch) => void;
}

export const ShopContext = createContext<ShopState | null>(null);

export function useShop(): ShopState {
  const state = useContext(ShopContext);
  if (!state) throw new Error('useShop must be used inside <ShopProvider>');
  return state;
}
