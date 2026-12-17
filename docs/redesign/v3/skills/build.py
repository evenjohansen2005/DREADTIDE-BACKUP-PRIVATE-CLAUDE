# Assembles the Skills board: page.html + nav (from an earlier board) + logic.js with the harbour engine, the sound code and the asset ids.
# usage: python build.py [--mid]      (--mid: start as a player a few bosses in)
import io, sys, json
NL = chr(10)
old = io.open('../old/TrainingDeck.dc.html', encoding='utf-8').read()
doc_head = old[:old.index('<x-dc>') + len('<x-dc>') + 1].replace('Training: the training deck', 'Skills: the dojo')
nav = old[old.index('  <!-- nav -->'):old.index('</x-dc>')]
nav = nav[:nav.index('  <div style="position: absolute; inset: 0; pointer-events: none; box-shadow: inset')] + '</div>' + NL
assert nav.count('{{b.isTrain}}') == 2 and nav.count('{{b.isMore}}') == 1
glow = nav[nav.rindex('<sc-if value="{{b.isTrain}}"'):]; glow = glow[:glow.index('</sc-if>') + len('</sc-if>')]
nav = nav.replace(glow, glow.replace('{{b.isTrain}}', '{{b.isMore}}'))
js = io.open('logic.js', encoding='utf-8').read()
assert js.count('__ASSETS__') == 1 and js.count('/*__ENGINE__*/') == 1 and js.count('/*__AUDIO__*/') == 1
assets = {'moves': json.load(io.open('moves.json', encoding='utf-8')), 'dojo': '/_blob/c9db082eb63eccb75f8d096848f17a30', 'fruit': '/_blob/465e669d276e6488e83fdf8a0c63b384', 'icons': '/_blob/8b41b742cfc9a71c2ba5ff0c95ea950c', 'sfx': json.load(io.open('../rolls5/sfx.json', encoding='utf-8'))}
js = js.replace('__ASSETS__', json.dumps(assets)).replace('/*__ENGINE__*/', io.open('engine.js', encoding='utf-8').read()).replace('/*__AUDIO__*/', io.open('../rolls5/audio.js', encoding='utf-8').read())
props = '{"sound":{"editor":"boolean","default":true},"$preview":{"width":1280,"height":720}}'
out = doc_head + io.open('page.html', encoding='utf-8').read() + nav + '</x-dc>' + NL + '<script type="text/x-dc" data-dc-script data-props=' + "'" + props + "'" + '>' + NL + js + '</script>' + NL + '</body>' + NL + '</html>' + NL
io.open('../project/Skills2.dc.html', 'w', encoding='utf-8', newline=NL).write(out)
print('built Skills2.dc.html', len(out))
