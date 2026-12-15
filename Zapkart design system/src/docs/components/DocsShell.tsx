import { useEffect, useState, type ReactNode } from 'react';
import { NavLink, useLocation } from 'react-router';
import { Menu, Moon, Sun } from 'lucide-react';
import { Button, Logo, cx, useTheme } from '@/zapkart';

export interface SideGroup {
  title: string;
  /** `to` makes the link a route; without it the link scrolls to `id` on this page. */
  links: Array<{ id: string; title: string; to?: string }>;
}

const TOP = [
  { to: '/', label: 'Overview', end: true },
  { to: '/foundations', label: 'Foundations' },
  { to: '/components', label: 'Components' },
  { to: '/clinical', label: 'Clinical' },
  { to: '/templates', label: 'Templates' },
];

/** Scroll to a section id and mirror it in the URL (?s=id) so links can be shared. */
export function scrollToSection(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const [path] = window.location.hash.slice(1).split('?');
  history.replaceState(null, '', `#${path}?s=${id}`);
}

export function DocsShell({ side, children }: { side?: SideGroup[]; children: ReactNode }) {
  const { resolved, toggle } = useTheme();
  const [navOpen, setNavOpen] = useState(false);
  const [current, setCurrent] = useState<string | null>(null);
  const loc = useLocation();

  // Deep link: #/components?s=tables
  useEffect(() => {
    const s = new URLSearchParams(loc.search).get('s');
    if (s) window.setTimeout(() => document.getElementById(s)?.scrollIntoView({ block: 'start' }), 60);
    else window.scrollTo(0, 0);
    setNavOpen(false);
    window.setTimeout(() => document.querySelector('.ds-side a.is-active')?.scrollIntoView({ block: 'nearest' }), 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loc.pathname]);

  // Highlight the section in view.
  useEffect(() => {
    if (!side?.length) return;
    const ids = side.flatMap((g) => g.links.map((l) => l.id));
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (vis[0]) setCurrent(vis[0].target.id);
      },
      { rootMargin: '-72px 0px -70% 0px' },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [side]);

  return (
    <div className={cx('ds-shell', !side && 'ds-shell--full', navOpen && 'is-nav-open')}>
      <header className="ds-top">
        {side && <Button variant="ghost" iconOnly icon={Menu} className="ds-menu" aria-label="Open navigation" onClick={() => setNavOpen((v) => !v)} />}
        <NavLink to="/" style={{ textDecoration: 'none' }}>
          <Logo />
        </NavLink>
        <span className="ds-version">v1.0 · React</span>
        <nav className="ds-top-links" aria-label="Sections">
          {TOP.map((t) => (
            <NavLink key={t.to} to={t.to} end={t.end} className={({ isActive }) => cx(isActive && 'is-active')}>
              {t.label}
            </NavLink>
          ))}
        </nav>
        <div className="ds-top-actions">
          <Button variant="ghost" iconOnly icon={resolved === 'dark' ? Sun : Moon} aria-label={resolved === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'} onClick={toggle} />
        </div>
      </header>
      {side && (
        <aside className="ds-side" aria-label="On this page">
          {side.map((g) => (
            <div key={g.title}>
              <h4>{g.title}</h4>
              {g.links.map((l) =>
                l.to ? (
                  <NavLink key={l.id} to={l.to} className={({ isActive }) => cx(isActive && 'is-active')} onClick={() => setNavOpen(false)}>
                    {l.title}
                  </NavLink>
                ) : (
                <a
                  key={l.id}
                  href={`#${loc.pathname}?s=${l.id}`}
                  className={cx(current === l.id && 'is-active')}
                  onClick={(e) => {
                    e.preventDefault();
                    setNavOpen(false);
                    scrollToSection(l.id);
                  }}
                >
                  {l.title}
                </a>
                ),
              )}
            </div>
          ))}
        </aside>
      )}
      <main className="ds-main">{children}</main>
    </div>
  );
}
