import { Suspense, useEffect, useRef, useSyncExternalStore } from 'react';
import { Outlet, useLocation } from 'react-router';
import { WifiOff } from 'lucide-react';
import { AppShell, Banner, Content, Main, PageLoader } from '@/zapkart';
import { useSession } from '@admin/state/Session';
import { PrototypePanel } from './PrototypePanel';
import { SideBar, useFolded } from './SideBar';
import { TopBar } from './TopBar';

const query = '(max-width: 900px)';
const watch = (fn: () => void) => { const m = window.matchMedia(query); m.addEventListener('change', fn); return () => m.removeEventListener('change', fn); };

/** Side bar, top bar and the page. Same frame for every role. */
export function AppFrame() {
  const narrow = useSyncExternalStore(watch, () => window.matchMedia(query).matches);
  const [folded, setFolded] = useFolded();
  const { screen } = useSession();
  const { pathname } = useLocation();
  const content = useRef<HTMLDivElement>(null);
  useEffect(() => { content.current?.scrollTo(0, 0); }, [pathname]);
  return (
    <AppShell>
      <a className="adm-skip" href="#page">Skip to page</a>
      <SideBar narrow={narrow} collapsed={folded} onCollapse={setFolded} />
      <Main>
        <TopBar />
        {screen === 'offline' && <Banner tone="warning" icon={WifiOff}>You’re offline. You can look around, but changes won’t save until you’re back.</Banner>}
        <Content page ref={content} id="page" tabIndex={-1}><Suspense fallback={<PageLoader />}><Outlet /></Suspense></Content>
      </Main>
      <PrototypePanel />
    </AppShell>
  );
}
