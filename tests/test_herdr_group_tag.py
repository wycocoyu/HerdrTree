import json
import os
import sqlite3
import subprocess
import tempfile
import unittest
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
TAG_SCRIPT = REPO_ROOT / "skills" / "herdr-task-group" / "scripts" / "herdr-group-tag"
INSTALL_SCRIPT = REPO_ROOT / "install.sh"


class HerdrGroupTagTest(unittest.TestCase):
    def _make_fake_hc(self, tmp: str, log_path: str) -> str:
        fake_hc = Path(tmp) / "hc"
        fake_hc.write_text(
            "#!/usr/bin/env python3\n"
            "import json, sys\n"
            f"with open({log_path!r}, 'a', encoding='utf-8') as f:\n"
            "    f.write(json.dumps(sys.argv[1:]) + '\\n')\n"
            "args = sys.argv[1:]\n"
            "if args[:1] == ['get']:\n"
            "    print(json.dumps({'address': args[1], 'labels': {'where': 'cocoyuworkspace / 1222 | 分析 | Lead审查'}}))\n"
            "else:\n"
            "    print(json.dumps({'ok': True}))\n",
            encoding="utf-8",
        )
        fake_hc.chmod(0o755)
        return str(fake_hc)

    def test_agy_origin_auto_labels_neutral_group(self):
        with tempfile.TemporaryDirectory() as tmp:
            hc_log = str(Path(tmp) / "hc.log")
            fake_hc = self._make_fake_hc(tmp, hc_log)
            agy_dir = Path(tmp) / "agy"
            agy_dir.mkdir()
            db = sqlite3.connect(agy_dir / "conversation_summaries.db")
            db.execute("CREATE TABLE conversation_summaries (conversation_id TEXT PRIMARY KEY, title TEXT)")
            db.execute("INSERT INTO conversation_summaries VALUES (?, ?)", ("00264391-test", "1222 | 优化 | 需求树测试"))
            db.commit()
            db.close()

            env = os.environ.copy()
            env.update({
                "HC_BIN": fake_hc,
                "ANTIGRAVITY_CONVERSATION_ID": "00264391-test",
                "ANTIGRAVITY_APP_DATA_DIR": str(agy_dir),
            })
            env.pop("HC_TERMINAL_ID", None)
            res = subprocess.run([str(TAG_SCRIPT), "t12j", "t12r", "--json"], env=env, capture_output=True, text=True, check=True)
            out = json.loads(res.stdout)
            self.assertEqual(out["group"], "00264391-test")
            self.assertEqual(out["title"], "1222 | 优化 | 需求树测试")
            self.assertEqual(out["tagged"], ["t12j", "t12r"])

            calls = [json.loads(line) for line in Path(hc_log).read_text(encoding="utf-8").splitlines()]
            self.assertEqual(calls[0], ["label", "t12j", "herdr.group=00264391-test", "herdr.group_title=1222 | 优化 | 需求树测试"])
            self.assertEqual(calls[1], ["label", "t12r", "herdr.group=00264391-test", "herdr.group_title=1222 | 优化 | 需求树测试"])

    def test_herdr_lead_origin_tags_lead_and_children(self):
        with tempfile.TemporaryDirectory() as tmp:
            hc_log = str(Path(tmp) / "hc.log")
            fake_hc = self._make_fake_hc(tmp, hc_log)
            env = os.environ.copy()
            env.update({"HC_BIN": fake_hc, "HC_TERMINAL_ID": "t12u"})
            env.pop("ANTIGRAVITY_CONVERSATION_ID", None)

            res = subprocess.run([str(TAG_SCRIPT), "t12v", "t12w", "--json"], env=env, capture_output=True, text=True, check=True)
            out = json.loads(res.stdout)
            self.assertEqual(out["group"], "hc:t12u")
            self.assertEqual(out["title"], "1222 | 分析 | Lead审查")
            self.assertEqual(out["tagged"], ["t12u", "t12v", "t12w"])

    def test_install_script_installs_layout_mods_and_skill(self):
        with tempfile.TemporaryDirectory() as tmp:
            app_home = Path(tmp) / "herdr-app"
            skill_dir_1 = Path(tmp) / "agents-skills"
            skill_dir_2 = Path(tmp) / "omp-skills"
            bin_dir = Path(tmp) / "bin"
            app_home.mkdir()
            env = os.environ.copy()
            env.update({
                "HERDR_APP_HOME": str(app_home),
                "HERDR_SKILL_DIRS": f"{skill_dir_1}:{skill_dir_2}",
                "HERDR_BIN_DIR": str(bin_dir),
            })
            subprocess.run([str(INSTALL_SCRIPT)], env=env, check=True, capture_output=True, text=True)
            self.assertTrue((app_home / "layouts" / "main-plus.json").is_file())
            self.assertTrue((app_home / "layouts" / "herdr-t3.json").is_file())
            self.assertTrue((app_home / "themes" / "herdr-t3.json").is_file())
            self.assertTrue((app_home / "mods" / "sheet-side-plus" / "agents.js").is_file())
            self.assertTrue((app_home / "mods" / "t3-focus" / "main.js").is_file())
            self.assertTrue((app_home / "mods" / "t3-pane" / "main.js").is_file())
            keys_data = json.loads((app_home / "keys.json").read_text(encoding="utf-8"))
            self.assertIn("layout:main-plus", keys_data)
            self.assertIn("layout:herdr-t3", keys_data)
            self.assertTrue((skill_dir_1 / "herdr-task-group" / "SKILL.md").is_file())
            self.assertTrue((skill_dir_2 / "herdr-task-group" / "SKILL.md").is_file())
            self.assertTrue((bin_dir / "herdr-group-tag").is_file())


if __name__ == "__main__":
    unittest.main()
