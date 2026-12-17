# Assembles the proving-ring board: header and nav from the earlier Training board, new body and script, drawings embedded.
import io
src = io.open('../old/TrainingDeck.dc.html', encoding='utf-8').read()
head = src[:src.index('  <!-- ============ your body:')]
nav = src[src.index('  <!-- nav -->'):src.index('</x-dc>')]
assert head.count('>TRAINING DECK</h1>') == 1
head = head.replace('>TRAINING DECK</h1>', '>THE PROVING RING</h1>')
assert head.count('@keyframes hop{') == 1
head = head.replace('@keyframes hop{', '@keyframes spin{to{transform:rotate(360deg)}}\n@keyframes hop{')
data = io.open('data.json', encoding='utf-8').read()
js = io.open('script.js', encoding='utf-8').read()
assert js.count('__DATA__') == 1
js = js.replace('__DATA__', data)
props = '{"sound":{"editor":"boolean","default":true},"unlockKing":{"editor":"boolean","default":false},"$preview":{"width":1280,"height":720}}'
out = head + io.open('body.html', encoding='utf-8').read() + nav + "</x-dc>\n<script type=\"text/x-dc\" data-dc-script data-props='" + props + "'>\n" + js + "</script>\n</body>\n</html>\n"
io.open('../project/Training.dc.html', 'w', encoding='utf-8', newline='\n').write(out)
print('built', len(out))
