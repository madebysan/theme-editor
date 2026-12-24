# Host adapter

Use this reference while generating `lib/theme-config.ts` and `lib/theme-defaults.ts` for a project.

## Configuration boundary

Shared components and generators import `THEME_EDITOR_CONFIG`. Keep project names and token aliases in this file instead of editing the shared UI.

Configure:

- `creditsUrl`: `https://santiagoalonso.com` unless the user explicitly provides another host destination
- `storageKey` and `snapshotKey`: unique, versioned keys using the host project name
- `appearance`: `light` or `dark` for fixed-mode projects; `auto` for projects whose active mode can change
- `roles`: semantic role to real CSS variable mapping
- `fontFamilyLabels`: labels for local `var(--font-*)` stacks added by the host

## Appearance

Set the host's appearance explicitly when the product has one fixed mode:

```ts
appearance: 'light' as ThemeAppearancePreference,
```

Use `auto` for projects with a real light/dark switch. The editor resolves the active background and text CSS variables through the browser before generating a complete theme, so modern color syntax such as `oklch()` and nested `var()` values remains detectable. Full-theme generation then draws surfaces, borders, text, and shadows from the matching appearance library. Color-only shuffle never changes the surface mode.

`auto` detects the active mode; it does not keep a theme per mode. Each token has one `defaultValue`, edits are saved in one set, and they show in both modes. On a host with light and dark modes, tune one mode at a time:

- Register the values of the mode being tuned as `defaultValue`, and keep the app in that mode while editing.
- Apply only the **Changed JSON** tokens, to the block that defines that mode. Never paste the full CSS export: its `:root` block can override the other mode.
- To tune the other mode, apply or discard the current edits, replace every `defaultValue` with that mode's values, and raise the version in `storageKey` and `snapshotKey`.

## Required semantic roles

| Role | Meaning |
|---|---|
| `accent` | primary generated or preset color |
| `accentText` | accent-colored text on the page background |
| `accentInk` | readable foreground placed on the accent |
| `accentContainer` | soft accent-family surface for selected badges, tags, or panels |
| `accentHover` | related shade for hovered filled accent controls |
| `background` | page canvas |
| `panelSurface` | cards, sheets, or panels |
| `inputSurface` | controls and recessed surfaces |
| `text` | primary foreground |
| `hoverSurface` | hover state surface |
| `activeSurface` | selected or pressed surface |
| `radiusSmall` through `radiusLarge` | corner scale |
| `controlHeight` | shared density control |
| `borderSubtle` through `borderStrong` | border emphasis scale |
| `shadow` and `shadowHeavy` | elevation scale |
| `durationMicro` and `durationUi` | motion timing |
| `motionDistance` | shared movement distance |

Every role maps to a distinct CSS custom property unless the values are intentionally inseparable. Never map the three accent roles to one variable because generated foreground values would overwrite the base accent.

## Accent families

Audit the host for every shade that semantically belongs to the primary accent. A complete family normally includes base accent, accent text, foreground on accent, a soft container surface, and an interactive hover shade. Map all five roles and ensure Color Shuffle changes them together. The container may be derived from the accent and active background, but it must not remain a fixed shade after the accent changes.

Curated color directions keep their accent on every host. On a light page the editor works out accent text from the resolved page color and uses a lighter container mix, so set `appearance` correctly for fixed-mode hosts.

Do not absorb unrelated palettes into the accent family. Category colors, charts, ratings, success, warning, and danger should remain independent unless the host design explicitly treats them as brand-accent variants. Check accent text on both the page and accent container, and check the accent foreground on the filled accent.

## Token registry

`THEME_TOKENS` controls which sections and controls appear. Include only tokens with visible consumers in the host. Each entry needs:

- current default value from CSS, updated whenever a theme is applied (see Apply in `SKILL.md`)
- human label
- capability category
- correct control type
- range metadata for numeric values: `min` and `max` bound both the slider and typed values, and `step` is the slider and arrow-key increment
- a stable project-defined `fontRole` ID for font and related optical-size tokens
- compatible `fontCategories` and optional local `fontOptions` for each font-family token

Use `control: 'css'` for rgba, color-mix, shadow, or other free-form CSS values. Use `control: 'color'` only when a native color input can safely represent the value.

Both controls show a swatch that paints the real value and accept any CSS color the browser understands, typed or pasted. A `css` token whose default is not a color (an easing or a full shadow, for example) gets a plain field with no swatch. Give long or technical tokens a `description`: it becomes the tooltip on the label and is read to screen readers.

## Fonts

Model the roles the host actually has. Do not invent interface/display roles when the product uses primary/metadata, body/code, headline/caption, or one font everywhere. Role IDs are internal stable keys; `label` is the user-facing project language:

```ts
{
  cssVar: '--font-primary',
  label: 'Primary font',
  defaultValue: "'Archivo', sans-serif",
  category: 'font',
  control: 'font',
  fontRole: 'primary',
  fontCategories: ['sans', 'serif', 'display'],
}
```

There is no two-role limit. Register one font token per independently editable family role, whether the host has one, two, three, or more. Multiple roles may begin with the same `defaultValue` when the design intentionally uses one family for different contexts but wants to explore those contexts independently.

Trace every role through stylesheets and component code. Replace hard-coded `font-family` and JSX/TSX `fontFamily` stacks with the role's CSS variable before claiming the control works. Canvas text must resolve the current custom-property value before assigning `ctx.font` and schedule a redraw after Theme Editor changes. Font weight, size, case, and tracking differences do not require separate family roles unless the host wants those contexts to choose different families.

Supported catalog categories are `sans`, `serif`, `display`, `mono`, and `system`. `fontOptions` may add host-provided local stacks. Arbitrary typed Google Font names remain available regardless of the dropdown filter.

Keep the bundled catalog intact. Use `createFontSets(primaryRole, supportingRole)` when its two-role directions fit the host, or define custom `FONT_SETS` whose `values` cover every registered role:

```ts
export const FONT_SETS = [
  {
    name: 'Product default',
    values: {
      primary: "'Archivo', sans-serif",
      metadata: "'IBM Plex Mono', monospace",
    },
  },
  ...createFontSets('primary', 'metadata'),
]
```

The font-set browser hides automatically when no set covers every registered role. Single-role and three-or-more-role hosts may omit sets and keep independent role controls, or provide custom sets with values for every role.

Add readable labels keyed by the complete font-family stack:

```ts
fontFamilyLabels: {
  'var(--font-brand), sans-serif': 'Brand Sans (bundled)',
}
```

The editor's Google Font loader is exploratory and development-only. Permanent application must use the host's normal font-loading path.
