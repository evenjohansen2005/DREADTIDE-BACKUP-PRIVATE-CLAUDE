# Assembles the Rolls v5 page board: page.html + nav (from an earlier board) + logic.js with the 3D engine and the art ids.
# usage: python build_page.py [--fate=Epic] [--new]
import io, sys
NL = chr(10)
old = io.open('../old/TrainingDeck.dc.html', encoding='utf-8').read()
doc_head = old[:old.index('<x-dc>') + len('<x-dc>') + 1].replace('Training: the training deck', 'Rolls v5: the page')
nav = old[old.index('  <!-- nav -->'):old.index('</x-dc>')]
nav = nav[:nav.index('  <div style="position: absolute; inset: 0; pointer-events: none; box-shadow: inset')] + '</div>' + NL
assert nav.count('{{b.isTrain}}') == 2 and nav.count('{{b.isRolls}}') == 1
glow = nav[nav.rindex('<sc-if value="{{b.isTrain}}"'):]; glow = glow[:glow.index('</sc-if>') + len('</sc-if>')]
nav = nav.replace(glow, glow.replace('{{b.isTrain}}', '{{b.isRolls}}'))
js = io.open('logic.js', encoding='utf-8').read()
assert js.count('__ASSETS__') == 1 and js.count('/*__ENGINE__*/') == 1 and js.count('/*__AUDIO__*/') == 1
import json
assets = json.load(io.open('../rolls4/assets.json', encoding='utf-8')); assets['sfx'] = json.load(io.open('sfx.json', encoding='utf-8'))
js = js.replace('__ASSETS__', json.dumps(assets)).replace('/*__ENGINE__*/', io.open('engine.js', encoding='utf-8').read()).replace('/*__AUDIO__*/', io.open('audio.js', encoding='utf-8').read())
props = '{"nextRoll":{"editor":"enum","options":["by the odds","Common","Uncommon","Rare","Epic","Legendary","Mythical","Secret"],"default":"by the odds"},"newPlayer":{"editor":"boolean","default":false},"stash2":{"editor":"boolean","default":false},"lite":{"editor":"boolean","default":false},"sound":{"editor":"boolean","default":true},"$preview":{"width":1280,"height":720}}'
fate = [x.split('=')[1] for x in sys.argv if x.startswith('--fate=')]
if fate: props = props.replace('"default":"by the odds"', '"default":"' + fate[0] + '"')
if '--lite' in sys.argv: props = props.replace('"lite":{"editor":"boolean","default":false}', '"lite":{"editor":"boolean","default":true}')
if '--new' in sys.argv: props = props.replace('"newPlayer":{"editor":"boolean","default":false}', '"newPlayer":{"editor":"boolean","default":true}')
out = doc_head + io.open('page.html', encoding='utf-8').read() + nav + '</x-dc>' + NL + '<script type="text/x-dc" data-dc-script data-props=' + "'" + props + "'" + '>' + NL + js + '</script>' + NL + '</body>' + NL + '</html>' + NL
io.open('../project/Rolls5.dc.html', 'w', encoding='utf-8', newline=NL).write(out)
print('built Rolls5.dc.html', len(out))
