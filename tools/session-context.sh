#!/bin/sh
# Printed into Claude's context at every session start and after every compaction (SessionStart hook in the user's Claude Code settings).
# Owner's order, 2026-12-13: the files must be read, not skimmed, after a compaction. Keep the two files below SHORT: they are read every time.
D="$(cd "$(dirname "$0")/.." && pwd)"
echo "=== PIRATE INCREMENTAL: AUTOMATIC CONTEXT (tools/session-context.sh). Project root: $D ==="
echo "Before answering the owner: his message goes VERBATIM into docs/OWNER-LOG.md. Then read CLAUDE.md in the project root (logging rules)."
echo
cat "$D/docs/NORTH-STAR.md" 2>/dev/null || echo "(docs/NORTH-STAR.md missing: restore it from the last zip)"
echo
cat "$D/docs/NOW.md" 2>/dev/null || echo "(docs/NOW.md missing: restore it from the last zip)"
