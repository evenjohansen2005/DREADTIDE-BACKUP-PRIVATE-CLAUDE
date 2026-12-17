# Assembles the Rolls board: page.html + nav (from an earlier board) + logic.js with the uploaded art ids.
# usage: python build.py [out file name, default RollsShrine.dc.html]
import io, sys, json
old = io.open('../old/TrainingDeck.dc.html', encoding='utf-8').read()
doc_head = old[:old.index('<x-dc>') + len('<x-dc>\n')]
nav = old[old.index('  <!-- nav -->'):old.index('</x-dc>')]
nav = nav[:nav.index('  <div style="position: absolute; inset: 0; pointer-events: none; box-shadow: inset')] + '</div>\n'
# this board is the REROLLS tab: move the lit marker from the TRAIN tab
assert nav.count('{{b.isTrain}}') == 2 and nav.count('{{b.isRolls}}') == 1
glow = nav[nav.rindex('<sc-if value="{{b.isTrain}}"'):]; glow = glow[:glow.index('</sc-if>') + len('</sc-if>')]
nav = nav.replace(glow, glow.replace('{{b.isTrain}}', '{{b.isRolls}}'))
js = io.open('logic.js', encoding='utf-8').read()
assert js.count('__ASSETS__') == 1
js = js.replace('__ASSETS__', io.open('assets.json', encoding='utf-8').read().strip())
props = '{"player":{"editor":"enum","options":["returning","first time"],"default":"returning"},"nextRoll":{"editor":"enum","options":["by the odds","Epic","Legendary","Mythical","Secret"],"default":"by the odds"},"sound":{"editor":"boolean","default":true},"$preview":{"width":1280,"height":720}}'
if '--first' in sys.argv: props = props.replace('"default":"returning"', '"default":"first time"')
fate = [x.split('=')[1] for x in sys.argv if x.startswith('--fate=')]
if fate:  # a look-at build where every roll is that rarity
    props = props.replace('"default":"by the odds"', '"default":"' + fate[0] + '"')
out = doc_head + io.open('page.html', encoding='utf-8').read() + nav + "</x-dc>\n<script type=\"text/x-dc\" data-dc-script data-props='" + props + "'>\n" + js + "</script>\n</body>\n</html>\n"
args = [a for a in sys.argv[1:] if not a.startswith('--')]
name = args[0] if args else 'RollsShrine.dc.html'
io.open('../project/' + name, 'w', encoding='utf-8', newline='\n').write(out)
print('built', name, len(out))
