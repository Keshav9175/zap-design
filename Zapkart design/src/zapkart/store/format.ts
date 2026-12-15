import type { Bill, BillRules, CartLine, Coupon, Pack, Product } from './types';

const inr = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 });

/** 1450 → "₹1,450" */
export const rupees = (amount: number) => `₹${inr.format(amount)}`;

/** Whole-number discount, rounded down so the shop never overstates a saving. */
export const discountPercent = (price: number, mrp: number) => (mrp > price ? Math.floor(((mrp - price) / mrp) * 100) : 0);

/** "₹5.8 / 100 ml", so different pack sizes can be compared. */
export function unitPrice({ price, quantity, unit }: Pack): string {
  const per = unit === 'pc' ? price / quantity : (price / quantity) * 100;
  return `${rupees(Math.round(per * 10) / 10)} / ${unit === 'pc' ? 'piece' : `100 ${unit}`}`;
}

export const isSoldOut = (product: Product) => product.packs.every((p) => p.stock === 0);

/** First pack that can be bought, or the first one when everything is sold out. */
export const defaultPack = (product: Product) => product.packs.find((p) => p.stock > 0) ?? product.packs[0];

export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

export function computeBill(lines: CartLine[], rules: BillRules, coupon?: Coupon): Bill {
  const sum = (pick: (l: CartLine) => number) => lines.reduce((total, l) => total + pick(l) * l.quantity, 0);
  const itemTotal = sum((l) => l.pack.price);
  const mrpTotal = sum((l) => l.pack.mrp);
  const empty = lines.length === 0;
  const delivery = empty || itemTotal >= rules.freeDeliveryFrom ? 0 : rules.deliveryFee;
  const handling = empty ? 0 : rules.handlingFee;
  const couponOff = !coupon || empty || itemTotal < coupon.minOrder ? 0
    : typeof coupon.off === 'number' ? coupon.off : Math.min(coupon.off.upTo, Math.round((itemTotal * coupon.off.percent) / 100));
  return {
    count: sum(() => 1),
    mrpTotal,
    itemTotal,
    savings: mrpTotal - itemTotal,
    delivery,
    handling,
    couponOff,
    total: itemTotal + delivery + handling - couponOff,
    toFreeDelivery: Math.max(0, rules.freeDeliveryFrom - itemTotal),
  };
}
