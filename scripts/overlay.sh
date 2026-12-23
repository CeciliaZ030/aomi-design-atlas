#!/bin/sh
# Copies a work-in-progress aomi checkout's change into overlay/: AOMI_WORK=<checkout> sh scripts/overlay.sh
set -e; cd "$(dirname "$0")/.."
rm -rf overlay; { git -C "$AOMI_WORK" diff --name-only "${1:-origin/main}"; git -C "$AOMI_WORK" ls-files -o --exclude-standard; } | sort -u |
  grep -E '\.(tsx?|css)$' | grep -vE 'packages/widget/design-tokens\.css$|routeTree' | while read -r path; do mkdir -p "overlay/$(dirname "$path")"; cp "$AOMI_WORK/$path" "overlay/$path"; done
cmp "$AOMI_WORK/packages/widget/design-tokens.css" tokens/design-tokens.css
