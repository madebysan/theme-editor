#!/bin/bash

# Install the public Theme Editor skill into Codex's custom skill directory.
# Override with THEME_EDITOR_SKILLS_DIR=/path/to/skills when needed.

set -euo pipefail

REPO_URL="https://github.com/madebysan/theme-editor"
SKILLS_ROOT="${THEME_EDITOR_SKILLS_DIR:-$HOME/.agents/skills}"
TARGET="$SKILLS_ROOT/theme-editor"
BACKUP_ROOT="$SKILLS_ROOT/.theme-editor-backups"
TEMP_DIR="$(mktemp -d)"

cleanup() {
  trash "$TEMP_DIR" 2>/dev/null || true
}
trap cleanup EXIT

mkdir -p "$SKILLS_ROOT"
git clone --depth 1 --quiet "$REPO_URL" "$TEMP_DIR/repository"

if [ -e "$TARGET" ] || [ -L "$TARGET" ]; then
  mkdir -p "$BACKUP_ROOT"
  BACKUP="$BACKUP_ROOT/theme-editor-$(date +%Y%m%d-%H%M%S)"
  mv "$TARGET" "$BACKUP"
  echo "Moved previous installation to $BACKUP"
fi

cp -R "$TEMP_DIR/repository/skill" "$TARGET"

echo "Installed Theme Editor skill at $TARGET"
echo "Start a fresh Codex task, then invoke \$theme-editor in a React + Tailwind v4 project."
