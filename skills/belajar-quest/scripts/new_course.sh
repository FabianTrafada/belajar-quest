#!/bin/sh
# Create a course app folder: new_course.sh <target-folder> "<Page title>"
# Copies the engine into <target>/assets and the starter files (course.js, units.js,
# progress.js, lessons/quest.html) only if they do not exist yet, so it never
# overwrites a learner's content or progress.
set -e
here=$(cd "$(dirname "$0")/.." && pwd)
target=$1; title=${2:-Quest}
[ -n "$target" ] || { echo "usage: $0 <target-folder> [title]" >&2; exit 1; }
mkdir -p "$target/assets/fonts" "$target/lessons"
cp "$here"/assets/engine/*.js "$here"/assets/engine/*.css "$here"/assets/engine/bundle.py "$target/assets/"
cp "$here"/assets/engine/fonts/* "$target/assets/fonts/"
for f in course.js units.js progress.js; do
  [ -e "$target/assets/$f" ] || cp "$here/assets/template/$f" "$target/assets/$f"
done
if [ ! -e "$target/lessons/quest.html" ]; then
  sed "s/COURSE_TITLE/$title/" "$here/assets/template/lessons/quest.html" > "$target/lessons/quest.html"
fi
echo "ready: $target/lessons/quest.html (edit assets/course.js and assets/units.js, then run assets/verify.js and assets/bundle.py)"
