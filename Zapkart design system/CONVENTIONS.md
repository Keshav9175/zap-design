# ZapKart React — component conventions

These rules apply to every component and docs section in this project. The CSS in
`src/zapkart/styles/components.css` is the single styling layer: React components wrap
the existing `mn-*` classes with typed props. The original HTML system lives in
`C:\UI Projects\Mendora` (`components.html`, `clinical.html`, `foundations.html`, `templates/*.html`,
`js/mendora.js`) and is the reference for markup and behaviour.

## Design rules (non-negotiable)

- **Priority sets type.** P1 = what the screen is about, P2 = what people scan for,
  P3 = supports a decision, P4 = rarely needed. Use `<Text variant="…">` or the existing
  component classes; never hand-set font sizes, weights or colours inline.
- **Three weights only:** 400, 500, 600.
- **Even numbers only.** Any inline style or new CSS uses even px values for size, gap,
  padding, margin, radius, offset, font-size and line-height. Only 1px hairlines are odd.
  Type scale 12 · 14 · 16 · 18 · 22 · 28 · 36 · 48. No `clamp()` or `vw` font sizes.
- **Colour carries meaning.** Blue = action, link, selection. Violet (`ai`) = AI only.
  Emerald / amber / orange-red = status only. Tag hues appear only as small swatches.
  Everything else is neutral. Default a tone prop to neutral.
- **Control sizes:** xs 24 · sm 28 · md 32 (default) · lg 40 · xl 48.
- **Assets earn their place.** People: `<Avatar name="Full Name" />` (illustrated portrait).
  Organisations and teams: `<Avatar kind="org" | "team" />` (initials or icon), never a face.
  Icons only when they name something. Illustrations (`<Illustration>` / `<EmptyState>`)
  only in empty, success and error states.
- Sample data only: invented names, MRNs and values.

## Hierarchy (calibrated against Amplemarket's product UI)

Priority is carried by colour and weight first, size second. `src/zapkart/styles/hierarchy.css` applies it.

| Level | Use | Colour | Weight | Size |
|---|---|---|---|---|
| P1 | names, titles, values | `--fg` | 500 (rows) · 600 (headings) | 14 rows · 16 sections · 22 page |
| P2 | body, labels, controls | `--fg` | 400 · 500 for labels | 14 |
| P3 | meta, supporting facts | `--fg-secondary` | 400 | 14 (same size as P2, quieter colour) |
| P4 | captions, timestamps, table headers | `--fg-tertiary` | 400–500 | 12 |

Two-line entity rows are 56px tall with faint (`--border-subtle`) dividers. Signal tags are white chips
with a hairline, a 10px square swatch and regular-weight text. Hue appears only in swatches and status.

## Code rules

- TypeScript strict, React 19 function components. Export props interfaces.
- Import from local files inside the library (`../core/utils`, `../primitives/Button`),
  never from `@/zapkart` inside `src/zapkart` (avoids cycles). Docs and templates import
  from `@/zapkart`.
- Class names via `cx()` from `core/utils`. Extend native props (`HTMLAttributes`, etc.)
  and spread `...rest` onto the root; accept `className`.
- Icons: `lucide-react` components, passed as `icon={Plus}` (type `IconType`). Decorative
  icons get `aria-hidden`.
- Controlled + uncontrolled support for stateful controls: `value` / `defaultValue` /
  `onChange` via `useControllable`.
- Popups: use `useClickOutside`, `useEscape`; overlays use `Portal`, `useFocusTrap`,
  `useScrollLock`. Menus/listboxes support arrow keys and Enter.
- State classes follow the CSS: `is-open`, `is-active`, `is-selected`, `is-on`, `is-done`.
- Accessibility: real buttons for actions, labels tied to inputs (`useId`), ARIA roles for
  tabs, listbox, menu, dialog, switch, slider, progressbar.
- Don't edit `tokens.css` / `components.css`. If a component truly needs new CSS, put it in
  `src/zapkart/<group>/<group>.css`, import it from that group's `index.ts`, and keep it even.
- `npx tsc -b` must pass with zero errors (noUnusedLocals is on).

## Already built (reuse, don't duplicate)

- `core`: `cx`, `useControllable`, `useClickOutside`, `useEscape`, `useScrollLock`,
  `useFocusTrap`, `initials`, `asset`, `Portal`, `ZapKartProvider`, `useTheme`, `useToast`,
  types `IconType`, `Size`, `Tone`, `Hue`.
- `primitives`: `Button` (variant, size, icon, iconEnd, iconOnly, pill, block, loading,
  shortcut), `ButtonLink` (same look for navigation: `as={Link} to=…` or `href`), `ButtonGroup`, `CloseButton`, `Text` (variant = role), `IconBox` (icon, tone,
  size), `Avatar` (name, kind, size xs–2xl, tint, initialsOnly, src, icon, outline, status),
  `AvatarStack` (names, size, max), `AvatarCombo` (org, person), `Illustration` (name),
  `Logo`.
- `data`: `Badge` (tone, icon, size, round).
- `navigation`: `Tabs` (items: {value,label,icon,count,step,done,content}, value,
  defaultValue, onChange, variant).
- `feedback`: `Toast` (static display), `EmptyState` (title, text, illustration, actions,
  code), `Spinner` (size).
- `overlays`: `Modal`, `Drawer`, `Sheet`.

**Now that all groups are built, the barrels are the source of truth:** read
`src/zapkart/<group>/index.ts` and the component files for exact props. Highlights:
`AppShell`, `Rail*`, `SideNav*`, `NavGroup`, `NavItem`, `Main`, `Topbar`, `Toolbar`, `Subbar`,
`Spacer`, `Content`, `Page`, `PageHeader`, `SectionTitle`, `Split`, `PanelHead`, `PanelSection`,
`BulkBar`, `Dropdown`, `Menu*`, `MenuSelect`, `SplitButton`, `CommandPalette`, `Tooltip`,
`Popover` (navigation); `Card*`, `Stat`, `StatRow`, `Delta`, `Sparkline`, `List`, `ListItem`,
`ListGroup`, `Table`, `Tag`, `Chip`, `Pills`, `Person`, `DescriptionList`, `MetaRow` (data);
`BarList`, `ColumnChart`, `Donut`, `LineChart`, `Legend` (charts); `Field`, `Input`,
`SearchInput`, `PasswordInput`, `Select`, `Combobox`, `Checkbox`, `RadioGroup`, `Switch`,
`SegmentedControl`, `DatePicker`, `TimeSlots`, `FormGrid`, `Fieldset` (forms); `Alert`,
`Banner`, `Progress`, `Ring`, `Skeleton` (feedback); `AskBar`, `Sequence`, `SequenceStep`,
`AISuggestion` (ai); `Chat`, `Message`, `Composer`, `Comment*`, `Transcript*` (communication);
`Accordion`, `Checklist`, `FilterPanel`, `PlanCard` (layout); `PatientBanner`, `AllergyChip`,
`Vitals`, `VitalTile`, `LabFlag`, `RangeBar`, `LabValue`, `Medication`, `Problem`,
`OrderItem`, `Timeline`, `Acuity`, `QueueStatus`, `SoapNote`, `NoteSection`, `NoteText`,
`InsuranceCard`, `Appointment`, `Schedule`, `PainScale`, `SignaturePad` (clinical).
Note: `<Dot />` defaults to neutral — pass `tone="primary"` for unread/new markers.

## Templates

Each template is a full-screen page in `src/templates/<Name>.tsx` (default export), routed
at `#/templates/<id>`. Use `<ProductRail active="…" />` from `src/templates/_shared` inside an
`<AppShell>`. Link between templates with react-router `Link` to `/templates/<id>` (pass
`as={Link}` to nav components). Build screens from library components; fall back to raw
`mn-*` markup only where no component exists. Interactions from the HTML version (list
selection, tabs, drawers, modals, toasts, validation) must work.

## Docs sections

Each group has one file in `src/docs/sections/<group>.tsx` that default-exports a
`DocGroup` (`{ title, sections: [{ id, title, lead, Render }] }`) — see `actions.tsx` and
`overlays.tsx` for the pattern. Inside `Render`, wrap each preview in
`<Example>` (props: `col`, `sunk`, `flush`, `style`) and use `<Label>`, `<Sub>`, `<Note>`,
`<DoDont>` from `../components/Example`.

The code panel is generated at build time from the JSX between `<Example>` and
`</Example>`. For stateful demos, write a top-level `function SomethingDemo() {…}` (closing
brace in column 0) and render `<Example><SomethingDemo /></Example>` — the panel then shows
that function's source. Section ids must be unique across the page. Write leads as plain
guidance (when to use it, what to avoid), not marketing.
