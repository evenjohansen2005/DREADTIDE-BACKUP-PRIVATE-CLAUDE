#!/usr/bin/env python3
# Post the LAUNCH PACK into a private Discord channel (his 258). Token via the proxy (dummy header), never in a file.
import json, os, subprocess, sys, time
sys.path.insert(0, '/home/user/Ny mappe/tools/discord')
from setup import call
G = '1582898314083442771'; ROOT = '/home/user/Ny mappe/docs/videos/loop/factory/'; PACK = '/home/user/Ny mappe/docs/videos/LAUNCH-PACK'
only = set(sys.argv[1:])   # optional: numbers to post (e.g. 12)
chans = call('GET', f'/guilds/{G}/channels'); byn = {c['name']: c for c in chans}
if '📦・post-pack' not in byn:
    vf = byn['🎬・video-feed']
    c = call('POST', f'/guilds/{G}/channels', {'name': '📦・post-pack', 'type': 0, 'parent_id': vf['parent_id'], 'permission_overwrites': vf['permission_overwrites'],
             'topic': 'The TikTok launch pack: the videos to post, in order, with captions.'})
    cid = c['id']; print('channel created')
else: cid = byn['📦・post-pack']['id']
items = json.load(open(os.path.join(PACK, 'pack.json')))
def fit(src, out):
    if os.path.getsize(src) <= 9_800_000: return src
    for vf, crf in (('scale=1080:1920', 23), ('scale=1080:1920', 27), ('scale=720:1280', 24), ('scale=720:1280', 28)):
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-vf', vf, '-c:v', 'libx264', '-crf', str(crf), '-preset', 'slow', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', out], check=True)
        if os.path.getsize(out) <= 9_800_000: return out
    return out
if not only:
    call('POST', f'/channels/{cid}/messages', {'content': "# 📦 THE POST PACK BELOW\n**12 videos, in posting order: 3 a day for 4 days, spaced 3-4 hours apart (afternoon, evening, late evening).** Each day mixes one EPIC video, one that EXPLAINS the game / shows REAL gameplay, and one FUNNY or curious one.\n\n**Before the first post, set up the profile:**\n• Username: **@dreadtide** (if taken: @dreadtide.game or @playdreadtide). Display name: **DREADTIDE**\n• Profile picture: the Kraken logo (sent in chat)\n• Bio: `A pirate game coming to Roblox ⚓ discord.gg/DpJYFPPrBS`\n\n**For every video:** paste the caption + hashtags, pick the cover moment, then pin the comment right after posting. Reply to every comment in the first hour.\n⬇️"})
for k, it in enumerate(items, 1):
    if only and str(k) not in only: continue
    src = ROOT + it['src'] + '.mp4'
    if not os.path.exists(src): print('MISSING', src); continue
    up = fit(src, os.path.join(PACK, f'{k:02d}-' + os.path.basename(it['src']) + '.mp4'))
    txt = (f"## {k}. {it['title']}  ·  {it['kind']}\n**{it['slot']}**\n"
           f"**Caption:**\n```\n{it['caption']} {it['tags']}\n```\n**Pinned comment:**\n```\n{it['pin']}\n```\n"
           f"**Cover:** {it['cover']}\n*Why this one:* {it['why']}")
    m = call('POST', f'/channels/{cid}/messages', form=[('payload_json', json.dumps({'content': txt[:1990]})), ('files[0]', '@' + up)])
    print(k, it['title'], 'posted' if m else 'FAILED', round(os.path.getsize(up) / 1e6, 1), 'MB'); time.sleep(1)
