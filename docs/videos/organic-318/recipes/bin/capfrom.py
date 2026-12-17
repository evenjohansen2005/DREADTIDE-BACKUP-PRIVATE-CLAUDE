# capfrom.py rendered.json spec.json skip_i,... : word-chunk captions (2-3 words) from the rendered line timings into the spec texts (y 1720, boxed)
import json, sys, re
d = json.load(open(sys.argv[1])); sp = json.load(open(sys.argv[2])); skip = [int(x) for x in sys.argv[3].split(',')] if len(sys.argv) > 3 and sys.argv[3] else []
sp['texts'] = [t for t in sp['texts'] if not t.get('cap')]
for l in d['timeline']['lines']:
    if l['i'] in skip: continue
    words = re.sub(r'\[[^\]]*\]\s*', '', l['text']).upper().replace('...', '').split()
    ch = []; i = 0
    while i < len(words):
        n = 3 if len(words) - i > 4 else (len(words) - i if len(words) - i <= 3 else 2)
        ch.append(words[i:i + n]); i += n
    tot = sum(len(' '.join(c)) for c in ch); t = l['from']
    for c in ch:
        dur = (l['to'] - l['from']) * len(' '.join(c)) / tot
        sp['texts'].append({'text': ' '.join(c), 't0': round(t, 3), 't1': round(t + dur, 3), 'y': 1725, 'size': 96, 'color': '#FFFFFF', 'box': True, 'cap': True, 'maxw': 980}); t += dur
json.dump(sp, open(sys.argv[2], 'w'), indent=1); print(len(sp['texts']), 'texts')
