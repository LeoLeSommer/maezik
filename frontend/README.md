# Moazik — web app

Next.js 16 (App Router), React 19, Tailwind CSS v4, and shadcn/ui. The app is a
single interactive screen: a customizable grid of widgets with drag and drop,
light/dark themes, and one tint per mode.

## Requirements

- Node.js 22.13 or newer

## Get started

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Commands

```bash
npm run dev          # start the dev server
npm run build        # production build
npm run start        # serve the production build
npm run lint         # ESLint
npx tsc --noEmit     # typecheck
npm test             # Jest
npm run test:watch   # Jest watch mode
npm run format       # rewrite files with Prettier
npm run format:check # verify formatting
```

Add a shadcn component with `npx shadcn@latest add <component>`. Components are
copied into `src/shared/components/ui/`; they are not a runtime package.

## Project structure

- `src/app/` — App Router layout, page, and `globals.css`.
- `src/features/` — product domains (`home/`) with components, hooks, and
  helpers.
- `src/shared/` — cross-feature UI, providers, hooks, and shadcn components.
- `src/lib/` — domain-agnostic modules (`dom/`, `storage/`).
- `src/i18n/` — i18next setup and locales (`en`, `fr`).
- `src/constants/` — shared constants.

Layer dependencies are enforced by `eslint-plugin-boundaries`:

```text
app      → features, shared, lib, i18n, constants
features → shared, lib, i18n, constants
shared   → lib, i18n, constants
lib      → i18n, constants
```

## Theme

Light/dark mode is handled by `next-themes` (`.dark` on `<html>`). The six
tints are a small CSS layer selected with `data-tint` on `<html>`; each mode
stores its own tint. Theme tokens live in `src/app/globals.css` and are
generated from `src/shared/helpers/themeTokens.ts`. `themeCss.test.ts` keeps the
CSS and TypeScript in sync.

## Media

Picked images and videos are stored in IndexedDB and referenced as
`idb:<uuid>`; `useMediaUrl` resolves them to blob URLs. Widgets, profile, mode,
and tints stay in localStorage under the existing `moazik.*` keys.

## Tests

Jest covers deterministic logic: grid layout, storage, theme tokens, pickers,
and i18n. Tests are colocated in `__tests__/` folders under `src/lib`,
`src/features`, `src/shared`, and `src/i18n`; shared harness code lives in
`test/`. Component tests are exceptional.

## Validation

```bash
npm run lint
npx tsc --noEmit
npm run format:check
npm test
npm run build
```
