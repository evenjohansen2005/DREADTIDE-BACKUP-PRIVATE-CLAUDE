# Assembles the training-ground board: page.html + nav (from the earlier board) + logic.js with the uploaded art ids.
# usage: python build3d.py [out file name, default TrainingGround.dc.html]
import io, sys, json
old = io.open('../old/TrainingDeck.dc.html', encoding='utf-8').read()
doc_head = old[:old.index('<x-dc>') + len('<x-dc>\n')]
nav = old[old.index('  <!-- nav -->'):old.index('</x-dc>')]
# the old nav block ends with a vignette and the closing tag of the root; keep only the nav and close the root ourselves
nav = nav[:nav.index('  <div style="position: absolute; inset: 0; pointer-events: none; box-shadow: inset')] + '</div>\n'
assets = io.open('assets.json', encoding='utf-8').read()
js = io.open('logic.js', encoding='utf-8').read()
assert js.count('__ASSETS__') == 1
js = js.replace('__ASSETS__', assets.strip())
assert js.count('__DEBUG__') == 1
js = js.replace('__DEBUG__', 'true' if '--debug' in sys.argv else 'false')
if '--open' in sys.argv:  # for looking at King's Haki without playing up to it
    assert js.count("open: false, lock: 'Opens at Body 25'") == 1
    js = js.replace("open: false, lock: 'Opens at Body 25'", "open: true, lock: 'Opens at Body 25'")
props = '{"sound":{"editor":"boolean","default":true},"unlockKing":{"editor":"boolean","default":false},"$preview":{"width":1280,"height":720}}'
out = doc_head + io.open('page.html', encoding='utf-8').read() + nav + "</x-dc>\n<script type=\"text/x-dc\" data-dc-script data-props='" + props + "'>\n" + js + "</script>\n</body>\n</html>\n"
args = [a for a in sys.argv[1:] if not a.startswith('--')]
name = args[0] if args else 'TrainingGround.dc.html'
io.open('../project/' + name, 'w', encoding='utf-8', newline='\n').write(out)
print('built', name, len(out))
