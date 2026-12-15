import type { Product } from '@/zapkart';

/* ------------------------------------------------------------------ Stores */

/** open: taking orders · paused: stopped for a while · closed: outside hours · setup: not live yet. */
export type PartnerStatus = 'active' | 'invited';

/** A business that sells through ZapKart. It owns one or more stores. */
export interface Partner {
  id: string;
  /** Business name. */
  name: string;
  /** "Sole owner", "Private limited". */
  kind: string;
  owner: string;
  /** Their login is sent here. */
  email: string;
  phone: string;
  gst: string;
  pan: string;
  /** Food licence number and the day it ends, "2027-06-30". */
  fssai: string;
  fssaiTill: string;
  bank: { holder: string; account: string; ifsc: string };
  /** File names of the papers they gave. */
  files: { gst?: string; pan?: string; fssai?: string; cheque?: string };
  joined: string;
  status: PartnerStatus;
}

/** 'closed' is an archived store. */
export type StoreStatus = 'open' | 'paused' | 'closed' | 'setup';

export interface StoreAddress {
  /** Shop number, floor and building. */
  building: string;
  street: string;
  area: string;
  landmark?: string;
  pin: string;
  city: string;
  state: string;
}

export interface StoreRecord {
  id: string;
  /** The business that owns it. */
  partnerId: string;
  /** Area name: "Indiranagar". */
  name: string;
  address: StoreAddress;
  pincodes: string[];
  phone: string;
  opensAt: string;
  closesAt: string;
  radiusKm: number;
  etaMinutes: number;
  status: StoreStatus;
  pauseReason?: string;
  /** What it was before it was archived. */
  before?: StoreStatus;
  premises?: 'owned' | 'rented';
  /** File name of the rent agreement or ownership paper. */
  proof?: string;
}

/* ------------------------------------------------------------------- Staff */

export type StaffStatus = 'active' | 'invited' | 'off';

export interface Staff {
  id: string;
  name: string;
  email: string;
  phone: string;
  /** Own photo. Without one, the illustrated portrait shows. */
  photo?: string;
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

/** A smaller group inside one or more categories. Same shape as the backend: the link lives here. */
export interface SubCategory {
  id: string;
  name: string;
  image: string;
  categoryIds: string[];
}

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
