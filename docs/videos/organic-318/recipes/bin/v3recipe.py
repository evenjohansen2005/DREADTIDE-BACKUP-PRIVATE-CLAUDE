import json
SF='/tmp/claude-0/s/221222728680/scratchpad/318v/sfx/'
B='/tmp/claude-0/s/221222728680/scratchpad/318v/v3/body.mp4'
m={n:t for n,t,c in json.load(open(B[:-4]+'-marks.json'))['shots']}
hit=m['cal']+0.96/1.25
fx=[("impact",0.02,0),("whoosh",m['before'],0),("impact",m['before']+0.2,-10),("impact",m['falls']+0.05,0),("whoosh",m['arrive'],0),
    ("tick",m['climb']+0.3,0),("tick",m['climb']+0.8,0),("tick",m['climb']+1.3,0),("impact",m['myth']+0.1,-9),("slam",m['myth']+0.7,-10),
    ("riser",m['charge'],0),("glitch",m['break'],0),("slam",hit,0),("impact",hit,0),("whoosh",m['wave'],0),("impact",m['wave']+1.2,-8),
    ("whoosh",m['after1'],0),("impact",m['after1']+0.4,0)]
base={"family":"o318-before-after","notes":"V3 music-only montage: AFTER (+1,625%) / BEFORE (222) / the chest climbs to CALAMITY / AFTER. Whole-pixel 3x fight + native 9:16 reveal.",
 "allow_no_real":True,"auto_captions":False,"outro":{"logo":"L2","vo":"none"},
 "shots":[{"src":B,"t0":0.0,"dur":round(json.load(open(B[:-4]+'-marks.json'))['seconds'],3),"frame":{"mode":"fill"}}],
 "lines":[],"hit_at":round(hit,3),
 "sfx":[dict(name=n,file=SF+n+'.mp3',at=round(t,3),gain=g if g else {'impact':-6,'slam':-8,'whoosh':-12,'tick':-14,'riser':-12,'glitch':-12}[n]) for n,t,g in fx]}
a=dict(base,id="v3-before-after",music={"track":"01-hype-trap","gain_db":-8,"start":0.0})
b=dict(base,id="v3-before-after-nomusic",music={"file":"/tmp/claude-0/s/221222728680/scratchpad/318v/sfx/silence.wav","gain":-14})
json.dump(a,open('v3/v3-before-after.json','w'),indent=1); json.dump(b,open('v3/v3-before-after-nomusic.json','w'),indent=1)
print('hit',hit)
