#!/bin/bash
# draws one or more model sheets: ./draw.sh hero people birds items
cd "$(dirname "$0")"; O=${OUT:-/tmp/sheets}; mkdir -p "$O"
node_modules/.bin/esbuild src/sheet.ts --bundle --platform=node --format=cjs --outfile="$O/sheet.cjs" --log-level=error || exit 1
for f in "$@"; do node sheet.cjs "$O/sheet.cjs" "$f" "$O/$f.jpg"; done
