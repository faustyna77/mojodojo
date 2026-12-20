"""Compatibility entry point: launch the Three.js piano instead of MuJoCo."""
from pathlib import Path
import shutil
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]


def main():
    npm = shutil.which("npm")
    if npm is None:
        sys.exit("Zainstaluj Node.js i npm, a nastepnie uruchom npm install.")
    if not (ROOT / "node_modules" / "vite").is_dir():
        sys.exit("Najpierw uruchom npm install w katalogu projektu.")
    print("Touch Piano: otworz adres localhost wypisany przez Vite.", flush=True)
    try:
        return subprocess.call([npm, "run", "dev"], cwd=ROOT)
    except KeyboardInterrupt:
        return 0


if __name__ == "__main__":
    sys.exit(main())
