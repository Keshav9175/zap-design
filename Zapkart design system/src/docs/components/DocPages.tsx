import { useEffect, useMemo, useState, type ComponentType } from 'react';
import { Link, Navigate, useLocation, useParams } from 'react-router';
import {
  ArrowLeft, ArrowRight, BellRing, ChartColumn, Compass, Component, CreditCard, HeartPulse, LayoutGrid, MessagesSquare, MousePointerClick, SquareTerminal,
  PanelRight, Sparkles, Table2, TextCursorInput, type LucideProps,
} from 'lucide-react';
import { Badge, SearchInput, cx } from '@/zapkart';
import type { DocGroup, DocSection } from '../types';
import { DocsShell, type SideGroup } from './DocsShell';

const GROUP_ICON: Record<string, ComponentType<LucideProps>> = {
  Actions: MousePointerClick,
  'Form controls': TextCursorInput,
  'Data display': Table2,
  Charts: ChartColumn,
  Navigation: Compass,
  Feedback: BellRing,
  Overlays: PanelRight,
  Communication: MessagesSquare,
  'AI patterns': Sparkles,
  Layout: LayoutGrid,
  'Developer tools': SquareTerminal,
  'Billing & growth': CreditCard,
};
const iconFor = (group: string) => GROUP_ICON[group] ?? (/patient|clinical|observ|workflow|document/i.test(group) ? HeartPulse : Component);

type Flat = DocSection & { group: string };
const flatten = (groups: DocGroup[]): Flat[] => groups.flatMap((g) => g.sections.map((s) => ({ ...s, group: g.title })));
const sideFor = (groups: DocGroup[], base: string): SideGroup[] =>
  groups.map((g) => ({ title: g.title, links: g.sections.map((s) => ({ id: s.id, title: s.title, to: `${base}/${s.id}` })) }));
const text = (n: unknown) => (typeof n === 'string' ? n : '');

export interface DocIndexProps {
  groups: DocGroup[];
  base: string;
  title: string;
  lead: string;
}

/** Catalogue of every documented component, grouped, with search. */
export function DocIndex({ groups, base, title, lead }: DocIndexProps) {
  const [q, setQ] = useState('');
  const loc = useLocation();
  const legacy = new URLSearchParams(loc.search).get('s');
  const side = useMemo(() => sideFor(groups, base), [groups, base]);
  const total = groups.reduce((n, g) => n + g.sections.length, 0);
  if (legacy) return <Navigate to={`${base}/${legacy}`} replace />;

  const needle = q.trim().toLowerCase();
  const match = (s: DocSection) => !needle || `${s.title} ${text(s.lead)}`.toLowerCase().includes(needle);
  const shown = groups.map((g) => ({ ...g, sections: g.sections.filter(match) })).filter((g) => g.sections.length);

  return (
    <DocsShell side={side}>
      <header className="ds-index-head">
        <h1>{title}</h1>
        <p>{lead}</p>
        <div className="ds-index-tools">
          <SearchInput value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${total} pages`} aria-label="Search components" hotkey style={{ maxWidth: 360 }} />
          <span className="ds-index-count">{groups.length} groups · {total} pages</span>
        </div>
      </header>
      {shown.length === 0 && <p className="ds-doc-lead">Nothing matches “{q}”.</p>}
      {shown.map((g) => {
        const Icon = iconFor(g.title);
        return (
          <section key={g.title} className="ds-index-group">
            <h2>
              <Icon aria-hidden />
              {g.title}
              <span>{g.sections.length}</span>
            </h2>
            <div className="ds-index-grid">
              {g.sections.map((s) => (
                <Link key={s.id} to={`${base}/${s.id}`} className="ds-index-card">
                  <strong>{s.title}</strong>
                  {s.lead && <span>{s.lead}</span>}
                  <ArrowRight aria-hidden className="ds-index-go" />
                </Link>
              ))}
            </div>
          </section>
        );
      })}
    </DocsShell>
  );
}

export interface DocPageProps {
  groups: DocGroup[];
  base: string;
  label: string;
}

interface TocItem {
  id: string;
  title: string;
}

/** One component page: breadcrumb, title, lead, examples, on-this-page rail and prev/next. */
export function DocPage({ groups, base, label }: DocPageProps) {
  const { id } = useParams();
  const flat = useMemo(() => flatten(groups), [groups]);
  const side = useMemo(() => sideFor(groups, base), [groups, base]);
  const i = flat.findIndex((s) => s.id === id);
  const [toc, setToc] = useState<TocItem[]>([]);
  const [examples, setExamples] = useState(0);
  const [active, setActive] = useState<string>('top');

  useEffect(() => {
    const body = document.querySelector('.ds-doc-body');
    if (!body) return;
    const heads = [...body.querySelectorAll<HTMLHeadingElement>('h3[id]')];
    setToc(heads.map((h) => ({ id: h.id, title: h.textContent ?? '' })));
    setExamples(body.querySelectorAll('.ds-ex').length);
    const io = new IntersectionObserver(
      (es) => {
        const vis = es.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (vis[0]) setActive(vis[0].target.id);
      },
      { rootMargin: '-80px 0px -65% 0px' },
    );
    heads.forEach((h) => io.observe(h));
    return () => io.disconnect();
  }, [id]);

  if (i < 0) return <Navigate to={base} replace />;
  const s = flat[i];
  const prev = flat[i - 1];
  const next = flat[i + 1];
  const Icon = iconFor(s.group);
  const jump = (target: string) => {
    if (target === 'top') window.scrollTo({ top: 0, behavior: 'smooth' });
    else document.getElementById(target)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setActive(target);
  };

  return (
    <DocsShell side={side}>
      <div className="ds-doc">
        <article className="ds-doc-main" key={s.id}>
          <nav className="ds-crumbs" aria-label="Breadcrumb">
            <Link to={base}>{label}</Link>
            <span aria-hidden>/</span>
            <span>{s.group}</span>
          </nav>
          <div className="ds-doc-titlerow">
            <span className="ds-doc-icon"><Icon aria-hidden /></span>
            <h1 className="ds-doc-title">{s.title}</h1>
          </div>
          {s.lead && <p className="ds-doc-lead">{s.lead}</p>}
          <div className="ds-doc-meta">
            <Badge tone="outline">{examples} {examples === 1 ? 'example' : 'examples'}</Badge>
            <Badge tone="outline">React · TypeScript</Badge>
          </div>
          <div className="ds-doc-body">
            <s.Render />
          </div>
          <nav className="ds-pager" aria-label="Previous and next">
            {prev ? (
              <Link to={`${base}/${prev.id}`} className="ds-pager-link">
                <span><ArrowLeft aria-hidden /> Previous</span>
                <strong>{prev.title}</strong>
              </Link>
            ) : <span />}
            {next && (
              <Link to={`${base}/${next.id}`} className="ds-pager-link is-next">
                <span>Next <ArrowRight aria-hidden /></span>
                <strong>{next.title}</strong>
              </Link>
            )}
          </nav>
        </article>
        <aside className="ds-toc" aria-label="On this page">
          <h4>On this page</h4>
          <button type="button" className={cx(active === 'top' && 'is-active')} onClick={() => jump('top')}>Overview</button>
          {toc.map((t) => (
            <button key={t.id} type="button" className={cx(active === t.id && 'is-active')} onClick={() => jump(t.id)}>
              {t.title}
            </button>
          ))}
        </aside>
      </div>
    </DocsShell>
  );
}
