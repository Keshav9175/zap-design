import { useEffect, useSyncExternalStore } from 'react';
import { Link, Navigate, NavLink, Outlet } from 'react-router';
import { accountLinks } from '@/layout/account-links';
import { useAccount } from '@/state/account-context';
import { AccountLayout, AccountLinkList, AccountPage, Art, Button, EmptyState } from '@/zapkart';

/** Around every account page. A guest logs in first and then sees the page they wanted. */
export function AccountFrame() {
  const { account, leaving, setMode, logOut } = useAccount();
  const guest = !account && !leaving;
  useEffect(() => {
    if (guest) setMode('login');
  }, [guest, setMode]);

  if (leaving) return null;
  if (!account) {
    return (
      <div className="mn-container py-16">
        <EmptyState art={<Art name="no-access" />} title="Log in to see your account" actions={<Button variant="primary" size="lg" onClick={() => setMode('login')}>Log in</Button>} />
      </div>
    );
  }
  return <AccountLayout links={accountLinks(account)} linkAs={NavLink} onLogOut={logOut}><Outlet /></AccountLayout>;
}

const wide = window.matchMedia('(min-width: 768px)');
const watchWide = (done: () => void) => {
  wide.addEventListener('change', done);
  return () => wide.removeEventListener('change', done);
};

/** /account: a list of links on phones. Wide screens already show that list, so they go to Profile. */
export function AccountHome() {
  const { account, logOut } = useAccount();
  const isWide = useSyncExternalStore(watchWide, () => wide.matches);
  if (isWide) return <Navigate to="/account/profile" replace />;
  return <AccountPage title="Account" linkAs={Link}><AccountLinkList links={accountLinks(account)} linkAs={Link} onLogOut={logOut} /></AccountPage>;
}
