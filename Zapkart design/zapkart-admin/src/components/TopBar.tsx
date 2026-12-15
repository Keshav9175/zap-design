import { useMemo } from 'react';
import { useNavigate } from 'react-router';
import { LogOut, Search, UserRound } from 'lucide-react';
import { Avatar, Button, CommandPalette, Dropdown, Kbd, Menu, MenuItem, MenuSeparator, Topbar, useCommandPalette, type CommandItem } from '@/zapkart';
import { navLabel, visibleNavigation } from '@admin/access/navigation';
import { statusInfo } from '@admin/data/rules';
import { useAdmin } from '@admin/state/AdminData';
import { useSession } from '@admin/state/Session';
import { AlertsBell } from './Alerts';

/** Everything this person can jump to. Records they may not see never show up. */
function useSearchItems(): CommandItem[] {
  const { orders, products, customers, staff, stores } = useAdmin();
  const { can, role, shownStores } = useSession();
  const go = useNavigate();
  return useMemo(() => {
    const ids = shownStores.map((s) => s.id);
    return [
      ...visibleNavigation(role.permissions).flatMap((s) => s.items).map((e): CommandItem => ({ id: e.to, label: navLabel(e, role.scope), group: 'Pages', icon: e.icon, onSelect: () => go(e.to) })),
      ...(can('orders.view') ? orders.filter((o) => ids.includes(o.storeId)).map((o): CommandItem => ({
        id: o.id, label: o.id, group: 'Orders', icon: statusInfo[o.status].icon, description: `${customers.find((c) => c.id === o.customerId)?.name}, ${statusInfo[o.status].label.toLowerCase()}`, onSelect: () => go(`/orders/${o.id}`),
      })) : []),
      ...(can('products.view') ? products.map((p): CommandItem => ({ id: `p-${p.id}`, label: p.name, group: 'Products', description: p.brand, keywords: p.keywords?.join(' '), onSelect: () => go(`/products/${p.id}`) })) : []),
      ...(can('customers.view') ? customers.map((c): CommandItem => ({ id: c.id, label: c.name, group: 'Customers', leading: <Avatar name={c.name} size="xs" />, description: c.area, onSelect: () => go(`/customers?open=${c.id}`) })) : []),
      ...(can('staff.view') ? staff.filter((s) => role.scope === 'all' || s.storeIds.some((id) => ids.includes(id))).map((s): CommandItem => ({ id: s.id, label: s.name, group: 'Staff', leading: <Avatar name={s.name} size="xs" />, description: s.email, onSelect: () => go(`/staff?open=${s.id}`) })) : []),
      ...(can('stores.view') ? stores.filter((s) => ids.includes(s.id)).map((s): CommandItem => ({ id: `st-${s.id}`, label: s.name, group: 'Stores', description: s.pincodes[0], onSelect: () => go(`/stores/${s.id}`) })) : []),
    ];
  }, [orders, products, customers, staff, stores, can, role, shownStores, go]);
}

export function TopBar() {
  const { user, role, logOut } = useSession();
  const go = useNavigate();
  const palette = useCommandPalette();
  const items = useSearchItems();
  return (
    <>
      <Topbar
        title={
          <button type="button" className="adm-search" onClick={palette.show} aria-haspopup="dialog">
            <Search aria-hidden /><span>Search</span><Kbd>Ctrl K</Kbd>
          </button>
        }
        actions={
          <>
            <AlertsBell />
            <Dropdown align="end" trigger={<Button variant="ghost" className="adm-me" aria-label={`Account: ${user.name}, ${role.name}`}><Avatar name={user.name} size="sm" /><span className="adm-me-text"><strong>{user.name}</strong><span>{role.name}</span></span></Button>}>
              <Menu aria-label="Account">
                <MenuItem icon={UserRound} onClick={() => go('/profile')}>My profile</MenuItem>
                <MenuSeparator />
                <MenuItem icon={LogOut} onClick={logOut}>Log out</MenuItem>
              </Menu>
            </Dropdown>
          </>
        }
      />
      <CommandPalette items={items} open={palette.open} onClose={palette.close} limit={4} placeholder="Search orders, products, people" aria-label="Search" emptyText="Nothing found. Try an order number or a name." />
    </>
  );
}
