"""Validate published text assets without rewriting the working tree."""
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile

root = Path(__file__).resolve().parent
with tempfile.TemporaryDirectory() as folder:
    stage = Path(folder)
    for source in [*root.glob("calculator-*"), root / "build.py", root / "public-config.json", root / "sw.js"]:
        if source.is_file():
            shutil.copyfile(source, stage / source.name)
    shutil.copytree(root / "assets", stage / "assets")
    subprocess.run([sys.executable, "build.py"], cwd=stage, check=True)
    built, published = stage / "dist", root / "dist"
    names = {file.name for directory in (built, published) for file in directory.iterdir()}
    for name in sorted(names - {"offline.zip"}):
        if (built / name).read_bytes() != (published / name).read_bytes():
            sys.exit(f"Stale dist/{name}. Run npm run build.")
