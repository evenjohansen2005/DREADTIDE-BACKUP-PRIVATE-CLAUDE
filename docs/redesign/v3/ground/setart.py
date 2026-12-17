# usage: python setart.py <kind> <s id> <b id> <t id>   -> records an object's uploaded sheets in assets.json
import json, sys, io
a = json.load(io.open('assets.json', encoding='utf-8'))
a['obj'][sys.argv[1]] = {'s': '/_blob/' + sys.argv[2], 'b': '/_blob/' + sys.argv[3], 't': '/_blob/' + sys.argv[4]}
io.open('assets.json', 'w', encoding='utf-8').write(json.dumps(a, indent=1)); print(sorted(a['obj']))
