import { detectPlace, searchPlaces, storeFor } from '@/data/shop';
import { useAccount } from '@/state/account-context';
import { useShop } from '@/state/shop-context';
import { AccountDialog, fullName, LocationPicker } from '@/zapkart';
import { ShopCart } from './ShopCart';

/** The cart, log in and address pop-ups. Shared by the shop pages and checkout. */
export function ShopDialogs() {
  const shop = useShop();
  const { account, mode, setMode, enter, needsName, saveAddress } = useAccount();
  const user = account?.user;
  // The default address comes first
  const saved = [...(account?.addresses ?? [])].sort((a, b) => Number(b.id === account?.defaultId) - Number(a.id === account?.defaultId));
  return (
    <>
      <ShopCart />
      <AccountDialog mode={mode} onModeChange={setMode} onClose={() => setMode(undefined)} onDone={enter} needsName={needsName} />
      <LocationPicker
        open={shop.locationOpen}
        onClose={shop.closeLocation}
        addresses={saved}
        search={searchPlaces}
        detect={detectPlace}
        current={shop.location}
        storeFor={storeFor}
        missingAt={shop.missingAt}
        onChange={shop.changeLocation}
        onSave={user ? saveAddress : undefined}
        person={user && { name: fullName(user), phone: user.phone }}
        onLogIn={user ? undefined : () => setMode('login')}
      />
    </>
  );
}
