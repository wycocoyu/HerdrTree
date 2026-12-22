#!/usr/bin/env sh
# Install main-plus layout and mods into a Herdr app home directory.
set -eu

here=$(cd "$(dirname "$0")" && pwd)
home=${HERDR_APP_HOME:-${XDG_CONFIG_HOME:-$HOME/.config}/herdr-app}

if [ ! -d "$home" ]; then
  echo "No Herdr home at $home. Start Herdr once or set HERDR_APP_HOME." >&2
  exit 1
fi

mkdir -p "$home/layouts" "$home/mods"
cp "$here/layouts/main-plus.json" "$home/layouts/"

for mod in sheet-side-plus sheet-pane-id; do
  rm -rf "$home/mods/$mod"
  cp -R "$here/mods/$mod" "$home/mods/"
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
section = data.setdefault("layout:main-plus", {})
ours = dict(bundle.get("layout:main-plus", {}))
if not agents_list_dir.is_dir() and ours.get("alt-f") == "mod.open:agents-list":
    ours["alt-f"] = "app.palette"
section.update(ours)
keys_path.write_text(json.dumps(data, indent=2) + "\n")
print("keys.json: updated layout:main-plus bindings")
PY
fi

echo "Installed main-plus into $home"
echo "Switch with: herdr-app do layout.switch --name main-plus"
