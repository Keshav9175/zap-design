import type { Product } from '@/zapkart';

/* ------------------------------------------------------------------ Stores */

/** open: taking orders · paused: stopped for a while · closed: outside hours · setup: not live yet. */
export type StoreStatus = 'open' | 'paused' | 'closed' | 'setup';

export interface StoreRecord {
  id: string;
  /** Area name: "Indiranagar". */
  name: string;
  address: string;
  pincodes: string[];
  phone: string;
  opensAt: string;
  closesAt: string;
  radiusKm: number;
  etaMinutes: number;
  status: StoreStatus;
  pauseReason?: string;
}

/* ------------------------------------------------------------------- Staff */

export type StaffStatus = 'active' | 'invited' | 'off';

export interface Staff {
  id: string;
  name: string;
  email: string;
  phone: string;
  roleId: string;
  /** Empty for roles that work across every store. */
  storeIds: string[];
  status: StaffStatus;
  onShift?: boolean;
  lastSeen: string;
}

/* ------------------------------------------------------------------ Orders */

export type OrderStatus = 'placed' | 'accepted' | 'packed' | 'out_for_delivery' | 'delivered' | 'cancelled';
export type PaymentState = 'paid' | 'due' | 'refund-requested' | 'refunded';

export interface OrderLine {
  productId: string;
  packId: string;
  quantity: number;
}

export interface OrderEvent {
  label: string;
  at: number;
  by: string;
}

export interface Order {
  id: string;
  storeId: string;
  customerId: string;
  status: OrderStatus;
  placedAt: number;
  lines: OrderLine[];
  payment: { method: 'UPI' | 'Card' | 'Cash on delivery'; state: PaymentState };
  events: OrderEvent[];
  rider?: string;
  note?: string;
  cancelReason?: string;
}

/* --------------------------------------------------------------- Inventory */

export interface StockRecord {
  stock: number;
  /** Refill when stock is at or below this. */
  reorderAt: number;
  /** Staff stopped selling it at this store. */
  hidden: boolean;
}

/** storeId → "productId/packId" → stock. */
export type Inventory = Record<string, Record<string, StockRecord>>;
export type StockLevelName = 'ok' | 'low' | 'out' | 'hidden';

/* --------------------------------------------------------------- Catalogue */

export interface CatalogProduct extends Product {
  /** live: on sale · draft: not shown to customers yet · archived: removed from every store. */
  status: 'live' | 'draft' | 'archived';
}

/* --------------------------------------------------------------- Customers */

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  area: string;
  joined: string;
  pastOrders: number;
  pastSpend: number;
  blocked?: boolean;
}

/* ---------------------------------------------------------------- Activity */

export type ActivityArea = 'orders' | 'inventory' | 'products' | 'stores' | 'staff' | 'settings';

export interface Activity {
  id: string;
  who: string;
  text: string;
  area: ActivityArea;
  storeId?: string;
  at: number;
}

export interface PlatformSettings {
  freeDeliveryFrom: number;
  deliveryFee: number;
  handlingFee: number;
  minimumOrder: number;
  packWithin: number;
  deliverWithin: number;
  cashOnDelivery: boolean;
  autoPause: boolean;
  alertLate: boolean;
  alertStock: boolean;
  alertRefund: boolean;
  dailyEmail: boolean;
}
