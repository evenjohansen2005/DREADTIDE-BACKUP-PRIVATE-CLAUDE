#!/usr/bin/env python3
"""add_folder.py (VIDEO FACTORY): put a new footage folder's films into clips.json.

    python3 add_folder.py <folder> [--real] [--tags fishing,horror] [--step 1.5] [--dry]
    python3 add_folder.py <folder> --moment "rod-snap:film.mp4:1.2-2.4:fishing,funny:3:the rod cracks and snaps"   (repeatable)

Without --moment it finds every finished .mp4 under <folder> (films/ included; skips unreadable ones still being written and
files already in the catalog) and appends AUTO moments: the whole film cut in windows of --step seconds, hook_grade 1
(window 0: 2), tags = the folder name + --tags, has_text unknown (false), frame fill (9:16) or bands zoom 1.5 (16:9), real as --real.
It then prints the folder's NOTE.md beat lines so you can replace the AUTO entries with named moments (edit clips.json
by hand: give each a real id, the beat's t0/t1, tags, hook_grade 0-3 and a note). AUTO entries carry "auto": true.
real = genuine game footage (fight page, chest reveal, fishing page); invented boss/skill/creature films are real: false.
"""
import argparse, glob, json, os, re, subprocess, sys
H = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(H, '..', '..'))
from root import ROOT  # PORTABLE (brief 314-T): was '/home/user/Ny mappe'
CAT = os.path.join(H, 'clips.json')

def probe(p):
    r = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height:format=duration', '-of', 'json', p],
                       capture_output=True, text=True)
    try:
        j = json.loads(r.stdout); s = j['streams'][0]; return s['width'], s['height'], float(j['format']['duration'])
    except Exception:
        return None

def rel(p):
    p = os.path.abspath(p); return p[len(ROOT) + 1:] if p.startswith(ROOT + '/') else p

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('folder'); ap.add_argument('--real', action='store_true')
    ap.add_argument('--tags', default=''); ap.add_argument('--step', type=float, default=1.5); ap.add_argument('--dry', action='store_true')
    ap.add_argument('--moment', action='append', default=[])
    a = ap.parse_args()
    folder = os.path.abspath(a.folder if os.path.isabs(a.folder) else os.path.join(os.getcwd(), a.folder))
    cat = json.load(open(CAT)); have = {c['id'] for c in cat['clips']}; files = {c['file'] for c in cat['clips']}
    name = os.path.basename(folder.rstrip('/')); tags = [name] + [t for t in a.tags.split(',') if t]
    new = []
    def entry(id, f, t0, t1, tg, hook, note, auto):
        w, h, d = probe(f)
        asp = '9x16' if h > w else '16x9'
        fr = {'mode': 'fill'} if asp == '9x16' else {'mode': 'bands', 'zoom': 1.5, 'y': 860, 'bg': 'blur'}
        i, base = 2, id
        while id in have: id = f'{base}-{i}'; i += 1
        have.add(id)
        e = {'id': id, 'file': rel(f), 't0': round(t0, 2), 't1': round(min(t1, d), 2), 'aspect': asp, 'tags': tg, 'has_text': False,
             'hook_grade': hook, 'real': a.real, 'frame': fr, 'note': note}
        if auto: e['auto'] = True
        new.append(e)
    if a.moment:
        for m in a.moment:
            id, f, span, tg, hook, note = (m.split(':', 5) + [''] * 6)[:6]
            f = f if os.path.isabs(f) else os.path.join(folder, f)
            if not probe(f): sys.exit(f'cannot read {f}')
            t0, t1 = [float(x) for x in span.split('-')]
            entry(id, f, t0, t1, [t for t in tg.split(',') if t] or tags, int(hook or 1), note, False)
    else:
        for f in sorted(set(glob.glob(folder + '/*.mp4') + glob.glob(folder + '/films/*.mp4'))):
            if rel(f) in files: continue
            pr = probe(f)
            if not pr: print('skip (unreadable, still being written?):', rel(f)); continue
            w, h, d = pr; stem = re.sub(r'[-_](9x16|16x9)$', '', os.path.splitext(os.path.basename(f))[0])
            if h < w and os.path.exists(f.replace('16x9', '9x16')) and f.replace('16x9', '9x16') != f: continue  # prefer the vertical copy
            t, k = 0.0, 0
            while t < d - 0.3:
                entry(f'{name}-{stem}-{k}', f, t, min(d, t + a.step), tags, 2 if k == 0 else 1, f'AUTO window {t:.1f}-{min(d, t + a.step):.1f} s of {os.path.basename(f)}: check the sheet, rename, grade', True)
                t += a.step; k += 1
    for e in new: print(f"+ {e['id']:32s} {e['t0']:5.2f}-{e['t1']:5.2f}  {e['file']}")
    if not a.dry and new:
        cat['clips'] += new; json.dump(cat, open(CAT, 'w'), indent=1); print(f'added {len(new)} to clips.json ({len(cat["clips"])} total)')
    note = os.path.join(folder, 'NOTE.md')
    if os.path.exists(note) and not a.moment:
        beats = [l.rstrip() for l in open(note) if re.search(r'\b\d+(\.\d+)?\s*(s|ms)?\b.*', l) and re.search(r'(\d\.\d+|\d{3,5})', l)][:40]
        print('\nNOTE.md lines with times (use them to name moments):'); print('\n'.join('  ' + b[:220] for b in beats))

if __name__ == '__main__':
    main()
