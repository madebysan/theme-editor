# How Theme Editor works

What the inspector includes, the repository layout, local development and how the skill installs into a project. The short version is the [README](../README.md).

## What it includes

- One capability-driven inspector with independently collapsible Theme Directions, Palette & Accent, Typography, Surfaces, Shape & Density, Interaction States, Elevation, Motion, and Export sections
- Curated color directions that stay readable on light and dark hosts, plus generated vivid, muted, deep, soft, and earthy five-role accent families
- Thirty reusable font directions, any number of host-defined typography roles, categorized role-specific catalogs, and arbitrary typed Google Font loading
- Full-theme generation across color, typography, surfaces, density, states, elevation, and motion while preserving the host's light or dark appearance
- Undo/redo, original-theme comparison, reset, local checkpoint, import, and export
- An inspector that keeps its own look on any host: one private stylesheet, no host tokens or utility classes
- Contrast checks measured as the browser renders them, including `oklch()`, `color-mix()` and translucent colors
- A semantic host adapter for project-specific CSS variables, appearance, typography roles, storage keys, Credits, and bundled fonts
- Development-only loading and rendering with project-specific localStorage persistence

![The Surfaces section with its contrast list on the left, and all nine section titles with the Export section open on the right](screenshot-contrast.png)

The inspector is one scrolling list. Each section opens on its own, shows how many of its tokens changed, and can be reset as a group. Export copies the theme as CSS variables, as JSON with only the changed tokens, or as JSON with every token, and reads a JSON file back in.

## Repository layout

```text
skill/
├── SKILL.md
├── agents/openai.yaml
├── assets/
│   ├── components/theme-editor/
│   ├── hooks/useTheme.ts
│   └── lib/
└── references/
tests/
types/css.d.ts
scripts/link-active-skill.sh
DESIGN.md
```

`skill/assets/` is the canonical runtime source. The same files are copied into host projects during injection. The inspector's styles live beside its components in `theme-editor-chrome.css`; `types/css.d.ts` only lets this repository's standalone type check accept that import.

## Local development

```bash
git clone https://github.com/madebysan/theme-editor.git
cd theme-editor
npm install
npm run check
```

Contributors can link a checkout directly into the active skills directory:

```bash
./scripts/link-active-skill.sh
```

## How the skill works

1. Audit the host project’s real CSS variables and component usage, then expose only controls with visible consumers.
2. Copy the shared runtime without flattening its folders.
3. Generate `theme-config.ts` and `theme-defaults.ts` for the host’s semantic tokens.
4. Load the editor through a development-only dynamic import.
5. Verify the live desktop surface, browser console, tests, and production build, and search the build output for the editor.

See [DESIGN.md](../DESIGN.md) for the product principles and runtime boundaries.
