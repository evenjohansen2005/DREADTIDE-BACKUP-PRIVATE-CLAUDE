#!/usr/bin/env python3
"""LIVE VIDEO FEED for the owner (his 233: "view the videos as they come in ... sorted by new").

Posts every finished loop video into a PRIVATE channel of his Discord (#🎬・video-feed in CREW QUARTERS: only Captain,
First Mate and the bot see it). Newest is at the bottom, videos play inline on his phone. His emoji reactions are
read back as votes (--votes). Token: the network proxy adds it for discord.com (dummy header here), never in a file.

  python3 tools/discord/feed.py --once          # post what is new, then stop
  python3 tools/discord/feed.py --watch 30      # keep posting new videos every 30 s (run in the background)
  python3 tools/discord/feed.py --votes         # his reactions per video
  python3 tools/discord/feed.py --dry           # SAFE: list what WOULD be posted, no network, nothing sent (brief 314-T)
A video is posted when it is finished: a factory video when its .json (qc + speech check) exists, any other mp4 when it
has not changed for 30 s. A re-render (new mtime) is posted again, marked "re-render".
"""
import argparse, glob, json, os, re, subprocess, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from setup import call
from root import ROOT, SCRATCH as _SCR   # PORTABLE (brief 314-T): was '/home/user/Ny mappe' and an old session scratchpad

GUILD = '1582898314083442771'
CHANNEL_NAME = '🎬・video-feed'
CATEGORY = '🔒 CREW QUARTERS'
STATE = os.path.join(ROOT, 'tools/discord/feed-state.json')
SOURCES = [ROOT + '/docs/videos/loop/factory/**/*.mp4', ROOT + '/docs/videos/loop/**/sent*/*.mp4', ROOT + '/docs/videos/loop/c*/**/*.mp4']
SINCE = 1797462000   # 2026-12-16 23:00 UTC: only videos made from this batch on (older ones were sent in chat)
FIX_AT = 1797463306  # 2026-12-16 23:21:46 UTC: render.py text fix (factory videos made before it have the caption-overlap bug)
LIMIT = 9_800_000    # Discord's free upload limit is 10 MiB
SCRATCH = os.path.join(_SCR, 'feed')

def channel_id():
    chans = call('GET', f'/guilds/{GUILD}/channels') or []
    c = next((c for c in chans if c['name'] == CHANNEL_NAME), None)
    if c: return c['id']
    cat = next(c for c in chans if c['name'] == CATEGORY and c['type'] == 4)
    roles = {r['name']: r['id'] for r in call('GET', f'/guilds/{GUILD}/roles') or []}
    me = call('GET', '/users/@me')
    ow = [{'id': GUILD, 'type': 0, 'deny': str(1 << 10), 'allow': '0'}] + \
         [{'id': roles[n], 'type': 0, 'allow': str((1 << 10) | (1 << 6) | (1 << 16)), 'deny': '0'} for n in ('Captain', 'First Mate') if n in roles] + \
         [{'id': me['id'], 'type': 1, 'allow': str((1 << 10) | (1 << 11) | (1 << 15)), 'deny': '0'}]
    c = call('POST', f'/guilds/{GUILD}/channels', {'name': CHANNEL_NAME, 'type': 0, 'parent_id': cat['id'], 'position': 0,
             'topic': 'Every new DREADTIDE video, the moment it is rendered. React 🔥 if you like it, 💀 if not: I read the reactions.',
             'permission_overwrites': ow})
    call('POST', f'/channels/{c["id"]}/messages', {'content': '# 🎬 Live video feed\nEvery new video lands here the moment it is finished, newest at the bottom.\nReact 🔥 = I like it, 💀 = scroll. I read your reactions and use them.'})
    return c['id']

def describe(mp4):
    js = mp4[:-4] + '.json'
    name = os.path.basename(mp4)[:-4]
    if not os.path.exists(js): return f'**{name}**'
    try: d = json.load(open(js))
    except Exception: return f'**{name}**'
    r = d.get('recipe', {}) or {}
    bits = [f"**{d.get('id', name)}**", f"{d.get('total_seconds', 0):.1f} s"]
    m = d.get('music')
    if m: bits.append('🎵 ' + str(m.get('track') or os.path.basename(str(m.get('file', 'music')))))
    if r.get('voice'): bits.append('🎙 ' + str(r['voice']) + (f" ({r['voice_style']})" if r.get('voice_style') else ''))
    q = (d.get('qc') or {}).get('status')
    if q and q != 'PASS': bits.append('⚠️ qc ' + q)
    said = ' '.join(l.get('text', '') for l in (r.get('lines') or []))[:300]
    out = ' · '.join(bits)
    if said: out += f'\n> {said}'
    return out

def finished(mp4):
    if '.part' in mp4 or '/work/' in mp4: return False
    b = os.path.basename(mp4).lower()
    if b.startswith('raw-') or 'deckboss' in b or 'deck-boss' in b or b.startswith('zz-'): return False   # raw footage + REJECTED deck bosses (his 226)
    st = os.stat(mp4)
    if st.st_mtime < SINCE: return False
    if '/factory/' in mp4 and '/recipes/' not in mp4:
        return os.path.exists(mp4[:-4] + '.json') and os.path.getmtime(mp4[:-4] + '.json') >= st.st_mtime - 5
    return time.time() - st.st_mtime > 30

def shrink(mp4):
    os.makedirs(SCRATCH, exist_ok=True)
    out = os.path.join(SCRATCH, os.path.basename(mp4))
    for crf in (26, 30, 34):
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', mp4, '-c:v', 'libx264', '-crf', str(crf), '-preset', 'veryfast',
                        '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', out], check=True)
        if os.path.getsize(out) <= LIMIT: return out
    return out

def shrink_to(mp4, cap):
    os.makedirs(SCRATCH, exist_ok=True)
    out = os.path.join(SCRATCH, os.path.basename(mp4))
    for crf in (24, 27, 30, 33, 36):
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', mp4, '-vf', 'scale=720:1280', '-c:v', 'libx264', '-crf', str(crf), '-preset', 'veryfast',
                        '-c:a', 'aac', '-b:a', '112k', '-movflags', '+faststart', out], check=True)
        if os.path.getsize(out) <= cap: return out
    return out

VARIANT_NOTE = {}
def variant_label(d, base):
    """What makes this variant different from variant a (his 237: say what each version tests)."""
    r = d.get('recipe', {}) or {}; b = base.get('recipe', {}) or {}
    bits = []
    if d.get('music'): bits.append('🎵 ' + str(d['music'].get('track') or 'music'))
    else: bits.append('no music')
    la = [l.get('text') for l in r.get('lines', [])]; lb = [l.get('text') for l in b.get('lines', [])]
    if la and lb and la[0] != lb[0]: bits.append('other first line: "' + re.sub(r'\[[^\]]*\]\s*', '', la[0]) + '"')
    return ', '.join(bits)

def load_state():
    """feed-state.json keys are absolute paths; ones written on the old machine start '/home/user/Ny mappe/': map them onto ROOT, or every old video would be posted again."""
    st = json.load(open(STATE)) if os.path.exists(STATE) else {}
    return {(ROOT + k[len('/home/user/Ny mappe'):] if k.startswith('/home/user/Ny mappe/') else k): v for k, v in st.items()}

DRY = False
def post_new(cid, state):
    """His 237: ONE post per idea, versions A/B/C side by side. Only new-voice renders (render_v j2) from the factory;
    other finished videos (not factory) are posted one by one as before."""
    files = sorted({f for pat in SOURCES for f in glob.glob(pat, recursive=True)}, key=os.path.getmtime)
    groups = {}; singles = []
    for f in files:
        try:
            if not finished(f): continue
        except FileNotFoundError: continue
        if '/factory/' in f:
            try: d = json.load(open(f[:-4] + '.json'))
            except Exception: continue
            if d.get('render_v') != 'j2': continue
            if (d.get('qc') or {}).get('status') == 'FAIL': continue   # quality gate: a qc FAIL (frozen/black) never reaches his feed
            m = re.match(r'^(.*)-([a-z])$', d['id'])
            key = os.path.dirname(f) + '/' + (m.group(1) if m else d['id'])
            groups.setdefault(key, []).append((f, d))
        else:
            singles.append(f)
    n = 0
    for key, items in groups.items():
        items.sort(key=lambda x: x[1]['id'])
        sig = '|'.join(f"{d['id']}:{d.get('recipe_hash')}:{int(os.path.getmtime(f))}" for f, d in items)
        if state.get(key) == sig: continue
        if key in state: state[key] = sig; json.dump(state, open(STATE, 'w'), indent=0); continue   # his 255: too many posts: a re-render of an idea already posted is NOT reposted
        rdir = os.path.join(os.path.dirname(items[0][0]), 'recipes'); concept = os.path.basename(key)
        expected = 1   # his 242: ONE version per idea now: post as soon as one is done (b/c recipes are no longer rendered)
        newest = max(os.path.getmtime(f) for f, _ in items)
        if len(items) < expected and time.time() - newest < 480: continue   # wait for the other versions (max 8 min)
        base = items[0][1]
        r = base.get('recipe', {}) or {}
        said = ' / '.join(re.sub(r'\[[^\]]*\]\s*', '', l.get('text', '')) for l in r.get('lines', []))[:400]
        head = ('🔁 new version · ' if key in state else '') + f"**{concept}** · {base.get('total_seconds', 0):.0f} s"
        lines = [head, f'> {said}'] if said else [head]
        if len(items) > 1:
            for k, (f, d) in enumerate(items):
                lines.append(f"**{chr(65 + k)}**: {variant_label(d, base)}" + (' ⚠️' if (d.get('qc') or {}).get('status') not in (None, 'PASS') else ''))
            lines.append('_Same idea, one thing changed in each: react 🔥 on the version you like best._')
        cap = LIMIT if len(items) == 1 else 3_100_000
        form = [('payload_json', json.dumps({'content': '\n'.join(lines)[:1900]}))]
        for k, (f, d) in enumerate(items[:3]):
            up = f if os.path.getsize(f) <= cap else shrink_to(f, cap)
            form.append((f'files[{k}]', '@' + up))
        if DRY: print('WOULD POST', concept, len(items), 'versions'); n += 1; continue
        m = call('POST', f'/channels/{cid}/messages', form=form)
        if m:
            state[key] = sig; n += 1; json.dump(state, open(STATE, 'w'), indent=0)
            print(time.strftime('%H:%M:%S', time.gmtime()), 'posted', concept, len(items), 'versions', flush=True)
    for f in singles:
        mt = int(os.path.getmtime(f))
        if state.get(f) == mt: continue
        b = os.path.basename(f).lower()
        if b.startswith('raw-') or 'deckboss' in b or 'deck-boss' in b: continue
        if DRY: print('WOULD POST', os.path.relpath(f, ROOT)); n += 1; continue
        up = f if os.path.getsize(f) <= LIMIT else shrink(f)
        m = call('POST', f'/channels/{cid}/messages', form=[('payload_json', json.dumps({'content': ('🔁 ' if f in state else '') + '**' + os.path.basename(f)[:-4] + '**'})), ('files[0]', '@' + up)])
        if m: state[f] = mt; n += 1; json.dump(state, open(STATE, 'w'), indent=0); print('posted', f, flush=True)
    return n

def votes(cid):
    out = {}; before = None
    while True:
        msgs = call('GET', f'/channels/{cid}/messages?limit=100' + (f'&before={before}' if before else '')) or []
        if not msgs: break
        for m in msgs:
            if m.get('attachments') and m.get('reactions'):
                name = m['attachments'][0]['filename']
                out[name] = {r['emoji']['name']: r['count'] - (1 if r.get('me') else 0) for r in m['reactions']}
        before = msgs[-1]['id']
        if len(msgs) < 100: break
    for k, v in sorted(out.items()): print(k, v)
    return out

if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('--once', action='store_true'); ap.add_argument('--watch', type=int, default=0)
    ap.add_argument('--votes', action='store_true'); ap.add_argument('--dry', action='store_true'); a = ap.parse_args()
    if a.dry:
        DRY = True; state = load_state()
        print('ROOT', ROOT, '| dry run, nothing sent | would post:', post_new(None, state)); sys.exit()
    cid = channel_id()
    if a.votes: votes(cid); sys.exit()
    state = load_state()
    if a.watch:
        while True:
            post_new(cid, state); time.sleep(a.watch)
    else:
        print('posted', post_new(cid, state))
