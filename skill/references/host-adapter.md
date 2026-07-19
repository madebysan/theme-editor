# Host adapter

Use this reference while generating `lib/theme-config.ts` and `lib/theme-defaults.ts` for a project.

## Configuration boundary

Shared components and generators import `THEME_EDITOR_CONFIG`. Keep project names and token aliases in this file instead of editing the shared UI.

Configure:

- `creditsUrl`: host repository when appropriate, otherwise the Theme Editor repository
- `storageKey` and `snapshotKey`: unique, versioned keys using the host project name
- `roles`: semantic role to real CSS variable mapping
- `fontFamilyLabels`: labels for local `var(--font-*)` stacks added by the host

## Required semantic roles

| Role | Meaning |
|---|---|
| `accent` | primary generated or preset color |
| `accentText` | accent-colored text on the page background |
| `accentInk` | readable foreground placed on the accent |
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

## Token registry

`THEME_TOKENS` controls which tabs and controls appear. Include only tokens with visible consumers in the host. Each entry needs:

- current default value from CSS
- human label
- capability category
- correct control type
- range metadata for numeric values
- `body` or `display` role for font and optical-size tokens

Use `control: 'css'` for rgba, color-mix, shadow, or other free-form CSS values. Use `control: 'color'` only when a native color input can safely represent the value.

## Fonts

Keep the bundled Google Font catalog intact. Add local/bundled pairings at the top of `FONT_PAIRINGS` only when the host already loads them. Add readable labels keyed by the complete font-family stack:

```ts
fontFamilyLabels: {
  'var(--font-brand), sans-serif': 'Brand Sans (bundled)',
}
```

The editor's Google Font loader is exploratory and development-only. Permanent application must use the host's normal font-loading path.
