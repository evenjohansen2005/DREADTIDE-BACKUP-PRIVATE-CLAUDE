#!/usr/bin/env bash
# Setup script for a Codex (or any Linux) environment for DREADTIDE. Written 2026-12-17 by the previous agent (Claude Opus 5.5)
# for the ASTRA handover. Idempotent, non-interactive. Run from the repo root: bash tools/codex-setup.sh
# Installs: Playwright + Chromium (the test robots), Python packages used by tools (Pillow, numpy, PySceneDetect, yt-dlp, faster-whisper),
# and checks ffmpeg. Tested on this Linux container for the Python and ffmpeg parts; NOT yet tested inside Codex.
set -u
echo "== DREADTIDE setup =="
if ! command -v ffmpeg >/dev/null 2>&1; then
  (sudo -n true 2>/dev/null && sudo apt-get update -y && sudo apt-get install -y ffmpeg) || (apt-get update -y && apt-get install -y ffmpeg) || echo "WARN: ffmpeg not installed (video tools need it)"
fi
python3 -m pip install --user --quiet Pillow numpy scenedetect opencv-python-headless yt-dlp faster-whisper || echo "WARN: some Python packages failed"
if command -v npm >/dev/null 2>&1; then
  mkdir -p "$HOME/.dreadtide-node" && (cd "$HOME/.dreadtide-node" && [ -f package.json ] || npm init -y >/dev/null; npm install --silent playwright >/dev/null) || echo "WARN: npm install playwright failed"
  (cd "$HOME/.dreadtide-node" && npx --yes playwright install --with-deps chromium >/dev/null 2>&1 || npx --yes playwright install chromium) || echo "WARN: chromium install failed"
  echo "export NODE_PATH=\"$HOME/.dreadtide-node/node_modules:\${NODE_PATH:-}\"" >> "$HOME/.bashrc"
  export NODE_PATH="$HOME/.dreadtide-node/node_modules:${NODE_PATH:-}"
else
  echo "WARN: npm not found: install Node 18+ for the robots"
fi
export DREADTIDE_ROOT="$(pwd)"; echo "export DREADTIDE_ROOT=\"$(pwd)\"" >> "$HOME/.bashrc"
echo "== checks =="
command -v ffmpeg >/dev/null && echo "ffmpeg ok" || echo "ffmpeg MISSING"
python3 -c "import PIL, numpy; print('python ok')" 2>/dev/null || echo "python packages MISSING"
node -e "require('playwright'); console.log('playwright ok')" 2>/dev/null || echo "playwright MISSING (robots will not run)"
echo "Next: cd docs/redesign/v3 && python3 -m http.server 8765 --bind 127.0.0.1 &  then  bash tools/selftest.sh --quick"
