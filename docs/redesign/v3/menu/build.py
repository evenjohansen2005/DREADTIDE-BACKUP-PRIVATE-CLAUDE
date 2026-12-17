# Assembles the Menu board: page.html + nav (from an earlier board) + logic.js with the harbour engine, the sound code and the asset ids.
# usage: python build.py [--mid]      (--mid: start as a player a few bosses in)
import io, sys, json
NL = chr(10)
old = io.open('../old/TrainingDeck.dc.html', encoding='utf-8').read()
doc_head = old[:old.index('<x-dc>') + len('<x-dc>') + 1].replace('Training: the training deck', 'Menu: the bar and the popup')
nav = ''      # this board IS the bar: it brings its own
js = io.open('logic.js', encoding='utf-8').read()
assert js.count('__ASSETS__') == 1 and js.count('/*__ENGINE__*/') == 1 and js.count('/*__AUDIO__*/') == 1
assets = {'nav': '/_blob/8b41b742cfc9a71c2ba5ff0c95ea950c', 'sea': '/_blob/7760b3c5749c565f9febb2483dcab90f', 'harbour': '/_blob/b7e4e7c64d7d216636909c1a1b965667', 'pier': '/_blob/23bdfbbec89f4f1844cbace867c8f99c', 'cabin': '/_blob/ed54af68add5f22608383092a10a5d7e', 'phoenix': '/_blob/ff52b87586065b5b550ef14a2e813c48', 'hold': '/_blob/d0d19c6ee09c20932ce2b931cc32ed7f', 'sfx': json.load(io.open('../rolls5/sfx.json', encoding='utf-8'))}
js = js.replace('__ASSETS__', json.dumps(assets)).replace('/*__ENGINE__*/', io.open('engine.js', encoding='utf-8').read()).replace('/*__AUDIO__*/', io.open('../rolls5/audio.js', encoding='utf-8').read())
props = '{"sound":{"editor":"boolean","default":true},"$preview":{"width":1280,"height":720}}'
out = doc_head + io.open('page.html', encoding='utf-8').read() + nav + '</x-dc>' + NL + '<script type="text/x-dc" data-dc-script data-props=' + "'" + props + "'" + '>' + NL + js + '</script>' + NL + '</body>' + NL + '</html>' + NL
io.open('../project/Menu2.dc.html', 'w', encoding='utf-8', newline=NL).write(out)
print('built Menu2.dc.html', len(out))
