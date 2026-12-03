This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

Run every command in this file from `frontend/` unless stated otherwise.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server
npx expo lint               # lint
npx tsc --noEmit            # typecheck
npm run format              # rewrite files with Prettier
npm run format:check        # verify formatting without writing
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run lint, typecheck, and `npm run format:check` before declaring any task done.
Prettier owns formatting and import order: quotes, wrapping, and import group
order come from `.prettierrc.json`. Do not hand-format or reorder imports
manually.

## Unit tests (Jest)

Jest owns frontend logic and side-effect boundaries. It must not duplicate Hurl
(HTTP contracts) or Maestro (device journeys).

```bash
npm test              # single run
npm run test:watch    # watch mode
npm run test:coverage # diagnostic coverage, no threshold
```

From the repository root, `npm run test:frontend` runs the suite once; use
`cd frontend && npm run test:watch` for watch mode.

- **Placement:** colocated `__tests__/` folders under `src/lib`, `src/features`,
  `src/shared`, and `src/i18n`. Never under `src/app`. Shared harness code lives
  in `frontend/test/`.
- **Naming:** `*.test.ts` / `*.test.tsx`, test text in English. Maestro flows
  stay French.
- **Required:** every new helper, service, and schema.
- **Targeted:** hooks with timers, async coordination, or real branching.
  Pass-through query wrappers are not tested.
- **Exceptional:** component tests. No snapshots; do not assert styles or
  localized screen text.
- **Mocking:** mock at the edges (`@/lib/api/*`, storage, Expo, router). Never
  mock the unit under test or Zod/React Query/i18n internals.
- **Coverage:** diagnostic only. `collectCoverageFrom` is limited to pure
  modules; there is no coverage gate.
- **Boundary:** HTTP contracts belong to Hurl, device journeys to Maestro when
  those suites exist.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file
  there is a screen, `_layout.tsx` files define navigators. Keep non-route code
  (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Source structure

`src/` is split into explicit layers, enforced by `eslint-plugin-boundaries`:

```text
app      → features, shared, lib, i18n, constants
features → shared, lib, i18n, constants
shared   → lib, i18n, constants
lib      → i18n, constants
```

- `src/app/` — routes and layouts only. No direct API calls; extract business
  logic into feature hooks and large sections into feature components. Aim for
  roughly 80 lines per route file, excluding thin JSX-heavy screens. App layouts
  may call feature hooks: they are the composition root.
- `src/features/<domain>/` — allowed subfolders and files, created only when
  needed: `components/`, `hooks/`, `services/`, `helpers/`, `schema.ts`,
  `provider.tsx`, `queryKeys.ts`. Do not create empty folders, `types.ts` or
  `utils.ts` catch-alls, or feature barrels. Features never import another
  feature.
- `src/shared/` — the same subfolders for cross-feature UI, hooks, and services.
  It owns the app shell and the pastel backdrop. It never imports `features/`.
- `src/lib/` — domain-agnostic technical modules (`api/`, `storage/`,
  `formatDate`, `pickRandomItem`, …). It never imports `shared/` or `features/`.
- `src/i18n/` — i18next setup and locale files.
- `src/constants/` — palette, spacing, and other shared constants.

## Naming and exports

- Public component files: PascalCase; non-component files: camelCase. App
  routes keep Expo Router conventions (`index.tsx`, `[id].tsx`, `_layout.tsx`).
  Gluestack UI under `src/shared/components/ui/**` and `*.types.ts` are exempt.
- Platform files: `Component.web.tsx` and `Component.types.ts`.
- One public component per file (`react/no-multi-comp`), default export, and an
  exported `XxxProps` type when props exist. Use `XxxHandle` for imperative
  handles. Gluestack vendor files keep their named exports.
- Hook files (`hooks/useXxx.ts`) default-export exactly one hook:
  `export default function useXxx(...)`. Import it with
  `import useXxx from "./useXxx"`. Helpers, services, and schemas use named
  exports. Component files that also expose hooks keep those hooks as named
  exports.
- Destructure hooks that return an object or array at the call site; never chain
  member access such as `useSession().setAccount`. Assign single-value hooks
  directly (`const value = useValue()`).

## Schemas

- A schema used only by the form that calls `useForm` stays at module scope in
  that form file.
- A schema shared by several files in a feature lives in
  `features/<domain>/schema.ts`.
- No runtime API contract schemas.

## Styling

- NativeWind v5 (Tailwind CSS v4) + gluestack-ui v5. Style with `className`
  utilities; keep raw styles for JS-only needs (StatusBar, animated values,
  absolute backdrops).
- Design tokens live in `src/global.css` as RGB triplets and are mapped to
  utilities in `@theme inline`. Hex values for JS-only needs live in
  `src/constants/theme.ts`.
- Gluestack vendor components live under `src/shared/components/ui/` and are
  exempt from the component naming and multi-component rules.
- Prefer recommended Expo modules over third-party libraries, and check your
  available skills before adding dependencies. Docs:
  https://docs.expo.dev/versions/latest/index.md

## Internationalization

Translations live in `src/i18n/locales/{en,fr}.json` and are wired up in
`src/i18n/index.ts` (i18next + `expo-localization`). English is the default;
French is selected from the device language. Code, identifiers, comments and
docs are written in English only — French belongs exclusively in the locale
files.

## Rules

- If `ios/` and `android/` directories do not exist, they are generated
  (Continuous Native Generation). Never create or edit them by hand — configure
  native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with
  native code, the app needs a development build: `npx expo run:ios|android`
  locally, or `eas build --profile development`.
- EAS is not configured yet. When it is, add the build profiles to `eas.json`
  and document the variant matrix here.

## E2E tests

No Maestro harness exists yet. When the first device journey appears:

- Add the suite under `tests/mobile/maestro/` with reusable subflows in
  `tests/mobile/maestro/subflows/`.
- Write top-level flows as short French scenarios and assert visible labels with
  `assertVisible`; do not use coordinates.
- Run one flow with `npm run test:mobile:android -- --flow <name>` (or
  `test:mobile:ios`) from the repository root.
- Do not run every flow at once unless really necessary.
