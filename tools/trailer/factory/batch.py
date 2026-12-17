#!/usr/bin/env python3
"""batch.py (VIDEO FACTORY): render every recipe in a folder with N parallel workers.

    python3 batch.py <recipe_dir> [--out DIR] [-j 2] [--force] [--only id1,id2] [--no-stt]

* A recipe is any *.json in <recipe_dir> with an "id" and "shots" (render outputs <id>.json are recognised and skipped).
* Skips recipes already rendered with the SAME recipe (the output <id>.json stores it); --force re-renders.
* Writes <out>/index.csv: id, family, body s, total s, qc status, speech check, warnings, render s, mp4 path, sheet path.
* Each worker is one ffmpeg at a time; x264 uses its own threads. On this shared 4-core box keep -j at 2 (default).
"""
import argparse, csv, glob, json, os, sys, time, traceback
from concurrent.futures import ProcessPoolExecutor, as_completed
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)

def is_recipe(j): return isinstance(j, dict) and 'id' in j and 'shots' in j

def job(path, out, stt):
    import render
    t = time.time()
    try:
        R = json.load(open(path))
        if not stt: R['stt'] = False; tmp = os.path.join(H, 'work', R['id'] + '.recipe.json'); os.makedirs(os.path.dirname(tmp), exist_ok=True); json.dump(R, open(tmp, 'w')); path2 = tmp
        else: path2 = path
        info = render.render(path2, out, quiet=True)
        info['recipe_file'] = os.path.abspath(path); json.dump(info, open(os.path.join(out, R['id'] + '.json'), 'w'), indent=1)
        return info
    except SystemExit as e:
        return {'id': os.path.basename(path), 'error': str(e), 'secs': time.time() - t}
    except Exception as e:
        return {'id': os.path.basename(path), 'error': f'{e}\n{traceback.format_exc()[-800:]}', 'secs': time.time() - t}

def row(info):
    if 'error' in info: return [info['id'], '', '', '', 'ERROR', '', info['error'].splitlines()[0][:200], round(info.get('secs', 0), 1), '', '']
    st = info.get('stt') or {}
    sp = 'MISS ' + ','.join(map(str, st['missing_last'])) if st.get('missing_last') else ('ok' if st.get('lines') else '-')
    return [info['id'], info['recipe'].get('family', ''), info['body_seconds'], info['total_seconds'], (info.get('qc') or {}).get('status', '-'), sp,
            ' | '.join(info.get('warnings', []))[:300], info['render_seconds']['total'], info['mp4'], info['sheet']]

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('dir'); ap.add_argument('--out'); ap.add_argument('-j', type=int, default=2)
    ap.add_argument('--force', action='store_true'); ap.add_argument('--only', default=''); ap.add_argument('--no-stt', action='store_true')
    a = ap.parse_args()
    d = os.path.abspath(a.dir); out = os.path.abspath(a.out) if a.out else (os.path.dirname(d) if os.path.basename(d) == 'recipes' else d)
    os.makedirs(out, exist_ok=True)
    import render
    only = set(x for x in a.only.split(',') if x)
    todo, done = [], {}
    for p in sorted(glob.glob(os.path.join(a.dir, '*.json'))):
        try: R = json.load(open(p))
        except Exception: continue
        if not is_recipe(R) or (only and R['id'] not in only): continue
        o = os.path.join(out, R['id'] + '.json')
        if not a.force and os.path.exists(o) and os.path.exists(os.path.join(out, R['id'] + '.mp4')):
            prev = json.load(open(o))
            if prev.get('recipe_hash') == render.recipe_hash(R):
                done[R['id']] = prev; continue
        todo.append(p)
    print(f'{len(todo)} to render, {len(done)} already rendered, {a.j} workers'); t0 = time.time()
    results = dict(done)
    with ProcessPoolExecutor(a.j) as ex:
        fs = {ex.submit(job, p, out, not a.no_stt): p for p in todo}
        for f in as_completed(fs):
            info = f.result(); results[info['id']] = info; r = row(info)
            print(f'[{time.time() - t0:6.0f}s] {r[0]:34s} {r[4]:6s} body {r[2]}s render {r[7]}s  speech {r[5]}  {r[6][:120]}', flush=True)
    with open(os.path.join(out, 'index.csv'), 'w', newline='') as fh:
        w = csv.writer(fh); w.writerow(['id', 'family', 'body_s', 'total_s', 'qc', 'speech', 'warnings', 'render_s', 'mp4', 'sheet'])
        for k in sorted(results): w.writerow(row(results[k]))
    n = len(todo); el = time.time() - t0
    print(f'done: {n} rendered in {el:.0f}s ({el / max(1, n):.0f}s per video wall, {a.j} workers); index: {os.path.join(out, "index.csv")}')

if __name__ == '__main__':
    main()
