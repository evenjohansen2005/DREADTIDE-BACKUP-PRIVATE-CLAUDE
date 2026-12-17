# Assembles the Fishing board: page.html + nav (from an earlier board) + logic.js with the harbour engine, the sound code and the asset ids.
# usage: python build.py [--mid]      (--mid: start as a player a few bosses in)
import io, sys, json
NL = chr(10)
old = io.open('../old/TrainingDeck.dc.html', encoding='utf-8').read()
doc_head = old[:old.index('<x-dc>') + len('<x-dc>') + 1].replace('Training: the training deck', 'Fishing: the pier at sunset')
nav = old[old.index('  <!-- nav -->'):old.index('</x-dc>')]
nav = nav[:nav.index('  <div style="position: absolute; inset: 0; pointer-events: none; box-shadow: inset')] + '</div>' + NL
assert nav.count('{{b.isTrain}}') == 2 and nav.count('{{b.isMore}}') == 1
glow = nav[nav.rindex('<sc-if value="{{b.isTrain}}"'):]; glow = glow[:glow.index('</sc-if>') + len('</sc-if>')]
nav = nav.replace(glow, glow.replace('{{b.isTrain}}', '{{b.isMore}}'))
js = io.open('logic.js', encoding='utf-8').read()
assert js.count('__ASSETS__') == 1 and js.count('/*__ENGINE__*/') == 1 and js.count('/*__AUDIO__*/') == 1
assets = {'pier': '/_blob/23bdfbbec89f4f1844cbace867c8f99c', 'catches': '/_blob/431558d96dd0ce45563ce99bc3e88912', 'sfx': json.load(io.open('../rolls5/sfx.json', encoding='utf-8'))}
js = js.replace('__ASSETS__', json.dumps(assets)).replace('/*__ENGINE__*/', io.open('engine.js', encoding='utf-8').read()).replace('/*__AUDIO__*/', io.open('../rolls5/audio.js', encoding='utf-8').read())
props = '{"start":{"editor":"enum","options":["new player","a few bosses in"],"default":"new player"},"nextCatch":{"editor":"enum","options":["by the odds","Old Boot","Small Fish","Reef Fish","Big Fish","Golden Fish","Supply Crate","Treasure Chest","Devil Fruit"],"default":"by the odds"},"sound":{"editor":"boolean","default":true},"$preview":{"width":1280,"height":720}}'
if '--mid' in sys.argv: props = props.replace('"default":"new player"', '"default":"a few bosses in"')
out = doc_head + io.open('page.html', encoding='utf-8').read() + nav + '</x-dc>' + NL + '<script type="text/x-dc" data-dc-script data-props=' + "'" + props + "'" + '>' + NL + js + '</script>' + NL + '</body>' + NL + '</html>' + NL
io.open('../project/Fishing2.dc.html', 'w', encoding='utf-8', newline=NL).write(out)
print('built Fishing2.dc.html', len(out))
