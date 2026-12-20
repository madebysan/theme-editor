#!/bin/bash

# Install the public Theme Editor skill into Codex's custom skill directory.
# Override with THEME_EDITOR_SKILLS_DIR=/path/to/skills when needed.

set -euo pipefail

REPO_URL="https://github.com/madebysan/theme-editor"
SKILLS_ROOT="${THEME_EDITOR_SKILLS_DIR:-$HOME/.agents/skills}"
TARGET="$SKILLS_ROOT/theme-editor"
BACKUP_ROOT="$SKILLS_ROOT/.theme-editor-backups"
mkdir -p "$SKILLS_ROOT"
# Stage on the destination volume so the final switch is a rename.
TEMP_DIR="$(mktemp -d "$SKILLS_ROOT/.theme-editor-install.XXXXXXXX")"
STAGED="$TEMP_DIR/new"
BACKUP=""

cleanup() {
  local status=$?
  trap - EXIT HUP INT TERM
  if [ -n "$BACKUP" ] && { [ -e "$BACKUP" ] || [ -L "$BACKUP" ]; } && [ ! -e "$TARGET" ] && [ ! -L "$TARGET" ]; then
    if mv "$BACKUP" "$TARGET"; then
      echo "Restored the previous Theme Editor installation." >&2
    else
      echo "Restore the previous skill by moving $BACKUP to $TARGET." >&2
      status=1
    fi
  fi
  # This fresh scratch folder contains only the clone and newly staged files.
  rm -rf -- "$TEMP_DIR"
  exit "$status"
}
trap cleanup EXIT
trap 'exit 1' HUP INT TERM

git clone --depth 1 --quiet "$REPO_URL" "$TEMP_DIR/repository"
cp -R "$TEMP_DIR/repository/skill" "$STAGED"
for required in SKILL.md assets/components/theme-editor/ThemeDrawer.tsx assets/hooks/useTheme.ts assets/lib/theme-config.ts; do
  if [ ! -s "$STAGED/$required" ]; then
    echo "Incomplete Theme Editor download. Missing $required." >&2
    exit 1
  fi
done

if [ -e "$TARGET" ] || [ -L "$TARGET" ]; then
  mkdir -p "$BACKUP_ROOT"
  BACKUP="$BACKUP_ROOT/theme-editor-$(date +%Y%m%d-%H%M%S)-${TEMP_DIR##*.}"
  mv "$TARGET" "$BACKUP"
  echo "Moved previous installation to $BACKUP"
fi
mv "$STAGED" "$TARGET"

echo "Installed Theme Editor skill at $TARGET"
echo "Start a fresh Codex task, then invoke \$theme-editor in a React + Tailwind v4 project."
