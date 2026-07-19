---
name: theme-editor
description: Add, upgrade, apply, or remove a reusable floating Theme Editor in React projects using Tailwind CSS v4 and semantic CSS variables. Use when san asks to inject or invoke the Theme Editor, visually explore colors, typography, surfaces, shape, states, elevation, or motion, export theme tokens, apply an exported theme, or sync an older project installation with the canonical editor. Do not use for general UI redesigns that do not involve the Theme Editor.
---

# Theme Editor

Install a desktop-first, development-only theme inspector into an existing React application. Keep the editor runtime generic and adapt it to the host through a token registry and one configuration file.

## Capabilities

- Color presets with previous/next browsing
- Generated color families spanning vivid, muted, deep, soft, and earthy profiles
- Shared font catalog with at least 30 Google Fonts plus arbitrary typed Google Font names
- Independent interface/display fonts and optical-size controls
- Surface editing with contrast diagnostics
- Shape, density, border, state, elevation, and motion controls
- Full-theme generation, category shuffles, undo/redo, reset, and original-theme comparison
- Local checkpoint, CSS/JSON export, JSON import, and configurable Credits link
- Capability-driven tabs: hide categories the host does not register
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

If the project uses Tailwind v3 or direct hardcoded colors, explain the gap before restructuring anything beyond the requested editor scope.

### 2. Audit runtime tokens

Read `references/css-patterns.md` when the CSS structure is not obvious. Use `rg` to connect utilities and CSS variables to real components. Separate:

- values declared directly inside `@theme {}`
- dynamic mappings in `@theme inline {}`
- source values in `:root` and `.dark`
- project-specific variables used outside Tailwind utilities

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

Install `lucide-react` only when missing.

### 4. Generate the host adapter

Read `references/host-adapter.md`. Tailor these files instead of putting project names into shared components:

- `lib/theme-config.ts`: Credits URL, project-specific storage keys, semantic role-to-variable mapping, and labels for bundled fonts.
- `lib/theme-defaults.ts`: only tokens that visibly affect this project, with accurate defaults, categories, controls, ranges, and font roles.
- `lib/theme-presets.ts`: keep the reusable Google Font catalog; prepend bundled font pairings only when the host already provides those fonts.

Keep all registered role variables distinct. The accent, accent text, and accent foreground roles must not point to the same CSS variable.

Use the host project name in storage keys. Use its repository URL for Credits when one exists; otherwise use `https://github.com/madebysan/theme-editor`.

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

Add `ThemeDrawer` at the application root:

```tsx
{process.env.NODE_ENV === 'development' && <ThemeDrawer />}
```

For Vite:

```tsx
{import.meta.env.DEV && <ThemeDrawer />}
```

Restore stored overrides before or at initial application render using `applyStoredThemeOverrides()` when the host needs persistence without a flash.

Never include the editor in production output.

### 7. Verify the real surface

Run the host's type check, tests, lint, and production build. Then verify in a desktop browser:

- trigger opens and returns focus correctly
- every registered tab appears and unavailable tabs stay hidden
- selected tab and active-change counts are clear
- presets browse with arrows
- Color Shuffle creates visibly different saturation/lightness profiles
- both font controls expose the same catalog and typed Google Fonts load
- state color pickers accept CSS colors
- full-theme generation changes multiple categories in one undoable action
- checkpoint, export, import, Credits, reset, and comparison work
- browser console has no new warnings or errors

Do not spend time on mobile viewport behavior unless san asks.

## Apply an exported theme

Accept a flat JSON object of CSS variable names and string values. Validate that every key starts with `--` and every value is a string.

Write values to the host's source-of-truth CSS block, preserving imports, layers, aliases, and unrelated variables. Convert color formats only when the existing file requires it. For fonts, use the host's established loading mechanism (`next/font`, stylesheet links, or local fonts) rather than relying on the editor's development loader.

Run the host verification commands and keep the editor installed unless san asks to remove it.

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
