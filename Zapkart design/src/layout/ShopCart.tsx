import { Link, useNavigate } from 'react-router';
import { billRules, categories, findCategory, products } from '@/data/shop';
import { useShop } from '@/state/shop-context';
import { CartDrawer, CartItem, couponTerms, CouponRow, defaultPack, isSoldOut, useToast, type CartLine } from '@/zapkart';

/** Suggestions only appear when the goal is this close, in rupees. */
const NEAR = 100;

/** CartDrawer joined to the cart. One copy lives in StoreLayout and opens over every page. */
export function ShopCart() {
  const { bill, coupon, couponProblem, coupons, checkCoupon, setCoupon, store, location, lines, cartOpen, closeCart, limitOf, setQuantity, inStore } = useShop();
  const { toast } = useToast();
  const navigate = useNavigate();
  // One small extra that is enough to make delivery free. Nothing is suggested otherwise.
  const left = bill.toFreeDelivery;
  const suggestions: CartLine[] = left === 0 || left > NEAR ? [] : products
    .filter((p) => p.image && !lines.some((l) => l.product.id === p.id))
    .map(inStore)
    .filter((p) => !isSoldOut(p) && defaultPack(p).price >= left)
    .sort((a, b) => defaultPack(a).price - defaultPack(b).price)
    .slice(0, 2)
    .map((product) => ({ product, pack: defaultPack(product), quantity: 0 }));

  const row = (line: CartLine) => {
    const category = findCategory(line.product.categoryId) ?? categories[0];
    return (
      <CartItem
        key={`${line.product.id}-${line.pack.id}`}
        line={line}
        tint={category.tint}
        fallbackIcon={category.icon}
        max={limitOf(line.pack)}
        onQuantityChange={(n) => setQuantity(line.product, line.pack, n)}
        linkAs={Link}
        to={`/product/${line.product.id}`}
        onNavigate={closeCart}
      />
    );
  };

  return (
    <CartDrawer
      open={cartOpen}
      onClose={closeCart}
      bill={bill}
      store={store}
      destination={location.label}
      freeDeliveryFrom={billRules.freeDeliveryFrom}
      deliveryFee={billRules.deliveryFee}
      suggestions={suggestions.map(row)}
      coupon={<CouponRow coupons={coupons} applied={coupon} problem={couponProblem} check={checkCoupon} terms={(c) => couponTerms(c, (id) => findCategory(id)?.name ?? id)} onChange={setCoupon} />}
      onCheckout={() => toast({ title: 'Checkout is not part of this design yet', text: 'The prototype stops at the cart.' })}
      onBrowse={() => {
        closeCart();
        navigate('/');
      }}
    >
      {lines.map(row)}
    </CartDrawer>
  );
}
