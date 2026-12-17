# builds ../inventory.js from ../inventory.orig.js + the pieces in this folder
import re,io
o=open('../inventory.orig.js',encoding='utf-8').read().split('\n')
cat=open('cat.js',encoding='utf-8').read().rstrip('\n').split('\n')
L=lambda n:n-1
out=o[:L(43)]
col=o[L(43)]
assert col.strip().startswith('var COL')
col=col.replace("B: '#8FE0FF' }","B: '#8FE0FF', "+open('pal.txt').read().strip()+" }")
out.append(col)
out+=o[L(44):L(54)]          # 44..53
assert o[L(54)].strip().startswith('function tooth(') and o[L(56)].strip().startswith('function teethArc')
out+=o[L(57):L(60)]          # 57..59 (paint, cnv, blank)
assert o[L(60)].strip().startswith('/* ---------- THE CAT') and o[L(126)].strip()=='}'
out+=cat
rest=o[L(127):]
rest='\n'.join(rest)
import os
if os.path.exists('pose.js'):
    pose=open('pose.js',encoding='utf-8').read().rstrip('\n')
    a=rest.index('  function showPose(t, p) {'); b=rest.index('  // the cat when nothing is being sold')
    rest=rest[:a]+pose+'\n'+rest[b:]
if os.path.exists('timing.txt'):
    t=open('timing.txt').read().strip()
    a=rest.index('    T.swell = 160;'); b=rest.index('\n',a)
    rest=rest[:a]+'    '+t+rest[b:]
open('../inventory.js','w',encoding='utf-8').write('\n'.join(out)+'\n'+rest)
print('built')
