import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router';
import { addresses, categories, detectPlace, places, searchPlaces, storeFor } from '@/data/shop';
import { useShop } from '@/state/shop-context';
import { AccountButton, AccountDialog, CartButton, CategoryNav, LocationButton, LocationPicker, MobileCartBar, plural, rupees, StoreFooter, StoreHeader, type AccountMode, type AccountUser, type DeliveryLocation } from '@/zapkart';
import { ShopCart } from './ShopCart';
import { ShopSearch } from './ShopSearch';

const footerColumns = [
  { title: 'Food', links: categories.slice(0, 4).map((c) => ({ label: c.name, to: `/category/${c.id}` })) },
  { title: 'More aisles', links: categories.slice(4, 10).map((c) => ({ label: c.name, to: `/category/${c.id}` })) },
  { title: 'Help', links: [{ label: 'Delivery areas', to: '/help/areas' }, { label: 'Returns and refunds', to: '/help/refunds' }, { label: 'Contact us', to: '/help/contact' }] },
];

/** Everything around a page: header, footer, cart drawer and location picker. */
export function StoreLayout() {
  const shop = useShop();
  const { pathname } = useLocation();
  const { bill, store, location } = shop;
  const [accountMode, setAccountMode] = useState<AccountMode>();
  const [user, setUser] = useState<AccountUser>();
  const [saved, setSaved] = useState<DeliveryLocation[]>([]);

  // Someone logging in gets their saved addresses. A new account has none yet. Either way, ask where to deliver.
  const enter = (next: AccountUser) => {
    setUser(next);
    shop.setNewShopper(accountMode === 'signup');
    setSaved(accountMode === 'signup' ? [] : addresses);
    shop.openLocation();
  };
  const logOut = () => {
    setUser(undefined);
    shop.setNewShopper(undefined);
    setSaved([]);
    // Keep the area, forget the address.
    shop.changeLocation(places.find((p) => p.pincode === location.pincode) ?? places[0], store);
  };

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:z-[2000] focus:rounded-card focus:bg-surface focus:px-4 focus:py-2">Skip to content</a>
      <StoreHeader
        linkAs={Link}
        location={
          <LocationButton
            label={location.label}
            address={location.line}
            etaMinutes={store.etaMinutes}
            closedNote={store.open ? undefined : `Opens ${store.opensAt}`}
            onClick={shop.openLocation}
          />
        }
        search={<ShopSearch />}
        account={<AccountButton user={user} onLogIn={() => setAccountMode('login')} onLogOut={logOut} />}
        cart={<CartButton count={bill.count} total={bill.itemTotal} onClick={shop.openCart} />}
        nav={<CategoryNav categories={categories} linkAs={NavLink} hrefFor={(c) => `/category/${c.id}`} />}
      />
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        <Outlet />
      </main>
      <StoreFooter
        linkAs={Link}
        tagline="Groceries from a store near you, in about ten minutes."
        columns={footerColumns}
        note="ZapKart is a design prototype. Products, prices, reviews and stores are sample data."
      />
      {bill.count > 0 && <div className="h-20 bg-surface md:hidden" />}

      <p className="sr-only" aria-live="polite">{bill.count > 0 ? `Cart: ${plural(bill.count, 'item')}, ${rupees(bill.itemTotal)}` : ''}</p>
      <MobileCartBar
        count={bill.count}
        total={bill.itemTotal}
        note={bill.toFreeDelivery > 0 ? `${rupees(bill.toFreeDelivery)} more for free delivery` : 'You have free delivery'}
        onOpen={shop.openCart}
      />
      <ShopCart />
      <AccountDialog mode={accountMode} onModeChange={setAccountMode} onClose={() => setAccountMode(undefined)} onDone={enter} />
      <LocationPicker
        open={shop.locationOpen}
        onClose={shop.closeLocation}
        addresses={saved}
        search={searchPlaces}
        detect={detectPlace}
        current={location}
        storeFor={storeFor}
        missingAt={shop.missingAt}
        onChange={shop.changeLocation}
        onSave={user ? (address) => setSaved((prev) => [...prev, address]) : undefined}
        person={user}
        onLogIn={user ? undefined : () => setAccountMode('login')}
      />
    </div>
  );
}
