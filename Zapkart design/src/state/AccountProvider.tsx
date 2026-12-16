import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { isPlaced } from '@/checkout/orders';
import { useOrderProgress } from '@/checkout/useOrderProgress';
import { isOldAccount, sampleAccount, type Account, type OrderStatus } from '@/data/account';
import { places, storeFor } from '@/data/shop';
import { refundValue } from '@/data/order-rules';
import { replyTime } from '@/data/support';
import { fullName, type AccountMode } from '@/zapkart';
import { AccountContext, type AccountState } from './account-context';
import { loadAccount, loadOldName, saveAccount, saveOldName } from './account-storage';
import { useShop } from './shop-context';

const onAccountPage = (path: string) => /^\/account(\/|$)/.test(path);

/** Who is logged in, with their details and addresses. Sample data: nothing is sent anywhere. */
export function AccountProvider({ children }: { children: ReactNode }) {
  const { location, store, changeLocation, openLocation, setNewShopper, takeOrdered } = useShop();
  const [account, setAccount] = useState<Account | undefined>(loadAccount);
  const [mode, showMode] = useState<AccountMode>();
  // Where to go after logging in. Forgotten when the pop-up is closed.
  const next = useRef<string>(undefined);
  const setMode = useCallback((m: AccountMode | undefined) => { if (!m) next.current = undefined; showMode(m); }, []);
  const logInFor = useCallback((path: string) => { next.current = path; showMode('login'); }, []);
  const [leaving, setLeaving] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  if (leaving && !onAccountPage(pathname)) setLeaving(false);

  useEffect(() => { saveAccount(account && { ...account, deliverTo: location.id }); }, [account, location.id]);
  const isNew = account?.isNew;
  useEffect(() => { setNewShopper(isNew); }, [isNew, setNewShopper]);

  const setStatus = useCallback((id: string, status: OrderStatus) => setAccount((a) => a && { ...a, orders: a.orders.map((o) => (o.id !== id ? o : isPlaced(o) ? { ...o, status, times: { ...o.times, [status]: Date.now() }, ...(status === 'out_for_delivery' && { rider: 'Ravi' }) } : { ...o, status })) }), []);
  // Each payment ends once, whatever comes first: the clock or a button
  const ended = useRef(new Set<string>());
  const endPayment = useCallback((id: string, paid: boolean) => {
    const order = account?.orders.find((o) => o.id === id);
    if (!isPlaced(order) || !order.checking || ended.current.has(id)) return;
    ended.current.add(id);
    const next = paid ? { ...order, checking: undefined, placedAt: Date.now() } : { ...order, checking: undefined, unpaid: true, status: 'cancelled' as const };
    setAccount((a) => a && { ...a, orders: a.orders.map((o) => (o.id === id ? next : o)) });
    if (paid) takeOrdered(order.lines);
  }, [account, takeOrdered]);
  const paidLate = useCallback((id: string) => endPayment(id, true), [endPayment]);
  useOrderProgress(account?.orders, setStatus, paidLate);

  const state = useMemo<AccountState>(() => {
    const update = (change: (a: Account) => Account) => setAccount((a) => a && change(a));
    // Keeps the area and the store, forgets the address.
    const forgetAddress = () => changeLocation(places.find((p) => p.pincode === location.pincode) ?? places[0], store);
    return {
      account,
      leaving,
      mode,
      setMode,
      logInFor,
      enter: (user, how) => {
        if (how === 'signup') {
          setAccount({ user: user as Account['user'], offers: true, isNew: true, addresses: [], orders: [], requests: [] });
        } else {
          if (user.firstName) saveOldName({ firstName: user.firstName, lastName: user.lastName });
          const known = Object.fromEntries(Object.entries({ ...(isOldAccount(user) ? loadOldName() : {}), ...user }).filter(([, v]) => v));
          setAccount({ ...sampleAccount, user: { ...sampleAccount.user, ...known } });
        }
        // Someone who wanted an account page stays there. Everyone else is asked where to deliver.
        if (next.current) navigate(next.current, { replace: pathname === next.current });
        else if (!onAccountPage(pathname)) openLocation();
      },
      needsName: (contact) => isOldAccount(contact) && !loadOldName(),
      logOut: () => {
        if (onAccountPage(pathname)) {
          setLeaving(true);
          navigate('/');
        }
        setAccount(undefined);
        forgetAddress();
      },
      endPayment,
      addOrder: (order) => update((a) => (a.orders.some((o) => o.id === order.id) ? a : { ...a, orders: [order, ...a.orders] })),
      cancelOrder: (id, reason) => update((a) => ({
        ...a,
        orders: a.orders.map((o) => {
          if (o.id !== id || !isPlaced(o)) return o;
          const now = Date.now();
          const back = o.payment === 'cod' ? o.fixes : [...(o.fixes ?? []), { id: `f${now}`, kind: 'refund' as const, lines: [], whole: true, amount: o.bill.total, state: 'sent' as const, askedAt: now }];
          return { ...o, status: 'cancelled' as const, cancelReason: reason, times: { ...o.times, cancelled: now }, fixes: back };
        }),
      })),
      sendRequest: ({ text, photos, ...request }) => {
        const now = Date.now();
        const id = `TK-${Math.max(1041, ...(account?.requests ?? []).map((r) => Number(r.id.slice(3)))) + 1}`;
        const { orderId, wants, lines, upi } = request;
        update((a) => ({
          ...a,
          requests: [{ ...request, id, status: 'new', createdAt: now, replyIn: replyTime(a.orders.find((o) => o.id === orderId)?.status), messages: [{ from: 'shopper', by: fullName(a.user), text, photos, at: now }] }, ...a.requests],
          orders: !wants ? a.orders : a.orders.map((o) => (o.id === orderId && isPlaced(o) ? { ...o, fixes: [...(o.fixes ?? []), { id: `f${now}`, kind: wants, lines, amount: refundValue(o, lines), state: 'checking' as const, askedAt: now, requestId: id, upi }] } : o)),
        }));
        return id;
      },
      replyTo: (id, text, photos) => update((a) => ({
        ...a,
        requests: a.requests.map((r) => (r.id === id ? { ...r, status: r.status === 'new' ? 'new' : 'progress', messages: [...r.messages, { from: 'shopper', by: fullName(a.user), text, photos, at: Date.now() }] } : r)),
      })),
      updateUser: (next) => update((a) => ({ ...a, user: { ...a.user, ...next } })),
      setOffers: (offers) => update((a) => ({ ...a, offers })),
      saveAddress: (address) => {
        update((a) => {
          const exists = a.addresses.some((x) => x.id === address.id);
          return { ...a, defaultId: a.defaultId ?? address.id, addresses: exists ? a.addresses.map((x) => (x.id === address.id ? address : x)) : [...a.addresses, address] };
        });
        const next = address.id === location.id ? storeFor(address.pincode) : undefined;
        if (next) changeLocation(address, next);
      },
      deleteAddress: (id) => {
        update((a) => {
          const addresses = a.addresses.filter((x) => x.id !== id);
          return { ...a, addresses, defaultId: a.defaultId === id ? addresses.find((x) => storeFor(x.pincode))?.id : a.defaultId };
        });
        if (id === location.id) forgetAddress();
      },
      setDefaultAddress: (id) => update((a) => ({ ...a, defaultId: id })),
    };
  }, [account, leaving, mode, pathname, navigate, setMode, logInFor, endPayment, location, store, changeLocation, openLocation]);

  return <AccountContext.Provider value={state}>{children}</AccountContext.Provider>;
}
