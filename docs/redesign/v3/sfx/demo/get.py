# Fetch the takes listed in sigs.tsv (name_take, session id, generation id, signature) into raw/<name_take>.mp3. Skips files already there.
import os, subprocess, sys
BASE = 'https://elevenlabsusercontent.com/database/workspace/723d50d8e7fc43958fa5bc4941ef0272/content_generation/%s/%s/content.mp3?Expires=%s&KeyName=assets-cdn-key-1&Signature=%s'
here = os.path.dirname(os.path.abspath(__file__))
got = 0
for line in open(os.path.join(here, 'sigs.tsv')):
    p = line.split()
    if len(p) not in (4, 5): continue
    out = os.path.join(here, 'raw', p[0] + '.mp3')
    if os.path.exists(out) and os.path.getsize(out) > 2000: continue
    subprocess.run(['curl', '-s', '-L', '-o', out, BASE % (p[1], p[2], p[4] if len(p) == 5 else '1796965200', p[3])], check=False)
    ok = os.path.exists(out) and os.path.getsize(out) > 2000
    print(p[0], os.path.getsize(out) if os.path.exists(out) else 0, 'OK' if ok else 'FAILED'); got += ok
print('fetched', got)
