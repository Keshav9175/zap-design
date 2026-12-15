import { useState } from 'react';
import { Link, NavLink } from 'react-router';
import { PanelLeftClose, PanelLeftOpen, Store as StoreIcon } from 'lucide-react';
import { Logo, NavGroup, NavItem, Rail, RailButton, RailLogo, RailSeparator, RailSpacer, SideNav, SideNavHead, Switcher } from '@/zapkart';
import { navLabel, visibleNavigation, type NavEntry } from '@admin/access/navigation';
import { storeStatusInfo } from '@admin/data/rules';
import { useNavCounts } from '@admin/state/counts';
import { useSession } from '@admin/state/Session';

/** Which store the pages show. People with one store just see its name. */
function StorePicker() {
  const { myStores, storeId, setStoreId, role } = useSession();
  if (myStores.length === 1) {
    return (
      <div className="adm-place"><span className="adm-place-icon"><StoreIcon aria-hidden /></span><span><strong>{myStores[0].name}</strong><span>{storeStatusInfo[myStores[0].status].label}</span></span></div>
    );
  }
  return (
    <Switcher
      className="adm-store-switch" kind="team" heading="Show data for" value={storeId} onChange={setStoreId}
      items={[
        { id: 'all', name: role.scope === 'all' ? 'All stores' : 'All my stores', meta: `${myStores.length} stores` },
        ...myStores.map((s) => ({ id: s.id, name: s.name, meta: storeStatusInfo[s.status].label })),
      ]}
    />
  );
}

/** Main navigation. Built from the permissions of the person who is logged in. */
export function SideBar({ narrow, collapsed, onCollapse }: { narrow: boolean; collapsed: boolean; onCollapse: (v: boolean) => void }) {
  const { role } = useSession();
  const counts = useNavCounts();
  const sections = visibleNavigation(role.permissions);
  const count = (e: NavEntry) => (e.count && counts[e.count] > 0 ? counts[e.count] : undefined);

  if (collapsed && !narrow) {
    return (
      <Rail aria-label="Main">
        <RailLogo as={Link} to="/" label="ZapKart admin home"><Logo variant="mark" alt="" /></RailLogo>
        {sections.filter((s) => s.id !== 'settings').flatMap((s, i) => [
          i > 0 && <RailSeparator key={`${s.id}-line`} />,
          ...s.items.map((e) => <RailButton key={e.to} as={NavLink} to={e.to} end={e.to === '/'} icon={e.icon} label={navLabel(e, role.scope)} badge={count(e)} />),
        ])}
        <RailSpacer />
        {sections.filter((s) => s.id === 'settings').flatMap((s) => s.items.map((e) => <RailButton key={e.to} as={NavLink} to={e.to} icon={e.icon} label={e.label} />))}
        <RailButton icon={PanelLeftOpen} label="Open menu" onClick={() => onCollapse(false)} />
      </Rail>
    );
  }
  return (
    <SideNav aria-label="Main" className="adm-nav">
      <SideNavHead><Link to="/" className="adm-logo"><Logo alt="ZapKart" /><span>Admin</span></Link></SideNavHead>
      <StorePicker />
      <nav aria-label="Pages" className="adm-nav-list">
        {sections.map((s) => (
          <NavGroup key={s.id} title={s.title} className={s.id === 'settings' ? 'adm-nav-end' : undefined}>
            {s.items.map((e) => (
              <NavItem key={e.to} as={NavLink} to={e.to} end={e.to === '/'} icon={e.icon} count={count(e)} countTone={e.count === 'orders' ? 'primary' : 'neutral'}>{navLabel(e, role.scope)}</NavItem>
            ))}
          </NavGroup>
        ))}
      </nav>
      {!narrow && <NavItem icon={PanelLeftClose} onClick={() => onCollapse(true)} className="adm-nav-fold">Close menu</NavItem>}
    </SideNav>
  );
}

const KEY = 'zapkart-admin-menu';
/** Remembers if the menu is folded to icons. */
export function useFolded() {
  const [folded, setFolded] = useState(() => { try { return localStorage.getItem(KEY) === 'folded'; } catch { return false; } });
  return [folded, (v: boolean) => { setFolded(v); try { localStorage.setItem(KEY, v ? 'folded' : 'open'); } catch { /* private window */ } }] as const;
}
