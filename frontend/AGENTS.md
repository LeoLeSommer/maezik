# Frontend Guidelines

This is a Next.js 16 web application (App Router, React 19, Tailwind CSS v4,
shadcn/ui). Run every command in this file from `frontend/`.

## Next.js and shadcn versions

Next.js and shadcn change quickly. Do not trust APIs from memory:

1. Read the installed `next` version in `package.json`.
2. Check the matching docs under `https://nextjs.org/docs` (App Router) and the
   installed shadcn output under `src/shared/components/ui/`.
3. For shadcn, read `https://ui.shadcn.com/docs` and the component source that
   is actually in the repo before using a new prop or anatomy.

## Commands

```bash
npm run dev          # start the dev server
npm run build        # production build
npm run lint         # ESLint
npx tsc --noEmit     # typecheck
npm test             # Jest
npm run test:watch   # Jest watch mode
npm run format       # rewrite files with Prettier
npm run format:check # verify formatting
```

Add shadcn components with the CLI; never hand-copy a vendor component:

```bash
npx shadcn@latest add <component>
```

Run `npm run lint`, `npx tsc --noEmit`, `npm run format:check`, `npm test`,
and `npm run build` before declaring a task done.

## Routing

- App Router files live in `src/app/` (`layout.tsx`, `page.tsx`, route
  folders). Keep routes thin (about 80 lines): they compose feature components
  and providers; no business logic or direct storage calls.
- The app is a single interactive screen. `src/app/page.tsx` renders the
  feature entry point; mark the interactive entry (`HomeGrid`, providers) with
  `"use client"`. Do not add `"use client"` to every file.
- `src/app/globals.css` is the only global stylesheet; import it in the root
  layout.

## Source structure

`src/` is split into explicit layers, enforced by `eslint-plugin-boundaries`:

```text
app      → features, shared, lib, i18n, constants
features → shared, lib, i18n, constants
shared   → lib, i18n, constants
lib      → i18n, constants
```

- `src/features/<domain>/` — product domains with `components/`, `hooks/`,
  `helpers/`, `services/`, `schema.ts`, `provider.tsx`, `queryKeys.ts` when
  needed. Features never import another feature. A domain may own
  self-contained subdomains: `src/features/home/widgets/` groups one folder per
  widget type.
- `src/shared/` — cross-feature UI, hooks, and providers, including the app
  shell, theme controls, shadcn vendor UI, and media URL hook. It never
  imports `features/`.
- `src/lib/` — domain-agnostic technical modules (`dom/`, `storage/`, …). It
  never imports `shared/` or `features/`.
- `src/i18n/` — i18next setup and locale files.
- `src/constants/` — shared constants.

## Home widgets

Widgets live under `src/features/home/widgets/`. The generic host files are
`types.ts` (aggregates per-widget data into `HomeWidget` / `WidgetMap`),
`definition.ts` (contracts `WidgetModel` / `WidgetDefinition`), `models.ts` (pure
registry), `definitions.ts` (UI registry and catalog), `homeWidget.ts` (map
operations), `WidgetRenderer.tsx`, `WidgetToolbar.tsx`, `UrlEditorField.tsx`,
and `DeleteWidgetDialog.tsx`.

Each type owns a folder:

```text
widgets/<type>/
  types.ts       # only this widget's data types
  model.ts       # sizes, defaultSize, toolbar width, createData, equals,
                 # normalize, validate, isFullBleed,
                 # focusOnCreate/autoOpenUrlEditor
  definition.ts  # model spread + Icon, Body, ToolbarActions, UrlEditor, Overlay
  <Type>Widget.tsx
  <Type>ToolbarActions.tsx / <Type>UrlEditor.tsx / <Type>ImageOverlay.tsx
  helpers.ts     # parsing, embed URLs, pickers for this type
  __tests__/
```

- Keep `models.ts` and every `model.ts` free of React and component imports.
  Jest runs in `node` without transforming ESM-only UI packages
  (`react-social-icons`), so storage and map tests must be able to import the
  pure registry. UI wiring belongs in `definitions.ts` and
  `widgets/<type>/definition.ts`.
- Generic files (`WidgetRenderer`, `WidgetToolbar`, `GridCard`, `HomeGrid`,
  `homeStorage`, `useHomeWidgets`) never branch on `widget.type`; add the
  behaviour to the type's model or definition instead.
- Adding a type: create the folder (types, model, definition, body), register it
  in `WIDGET_MODELS`, `WIDGET_DEFINITIONS`, and `WIDGET_MODEL_ORDER`, add
  `home.widgets.<type>.*` keys to both locales, and add model tests. The mapped
  registries turn a missing entry into a compile error.
- Widget-specific i18n keys use `home.widgets.<type>.*`; shared widget chrome
  uses `home.widgets.common.*`. Crop-editor keys shared with the profile avatar
  stay under `home.image.*`.

## shadcn/ui

- `components.json` owns the shadcn configuration. Generated components live
  under `src/shared/components/ui/`; that path is exempt from the filename and
  `react/no-multi-comp` rules.
- Import vendor components with their kebab-case module paths, for example
  `@/shared/components/ui/button`.
- Use the generated `cn` helper from `cn`; do not reimplement class merging.
- Use `lucide-react` for icons. Brand icons such as YouTube are not in Lucide;
  use a suitable abstract icon (for example `SquarePlay`) or an inline SVG.
- Prefer shadcn `Button`, `Sheet`, `Dialog`, `AlertDialog`, `Popover`,
  `Input`, `Textarea`, `ToggleGroup`, `Card`, `Alert`, `Skeleton`, and
  `Separator` for overlays, forms, and actions. Keep the widget grid, crop
  editors, and drag overlay in custom DOM because they need absolute
  positioning and pointer gestures.
- Do not use HeroUI or `@heroui/*`. Do not use shadcn Pro registries; only the
  free components generated into this repo.

## Styling and theme

- Tailwind v4 with CSS variables. Tokens live in `src/app/globals.css` under
  `:root` and `.dark`, with the Tailwind bridge in `@theme inline`.
- Themes are data: `THEMES` in `src/shared/helpers/themeTokens.ts` (id, mode,
  `labelKey`/`taglineKey`, neutrals, `ambience`, and either
  `tint: { defaultTintId }` or a fixed `primary`). A theme that declares `tint`
  gets the "dominant color" selector, the others have a fixed palette.
  `data-theme` and `data-tint` on `<html>` select the palette.
- Tints: `data-tint="sage|ocean|plum|terracotta|amber|rose"` on `<html>`
  overrides `--primary`, `--primary-foreground`, `--ring`, `--secondary`,
  `--secondary-foreground`, `--accent`, `--accent-foreground`, `--surface`,
  and `--surface-foreground`. A tintable theme reuses `LIGHT_NEUTRALS` or
  `DARK_NEUTRALS`, so it needs **no** `:root[data-theme="…"]` token block —
  such a block would override the tint blocks. Fixed themes do get one.
- Mode is handled by `next-themes` (`.dark` on `<html>`, key `moazik.theme`);
  `moazik.theme-id` stores the theme and `moazik.tints` the per-theme tint
  map. `ThemeProvider` owns that state and `useTheme()` exposes `themeId`,
  `theme`, `mode`, `tintId`, `tints`, `colors`, `setThemeId`, and `setTint`.
- Ambiences (textures, floating stickers, previews) are data too:
  `AMBIENCES` in `src/shared/helpers/ambience.ts` maps every `AmbienceId` to
  its backdrop layers, stickers, preview-card texture/frame, and
  preview/profile decorations.
  `ThemeBackdrop`, `ThemeSymbols`, `ThemeCard`, and `ProfileCard` read that
  registry and never branch on a theme id. Adding a theme means a `THEMES`
  entry, an `AMBIENCES` entry, `theme.*` keys in both locales, and its CSS
  layers — the settings panel picks it up automatically.
- Shared texture assets are exposed as `--texture-cracks` and
  `--texture-cracks-fine` on `:root`, so any ambience can reuse them.
- Theme tokens are generated from `resolveThemeColors` in
  `src/shared/helpers/themeTokens.ts`. Never edit the tint blocks in
  `globals.css` by hand without running `themeCss.test.ts`; it verifies the
  CSS and TypeScript stay in sync.
- Use semantic utilities (`bg-background`, `bg-card`, `bg-surface`,
  `text-foreground`, `text-muted-foreground`, `border-border`, `bg-primary`,
  `text-primary-foreground`, `bg-destructive`, `ring-ring`). Do not hard-code
  brand colors in components.
- Use `size-*` utilities and `lucide-react` icons. Avoid `next/image` for user
  media (blob/IndexedDB/remote favicons); use `<img>` with `alt`.
- Cards keep `rounded-3xl`; do not change the theme radius to fake it.

## Media persistence

- Picked images and videos go through `src/lib/storage/mediaStore.ts`
  (IndexedDB, `idb:<uuid>` references). Resolve them with `useMediaUrl`; it
  creates and revokes blob URLs.
- Do not store large media in localStorage. The home grid, widgets, profile,
  mode, and tints keep their existing localStorage keys.
- Hydrate localStorage/IndexedDB after mount. Never save defaults before the
  first hydration pass.

## Drag and drop

- `useGridDrag` is Pointer Events based: 220 ms long press, pointer capture,
  `touch-action: none` on cards while editing, rAF-throttled overlay and target
  cell, commit on `pointerup`, cancel on `pointercancel`.
- `useGridDrag` ignores pointerdown on form controls and links, and any
  pointerdown whose DOM target is outside the card (portaled dialogs and
  overlays). A clickable widget body that must still be draggable (for example
  the image widget) opts in with `data-grid-drag` on its interactive element.
- `useGridAutoScroll` runs a rAF loop at the viewport edges. The pure layout
  math stays in `helpers/gridLayout.ts`.
- Do not add a drag-and-drop dependency without asking first.

## Testing

- Jest with `next/jest`, `testEnvironment: "node"`, colocated `__tests__/`
  folders under `src/lib`, `src/features`, `src/shared`, and `src/i18n`.
  Never under `src/app`. Shared harness code lives in `frontend/test/`.
- Widget tests live in `src/features/home/widgets/<type>/__tests__/`, with the
  model registry tests in `src/features/home/widgets/__tests__/`. They must not
  import `widgets/definitions.ts`; test the pure models instead.
- Test files use `*.test.ts` / `*.test.tsx`; test text is English.
- Test pure helpers, schemas, and storage boundaries. Component tests are
  exceptional; no snapshots, style assertions, or localized-text assertions.
- Mock at the edges (`@/lib/dom/*`, storage). Never mock the unit under test.
- `themeCss.test.ts` is the guard between generated tint CSS and
  `resolveThemeColors`; keep it passing when changing the palette.

## Internationalization

- Translations live in `src/i18n/locales/{en,fr}.json`; English is the default
  and French is selected from the browser language. i18next starts in `en` for
  SSR stability, then `Providers` switches to the detected language after
  mount.
- Code, identifiers, comments, docs, and commit messages are English only.
  French belongs in locale files.

## Rules

- No Expo, React Native, NativeWind, gluestack, or HeroUI imports.
- Do not hand-edit generated artifacts (`.next/`, lockfiles). shadcn files may
  be adjusted for local needs, but prefer tokens and `className` over forking.
- Keep the minimum diff; no opportunistic refactors or formatting sweeps.
