import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router';
import { ArrowRight, Component, Layers, LayoutTemplate, Stethoscope } from 'lucide-react';
import { Avatar, Badge, Button, IconBox, Progress, SegmentedControl, Stat, Status, Switch, Table, Text } from '@/zapkart';
import { templates } from '@/templates';
import { DocsShell, scrollToSection } from '../components/DocsShell';

/** Scaled live preview of a template, loaded when it scrolls into view. */
export function TemplateThumb({ id }: { id: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setShow(true), io.disconnect()), { rootMargin: '200px' });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return (
    <div className="ds-tpl-shot" ref={ref}>
      {show && <iframe src={`#/templates/${id}`} title="" tabIndex={-1} aria-hidden loading="lazy" />}
    </div>
  );
}

export function TemplateGrid() {
  return (
    <div className="ds-templates">
      {templates.map((t) => (
        <Link key={t.id} className="ds-tpl" to={`/templates/${t.id}`}>
          <TemplateThumb id={t.id} />
          <div className="ds-tpl-body">
            <strong>{t.title}</strong>
            <span>{t.description}</span>
          </div>
        </Link>
      ))}
    </div>
  );
}

const CARDS = [
  { to: '/foundations', icon: Layers, title: 'Foundations', text: 'The priority hierarchy, colour roles, type roles, sizing, spacing, elevation and asset rules.' },
  { to: '/components', icon: Component, title: 'Components', text: 'Forms, pickers, data display, navigation, overlays, chat, charts and AI patterns, all typed React components.' },
  { to: '/clinical', icon: Stethoscope, title: 'Clinical', text: 'Patient banner, vitals, labs, medications, problems, orders, SOAP note, schedule and signature.' },
  { to: '/templates', icon: LayoutTemplate, title: 'Templates', text: 'Nine full screens built only from the system, ready to copy as starting points.' },
];

const USAGE = `// main.tsx
import '@/zapkart/styles';                 // tokens + components, once
import { ZapKartProvider } from '@/zapkart';

createRoot(root).render(
  <ZapKartProvider>
    <App />
  </ZapKartProvider>,
);

// anywhere
import { Avatar, Button, useToast } from '@/zapkart';
import { Send } from 'lucide-react';

function StartOutreach() {
  const { toast } = useToast();
  return (
    <Button variant="primary" icon={Send} onClick={() => toast({ title: 'Outreach started' })}>
      Start outreach
    </Button>
  );
}

<Avatar name="Maria Okafor" />            // illustrated portrait, seeded by name
<Avatar name="Northside Clinic" kind="org" /> // organisations get initials, never a face`;

/** A tile on the hero board: a live component with its name, like a spec sheet. */
function Spec({ name, wide, children }: { name: string; wide?: boolean; children: ReactNode }) {
  return (
    <div className={wide ? 'ds-spec is-wide' : 'ds-spec'}>
      <span className="ds-spec-name">{`<${name} />`}</span>
      <div className="ds-spec-body">{children}</div>
    </div>
  );
}

const HERO_ROWS = [
  { id: '1', name: 'Maria Delgado', gap: 'Eye exam', risk: 'High' },
  { id: '2', name: 'Robert Chen', gap: 'A1c due', risk: 'Rising' },
  { id: '3', name: 'Priya Nair', gap: 'None', risk: 'Stable' },
  { id: '4', name: 'Thomas Becker', gap: 'Foot exam', risk: 'High' },
  { id: '5', name: 'Grace Kim', gap: 'None', risk: 'Stable' },
];
const RISK = { High: 'danger', Rising: 'warning', Stable: 'success' } as const;

function HeroBoard() {
  return (
    <div className="ds-board" aria-label="Live component samples">
      <Spec name="Table" wide>
        <Table
          columns={[
            { key: 'name', header: 'Patient', strong: true, render: (r) => <span className="u-row u-gap-2"><Avatar name={r.name} size="xs" />{r.name}</span> },
            { key: 'gap', header: 'Open gap' },
            { key: 'risk', header: 'Risk', render: (r) => <Badge tone={RISK[r.risk as keyof typeof RISK]}>{r.risk}</Badge> },
          ]}
          rows={HERO_ROWS}
          rowKey="id"
          density="compact"
          variant="minimal"
          selectable
          defaultSelected={['1']}
        />
      </Spec>
      <Spec name="Stat">
        <Stat label="Care gaps closed" value="1,284" delta="+12%" spark={[8, 10, 9, 12, 14, 13, 17, 19]} />
      </Spec>
      <Spec name="Switch">
        <div className="u-col u-gap-3">
          <Switch label="Visit reminders" defaultChecked />
          <Switch label="Lab result alerts" defaultChecked />
          <Switch label="Weekly digest" />
        </div>
      </Spec>
      <Spec name="SegmentedControl">
        <SegmentedControl options={[{ value: 'd', label: 'Day' }, { value: 'w', label: 'Week' }, { value: 'm', label: 'Month' }]} defaultValue="w" aria-label="Range" />
      </Spec>
      <Spec name="Progress">
        <Progress value={68} label="Charts reviewed" />
      </Spec>
      <Spec name="Status">
        <div className="u-row u-wrap u-gap-2">
          <Status tone="success">Signed</Status>
          <Status tone="warning">Pending</Status>
          <Status tone="ai">Summary drafted</Status>
        </div>
      </Spec>
    </div>
  );
}

export default function Overview() {
  const nav = useNavigate();
  return (
    <DocsShell>
      <div className="ds-hero ds-hero--board" id="start">
        <div className="ds-hero-head">
          <span className="ds-eyebrow"><Status tone="success">v1.0</Status> React 19 · TypeScript · light and dark</span>
          <h1>Every component a careful product needs</h1>
          <p>
            Tables, forms, charts, AI patterns and clinical components for products where people work through long lists and make careful decisions.
            Neutral by default; colour only when it means something.
          </p>
          <div className="ds-hero-cta">
            <Button variant="primary" size="lg" iconEnd={ArrowRight} onClick={() => nav('/components')}>Browse components</Button>
            <Button size="lg" onClick={() => scrollToSection('usage')}>Get started</Button>
          </div>
          <code className="ds-install">npm i zapkart-design-system</code>
        </div>
        <HeroBoard />
        <div className="ds-stats ds-stats--center">
          <div><b>150+</b><span>Typed components</span></div>
          <div><b>11</b><span>Component groups</span></div>
          <div><b>4</b><span>Priority levels</span></div>
          <div><b>2</b><span>Themes, one token set</span></div>
        </div>
      </div>

      <section className="ds-section" id="explore">
        <h2>Explore</h2>
        <div className="ds-cards">
          {CARDS.map((c) => (
            <Link key={c.to} className="ds-card" to={c.to}>
              <IconBox icon={c.icon} size="lg" />
              <strong>{c.title}</strong>
              <span>{c.text}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="ds-section" id="templates">
        <h2>Templates</h2>
        <p className="ds-lead">Each template is a working page: lists select, tabs switch, drawers open and forms validate. All data is sample data for illustration.</p>
        <TemplateGrid />
      </section>

      <section className="ds-section" id="usage">
        <h2>Getting started</h2>
        <p className="ds-lead">
          Import the styles once, wrap the app in <code className="mn-code">ZapKartProvider</code> (theme and toasts), then use the components. Icons come from <code className="mn-code">lucide-react</code>; portraits from DiceBear Notionists, bundled.
        </p>
        <pre className="ds-code"><code>{USAGE}</code></pre>
        <table className="ds-table u-mt-4">
          <thead><tr><th>Folder</th><th>What it holds</th></tr></thead>
          <tbody>
            <tr><td><code>src/zapkart/styles</code></td><td>Tokens (light/dark via light-dark()), every mn- component class, mn-t- type roles and u- layout utilities.</td></tr>
            <tr><td><code>src/zapkart/core</code></td><td>ZapKartProvider, useTheme, useToast, Portal and small hooks (controllable state, click-outside, focus trap).</td></tr>
            <tr><td><code>src/zapkart/*</code></td><td>Components by group: primitives, forms, data, navigation, feedback, overlays, communication, ai, charts, layout, clinical.</td></tr>
            <tr><td><code>src/templates</code></td><td>Nine full screens built only from the library.</td></tr>
            <tr><td><code>public/illustrations.svg</code></td><td>Eight spot illustrations for empty, success and error states.</td></tr>
          </tbody>
        </table>
      </section>

      <section className="ds-section" id="principles">
        <h2>Principles</h2>
        <div className="ds-grid-3">
          {[
            ['Priority before style', 'Every element is P1 to P4. The level sets its size, weight and colour, so screens stay consistent across teams.'],
            ['Colour is a signal', 'Blue means action, violet means AI, status colours mean status. If colour carries no meaning, the element stays neutral.'],
            ['Assets earn their place', 'Illustrated portraits are only for people, icons only when they name something, and illustrations only for empty and outcome states.'],
          ].map(([t, d]) => (
            <div key={t} className="mn-card">
              <div className="mn-card-body u-col" style={{ gap: 6 }}>
                <Text variant="section-title" as="span">{t}</Text>
                <Text variant="meta" as="p">{d}</Text>
              </div>
            </div>
          ))}
        </div>
      </section>

      <footer className="ds-foot">
        <span>ZapKart Design System v1.0 · React</span>
        <Link to="/foundations">Foundations</Link>
        <Link to="/components">Components</Link>
        <Link to="/clinical">Clinical components</Link>
      </footer>
    </DocsShell>
  );
}
