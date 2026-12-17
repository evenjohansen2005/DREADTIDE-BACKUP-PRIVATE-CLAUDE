# Assembles the Rolls v5 test board: secret.html + secret.js with the 3D engine (engine.js) pasted into the class. usage: python build.py
import io
NL = chr(10)
old = io.open('../old/TrainingDeck.dc.html', encoding='utf-8').read()
doc_head = old[:old.index('<x-dc>') + len('<x-dc>') + 1].replace('Training: the training deck', 'Rolls v5: live 3D test')
js = io.open('secret.js', encoding='utf-8').read(); assert js.count('/*__ENGINE__*/') == 1
js = js.replace('/*__ENGINE__*/', io.open('engine.js', encoding='utf-8').read())
props = '{"sound":{"editor":"boolean","default":true},"$preview":{"width":1280,"height":720}}'
out = doc_head + io.open('secret.html', encoding='utf-8').read() + '</x-dc>' + NL + '<script type="text/x-dc" data-dc-script data-props=' + "'" + props + "'" + '>' + NL + js + '</script>' + NL + '</body>' + NL + '</html>' + NL
io.open('../project/RollSecret.dc.html', 'w', encoding='utf-8', newline=NL).write(out)
print('built RollSecret.dc.html', len(out))
