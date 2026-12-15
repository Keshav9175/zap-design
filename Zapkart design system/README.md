# ZapKart — React design system

A design system for SaaS and EHR products, as typed React components. The interface is warm neutral. Blue marks actions, violet is reserved for AI, and a four-level priority hierarchy sets the size, weight and colour of every element.

This is the React edition of the HTML Mendora system (`C:\UI Projects\Mendora`). Both share the same stylesheet, so they look identical.

## Run it

```
npm install
npm run dev        # http://127.0.0.1:5173
```

Other scripts:

| Command | What it does |
|---|---|
| `npm run typecheck` | TypeScript check across the library, docs and templates |
| `npm run build` | Typecheck, then a static build in `dist/` (relative paths, works from any folder) |
| `npm run preview` | Serve the production build |

## Use it in an app

```tsx
// main.tsx
import '@/zapkart/styles';                // tokens + components, once
import { ZapKartProvider } from '@/zapkart';

createRoot(root).render(
  <ZapKartProvider>                       {/* theme (light / dark / system) + toasts */}
    <App />
  </ZapKartProvider>,
);
```

```tsx
import { Avatar, Badge, Button, useToast } from '@/zapkart';
import { Send, Sparkles } from 'lucide-react';

function OutreachActions() {
  const { toast } = useToast();
  return (
    <>
      <Button variant="primary" icon={Send} onClick={() => toast({ title: 'Outreach started' })}>Start outreach</Button>
      <Button variant="ai" icon={Sparkles}>Draft with AI</Button>
      <Badge tone="warning">Overdue</Badge>
      <Avatar name="Maria Okafor" />            {/* illustrated portrait, seeded by name */}
      <Avatar name="Northside Clinic" kind="org" /> {/* organisations: initials, never a face */}
    </>
  );
}
```

Icons come from `lucide-react` and are passed as components (`icon={Send}`). Portraits come from DiceBear Notionists and are bundled, so nothing loads from a CDN at runtime except the two Google Fonts.

## What's inside

| Path | Contents |
|---|---|
| `src/zapkart/styles` | `tokens.css` (light/dark through `light-dark()`, type, spacing, radius, shadows, sizes, priority roles) and `components.css` (every `mn-` class, `mn-t-` type roles, `u-` utilities) |
| `src/zapkart/core` | `ZapKartProvider`, `useTheme`, `useToast`, `Portal`, and hooks: controllable state, click-outside, Escape, focus trap, scroll lock |
| `src/zapkart/primitives` | Button, ButtonGroup, Text, IconBox, Avatar, AvatarStack, Illustration, Logo |
| `src/zapkart/forms` | Field, Input, Select, Combobox, Checkbox, Radio, Switch, Slider, date and time pickers, OTP, Rating, TagInput, Dropzone… |
| `src/zapkart/data` · `charts` | Tags, chips, cards, stats, lists, tables, trees, kanban; bar, column, donut and line charts |
| `src/zapkart/navigation` | Tabs, breadcrumb, pagination, stepper, the app shell, menus, command palette, tooltip, popover |
| `src/zapkart/feedback` · `overlays` | Alerts, banners, toasts, progress, skeletons, empty states; modal, drawer, bottom sheet |
| `src/zapkart/communication` · `ai` · `layout` | Chat, composer, comments, notifications, rich text, audio/video, transcript; ask bar, sequences, AI suggestions; accordion, plan cards, checklist, filter panel |
| `src/zapkart/clinical` | Patient banner, allergies, vitals, lab flags, medications, problems, timeline, SOAP note, insurance, schedule, orders, signature |
| `src/docs` | The documentation site. Each example's code panel is generated from its own JSX at build time (`vite-plugin-example-source.ts`) |
| `src/templates` | Nine working screens: dashboard, care gap worklist, patient chart, visit note, schedule, inbox, billing, settings, sign-in |
| `public/illustrations.svg` | Eight spot illustrations for empty, success and error states |
| `CONVENTIONS.md` | The rules every component follows |

## Rules in one screen

- **Priority first.** P1 is what the screen is about, P2 is what users scan for, P3 supports a decision, P4 is rarely needed. Use `<Text variant="…">` instead of raw sizes.
- **Three weights only:** 400, 500 and 600.
- **Even numbers only.** Type runs 12 · 14 · 16 · 18 · 22 · 28 · 36 · 48 with even line heights. Every padding, gap, margin, size, radius and offset is even. The only exception is the 1px hairline border.
- **Colour carries meaning.** Blue means action, link or selection. Violet means AI. Emerald, amber and orange-red mean status. Everything else is neutral.
- **Size follows density, not importance.** Controls are xs 24 (tables), sm 28 (toolbars), md 32 (default), lg 40 (forms, auth, touch) and xl 48 (marketing). Importance comes from the variant.
- **Assets earn their place.** People get illustrated portraits. Organisations and teams get initials or an icon. Illustrations appear only in empty and outcome states.

## Third-party assets

- Funnel Sans and Geist Mono: SIL Open Font License, via Google Fonts. Funnel Sans is the free stand-in for Labil Grotesk.
- Lucide icons (`lucide-react`): ISC licence.
- DiceBear Notionists (`@dicebear/notionists`): MIT code; the artwork carries its own licence (check the DiceBear site before commercial use).

All names, identifiers and clinical values in the examples are sample data.
