# Theme Editor design

## Purpose

Theme Editor is an exploratory visual-system instrument, not an application-specific settings screen. It should help a designer move quickly between coherent directions, recognize a promising system, and then refine individual tokens without losing undoability or exportability.

## Product principles

- **Universal runtime, explicit host adapter.** Shared UI never contains project names or project token aliases. `theme-config.ts`, `theme-defaults.ts`, and optional host font sets carry integration-specific data, including the product's real typography roles.
- **Explore broadly, refine precisely.** Preset arrows browse known directions. Shuffle actions generate alternatives outside those presets. Every generated result remains editable at the token level.
- **Semantic coherence over arbitrary noise.** Generated accents vary hue, saturation, and lightness through distinct character profiles while deriving readable text, foreground, container, and hover shades. Complete directions preserve the host's configured or active light/dark appearance.
- **Capability-driven UI.** Sections appear only when their token categories are registered.
- **Stable inspector chrome.** The editor remains readable while it changes the host theme.
- **Desktop-first.** Optimize the editor for desktop design work. Mobile editing is outside the baseline unless explicitly requested.
- **Temporary by default.** The editor stays out of production builds and leaves the host’s permanent theme unchanged until an export is deliberately applied.

## Information architecture

The inspector is one continuous scroll of independently collapsible sections:

1. Theme Directions
2. Palette & Accent
3. Typography
4. Surfaces
5. Shape & Density
6. Interaction States
7. Elevation
8. Motion
9. Export

Theme Directions and Palette & Accent open by default. Several sections may stay open at once. Each token section shows an active-change count and a grouped reset when modified. Export owns checkpoints, import/export actions, and Credits rather than occupying a persistent footer.

## Runtime boundaries

| Layer | Ownership |
|---|---|
| `components/theme-editor/` | shared inspector UI and previews |
| `hooks/useTheme.ts` | history, persistence, comparison, import/export |
| `lib/theme-randomizer.ts` | reusable generated design directions |
| `lib/theme-config.ts` | host semantic role map, storage keys, Credits, local font labels |
| `lib/theme-defaults.ts` | host token registry and current defaults |
| `lib/theme-presets.ts` | reusable palettes and categorized font catalog plus optional host font sets |

## Verification bar

Every meaningful change should pass the standalone type check and tests, then be exercised in a real host application. Host installation begins with a capability audit that maps every exposed token to a visible consumer. Visual checks cover independently collapsible sections, change counts and grouped resets, coherent accent families, panel density, shape-token response, picker compatibility, repeated shuffles, font loading, undo, comparison, export, and browser console output.
