# ZapKart

Two projects in one folder.

| Folder | What it is |
|---|---|
| `Zapkart design` | The storefront and the admin dashboard (`src/admin`, opens at `/admin`) |
| `Zapkart design system` | The component library both were built from |

## Run it on a new computer

Install Node.js first (version 22.12 or newer). Then, in a terminal:

```
cd "Zapkart design"
npm install
npm run dev      # storefront: http://localhost:5173, admin dashboard: http://localhost:5173/admin
```

The design system runs on its own:

```
cd "Zapkart design system"
npm install
npm run dev
```
