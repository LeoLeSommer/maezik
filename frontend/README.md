# Moazik — mobile app

Expo / React Native frontend. Expo Router (file-based routing), NativeWind v5 +
gluestack-ui v5 for styling, i18next for translations.

## Requirements

- Node.js 22.13 or newer
- Expo SDK 57 (see `package.json`)

## Get started

```bash
npm install
npx expo start
```

From the Expo output you can open the app on an iOS simulator, Android emulator,
a development build, or Expo Go.

## Commands

```bash
npx expo start       # start the dev server
npx expo lint        # lint
npx tsc --noEmit     # typecheck
npx expo-doctor      # diagnose dependency and config issues
npx expo install <package>  # add SDK-compatible dependencies
npm test             # Jest unit tests
npm run test:watch   # Jest watch mode
npm run test:coverage  # coverage report (no threshold)
npm run format       # rewrite files with Prettier
npm run format:check  # verify formatting
```

Use `npx expo install` rather than `npm install` when adding libraries, so
versions match the SDK.

## Project structure

`src/` is split into explicit layers:

- `src/app/` — Expo Router routes and layouts only.
- `src/features/` — product domains, each with `components/`, `hooks/`,
  `helpers/`, `services/`, and optional schema/provider files.
- `src/shared/` — cross-feature UI and hooks. It owns the app shell and the
  pastel backdrop.
- `src/lib/` — domain-agnostic technical modules.
- `src/i18n/` — i18next setup and locale files.
- `src/constants/` — palette, spacing, and shared constants.

Layer dependencies are enforced by `eslint-plugin-boundaries`:

```text
app      → features, shared, lib, i18n, constants
features → shared, lib, i18n, constants
shared   → lib, i18n, constants
lib      → i18n, constants
```

No feature imports another feature, and no lower layer imports a higher one.

## Styling

NativeWind v5 (Tailwind CSS v4) + gluestack-ui v5. Design tokens live in
`src/global.css` as RGB triplets and are mapped to utilities in
`@theme inline`. Hex values for JS-only needs live in `src/constants/theme.ts`.
The gluestack vendor components live under `src/shared/components/ui/`.

## Tests

Jest covers deterministic frontend logic: helpers, schemas, services, and
targeted hooks. Tests live in colocated `__tests__/` folders under `src/`; the
shared harness is in `test/`. Component tests are exceptional: no snapshots, no
style or localized-text assertions.

HTTP contracts belong to Hurl and device journeys to Maestro once those suites
exist; Jest does not replace them.

## Internationalization

Translations live in `src/i18n/locales/{en,fr}.json`. English is the default;
French is selected from the device language. Code, identifiers, comments, and
docs are written in English only — French belongs exclusively in the locale
files.
