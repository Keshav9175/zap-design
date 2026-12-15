# Component parity with KIKI UI

Goal: ZapKart covers every component KIKI UI covers, with at least as many variants each.
Templates stay as they are (no new templates). Reference: https://kikiui.vercel.app

Status: **✓ done** · **◐ partial** · **✗ missing**

## Done
| Area | ZapKart pages |
|---|---|
| Tables | Tables, Table styles (5 styles × 3 densities), Table features, Table states, Data table |
| Buttons | Buttons, Button groups, Button patterns (dropdown, copy, badge, toggle, hold-to-confirm, progress, FAB) |
| Forms | Specialised inputs (currency, phone, URL, email, time zone, language), Floating labels, Validation summary, Form wizard |
| Navigation | Mobile navigation (bar, floating), Switchers (workspace, account, project) |
| Layout | Split pane (horizontal, vertical, keyboard) |
| Overlays | Hover card, Product tour |
| Feedback | Page loaders (inline, overlay, branded determinate), Error pages (404, 403, 500, offline, maintenance) |
| Charts | Funnel, Heatmap |
| Developer tools | Status & uptime, JSON viewer, Log viewer, Code blocks, API keys & secrets, Permission matrix, Feature flags |
| Billing & growth | Usage meters, Trial banner, Card input, Billing cycle, Testimonials, Logo marquee, FAQ, Cookie consent |

## Next
| KIKI page | Status | Missing variants |
|---|---|---|
| Markdown & code editors | ✗ | markdown editor, code editor |
| Emoji picker, mention input | ✗ | picker, reactions, @mentions |
| Colour picker | ◐ | colour field, full picker |
| Barcode | ✗ | barcode / QR |
| Tabs | ◐ | closable, overflow scroll, full width |
| Breadcrumbs | ◐ | collapsed middle, truncation |
| Mega menu, menubar | ✗ | mega menu, app menubar |
| Modal | ◐ | nested overlays, dialog with stepper |
| Responsive table | ✗ | card transformation, pinned column |
| Spreadsheet | ✗ | editable grid |
| Card gallery | ◐ | analytics, product, profile, integration cards |
| Image & media | ✗ | gallery, viewer, carousel, video player |
| Charts | ◐ | area / stacked, pie, scatter, radial, combo |
| Calendar | ◐ | week, month, agenda views |
| Billing | ◐ | invoices, payment methods, checkout summary, coupon |
| JSON diff, search results, maps | ✗ | diff viewer, highlighted results, location picker |
| Motion & effects | ✗ | text reveal, count-up, spotlight card |

Not ported on purpose: KIKI logo loaders/animations, glass and confetti (brand-specific).
