# Changelog

Changes to Theme Editor that people using it will notice. Versions before this file are the Git tags `v3.0.0` and `v3.1.0`.

## Unreleased

### Changed

- The inspector keeps its own look on every host. It no longer borrows the host's colors, fonts or corner radii, so it stays readable on light apps and does not change while you edit those tokens.
- Color directions are a compact grid of swatches instead of large cards, which leaves the first screen to the controls.
- Sliders sit on one line, and the value beside each one is a field: type an exact number or step it with the arrow keys. The minus and plus buttons are gone.
- Section titles are larger and in sentence case.
- Theme directions opens with a labeled "Generate a theme" button. The dice icon stays in the header.
- The floating button shows the sliders mark from the app icon.
- Every token row has the same order: swatch, label, reset, value. The value no longer jumps when a token changes.

### Added

- An elevation preview, and state and motion previews that draw the host's tokens on the host's own surface.
- Keyboard browsing of color directions with the arrow keys, and a visible focus ring on every control.
- A notice while the original theme is being shown for comparison.
- Confirmation messages for copy, import and checkpoint actions, including when the browser blocks the clipboard.

### Fixed

- Curated color directions gave unreadable accent text on light hosts. Accent text is now worked out from the page color.
- One slider or color-picker drag is one undo step instead of dozens, and undo works while the slider still has focus.
- A half-typed hex or an unclosed CSS function no longer reaches the page or an export.
- Swatches show translucent colors as they are, and the color picker opens on the right color for `oklch()` and `color-mix()` values.
- The contrast list measures `oklch()`, `color-mix()` and translucent tokens, and never rounds a failing ratio up to a pass.
- Generate keeps a light theme light when the host writes its colors in `oklch()`.
- The state and motion previews were unstyled in a fresh install.
- Following the install steps put the editor's code and styles in the production build, although it never showed. The steps now load it only in development and search the build output for it.
- The instructions did not say that one session tunes one mode. On apps with light and dark, they now say to apply only the changed tokens to the mode you tuned, because pasting the full CSS export could override the other one.
- After a theme was applied, the editor still treated the old one as the original, so the next full export could undo it. Applying a theme now also updates the editor's defaults and starts a fresh set of saved edits.
- Typing a Google Font with a number in its name, such as Source Sans 3, fell back to the browser's default font. An unfinished font name no longer reaches the page or an export, and clearing the field brings back the original font.
- The contrast list and color directions kept measuring the old page after the app switched between light and dark.
