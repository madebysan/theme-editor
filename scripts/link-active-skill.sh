#!/bin/bash

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
SOURCE="$PROJECT_DIR/skill"
SKILLS_ROOT="${THEME_EDITOR_SKILLS_DIR:-$HOME/.agents/skills}"
TARGET="$SKILLS_ROOT/theme-editor"
BACKUP_ROOT="$SKILLS_ROOT/.theme-editor-backups"

mkdir -p "$SKILLS_ROOT"

if [ -L "$TARGET" ] && [ "$(readlink "$TARGET")" = "$SOURCE" ]; then
  echo "Theme Editor skill already linked: $TARGET -> $SOURCE"
  exit 0
fi

if [ -e "$TARGET" ] || [ -L "$TARGET" ]; then
  mkdir -p "$BACKUP_ROOT"
  BACKUP="$BACKUP_ROOT/theme-editor-$(date +%Y%m%d-%H%M%S)"
  mv "$TARGET" "$BACKUP"
  echo "Moved previous installation to $BACKUP"
fi

ln -s "$SOURCE" "$TARGET"
echo "Linked Theme Editor skill: $TARGET -> $SOURCE"
