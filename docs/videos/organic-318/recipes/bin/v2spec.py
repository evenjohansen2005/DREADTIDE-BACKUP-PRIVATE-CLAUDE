import json
V='/tmp/claude-0/s/221222728680/scratchpad/318v/v2/'
def sh(name,d,a,b,step=1.0,**k): return dict(name=name,dir=V+d,a=a,b=b,step=step,k=1,**k)
shots=[sh('hook','hook',0,26,flash=[0,0.06,'#E8FFF9',0.7]),
 sh('c1','p01',0,None), sh('c2','p02',0,None), sh('c3','p03',30,None,1.5), sh('c4','p04',40,None,1.5), sh('c5','p05',38,None,1.5),
 sh('c6','q06',45,None,1.4), sh('c7','p06',70,None,1.3),
 sh('c8a','p08',30,104), sh('c8b','p08',122,None),
 sh('c9a','q09',20,62), sh('c9b','q09',110,None),
 sh('c10a','p10',0,58,2.0), sh('c10b','p10',59,189,1.3), sh('c10black','p10',190,200), sh('c10break','p10',212,245),
 sh('c10cal','p10',261,370), sh('c10wave','p10',371,448), dict(name='c10card',dir='/tmp/claude-0/s/221222728680/scratchpad/318v/v1/card',a=0,b=None,step=1.0,k=1,hold=12)]
spec={'out':V+'body.mp4','bg':'#0A1226','shots':shots,'texts':[]}
json.dump(spec,open(V+'spec.json','w'),indent=1)
