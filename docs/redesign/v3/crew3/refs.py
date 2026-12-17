# crew3/refs.py: fetch reference pictures for a character from the One Piece wiki and lay them out on one sheet.
#   python3 refs.py list "<Wiki page name>" [word word ...]     every picture on <Name>/Gallery (filtered by any of the words)
#   python3 refs.py get <role> "File Name.png" ["File 2.png" ...]   save as jpg in ref/<role>/ and rebuild ref/<role>/_sheet.jpg
# Rule (docs/blender/04-references.md): at least 8 per character, LOOKED AT, before any modelling. Study material only.
import sys, os, json, hashlib, subprocess, urllib.parse, glob
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/120 Safari/537.36'
def curl(url, out=None):
    a = ['curl', '-sL', '-m', '40', '-A', UA, url] + (['-o', out, '-w', '%{http_code}'] if out else [])
    return subprocess.run(a, capture_output=True, text=True).stdout
def gallery(name):
    names = []; cont = {}
    while True:
        p = {'action': 'query', 'titles': name + '/Gallery', 'prop': 'images', 'imlimit': '500', 'format': 'json'}; p.update(cont)
        d = json.loads(curl('https://onepiece.fandom.com/api.php?' + urllib.parse.urlencode(p)))
        for pg in d['query']['pages'].values(): names += [i['title'][5:] for i in pg.get('images', [])]
        if 'continue' in d: cont = d['continue']
        else: return names
def url(fname):
    fn = fname.replace(' ', '_'); h = hashlib.md5(fn.encode()).hexdigest()
    return 'https://static.wikia.nocookie.net/onepiece/images/%s/%s/%s' % (h[0], h[:2], urllib.parse.quote(fn))
def sheet(role):
    d = os.path.join(HERE, 'ref', role); fs = sorted(f for f in glob.glob(d + '/*.jpg') if not f.endswith('_sheet.jpg'))
    cols = 5; rows = (len(fs) + cols - 1) // cols; W = Image.new('RGB', (cols * 380, rows * 520), (20, 24, 40)); dr = ImageDraw.Draw(W)
    for i, f in enumerate(fs):
        im = Image.open(f); im.thumbnail((370, 490)); x = (i % cols) * 380 + 5; y = (i // cols) * 520 + 5; W.paste(im, (x, y)); dr.text((x + 4, y + 494), os.path.basename(f)[:46], fill=(255, 255, 0))
    W.save(os.path.join(d, '_sheet.jpg'), quality=86); return len(fs)
if __name__ == '__main__':
    if sys.argv[1] == 'list':
        n = gallery(sys.argv[2]); w = [x.lower() for x in sys.argv[3:]]
        for x in n:
            if not w or any(k in x.lower() for k in w): print(x)
    elif sys.argv[1] == 'get':
        role = sys.argv[2]; d = os.path.join(HERE, 'ref', role); os.makedirs(d, exist_ok=True)
        for f in sys.argv[3:]:
            tmp = os.path.join(d, 'tmp.img'); code = curl(url(f), tmp)
            if code == '200': Image.open(tmp).convert('RGB').save(os.path.join(d, f.rsplit('.', 1)[0].replace(' ', '_').replace("'", '').lower() + '.jpg'), quality=88); print('ok ', f)
            else: print('MISS', f, code)
            if os.path.exists(tmp): os.remove(tmp)
        print(sheet(role), 'pictures on', os.path.join(d, '_sheet.jpg'))
