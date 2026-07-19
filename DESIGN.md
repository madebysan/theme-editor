# Theme Editor design

## Purpose

Theme Editor is an exploratory visual-system instrument, not an application-specific settings screen. It should help a designer move quickly between coherent directions, recognize a promising system, and then refine individual tokens without losing undoability or exportability.

## Product principles

- **Universal runtime, explicit host adapter.** Shared UI never contains project names or project token aliases. `theme-config.ts`, `theme-defaults.ts`, and optional host font pairings carry integration-specific data.
- **Explore broadly, refine precisely.** Preset arrows browse known directions. Shuffle actions generate alternatives outside those presets. Every generated result remains editable at the token level.
- **Semantic coherence over arbitrary noise.** Generated accents vary hue, saturation, and lightness through distinct character profiles while deriving readable text and ink.
- **Capability-driven UI.** Tabs appear only when their token categories are registered.
- **Stable inspector chrome.** The editor remains readable while it changes the host theme.
- **Desktop-first.** Optimize the editor for desktop design work. Mobile editing is outside the baseline unless explicitly requested.
- **Temporary by default.** The editor stays out of production builds and leaves the host’s permanent theme unchanged until an export is deliberately applied.

## Information architecture

The navigation always precedes tab content and uses two compact rows:

1. Color, Type, Surface, Shape
2. States, Elevation, Motion, Export

Each tab shows an active-change count. Export owns checkpoints, transfer actions, and Credits rather than occupying a persistent footer.

## Runtime boundaries

| Layer | Ownership |
|---|---|
| `components/theme-editor/` | shared inspector UI and previews |
| `hooks/useTheme.ts` | history, persistence, comparison, import/export |
| `lib/theme-randomizer.ts` | reusable generated design directions |
| `lib/theme-config.ts` | host semantic role map, storage keys, Credits, local font labels |
| `lib/theme-defaults.ts` | host token registry and current defaults |
| `lib/theme-presets.ts` | reusable palettes/font catalog plus optional host pairings |

## Verification bar

Every meaningful change should pass the standalone type check and tests, then be exercised in a real host application. Visual checks cover selected tabs, change counts, panel density, picker compatibility, repeated shuffles, font loading, undo, comparison, export, and browser console output.
