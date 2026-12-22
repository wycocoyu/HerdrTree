#!/usr/bin/env sh
# Install main-plus layout, mods, keys, and bundled herdr-task-group skill.
set -eu

here=$(cd "$(dirname "$0")" && pwd)
home=${HERDR_APP_HOME:-${XDG_CONFIG_HOME:-$HOME/.config}/herdr-app}
bin_dir=${HERDR_BIN_DIR:-$HOME/.local/bin}
skill_dirs=${HERDR_SKILL_DIRS:-"$HOME/.agents/skills:$HOME/.omp/agent/skills"}

if [ ! -d "$home" ]; then
  echo "No Herdr home at $home. Start Herdr once or set HERDR_APP_HOME." >&2
  exit 1
fi

mkdir -p "$home/layouts" "$home/mods" "$home/themes"
cp "$here/layouts/main-plus.json" "$here/layouts/herdr-t3.json" "$here/layouts/herdr-t3.svg" "$home/layouts/"
if [ -f "$here/themes/herdr-t3.json" ]; then
  cp "$here/themes/herdr-t3.json" "$home/themes/"
fi

for mod_dir in "$here/mods"/*; do
  [ -d "$mod_dir" ] || continue
  mod=$(basename "$mod_dir")
  rm -rf "$home/mods/$mod"
  cp -R "$mod_dir" "$home/mods/"
  rm -f "$home/mods/$mod/jsconfig.json" "$home/mods/$mod"/*.d.ts
done

keys="$home/keys.json"
if [ -f "$keys" ]; then
  cp "$keys" "$keys.bak.$(date +%s)"
fi

if command -v python3 >/dev/null 2>&1; then
  python3 - "$keys" "$here/keys.json" "$home/mods/agents-list" <<'PY'
import json, pathlib, sys
keys_path, ours_path, agents_list_dir = map(pathlib.Path, sys.argv[1:4])
data = json.loads(keys_path.read_text()) if keys_path.exists() else {}
bundle = json.loads(ours_path.read_text())
for section_name in ("layout:main-plus", "layout:herdr-t3"):
    if section_name not in bundle:
        continue
    section = data.setdefault(section_name, {})
    ours = dict(bundle[section_name])
    if not agents_list_dir.is_dir() and ours.get("alt-f") == "mod.open:agents-list":
        ours["alt-f"] = "app.palette"
    section.update(ours)
keys_path.write_text(json.dumps(data, indent=2) + "\n")
print("keys.json: updated layout:main-plus and layout:herdr-t3 bindings")
PY
fi

# Install herdr-task-group CLI + skill for AGY/OMP/Claude/Codex discovery
if [ -d "$here/skills/herdr-task-group" ]; then
  chmod +x "$here/skills/herdr-task-group/scripts/herdr-group-tag"
  mkdir -p "$bin_dir"
  ln -sf "$here/skills/herdr-task-group/scripts/herdr-group-tag" "$bin_dir/herdr-group-tag"
  OLD_IFS=$IFS
  IFS=':'
  for sdir in $skill_dirs; do
    [ -n "$sdir" ] || continue
    mkdir -p "$sdir"
    rm -rf "$sdir/herdr-task-group"
    ln -s "$here/skills/herdr-task-group" "$sdir/herdr-task-group"
  done
  IFS=$OLD_IFS
fi

echo "Installed main-plus and herdr-t3 into $home"
echo "Switch with: herdr-app do layout.switch --name herdr-t3  (or main-plus)"
