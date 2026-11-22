<p><img src="assets/app-icon.png" width="128" height="128" alt="Theme Editor app icon"></p>

<h1>Theme Editor</h1>

<p>Tune a React and Tailwind v4 theme live with a floating visual editor.<br>
Development only, and it exports your theme as CSS or JSON tokens.</p>

<p>
  <img src="https://img.shields.io/badge/React-61dafb" alt="React">
  <img src="https://img.shields.io/badge/TypeScript-3178c6" alt="TypeScript">
  <img src="https://img.shields.io/badge/Tailwind-38bdf8" alt="Tailwind">
</p>

<p><a href="#install">Install</a></p>

![Theme Editor docked beside a demo project tracker, with the accent changed to coral and the corner radius sliders raised](docs/screenshot.png)

Theme Editor adds an inspector to a running React app, for designers and developers who want to tune a visual system on the real product instead of in a mockup.

- Adjust color, type, surfaces, shape, states, elevation and motion while the app runs.
- Generate whole themes or accent families, with undo and a compare-to-original view.
- Export the result as reusable CSS or JSON tokens.

## How it works

Theme Editor ships as a Codex skill. In a React and Tailwind v4 project, the skill reads your real CSS variables, copies in the editor, and connects only the controls your components actually use, through a small adapter that keeps your own token names. The editor renders only in development and saves its state in the browser. What it includes and how the skill installs are in [docs/how-it-works.md](docs/how-it-works.md).

## Install

```bash
curl -fsSL https://raw.githubusercontent.com/madebysan/theme-editor/main/install.sh | bash
```

It installs to `~/.agents/skills/theme-editor` (set `THEME_EDITOR_SKILLS_DIR` for another folder). Start a new Codex task and invoke `$theme-editor` in your project. Product principles are in [DESIGN.md](DESIGN.md).

---

[MIT](LICENSE)

Made by [santiagoalonso.com](https://santiagoalonso.com)
