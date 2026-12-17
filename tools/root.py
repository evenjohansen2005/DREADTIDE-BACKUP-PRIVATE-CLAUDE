"""tools/root.py: where the repo and the scratch folder are, on ANY machine (brief 314-T, 2026-12-17).

ROOT    = $DREADTIDE_ROOT, else the repo root found from this file's own place (tools/root.py -> ..).
SCRATCH = $DREADTIDE_SCRATCH, else <tmp>/dreadtide (made on first use). Never the old '/home/user/Ny mappe' or an old session's scratchpad.

Use from any tool under tools/ (any depth):
    import os, sys; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))   # as many '..' as needed to reach tools/
    from root import ROOT, SCRATCH, scratch
"""
import os, tempfile

ROOT = os.path.abspath(os.environ.get('DREADTIDE_ROOT') or os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SCRATCH = os.path.abspath(os.environ.get('DREADTIDE_SCRATCH') or os.path.join(tempfile.gettempdir(), 'dreadtide'))

def scratch(*parts):
    """A path inside SCRATCH; its folder is created."""
    p = os.path.join(SCRATCH, *parts)
    os.makedirs(p if not os.path.splitext(p)[1] else os.path.dirname(p), exist_ok=True)
    return p

def rel(*parts):
    """A path inside the repo."""
    return os.path.join(ROOT, *parts)

if __name__ == '__main__':
    print('ROOT', ROOT); print('SCRATCH', SCRATCH)
