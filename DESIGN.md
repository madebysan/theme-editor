# Theme Editor design

## Purpose

Theme Editor is an exploratory visual-system instrument, not an application-specific settings screen. It should help a designer move quickly between coherent directions, recognize a promising system, and then refine individual tokens without losing undoability or exportability.

## Product principles

- **Universal runtime, explicit host adapter.** Shared UI never contains project names or project token aliases. `theme-config.ts`, `theme-defaults.ts`, and optional host font sets carry integration-specific data, including the product's real typography roles.
- **Explore broadly, refine precisely.** Direction swatches and arrow keys browse known directions. Generate and the Shuffle actions create alternatives outside those presets. Every generated result remains editable at the token level.
- **Semantic coherence over arbitrary noise.** Generated accents vary hue, saturation, and lightness through distinct character profiles while deriving readable text, foreground, container, and hover shades. Complete directions preserve the host's configured or active light/dark appearance, and curated color directions work out their accent text from the page they land on, so they stay readable on light hosts.
- **Capability-driven UI.** Sections appear only when their token categories are registered.
- **Stable inspector chrome.** The editor remains readable while it changes the host theme. It styles itself from one private stylesheet, `theme-editor-chrome.css`, with its own `--te-*` colors, system fonts and fixed radii, and uses no host token or host utility class. Host tokens are drawn in three places only, where showing them is the point: color swatches, contrast samples and the state and motion previews.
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

Theme Directions and Palette & Accent open by default. Several sections may stay open at once, and a section's title stays pinned while its content scrolls. Each token section shows an active-change count and a grouped reset when modified. Export owns checkpoints, import/export actions, and Credits rather than occupying a persistent footer.

The header holds the tools that act on the whole theme: undo and redo, generate a complete direction, compare with the original, reset all, and close. While the original theme is being shown, a notice under the header says so. Theme Directions opens with a labeled Generate button, because that is where exploring starts; the header icon keeps the same action in reach further down the panel. The floating button that opens the inspector carries the sliders mark from the app icon.

## Controls

Every token row follows one pattern: an optional swatch, the label, a reset that appears right after the label once the token changes, then the value. The value column never moves when a token becomes modified.

- **Color directions are a grid of swatches**, two rows that leave the first screen to the controls. The selected or pointed-at direction is named beside the group label.
- **Sliders sit on one line**: label, slider, value. The value is a field: type an exact number, inside the token's range and not limited to the slider's steps, or step it with the arrow keys.
- **Swatches paint the real CSS value**, so translucent and derived colors show as they are. The native picker opens on the resolved color and keeps the token's opacity.
- **Typed values apply only when they are complete.** A half-typed hex or an unclosed function is marked invalid and never reaches the page or an export.
- **One gesture, one undo step.** A slider or picker drag is a single history entry. Shuffles, presets and resets are always their own step.
- **Each kind of token has a preview where the live app is not enough**: interaction states, elevation and motion are drawn on the host's own surface.
- **Contrast is measured as rendered.** Pairs resolve through the browser, so `oklch()`, `color-mix()` and translucent tokens are measured, and a ratio is never rounded up to a pass.
- **Keyboard.** Opening moves focus into the panel and Escape returns it to the trigger. Color directions are one radio group browsed with arrow keys. Undo shortcuts apply only while the panel is open.

## Runtime boundaries

| Layer | Ownership |
|---|---|
| `components/theme-editor/` | shared inspector UI, previews, its private stylesheet and color helpers |
| `hooks/useTheme.ts` | history and undo grouping, persistence, comparison, import/export |
| `lib/theme-randomizer.ts` | reusable generated design directions |
| `lib/theme-config.ts` | host semantic role map, storage keys, Credits, local font labels |
| `lib/theme-defaults.ts` | host token registry and current defaults |
| `lib/theme-presets.ts` | reusable palettes and categorized font catalog plus optional host font sets |

## Verification bar

Every meaningful change should pass the standalone type check and tests, then be exercised in a real host application. Host installation begins with a capability audit that maps every exposed token to a visible consumer. Visual checks cover independently collapsible sections, change counts and grouped resets, coherent accent families, panel density, shape-token response, picker compatibility, repeated shuffles, font loading, undo, comparison, export, and browser console output. The inspector itself is checked on a light and a dark host, and again after a full-theme generation: its text, fields, radii and typeface must not change.
