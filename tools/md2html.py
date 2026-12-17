# md2html.py: a tiny markdown -> readable HTML page (headings, bold, tables, lists, paragraphs). For sending brainstorms to the owner.
# usage: python3 tools/md2html.py out.html "Title" in1.md [in2.md ...]
import sys, html, re
out, title, files = sys.argv[1], sys.argv[2], sys.argv[3:]
def inline(t):
    t = html.escape(t)
    t = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', t)
    t = re.sub(r'(?<!\*)\*(?!\*)(.+?)\*(?!\*)', r'<i>\1</i>', t)
    return t
def conv(md):
    lines = md.split('\n'); o = []; i = 0; para = []; inlist = None
    def flush():
        nonlocal para
        if para: o.append('<p>' + inline(' '.join(para)) + '</p>'); para = []
    def closelist():
        nonlocal inlist
        if inlist: o.append('</%s>' % inlist); inlist = None
    while i < len(lines):
        L = lines[i]
        if L.startswith('|') and i + 1 < len(lines) and re.match(r'^\|[\s\-:|]+\|\s*$', lines[i + 1]):
            flush(); closelist()
            hdr = [c.strip() for c in L.strip().strip('|').split('|')]; i += 2; rows = []
            while i < len(lines) and lines[i].startswith('|'):
                rows.append([c.strip() for c in lines[i].strip().strip('|').split('|')]); i += 1
            o.append('<table><tr>' + ''.join('<th>%s</th>' % inline(c) for c in hdr) + '</tr>' + ''.join('<tr>' + ''.join('<td>%s</td>' % inline(c) for c in r) + '</tr>' for r in rows) + '</table>')
            continue
        m = re.match(r'^(#{1,4})\s+(.*)', L)
        if m: flush(); closelist(); n = len(m.group(1)); o.append('<h%d>%s</h%d>' % (n, inline(m.group(2)), n)); i += 1; continue
        m = re.match(r'^\s*[-*]\s+(.*)', L)
        if m:
            flush()
            if inlist != 'ul': closelist(); o.append('<ul>'); inlist = 'ul'
            o.append('<li>' + inline(m.group(1)) + '</li>'); i += 1; continue
        m = re.match(r'^\s*\d+\.\s+(.*)', L)
        if m and not L.startswith('**'):
            flush()
            if inlist != 'ol': closelist(); o.append('<ol>'); inlist = 'ol'
            o.append('<li>' + inline(m.group(1)) + '</li>'); i += 1; continue
        if not L.strip(): flush(); closelist(); i += 1; continue
        closelist(); para.append(L.strip()); i += 1
    flush(); closelist(); return '\n'.join(o)
body = '\n<hr>\n'.join(conv(open(f, encoding='utf-8').read()) for f in files)
css = """body{background:#17121f;color:#efe6d8;font:17px/1.6 Georgia,serif;max-width:860px;margin:0 auto;padding:28px 22px 80px}
h1{color:#ffd23c;font:700 28px/1.25 system-ui,sans-serif;margin:34px 0 10px}h2{color:#7fd8ff;font:700 21px system-ui,sans-serif;margin:30px 0 8px;border-bottom:1px solid #3a2f4a;padding-bottom:4px}
h3{color:#ffb0c8;font:700 18px system-ui,sans-serif}b{color:#fff3d6}p{margin:10px 0}li{margin:4px 0}hr{border:0;border-top:3px double #5a4a70;margin:50px 0}
table{border-collapse:collapse;margin:14px 0;font:15px system-ui,sans-serif}td,th{border:1px solid #4a3d5c;padding:6px 9px;vertical-align:top}th{background:#2a2138;color:#ffd23c}"""
open(out, 'w', encoding='utf-8').write('<!DOCTYPE html><html><head><meta charset="utf-8"><title>%s</title><style>%s</style></head><body>%s</body></html>' % (html.escape(title), css, body))
print('wrote', out)
