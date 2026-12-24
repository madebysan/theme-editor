---
name: theme-editor
description: Add, upgrade, apply, or remove a reusable floating Theme Editor in React projects using Tailwind CSS v4 and semantic CSS variables. Use when the user asks to inject or invoke the Theme Editor, visually explore colors, typography, surfaces, shape, states, elevation, or motion, export theme tokens, apply an exported theme, or sync an older project installation with the canonical editor. Do not use for general UI redesigns that do not involve the Theme Editor.
---

# Theme Editor

Install a desktop-first, development-only theme inspector into an existing React application. Keep the editor runtime generic and adapt it to the host through a token registry and one configuration file.

## Capabilities

- Color-direction swatches with a clear selected state, readable on light and dark hosts
- Generated color families spanning vivid, muted, deep, soft, and earthy profiles
- Coordinated accent families covering base, page text, foreground, container, and hover shades
- Appearance-aware full-theme generation that preserves the host's light or dark mode
- Shared categorized font catalog with at least 30 Google Fonts plus arbitrary typed Google Font names
- Host-defined typography roles, compatible font sets, and optional optical-size controls
- Surface editing with contrast diagnostics measured as rendered, including `oklch()`, `color-mix()`, and translucent tokens
- Shape, density, border, state, elevation, and motion controls, with one-line sliders that take typed values and previews for states, elevation, and motion
- Full-theme generation, category shuffles, undo/redo, reset, and original-theme comparison
- Local checkpoint, CSS/JSON export, JSON import, and configurable Credits link
- Capability-driven collapsible sections: hide categories the host does not register
- Self-contained inspector chrome: one private stylesheet, identical on light and dark hosts and unaffected by the tokens being edited
- Development-only rendering and localStorage persistence

## Source layout

Copy the bundled files while preserving their relative folders:

```text
assets/
├── components/theme-editor/
├── hooks/useTheme.ts
└── lib/
    ├── theme-apply.ts
    ├── theme-config.ts
    ├── theme-defaults.ts
    ├── theme-presets.ts
    ├── theme-randomizer.ts
    └── theme-storage.ts
```

For Next.js App Router, copy into the project root. For Vite, copy into `src/`. Do not flatten the asset tree.

`components/theme-editor/` includes `theme-editor-chrome.css`, which `ThemeDrawer.tsx` imports. It styles the whole inspector with private `--te-*` values. The inspector uses no host token and no Tailwind utility, so it needs no `@source` entry and no theme mapping of its own.

## Choose the operation

- **Inject or add:** install the runtime and generate the host adapter.
- **Upgrade or sync:** compare the existing installation with these assets, replace shared runtime files, and preserve/regenerate host configuration.
- **Apply:** write exported token values into the host CSS and font setup.
- **Remove:** remove only the editor runtime and wiring after checking imports.

## Inject or upgrade

### 1. Inspect the host

Read the project guidance, `DESIGN.md`, `package.json`, main CSS file, root layout/app, and existing shared controls. Check Git status and preserve unrelated changes.

Confirm:

- React application
- Tailwind CSS v4
- semantic CSS variables that components actually consume
- Next.js or Vite root paths
- `lucide-react` availability
- existing Theme Editor files or imports

Before enabling controls, produce a host capability audit that maps every proposed token to at least one visible consumer. Include stylesheet variables, Tailwind aliases, inline JSX/TSX styles, Canvas rendering, and mode selectors. Classify gaps as wired, derived, hard-coded, or inactive. Do not expose a control until its representative consumer visibly responds.

If the project uses Tailwind v3 or direct hardcoded colors, explain the gap before restructuring anything beyond the requested editor scope.

### 2. Audit runtime tokens

Read `references/css-patterns.md` when the CSS structure is not obvious. Use `rg` to connect utilities and CSS variables to real components. Search stylesheets, JSX/TSX inline `fontFamily` declarations, and Canvas `ctx.font` strings. Separate:

- values declared directly inside `@theme {}`
- dynamic mappings in `@theme inline {}`
- source values in `:root` and `.dark`
- project-specific variables used outside Tailwind utilities
- hard-coded font stacks in component or Canvas styles that would bypass registered font tokens
- fixed accent-family shades, rgba values, and category/status colors that would not follow the primary accent
- hard-coded radii, heights, and density values that would bypass registered shape tokens

Runtime editing requires utilities to resolve through CSS variables. Prefer:

```css
@theme inline {
  --color-primary: var(--primary);
}

:root {
  --primary: #6366f1;
}
```

Do not broadly rewrite the design system. Convert only tokens required for the editor and preserve intentional aliases.

### 3. Copy the shared runtime

Copy `assets/components/theme-editor/`, `assets/hooks/useTheme.ts`, and `assets/lib/` into the matching host paths. On upgrade, diff before replacing and preserve host changes that belong in configuration rather than shared runtime.

Never restyle the inspector from host CSS. Older installations styled it from the host: rules under `#theme-editor-panel`, `.theme-state-preview` and `.theme-motion-preview` classes, a `theme-editor-motion-preview` keyframe, or a host-written `theme-editor.css`. On upgrade, remove those rules after confirming nothing else uses them, and move any unrelated host styles that lived in the same file somewhere else first.

Install `lucide-react` only when missing.

### 4. Generate the host adapter

Read `references/host-adapter.md`. Tailor these files instead of putting project names into shared components:

- `lib/theme-config.ts`: Credits URL, project-specific storage keys, light/dark appearance preference, semantic role-to-variable mapping, and labels for bundled fonts.
- `lib/theme-defaults.ts`: only tokens that visibly affect this project, with accurate defaults, categories, controls, ranges, and host-defined font roles.
- `lib/theme-presets.ts`: keep the reusable categorized Google Font catalog; map reusable font directions onto the host roles and prepend bundled font sets only when the host already provides those fonts.

Keep all registered role variables distinct. The accent, accent text, and accent foreground roles must not point to the same CSS variable.

Treat an accent as a semantic family, not a single swatch. Map or add distinct variables for the base accent, accent text, foreground on accent, soft accent container, and filled-control hover shade. Generated families must update all five together and keep container shades in the same hue family. Keep unrelated category, data-series, success, warning, and danger colors independent unless the host intentionally derives them from the brand accent.

Wire every registered font role into its real consumers, including inline JSX/TSX styles. Resolve semantic CSS variables before building Canvas font strings and redraw Canvas surfaces when the variables change. A font control is incomplete if representative text still names the original family directly. Register as many roles as the host design needs; the shared runtime does not cap the role count.

Use the host project name in storage keys. Credits link to `https://santiagoalonso.com` unless the user explicitly provides another destination for the host.

### 5. Add missing host tokens

Add only the semantic variables needed by enabled capabilities. Typical optional tokens are:

```css
--theme-accent-text: #a5b4fc;
--theme-hover: color-mix(in srgb, var(--foreground) 6%, transparent);
--theme-active: color-mix(in srgb, var(--foreground) 10%, transparent);
--control-height: 34px;
--shadow-theme: rgba(0, 0, 0, 0.5);
--shadow-heavy: rgba(0, 0, 0, 0.7);
--duration-micro: 140ms;
--duration-ui: 220ms;
--motion-y-sm: 6px;
```

Wire them into real components before exposing them. A token with no visible consumer does not belong in `THEME_TOKENS`.

### 6. Wire development-only rendering

Load `ThemeDrawer` at the application root through a development-only dynamic import. Never import it statically: a hidden element still ships the editor's code and styles to every visitor.

For the Next.js App Router, in the root layout:

```tsx
import dynamic from 'next/dynamic'

const ThemeDrawer = process.env.NODE_ENV === 'development'
  ? dynamic(() => import('../components/theme-editor/ThemeDrawer'))
  : null

// Last inside <body>
{ThemeDrawer && <ThemeDrawer />}
```

For Vite, in the root component:

```tsx
import { lazy, Suspense } from 'react'

const ThemeDrawer = import.meta.env.DEV
  ? lazy(() => import('./components/theme-editor/ThemeDrawer'))
  : null

// Last in the returned markup
{ThemeDrawer && (
  <Suspense fallback={null}>
    <ThemeDrawer />
  </Suspense>
)}
```

Keep the check and the `import()` in one expression, as above, so the bundler can drop both. Adjust the path to the host's folders. On upgrade, replace an older static import with this one.

`ThemeDrawer.tsx` imports its stylesheet itself, which Vite and the Next.js App Router both allow. If a setup rejects a CSS import inside a component, load `components/theme-editor/theme-editor-chrome.css` from the root entry instead, with a dynamic import behind the same development check where the bundler supports it.

The editor restores its saved overrides when it mounts. If the host needs them before first paint, call `applyThemeOverrides(loadThemeOverrides())` early, from `lib/theme-apply.ts` and `lib/theme-storage.ts`, loaded the same way: dynamic imports behind the development check, awaited before the first render.

Never include the editor in production output.

### 7. Verify the real surface

Run the host's type check, tests, lint, and production build. Then search the fresh production output for the editor. This must print nothing:

```bash
grep -rlE 'te-root|theme-editor-panel' .next/static .next/server   # Next.js
grep -rlE 'te-root|theme-editor-panel' dist                        # Vite
```

A match means something still imports the editor statically. Then verify in a desktop browser:

- trigger opens, focus moves into the panel, and Escape returns focus to the trigger
- the inspector's own text, fields, radii, and typeface look the same on this host as in the reference, and stay the same after a full-theme generation
- every registered section appears and unavailable sections stay hidden
- sections expand independently, several can remain open, and collapsed controls are not keyboard-focusable
- arrow keys browse the color directions as one radio group
- active-change counts and grouped section resets are clear; grouped resets remain undoable
- direction swatches select curated presets, name the current direction, and keep accent text readable on this host's page color
- Color Shuffle creates visibly different saturation/lightness profiles
- Color Shuffle updates base, text, foreground, container, and hover shades as one coherent family
- full-theme generation keeps light projects light and dark projects dark
- every registered font role changes representative live text, uses its configured catalog, participates in compatible font sets when provided, and loads typed Google Fonts
- every registered radius and density token visibly changes at least one real host component
- state color pickers accept CSS colors, swatches show translucent values, and the state and motion previews draw the host tokens
- a typed hex or CSS value applies only once it is complete, and a typed slider value is held to the token's range
- one slider drag is one undo step, and undo works while the slider still has focus
- full-theme generation changes multiple categories in one undoable action
- checkpoint, export, import, Credits, reset, and comparison work
- browser console has no new warnings or errors

Do not spend time on mobile viewport behavior unless the user asks.

## Apply an exported theme

Accept a flat JSON object of CSS variable names and string values. Validate that every key starts with `--` and every value is a string.

Write values to the host's source-of-truth CSS block, preserving imports, layers, aliases, and unrelated variables. Convert color formats only when the existing file requires it. For fonts, use the host's established loading mechanism (`next/font`, stylesheet links, or local fonts) rather than relying on the editor's development loader.

One session tunes one mode. Edits are written on `<html>`, so they show in light and dark alike, and the CSS and Full JSON exports list every registered token, including the ones nobody changed. On a host with light and dark modes, find out which mode was tuned and write only the tokens from **Changed JSON** to the block that defines that mode, such as `:root` or `.dark`, even where `references/css-patterns.md` describes writing both. A token that only `:root` defines, such as a radius, is shared: keep it there unless the modes should differ. Never paste the full CSS export into a two-mode host: its `:root` block can override the other mode.

Then make the applied theme the editor's new original:

1. In `lib/theme-defaults.ts`, set `defaultValue` of every token you wrote to the value now in the CSS.
2. In `lib/theme-config.ts`, raise the version at the end of both `storageKey` and `snapshotKey`. This drops the saved edits and the checkpoint, which belong to the old theme. If the user wants to keep the checkpoint, have them restore it and copy it with **Full JSON** first.
3. Reload the app and open the editor: it shows the applied values and no changed tokens.

Without this step the editor still treats the old theme as the original, and the next full export brings it back.

Run the host verification commands and keep the editor installed unless the user asks to remove it.

## Remove the editor

Search imports before deleting anything. Remove:

- `components/theme-editor/`
- `hooks/useTheme.ts` when no other code uses it
- Theme Editor files under `lib/`
- root rendering and early-restore wiring

Preserve semantic CSS variables and the final applied theme. Use recoverable deletion for user files and run the host type check afterward.

## Completion report

State:

- operation performed
- token pattern and enabled categories
- copied/generated files
- host-specific configuration retained
- runtime and build verification
- any hardcoded colors or inactive tokens that remain outside editor control

## References

- `references/host-adapter.md`: configure semantic roles, storage, Credits, and bundled fonts
- `references/css-patterns.md`: identify dynamic Tailwind v4 CSS patterns
- `references/variable-catalog.md`: standard shadcn variable vocabulary
