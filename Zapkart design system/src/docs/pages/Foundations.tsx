import { useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import {
  Activity, Calendar, FileText, Filter, FlaskConical, Inbox, Pencil, Pill, Plus, Receipt, Search, Settings, ShieldCheck,
  Sparkles, Trash2, UserRound, Users,
} from 'lucide-react';
import {
  AISuggestion, Avatar, Badge, Button, Illustration, Text, illustrationNames, useTheme, type IconType, type IllustrationName,
} from '@/zapkart';
import { DocsShell, type SideGroup } from '../components/DocsShell';
import { DoDont, Example, Note, Sub } from '../components/Example';

/* ------------------------------------------------------------------ */
/* Helpers                                                            */
/* ------------------------------------------------------------------ */

function Pin({ p }: { p: 1 | 2 | 3 | 4 }) {
  return <span className={`ds-pin ds-pin--${p}`}>P{p}</span>;
}

function Section({ id, title, lead, children }: { id: string; title: string; lead?: ReactNode; children?: ReactNode }) {
  return (
    <section className="ds-section" id={id}>
      <h2>{title}</h2>
      {lead && <p className="ds-lead">{lead}</p>}
      {children}
    </section>
  );
}

const hex2 = (n: number) => n.toString(16).padStart(2, '0');

/** "rgb(17, 17, 17)" → "#111111"; keeps alpha as a percentage. */
function toHex(rgb: string): string {
  const m = rgb.match(/rgba?\(([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+))?\)/);
  if (!m) return rgb;
  const [r, g, b] = [m[1], m[2], m[3]].map((v) => Math.round(Number(v)));
  const hex = `#${hex2(r)}${hex2(g)}${hex2(b)}`;
  const a = m[4] === undefined ? 1 : Number(m[4]);
  return a < 1 ? `${hex} · ${Math.round(a * 100)}%` : hex;
}

/** Perceived lightness 0–1 of a #rrggbb value, to pick readable label ink on a swatch. */
function lum(hex: string): number {
  const m = hex.trim().match(/^#?([0-9a-f]{6})/i);
  if (!m) return 1;
  const n = parseInt(m[1], 16);
  return ((n >> 16) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114) / 255;
}

/** Resolve CSS custom properties to their painted colour, repainting when the theme flips. */
function useResolvedColors(tokens: string[]): Record<string, string> {
  const { resolved } = useTheme();
  const [values, setValues] = useState<Record<string, string>>({});
  useEffect(() => {
    // Wait a frame so the theme attribute is on <html> before reading.
    const raf = requestAnimationFrame(() => {
      const probe = document.createElement('span');
      probe.style.display = 'none';
      document.body.appendChild(probe);
      const next: Record<string, string> = {};
      for (const t of tokens) {
        probe.style.backgroundColor = '';
        probe.style.backgroundColor = `var(--${t})`;
        next[t] = toHex(getComputedStyle(probe).backgroundColor);
      }
      probe.remove();
      setValues(next);
    });
    return () => cancelAnimationFrame(raf);
  }, [resolved, tokens]);
  return values;
}

/* ------------------------------------------------------------------ */
/* Data                                                               */
/* ------------------------------------------------------------------ */

const SIDE: SideGroup[] = [
  {
    title: 'Principles',
    links: [
      { id: 'hierarchy', title: 'Priority hierarchy' },
      { id: 'roles', title: 'Type roles' },
      { id: 'color-roles', title: 'Colour roles' },
      { id: 'sizing', title: 'Element sizing' },
      { id: 'actions', title: 'Action hierarchy' },
    ],
  },
  {
    title: 'Tokens',
    links: [
      { id: 'palette', title: 'Palette' },
      { id: 'semantic', title: 'Semantic colour' },
      { id: 'type', title: 'Typeface' },
      { id: 'spacing', title: 'Spacing' },
      { id: 'radius', title: 'Radius' },
      { id: 'elevation', title: 'Elevation' },
      { id: 'motion', title: 'Motion' },
    ],
  },
  {
    title: 'Assets',
    links: [
      { id: 'icons', title: 'Iconography' },
      { id: 'avatars', title: 'Avatars' },
      { id: 'illustration', title: 'Illustration' },
    ],
  },
];

const PRIORITIES = [
  { p: 1, title: 'What the screen is about', meta: 'One per region. Largest size, semibold, full-strength ink.', items: ['Page title, patient name', 'KPI figure', 'The primary button'] },
  { p: 2, title: 'What the user scans for', meta: 'Body size. Semibold for names, medium for controls, regular for prose.', items: ['Row titles, section headings', 'Labels, tabs, nav items', 'Table values'] },
  { p: 3, title: 'What supports a decision', meta: 'One step smaller, regular weight, secondary ink.', items: ['Subtitles, role, location', 'Inactive tabs, field hints', 'Icons beside text'] },
  { p: 4, title: 'What is rarely needed', meta: 'Caption size, regular weight, tertiary ink.', items: ['Timestamps, IDs', 'Placeholders, footnotes', 'Sample-data notes'] },
] as const;

const TYPE_ROLES = [
  { role: 'display', spec: '48/52 · 500 · P1', use: 'Marketing only', sample: 'Care, on autopilot' },
  { role: 'page-title', spec: '22/28 · 600 · P1', use: 'One per screen', sample: 'Care gap worklist' },
  { role: 'data-lg', spec: '28/32 · 600 · P1', use: 'KPI figures', sample: '1,284' },
  { role: 'section-title', spec: '16/24 · 600 · P2', use: 'Panel, card heading', sample: 'Outreach sequence' },
  { role: 'item-title', spec: '14/20 · 600 · P2', use: 'Entity names', sample: 'Maria Okafor' },
  { role: 'body', spec: '14/20 · 400 · P2', use: 'Reading text', sample: 'HbA1c last measured 14 months ago. Copilot recommends a lab order and a follow-up visit within 30 days.' },
  { role: 'label', spec: '14/20 · 500 · P2', use: 'Buttons, tabs, labels', sample: 'Date of birth' },
  { role: 'data', spec: '14/20 · 500 · P2', use: 'Table values', sample: '142 / 91 mmHg' },
  { role: 'meta', spec: '12/16 · 400 · P3', use: 'Supporting facts', sample: '58 y · F · Cardiology · Dr. Lena Park' },
  { role: 'code', spec: '12/16 · 400 mono · P3', use: 'IDs, codes', sample: 'MRN 00482-117 · E11.65' },
  { role: 'caption', spec: '12/16 · 400 · P4', use: 'Timestamps, hints', sample: 'Updated 2 hours ago by Copilot' },
] as const;

const STD_STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900];
const SCALES: Array<{ key: string; name: string; use: string; steps: number[] }> = [
  { key: 'neutral', name: 'Warm neutral', use: 'Structure, text, surfaces', steps: [0, 25, 50, 75, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] },
  { key: 'blue', name: 'Blue', use: 'Action, links, selection', steps: [25, 50, 100, 200, 300, 400, 500, 600, 700, 800, 900] },
  { key: 'violet', name: 'Violet', use: 'AI only', steps: STD_STEPS },
  { key: 'emerald', name: 'Emerald', use: 'Success, in range', steps: STD_STEPS },
  { key: 'amber', name: 'Amber', use: 'Warning, pending', steps: STD_STEPS },
  { key: 'orange', name: 'Orange', use: 'Danger, critical', steps: STD_STEPS },
];
const SCALE_TOKENS = SCALES.flatMap((s) => s.steps.map((n) => `${s.key}-${n}`));

const SEMANTIC: Array<[string, string[]]> = [
  ['Surfaces', ['bg-page', 'bg-surface', 'bg-subtle', 'bg-muted', 'bg-hover', 'bg-selected', 'bg-inverse']],
  ['Text', ['fg', 'fg-secondary', 'fg-tertiary', 'fg-disabled', 'fg-link']],
  ['Borders', ['border-subtle', 'border', 'border-strong', 'border-focus']],
  ['Action', ['primary', 'primary-hover', 'primary-subtle', 'primary-fg']],
  ['AI', ['ai', 'ai-subtle', 'ai-fg']],
  ['Status', ['success', 'success-subtle', 'warning', 'warning-subtle', 'danger', 'danger-subtle']],
];
const SEMANTIC_TOKENS = SEMANTIC.flatMap(([, t]) => t);

const SPACE: Array<[string, number, string]> = [
  ['s-1', 4, 'Icon to label'], ['s-1-5', 6, 'Tag gap'], ['s-2', 8, 'Inside controls'], ['s-3', 12, 'Related items'],
  ['s-4', 16, 'Card padding'], ['s-5', 20, 'Panel padding'], ['s-6', 24, 'Between groups'], ['s-8', 32, 'Between sections'],
  ['s-12', 48, 'Page rhythm'],
];

const RADII: Array<[string, string]> = [
  ['r-xs', '4 · badges'], ['r-sm', '6 · tags, xs'], ['r-md', '8 · controls'], ['r-lg', '10 · cards'],
  ['r-xl', '14 · modals'], ['r-2xl', '20 · sheets'], ['r-full', 'pills, avatars'],
];

const SHADOWS: Array<[string, string]> = [
  ['sh-xs', 'Pressed card'], ['sh-sm', 'Raised card'], ['sh-md', 'Menu, popover'], ['sh-lg', 'Drawer, toast'], ['sh-xl', 'Modal'],
];

const ICONS: Array<[IconType, string]> = [
  [Users, 'Patients'], [Calendar, 'Schedule'], [Inbox, 'Inbox'], [FileText, 'Chart / note'], [FlaskConical, 'Labs'],
  [Pill, 'Medications'], [Activity, 'Vitals'], [Receipt, 'Billing'], [ShieldCheck, 'Insurance'], [Sparkles, 'AI only'],
  [Search, 'Search'], [Filter, 'Filter'], [Plus, 'Create'], [Pencil, 'Edit'], [Trash2, 'Delete'], [Settings, 'Settings'],
];

const ILLOS: Record<IllustrationName, string> = {
  patients: 'Worklist clear',
  inbox: 'Inbox zero',
  calendar: 'No appointments',
  search: 'No results',
  lab: 'Results pending',
  ai: 'AI drafting',
  success: 'Success',
  error: 'Connection lost',
};

const AVATAR_CODE = `<Avatar name="Maria Okafor" />                       // portrait seeded by name
<Avatar name="Northside Health" kind="org" tint="ink" /> // organisation: never a face
<Avatar name="Jordan Diaz" initialsOnly />              // force initials`;

/* ------------------------------------------------------------------ */
/* Sections                                                           */
/* ------------------------------------------------------------------ */

function Hierarchy() {
  return (
    <Section
      id="hierarchy"
      title="Priority hierarchy"
      lead="Before styling an element, ask what job it does on the screen. There are four answers. Each one maps to a fixed set of type roles and one text colour, so two designers styling the same screen get the same result."
    >
      <div className="ds-prio">
        {PRIORITIES.map((x) => (
          <div key={x.p}>
            <Pin p={x.p} />
            <Text variant="item-title" as="b">{x.title}</Text>
            <Text variant="meta">{x.meta}</Text>
            <ul>{x.items.map((i) => <li key={i}>{i}</li>)}</ul>
          </div>
        ))}
      </div>

      <Sub>Annotated example</Sub>
      <Note>
        The same patient card with its priorities marked. Notice that only three weights appear (400, 500, 600) and only three
        text colours. Emphasis comes from size and weight first. Colour is added only when it carries meaning: the overdue flag
        and the AI suggestion.
      </Note>
      <Example sunk>
        <article className="mn-card" style={{ width: 'min(100%, 560px)' }}>
          <div className="mn-card-body u-col" style={{ gap: 14 }}>
            <div className="u-row u-gap-3">
              <Avatar name="Maria Okafor" size="lg" tint="amber" />
              <div className="u-col" style={{ gap: 2 }}>
                <div className="u-row" style={{ gap: 6 }}>
                  <Text variant="page-title" as="div">Maria Okafor</Text>
                  <Pin p={1} />
                </div>
                <div className="u-row" style={{ gap: 6 }}>
                  <Text variant="meta">58 y · F · Cardiology · Dr. Lena Park</Text>
                  <Pin p={3} />
                </div>
              </div>
              <span className="u-grow" />
              <Badge tone="danger">Overdue</Badge>
            </div>
            <div className="u-col u-gap-1">
              <div className="u-row" style={{ gap: 6 }}>
                <Text variant="section-title" as="span">Care gap</Text>
                <Pin p={2} />
              </div>
              <Text>HbA1c last measured 14 months ago. Due every 6 months for patients with type 2 diabetes.</Text>
            </div>
            <AISuggestion source="Copilot draft" className="u-m-0">
              Outreach message ready. It explains the lab order and offers three slots this week.
            </AISuggestion>
            <div className="u-row u-wrap">
              <Button variant="primary">Start outreach</Button>
              <Pin p={1} />
              <Button variant="ghost">Dismiss</Button>
              <Pin p={3} />
              <span className="u-grow" />
              <Text variant="caption">
                MRN <Text variant="code" style={{ color: 'inherit' }}>00482-117</Text> · updated 2 h ago
              </Text>
              <Pin p={4} />
            </div>
          </div>
        </article>
      </Example>

      <DoDont
        do={[
          'Use one P1 per region. If two items compete, one of them is P2.',
          'Step down at least one size or one weight between levels.',
          <>Use <code className="mn-code">--fg-secondary</code> for supporting text and icons, not a lighter weight.</>,
          'Right-align numbers in tables and use tabular figures.',
        ]}
        dont={[
          'Use bold (700) inside the product. 600 is the ceiling.',
          'Use colour for emphasis. Blue text means a link.',
          'Use tertiary ink for anything the user must read to finish the task.',
          'Put more than one primary button in a view.',
        ]}
      />
    </Section>
  );
}

function TypeRoles() {
  return (
    <Section
      id="roles"
      title="Type roles"
      lead={
        <>
          Every size and line height is an even number on a 4 px rhythm: 12/16, 14/20, 16/24, 22/28, 28/32, 48/52. P3 meta and P4
          captions share 12 px and differ by ink colour. Apply roles, not sizes. Each role is a single token
          (<code className="mn-code">--type-*</code>) plus a utility class (<code className="mn-code">.mn-t-*</code>), wrapped by
          {' '}<code className="mn-code">{'<Text variant="…">'}</code>, that sets size, weight, line height, tracking and the
          colour for its priority.
        </>
      }
    >
      <Example col style={{ gap: 0 }}>
        {TYPE_ROLES.map((r) => (
          <div className="ds-type-row" key={r.role}>
            <div>
              variant="{r.role}"<br />
              {r.spec}
              <br />
              {r.use}
            </div>
            <div>
              <Text variant={r.role} as="p">{r.sample}</Text>
            </div>
          </div>
        ))}
      </Example>
    </Section>
  );
}

function ColorRoles() {
  return (
    <Section
      id="color-roles"
      title="Colour roles"
      lead="The interface is warm neutral by default. Hue appears only where it tells the user something. If removing the colour would lose no meaning, remove it."
    >
      <div className="ds-color-role">
        <div>
          <div className="ds-swatch-lg" style={{ background: 'var(--fg)' }} />
          <Text variant="item-title" as="b">Ink · structure</Text>
          <Text variant="meta">Text, icons, borders and surfaces. About 90% of every screen.</Text>
          <div className="ds-chipline">
            <Badge>Draft</Badge>
            <span className="mn-status">Scheduled</span>
          </div>
        </div>
        <div>
          <div className="ds-swatch-lg" style={{ background: 'var(--primary)' }} />
          <Text variant="item-title" as="b">Blue · action &amp; selection</Text>
          <Text variant="meta">Primary buttons, links, focus rings, the selected row and active tab. Never a status.</Text>
          <div className="ds-chipline">
            <Button variant="primary" size="sm">Save</Button>
            <Button variant="link" size="sm">View chart</Button>
          </div>
        </div>
        <div>
          <div className="ds-swatch-lg" style={{ background: 'var(--ai)' }} />
          <Text variant="item-title" as="b">Violet · AI only</Text>
          <Text variant="meta">Anything Copilot generated, suggested or is working on. If a human made it, it is not violet.</Text>
          <div className="ds-chipline">
            <Badge tone="ai" icon={Sparkles}>Drafted</Badge>
            <Button variant="ai" size="sm" icon={Sparkles}>Summarise</Button>
          </div>
        </div>
        <div>
          <div className="ds-swatch-lg" style={{ background: 'linear-gradient(90deg, var(--success) 0 33%, var(--warning) 33% 66%, var(--danger) 66%)' }} />
          <Text variant="item-title" as="b">Status · outcome only</Text>
          <Text variant="meta">Emerald means done or in range, amber means needs attention, orange-red means failed or critical.</Text>
          <div className="ds-chipline">
            <Badge tone="success">Signed</Badge>
            <Badge tone="warning">Pending</Badge>
            <Badge tone="danger">Critical</Badge>
          </div>
        </div>
        <div>
          <div className="ds-swatch-lg" style={{ background: 'linear-gradient(90deg, var(--tag-lime), var(--tag-cyan), var(--tag-salmon), var(--tag-indigo), var(--tag-yellow))' }} />
          <Text variant="item-title" as="b">Tag hues · category</Text>
          <Text variant="meta">Shown only as a small swatch beside a label, never as a fill. Each hue is assigned to one category and keeps it.</Text>
          <div className="ds-chipline">
            <span className="mn-tag mn-tag--lime"><span>Diabetes</span></span>
            <span className="mn-tag mn-tag--cyan"><span>Cardiology</span></span>
          </div>
        </div>
      </div>
    </Section>
  );
}

function Sizing() {
  return (
    <Section
      id="sizing"
      title="Element sizing"
      lead={
        <>
          Five control heights, all on the 4 px grid. Pick a size from the <b>density of the surface</b>, not from how important the
          action is. Importance is shown by the button variant. Buttons, inputs, selects and segmented controls share heights, so
          they line up in any row.
        </>
      }
    >
      <Example col style={{ gap: 0 }}>
        <div className="ds-sizes">
          <code>xs</code>
          <Text variant="caption">24 px</Text>
          <div className="ds-ex-items">
            <Button size="xs">Edit</Button>
            <Badge>Badge</Badge>
          </div>
          <Text variant="meta">Inside dense tables and list rows. Inline row actions only.</Text>
        </div>
        <div className="ds-sizes">
          <code>sm</code>
          <Text variant="caption">28 px</Text>
          <div className="ds-ex-items">
            <Button size="sm">Filter</Button>
            <input className="mn-input mn-input--sm" style={{ width: 120 }} placeholder="Search" aria-label="Search" />
          </div>
          <Text variant="meta">Toolbars, panel headers, filter chips. Default for the app chrome.</Text>
        </div>
        <div className="ds-sizes">
          <code>md</code>
          <Text variant="caption">32 px</Text>
          <div className="ds-ex-items">
            <Button variant="primary">Save</Button>
            <input className="mn-input" style={{ width: 140 }} placeholder="Patient name" aria-label="Patient name" />
          </div>
          <Text variant="meta">The default. Page headers, cards, drawers and most forms.</Text>
        </div>
        <div className="ds-sizes">
          <code>lg</code>
          <Text variant="caption">40 px</Text>
          <div className="ds-ex-items">
            <Button variant="primary" size="lg">Continue</Button>
            <input className="mn-input mn-input--lg" style={{ width: 150 }} placeholder="Email" aria-label="Email" />
          </div>
          <Text variant="meta">Sign-in, onboarding, modals with one task, and touch devices (applied automatically on coarse pointers).</Text>
        </div>
        <div className="ds-sizes">
          <code>xl</code>
          <Text variant="caption">48 px</Text>
          <div className="ds-ex-items">
            <Button variant="inverse" size="xl">Book a demo</Button>
          </div>
          <Text variant="meta">Marketing pages only.</Text>
        </div>
      </Example>

      <Sub>Icons and avatars follow their text</Sub>
      <div className="ds-grid-2">
        <Example col style={{ alignItems: 'flex-start' }}>
          <table className="ds-table">
            <thead>
              <tr><th>Context</th><th>Icon</th><th>Stroke</th></tr>
            </thead>
            <tbody>
              <tr><td>Caption, badge</td><td><code>12 px</code></td><td><code>2</code></td></tr>
              <tr><td>Button, input, nav</td><td><code>16 px</code></td><td><code>1.85</code></td></tr>
              <tr><td>Rail, empty-state chip</td><td><code>18–20 px</code></td><td><code>1.75</code></td></tr>
              <tr><td>Feature icon box</td><td><code>20 px in 36 px</code></td><td><code>1.75</code></td></tr>
            </tbody>
          </table>
        </Example>
        <Example col style={{ alignItems: 'flex-start' }}>
          <table className="ds-table">
            <thead>
              <tr><th>Context</th><th>Avatar</th><th>Example</th></tr>
            </thead>
            <tbody>
              <tr><td>Inline mention, table cell</td><td><code>sm 22</code></td><td><Avatar name="Lena Park" size="sm" tint="blue" /></td></tr>
              <tr><td>List row, comment</td><td><code>md 32</code></td><td><Avatar name="Daniel Reyes" tint="emerald" /></td></tr>
              <tr><td>Detail panel header</td><td><code>lg 40</code></td><td><Avatar name="Aisha Bello" size="lg" tint="salmon" /></td></tr>
              <tr><td>Patient banner, profile</td><td><code>xl 56</code></td><td><Avatar name="Tom Hughes" size="xl" tint="violet" /></td></tr>
            </tbody>
          </table>
        </Example>
      </div>
    </Section>
  );
}

function Actions() {
  return (
    <Section id="actions" title="Action hierarchy" lead="Button variants express priority. Read a footer right to left: the primary action sits on the right, the escape on the left.">
      <Example col>
        <div className="u-row u-wrap">
          <Button variant="link">Learn more</Button>
          <Pin p={4} />
          <span className="u-grow" />
          <Button variant="ghost">Cancel</Button>
          <Pin p={3} />
          <Button>Save draft</Button>
          <Pin p={2} />
          <Button variant="primary">Sign &amp; send</Button>
          <Pin p={1} />
        </div>
      </Example>
      <table className="ds-table">
        <thead>
          <tr><th>Variant</th><th>Priority</th><th>Use for</th></tr>
        </thead>
        <tbody>
          <tr><td><code>primary</code></td><td>P1</td><td>The one action that completes the task. Only one per view.</td></tr>
          <tr><td><code>ai</code></td><td>P1, AI</td><td>Replaces primary when the main action runs Copilot. Never both in one view.</td></tr>
          <tr><td><code>secondary</code></td><td>P2</td><td>Alternative actions and toolbar buttons.</td></tr>
          <tr><td><code>soft</code> / <code>tint</code></td><td>P2</td><td>Repeated actions inside cards and rows, where several secondaries would be heavy.</td></tr>
          <tr><td><code>ghost</code></td><td>P3</td><td>Cancel, dismiss, icon-only toolbar actions.</td></tr>
          <tr><td><code>link</code></td><td>P4</td><td>Navigation inside prose: "Learn more", "View all".</td></tr>
          <tr><td><code>danger</code></td><td>P1, destructive</td><td>Only as the confirm button of a destructive dialog. Elsewhere use <code>danger-ghost</code>.</td></tr>
        </tbody>
      </table>
    </Section>
  );
}

function Palette() {
  const values = useResolvedColors(SCALE_TOKENS);
  return (
    <Section id="palette" title="Palette" lead="Primitive scales. Components never reference these directly; they use the semantic tokens below, which switch between light and dark.">
      {SCALES.map((s) => (
        <div key={s.key}>
          <div className="ds-scale-name">
            {s.name}
            <span>{s.use}</span>
          </div>
          <div className="ds-scale">
            {s.steps.map((n) => {
              const t = `${s.key}-${n}`;
              const v = values[t] ?? '';
              return (
                <div key={n} style={{ background: `var(--${t})`, color: lum(v) > 0.55 ? '#111' : '#fff' }}>
                  <b>{n}</b>
                  {v}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </Section>
  );
}

function Semantic() {
  const values = useResolvedColors(SEMANTIC_TOKENS);
  return (
    <Section id="semantic" title="Semantic colour" lead="Toggle the theme to see each token resolve. Swatches read their live value from the page.">
      {SEMANTIC.map(([group, tokens]) => (
        <div key={group}>
          <div className="ds-scale-name">{group}</div>
          <div className="ds-tokens">
            {tokens.map((t) => (
              <div className="ds-token" key={t}>
                <i style={{ background: `var(--${t})` }} />
                <div>
                  <b>--{t}</b>
                  <span>{values[t] ?? ''}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </Section>
  );
}

function Typeface() {
  return (
    <Section
      id="type"
      title="Typeface"
      lead={
        <>
          <b>Funnel Sans</b> (SIL Open Font License) is the closest free match to Labil Grotesk: compact grotesque widths, open
          apertures and a calm rhythm in dense UI. <b>Geist Mono</b> sets codes, MRNs and keyboard hints.
        </>
      }
    >
      <Example col style={{ alignItems: 'flex-start', gap: 8 }}>
        <div className="ds-specimen">Aa Gg 128</div>
        <Text variant="meta">ABCDEFGHIJKLMNOPQRSTUVWXYZ · abcdefghijklmnopqrstuvwxyz · 0123456789 · ↗ → ✓</Text>
        <div className="u-row u-wrap" style={{ gap: 28 }}>
          <span>Regular 400</span>
          <span className="u-medium">Medium 500</span>
          <span className="u-strong">Semibold 600</span>
          <Text variant="code">Geist Mono 400</Text>
        </div>
      </Example>
      <Note>
        Fallback stack: Funnel Sans → Hanken Grotesk → system UI. Fonts load from Google Fonts inside{' '}
        <code className="mn-code">tokens.css</code>.
      </Note>
    </Section>
  );
}

function Spacing() {
  return (
    <Section
      id="spacing"
      title="Spacing"
      lead="A 4 px grid, even numbers only. Every padding, gap, margin, control height, icon box, radius and offset in ZapKart is even. The only odd value is the 1 px hairline used for borders and dividers, because a hairline is a stroke, not a space. Space shows relationships: 4–8 px inside a component, 12–16 px between related items, 24–32 px between sections."
    >
      <Example col>
        {SPACE.map(([t, px, use]) => (
          <div className="ds-space-row" key={t}>
            <span>--{t}</span>
            <span className="u-faint">{px}px</span>
            <div className="u-row u-gap-3">
              <i style={{ width: px * 3 }} />
              <Text variant="caption">{use}</Text>
            </div>
          </div>
        ))}
      </Example>
    </Section>
  );
}

function Radius() {
  return (
    <Section id="radius" title="Radius" lead="Radius grows with the size of the element. Nested corners use the outer radius minus the padding.">
      <Example>
        <div className="ds-boxes" style={{ width: '100%' }}>
          {RADII.map(([t, l]) => (
            <div className="ds-box" key={t} style={{ borderRadius: `var(--${t})` }}>
              --{t}
              <br />
              {l}
            </div>
          ))}
        </div>
      </Example>
    </Section>
  );
}

function Elevation() {
  return (
    <Section id="elevation" title="Elevation" lead="Surfaces sit flat with hairline borders. Shadow is used only for things that float above the page: menus, popovers, modals and toasts.">
      <Example sunk>
        <div className="ds-boxes" style={{ width: '100%' }}>
          {SHADOWS.map(([t, l]) => (
            <div className="ds-box" key={t} style={{ borderRadius: 'var(--r-lg)', borderColor: 'transparent', boxShadow: `var(--${t})` }}>
              --{t}
              <br />
              {l}
            </div>
          ))}
        </div>
      </Example>
    </Section>
  );
}

function Motion() {
  return (
    <Section
      id="motion"
      title="Motion"
      lead={
        <>
          Motion confirms an action; it never decorates. Use <code className="mn-code">--dur-fast</code> (120 ms) for hover and press,{' '}
          <code className="mn-code">--dur</code> (180 ms) for menus and toasts, and <code className="mn-code">--dur-slow</code> (280 ms)
          for drawers and modals, all with <code className="mn-code">--ease-out</code>. With reduced motion turned on, every duration
          drops to zero.
        </>
      }
    />
  );
}

function Icons() {
  return (
    <Section
      id="icons"
      title="Iconography"
      lead="Lucide icons (ISC licence) from lucide-react, outline style with a 1.85 stroke so they sit at the same weight as Funnel Sans medium. An icon must name a thing or an action; it never fills space."
    >
      <Example style={{ gap: 6 }}>
        {ICONS.map(([Icon, label]) => (
          <div key={label} className="u-col u-center" style={{ gap: 6, width: 88, padding: '10px 0' }}>
            <Icon className="mn-icon--lg" style={{ color: Icon === Sparkles ? 'var(--ai)' : 'var(--fg-secondary)' }} aria-hidden />
            <Text variant="caption">{label}</Text>
          </div>
        ))}
      </Example>
      <DoDont
        do={[
          'Pair an icon with a label, except in toolbars where a tooltip names it.',
          'Use the same icon for the same concept everywhere (the icon map above).',
          'Colour icons with the text colour of their priority.',
        ]}
        dont={['Put icons in front of every list item or heading.', 'Mix filled and outline icons.', <>Use <code>Sparkles</code> for anything that isn't AI.</>]}
      />
    </Section>
  );
}

function Avatars() {
  return (
    <Section
      id="avatars"
      title="Avatars"
      lead="People get illustrated portraits (DiceBear Notionists, MIT licence), generated from their name, so the same person always looks the same. Organisations get a square initials mark or their logo. A real photo always replaces the illustration when one is available."
    >
      <Example style={{ gap: 20 }}>
        <div className="u-col u-center" style={{ gap: 6 }}>
          <Avatar name="Maria Okafor" size="xl" tint="amber" />
          <Text variant="caption">Person</Text>
        </div>
        <div className="u-col u-center" style={{ gap: 6 }}>
          <Avatar name="Dr. Lena Park" size="xl" tint="cyan" />
          <Text variant="caption">Clinician</Text>
        </div>
        <div className="u-col u-center" style={{ gap: 6 }}>
          <Avatar name="Northside Health" kind="org" size="xl" tint="ink" />
          <Text variant="caption">Organisation</Text>
        </div>
        <div className="u-col u-center" style={{ gap: 6 }}>
          <Avatar name="Jordan Diaz" size="xl" tint="blue" initialsOnly />
          <Text variant="caption">Initials fallback</Text>
        </div>
        <div className="u-col u-center" style={{ gap: 6 }}>
          <Avatar name="Unknown person" size="xl" outline icon={UserRound} />
          <Text variant="caption">Unknown</Text>
        </div>
      </Example>
      <pre className="ds-code" style={{ borderRadius: 'var(--r-lg)' }}>
        <code>{AVATAR_CODE}</code>
      </pre>
    </Section>
  );
}

function Illustrations() {
  return (
    <Section
      id="illustration"
      title="Illustration"
      lead="Eight line-art spot illustrations share one stroke weight, one paper fill and a single accent each. They appear only in empty, success and error states, sitting on a soft blue-violet glow. They are never decoration in a populated screen."
    >
      <Example>
        <div className="mn-card-grid" style={{ width: '100%' }}>
          {illustrationNames.map((name) => (
            <figure key={name} className="u-col u-center u-m-0">
              <div className="mn-empty-art" style={{ margin: 0 }}>
                <Illustration name={name} />
              </div>
              <figcaption className="mn-t-meta">
                <span className="mn-code">{name}</span> {ILLOS[name]}
              </figcaption>
            </figure>
          ))}
        </div>
      </Example>
      <Note>
        Usage: <code className="mn-code">{'<EmptyState illustration="inbox" title="…" />'}</code>, or{' '}
        <code className="mn-code">{'<Illustration name="inbox" />'}</code> inside <code className="mn-code">.mn-empty-art</code>.
      </Note>
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                               */
/* ------------------------------------------------------------------ */

export default function Foundations() {
  return (
    <DocsShell side={SIDE}>
      <div className="ds-hero">
        <h1>Foundations</h1>
        <p>
          Nothing in ZapKart is styled by taste alone. Every piece of text and every control gets a <b>priority</b>, and the priority
          decides its size, weight and colour. Colour carries meaning, never decoration: blue means you can act, violet means AI made
          it, and status colours mean status.
        </p>
      </div>
      <Hierarchy />
      <TypeRoles />
      <ColorRoles />
      <Sizing />
      <Actions />
      <Palette />
      <Semantic />
      <Typeface />
      <Spacing />
      <Radius />
      <Elevation />
      <Motion />
      <Icons />
      <Avatars />
      <Illustrations />
      <footer className="ds-foot">
        <span>ZapKart Design System v1.0</span>
        <Link to="/components">Components</Link>
        <Link to="/clinical">Clinical components</Link>
        <Link to="/templates">Templates</Link>
      </footer>
    </DocsShell>
  );
}
