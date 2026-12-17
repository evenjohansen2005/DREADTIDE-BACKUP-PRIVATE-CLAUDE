import json, sys
R='/tmp/claude-0/s/221222728680/scratchpad/318v/'; V=R+'v1/'; F=R+'c2tmp/chest2-frames-kraken-calamity'; SF=R+'sfx/'
def vs(n,d,a=0,b=None,step=1.0,**k): return dict(name=n,dir=d,a=a,b=b,step=step,k=1,**k)
def fs(n,a,b,cx,cy=320,step=1.0,**k): return dict(name=n,dir=F,a=a,b=b,step=step,k=3,cx=cx,cy=cy,**k)
shots=[vs('hook',R+'v2/hook',0,26,flash=[0,0.06,'#E8FFF9',0.7]),
 fs('blows',4,60,860), fs('falls',76,115,870,shake=[0.1,0.4,4]), fs('arrive',190,268,780,step=1.5), fs('claim',270,312,800),
 vs('climb',V+'climb2'), vs('myth',V+'myth2'), vs('breath',V+'breath',13,20), vs('crack',V+'breath',47,66), vs('cal',V+'cal'), vs('wave',V+'wave',0,98), vs('card',V+'card'),
 fs('equip',1316,1362,420,400), fs('fight',1400,1445,470,step=0.75,cx2=760), fs('fight2',1446,1541,770,step=0.75,hold=20)]
spec={'out':V+'body.mp4','bg':'#0A1226','shots':shots,'texts':[]}
if len(sys.argv)>1:
    M=json.load(open(V+'body-marks.json')); m={n:t for n,t,c in M['shots']}; end=M['seconds']
    spec['texts']=[{"text":"DAY 1","t0":0,"t1":m['blows'],"y":1700,"size":210,"color":"#FFD23C","slam":True},
      {"text":"MAKING A ROBLOX\nPIRATE GAME","t0":m['blows'],"t1":m['arrive'],"y":410,"size":105,"color":"#FFFFFF"},
      {"text":"DAY 1","t0":m['blows'],"t1":m['climb'],"y":250,"size":120,"color":"#FFD23C"},
      {"text":"SEE YOU ON\nDAY 2","t0":m['fight']+4.0,"t1":99,"y":760,"size":140,"color":"#FFD23C","slam":True}]
    hit=m['cal']+0.96
    L=[("[excited] Day one of making a Roblox pirate game.",0.1),("Every boss you beat drops a chest.",m['falls']+0.05),
       ("But the chest doesn't just open. It climbs.",m['arrive']+0.35),("Every rarity is a new roll. And every roll can fail.",m['climb']+0.25),
       ("Legendary... and it keeps going.",m['climb']+3.95),("Mythical. It can stop on any of them.",m['myth']+1.5),("[shocked] Calamity! Look at that luck!",hit+0.05),
       ("The weapon inside? The Great Wave.",m['wave']+0.3),("Watch the luck.",m['card']+0.1),("One in eighty thousand chests.",m['card']+1.8),
       ("[excited] Equipped!",m['equip']+0.15),("First hit with it? Sixteen hundred percent more damage.",m['fight']+0.4),("[excited] Should I keep building? See you on day two!",m['fight']+4.3)]
    fx=[('impact',0.02,-6),('whoosh',m['blows'],-12),('impact',m['falls']+0.05,-7),('whoosh',m['arrive'],-12),('tick',m['claim']+0.5,-12),
        ('tick',m['climb']+0.34,-14),('tick',m['climb']+1.14,-14),('tick',m['climb']+2.18,-14),('tick',m['climb']+3.2,-14),('impact',m['climb']+4.0,-9),
        ('impact',m['myth']+1.57,-8),('riser',m['myth']+3.4,-13),('glitch',m['breath']+0.75,-12),('slam',hit,-6),('impact',hit,-4),
        ('whoosh',m['wave'],-12),('impact',m['card']+1.84,-9),('whoosh',m['equip'],-12),('impact',m['fight']+1.95,-5)]
    base={"family":"o318-devlog","notes":"V1 devlog day 1: the boss chest that climbs, CALAMITY, the first hit +1,625%. Real fight 3x + native 9:16 reveal.",
     "voice":"jessica","model":"eleven_v3","voice_style":"as_written","allow_no_real":True,"auto_captions":False,"outro":{"logo":"L2","vo":"none"},
     "shots":[{"src":spec['out'],"t0":0.0,"dur":end,"frame":{"mode":"fill"}}],"lines":[{"text":t,"at":round(a,3)} for t,a in L],"hit_at":round(hit,3),
     "sfx":[dict(name=n,file=SF+n+'.mp3',at=round(t,3),gain=g) for n,t,g in fx]}
    json.dump(dict(base,id="v1-devlog-day-1",music={"track":"09-chiptune-adventure","gain_db":-15,"start":0.0}),open(V+'v1-devlog-day-1.json','w'),indent=1)
    json.dump(dict(base,id="v1-devlog-day-1-nomusic",music={"file":SF+"silence.wav","gain":-14}),open(V+'v1-devlog-day-1-nomusic.json','w'),indent=1)
json.dump(spec,open(V+'spec.json','w'),indent=1)
