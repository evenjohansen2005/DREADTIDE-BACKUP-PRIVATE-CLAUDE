import json
V='/tmp/claude-0/s/221222728680/scratchpad/318v/v2/'; SF='/tmp/claude-0/s/221222728680/scratchpad/318v/sfx/'
sp=json.load(open(V+'spec.json')); M=json.load(open(V+'body-marks.json')); m={n:t for n,t,c in M['shots']}; end=M['seconds']
starts=[('c1',1),('c2',2),('c3',3),('c4',4),('c5',5),('c6',6),('c7',7),('c8a',8),('c9a',9)]
nxt={'c1':'c2','c2':'c3','c3':'c4','c4':'c5','c5':'c6','c6':'c7','c7':'c8a','c8a':'c9a','c9a':'c10a'}
T=[{"text":"ONE OF THESE\nIS CALAMITY","t0":0,"t1":m['c1'],"y":1690,"size":118,"color":"#19D3C5","slam":True}]
for n,i in starts: T.append({"text":"CHEST %d/10"%i,"t0":m[n],"t1":m[nxt[n]],"y":1715,"size":112,"color":"#FFD23C","slam":True})
T.append({"text":"LAST CHEST","t0":m['c10a'],"t1":m['c10cal'],"y":1715,"size":112,"color":"#FF2E63","slam":True})
sp['texts']=T; json.dump(sp,open(V+'spec.json','w'),indent=1)
hit=m['c10cal']+0.96
lines=[{"text":"[excited] Ten chests. One of them is Calamity.","at":0.1,"caption":False},
 {"text":"[sighs] Common... again.","at":m['c2']+0.74,"caption":False},
 {"text":"[excited] Epic!","at":m['c6']+0.42,"caption":False},
 {"text":"Epic... again.","at":m['c7']+0.15,"caption":False},
 {"text":"[excited] Legendary!","at":m['c8a']+2.23,"caption":False},
 {"text":"[shocked] Mythical?!","at":m['c9b']+0.74,"caption":False},
 {"text":"Last chest.","at":m['c10a']+0.05,"caption":False},
 {"text":"[shocked] CALAMITY!","at":hit+0.05,"caption":False},
 {"text":"[excited] One in eighty thousand.","at":m['c10card']+1.85,"caption":False}]
fx=[]
for n,i in starts+[('c10a',10)]: fx.append(('whoosh',m[n],-14)); fx.append(('tick',m[n]+0.02,-12))
fx+= [('impact',m['c8a']+2.2,-7),('impact',m['c9b']+0.72,-7),('riser',m['c10b']+1.5,-12),('slam',hit,-6),('impact',hit,-4),('glitch',m['c10break'],-12),
      ('whoosh',m['c10wave'],-12),('impact',m['c10wave']+1.0,-8),('impact',m['c10card']+1.84,-8),('impact',0.02,-6)]
base={"family":"o318-ten-chests","notes":"V2 pull session: 10 chests, counter, near misses, CALAMITY last. Native 9:16 reveal (whole pixels).",
 "voice":"jessica","model":"eleven_v3","voice_style":"as_written","allow_no_real":True,"auto_captions":False,"outro":{"logo":"L2","vo":"none"},
 "shots":[{"src":V+'body.mp4',"t0":0.0,"dur":end,"frame":{"mode":"fill"}}],"lines":lines,"hit_at":round(hit,3),
 "sfx":[dict(name=n,file=SF+n+'.mp3',at=round(t,3),gain=g) for n,t,g in fx]}
json.dump(dict(base,id="v2-ten-chests",music={"track":"13-calamity-synth","gain_db":-12,"start":0.0}),open(V+'v2-ten-chests.json','w'),indent=1)
json.dump(dict(base,id="v2-ten-chests-nomusic",music={"file":SF+"silence.wav","gain":-14}),open(V+'v2-ten-chests-nomusic.json','w'),indent=1)
print('hit',hit,'end',end)
