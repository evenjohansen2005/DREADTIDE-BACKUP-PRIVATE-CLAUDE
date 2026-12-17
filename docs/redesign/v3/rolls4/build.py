# Assembles the Rolls page board: page.html + nav (from an earlier board) + logic.js with the uploaded art ids.
# usage: python build.py [--fate=Epic] [--new]
import io, sys
old = io.open('../old/TrainingDeck.dc.html', encoding='utf-8').read()
doc_head = old[:old.index('<x-dc>') + len('<x-dc>\n')].replace('Training: the training deck', 'Rolls: the page')
nav = old[old.index('  <!-- nav -->'):old.index('</x-dc>')]
nav = nav[:nav.index('  <div style="position: absolute; inset: 0; pointer-events: none; box-shadow: inset')] + '</div>\n'
assert nav.count('{{b.isTrain}}') == 2 and nav.count('{{b.isRolls}}') == 1
glow = nav[nav.rindex('<sc-if value="{{b.isTrain}}"'):]; glow = glow[:glow.index('</sc-if>') + len('</sc-if>')]
nav = nav.replace(glow, glow.replace('{{b.isTrain}}', '{{b.isRolls}}'))
js = io.open('logic.js', encoding='utf-8').read()
assert js.count('__ASSETS__') == 1
js = js.replace('__ASSETS__', io.open('assets.json', encoding='utf-8').read().strip())
props = '{"nextRoll":{"editor":"enum","options":["by the odds","Common","Uncommon","Rare","Epic","Legendary","Mythical","Secret"],"default":"by the odds"},"newPlayer":{"editor":"boolean","default":false},"stash2":{"editor":"boolean","default":false},"sound":{"editor":"boolean","default":true},"$preview":{"width":1280,"height":720}}'
fate = [x.split('=')[1] for x in sys.argv if x.startswith('--fate=')]
if fate: props = props.replace('"default":"by the odds"', '"default":"' + fate[0] + '"')
if '--new' in sys.argv: props = props.replace('"newPlayer":{"editor":"boolean","default":false}', '"newPlayer":{"editor":"boolean","default":true}')
out = doc_head + io.open('page.html', encoding='utf-8').read() + nav + "</x-dc>\n<script type=\"text/x-dc\" data-dc-script data-props='" + props + "'>\n" + js + "</script>\n</body>\n</html>\n"
io.open('../project/Rolls.dc.html', 'w', encoding='utf-8', newline='\n').write(out)
print('built Rolls.dc.html', len(out))
