# Re-light the demo's intro (home_v2.dc.html). Run ONCE after intro_v2.py. Every edit must match exactly.
import io
NL = chr(10)
p = 'home_v2.dc.html'
s = io.open(p, encoding='utf-8').read()
def one(a, z, n=1):
    global s
    assert s.count(a) == n, (s.count(a), n, a[:90]); s = s.replace(a, z)

# 1. LOADING: first light. The night sky turns to day as the loading goes; the light rises behind the compass and breaks out when the course locks.
one('''  <!-- ============ LOADING: stars, chart grid, HUD, instrument ============ -->
  <div style="position: absolute; inset: 0; {{starShift}}">''',
'''  <!-- ============ LOADING: first light, stars, chart grid, HUD, instrument ============ -->
  <div style="position: absolute; left: 0; right: 0; top: 0; height: 420px; overflow: hidden; pointer-events: none">
    <div style="position: absolute; inset: 0; background: linear-gradient(180deg, #071A56 0%, #103A9C 48%, #2A62C6 78%, #E8884A 93%, #FFD27A 100%); {{dawnSky}}"></div>
    <div style="position: absolute; left: -100px; width: 1000px; height: 800px; background: repeating-conic-gradient(from 0deg at 50% 50%, rgba(255,230,150,0) 0 7deg, rgba(255,230,150,.26) 7deg 9.5deg); -webkit-mask-image: radial-gradient(circle at 50% 50%, #000 0, transparent 60%); mask-image: radial-gradient(circle at 50% 50%, #000 0, transparent 60%); {{rayStyle}}"><div style="position: absolute; inset: 0; animation: spin 90s linear infinite"></div></div>
    <div style="position: absolute; left: 100px; width: 600px; height: 600px; border-radius: 50%; background: radial-gradient(circle, #FFFBE0 0 20%, #FFE27A 30%, rgba(255,190,80,.6) 40%, rgba(255,150,60,.22) 56%, rgba(255,140,60,0) 70%); {{sunStyle}}"></div>
  </div>
  <div style="position: absolute; left: 0; right: 0; top: 420px; bottom: 0; pointer-events: none; background: linear-gradient(180deg, #1F66B4 0%, #0E3C80 38%, #071C46 100%); {{dawnSea}}"></div>
  <div style="position: absolute; left: 270px; top: 420px; width: 260px; height: 300px; pointer-events: none; background: linear-gradient(180deg, rgba(255,226,138,.9), rgba(255,190,90,.28) 50%, rgba(255,190,90,0)); -webkit-mask-image: linear-gradient(90deg, transparent, #000 38%, #000 62%, transparent); mask-image: linear-gradient(90deg, transparent, #000 38%, #000 62%, transparent); {{pathStyle}}"><div style="position: absolute; inset: 0; background: repeating-linear-gradient(180deg, rgba(7,28,70,0) 0 9px, rgba(7,28,70,.5) 9px 13px); animation: floor 1.6s linear infinite"></div></div>
  <div style="position: absolute; inset: 0; {{starShift}}">''')
# the conic rays must turn: move the pattern onto the turning child
one('''background: repeating-conic-gradient(from 0deg at 50% 50%, rgba(255,230,150,0) 0 7deg, rgba(255,230,150,.26) 7deg 9.5deg); -webkit-mask-image: radial-gradient(circle at 50% 50%, #000 0, transparent 60%); mask-image: radial-gradient(circle at 50% 50%, #000 0, transparent 60%); {{rayStyle}}"><div style="position: absolute; inset: 0; animation: spin 90s linear infinite"></div></div>''',
    '''-webkit-mask-image: radial-gradient(circle at 50% 50%, #000 0, transparent 60%); mask-image: radial-gradient(circle at 50% 50%, #000 0, transparent 60%); {{rayStyle}}"><div style="position: absolute; inset: 0; background: repeating-conic-gradient(from 0deg at 50% 50%, rgba(255,230,150,0) 0 7deg, rgba(255,230,150,.26) 7deg 9.5deg); animation: spin 90s linear infinite"></div></div>''')
one("      starShift: 'transform:translate(' + (-px * 6).toFixed(1) + 'px,' + (-py * 4).toFixed(1) + 'px)',",
    """      starShift: 'transform:translate(' + (-px * 6).toFixed(1) + 'px,' + (-py * 4).toFixed(1) + 'px);opacity:' + (1 - 0.9 * dawn).toFixed(2),
      dawnSky: 'opacity:' + dawn.toFixed(3), dawnSea: 'opacity:' + (0.92 * dawn).toFixed(3),
      sunStyle: 'top:' + (sunY - 300).toFixed(0) + 'px;opacity:' + (0.2 + 0.8 * dawn).toFixed(2) + ';transform:scale(' + (0.7 + 0.3 * dawn + sunPop).toFixed(3) + ')',
      rayStyle: 'top:' + (sunY - 400).toFixed(0) + 'px;opacity:' + Math.min(1, dawn * dawn * 0.75 + sunPop * 2).toFixed(2),
      pathStyle: 'opacity:' + (dawn * dawn).toFixed(2),""")
one("    var cur4 = Math.min(3, done),", "    var dawn = locked ? 1 : out3(overall), sunY = 470 - 120 * dawn, sunPop = locked ? 0.3 * Math.exp(-sinceLock / 260) : 0;" + NL + "    var cur4 = Math.min(3, done),")
# text that now sits on a lit sky
one('font-size: 11px; letter-spacing: 4px; color: #8FA3C6"><span>{{haulLabel}}</span>', 'font-size: 11px; letter-spacing: 4px; color: #DCE8FF; text-shadow: 0 1px 6px rgba(3,10,40,.8)"><span>{{haulLabel}}</span>')
one('<div style="margin-top: 8px; font-size: 15px; font-weight: 700; color: #DCE4F0">{{haulNote}}</div>', '<div style="margin-top: 8px; font-size: 15px; font-weight: 700; color: #FFFFFF; text-shadow: 0 1px 6px rgba(3,10,40,.8)">{{haulNote}}</div>')
one('<span style="font-size: 13.5px; font-weight: 700; color: #A8B8D2">{{tapNote}}</span>', '<span style="font-size: 13.5px; font-weight: 700; color: #F2F6FF; text-shadow: 0 1px 6px rgba(3,10,40,.85)">{{tapNote}}</span>')
one('<span style="font-family: \'Roboto Mono\', monospace; font-size: 13px; font-weight: 700; color: #8296BA">/ 50</span></div>' + NL + '    </div>' + NL + '    <div style="margin-top: 14px; height: 6px; border-radius: 6px; background: rgba(255,255,255,.08);',
    '<span style="font-family: \'Roboto Mono\', monospace; font-size: 13px; font-weight: 700; color: #E6EEFF; text-shadow: 0 1px 6px rgba(3,10,40,.85)">/ 50</span></div>' + NL + '    </div>' + NL + '    <div style="margin-top: 14px; height: 6px; border-radius: 6px; background: rgba(3,10,40,.45);')
one('<span style="font-size: 14px; font-weight: 800; color: #C9D6EC">{{stageText}}</span><span style="font-family: \'Roboto Mono\', monospace; font-weight: 700; font-size: 13px; color: #8FA3C6">{{assetsPct}}</span>',
    '<span style="font-size: 14px; font-weight: 800; color: #FFFFFF">{{stageText}}</span><span style="font-family: \'Roboto Mono\', monospace; font-weight: 700; font-size: 13px; color: #C9D9FF">{{assetsPct}}</span>')
one('<div style="margin-top: 22px; font-size: 13.5px; font-weight: 700; color: #8FA3C6">{{tipText}}</div>', '<div style="margin-top: 22px; font-size: 13.5px; font-weight: 700; color: #C9D9FF">{{tipText}}</div>')
one('<sc-for list="{{stages}}" as="g" hint-placeholder-count="4"><div style="flex: 1; height: 5px; border-radius: 5px; background: rgba(255,255,255,.1); overflow: hidden">', '<sc-for list="{{stages}}" as="g" hint-placeholder-count="4"><div style="flex: 1; height: 5px; border-radius: 5px; background: rgba(3,10,40,.5); overflow: hidden">')

# 2. THE SCENE (title and Home): give the painting its light back
one('<img src="/_blob/ad7bf6aba1cab32bc7e3192c795d425d" alt="" style="position: absolute; left: -60px; top: -50px; width: 1400px; height: 820px; object-fit: cover; object-position: 50% 60%">',
    '<img src="/_blob/ad7bf6aba1cab32bc7e3192c795d425d" alt="" style="position: absolute; left: -60px; top: -50px; width: 1400px; height: 820px; object-fit: cover; object-position: 50% 60%; filter: brightness(1.34) saturate(1.32) contrast(1.04)">' + NL +
    '            <div style="position: absolute; left: 90px; top: 190px; width: 1100px; height: 360px; background: radial-gradient(ellipse at 50% 50%, rgba(255,220,130,.5), rgba(255,170,60,.2) 42%, rgba(255,150,60,0) 70%); mix-blend-mode: screen; animation: glow 5s ease-in-out infinite"></div>')
one('<img src="/_blob/67cbef7ea422f78b722c1c451c626f3b" alt="" style="position: absolute; left: -60px; top: -50px; width: 1400px; height: 820px; object-fit: cover; object-position: 50% 50%">',
    '<img src="/_blob/67cbef7ea422f78b722c1c451c626f3b" alt="" style="position: absolute; left: -60px; top: -50px; width: 1400px; height: 820px; object-fit: cover; object-position: 50% 50%; filter: brightness(1.1) saturate(1.2)">')
one("background: linear-gradient(90deg, rgba(4,8,18,.80) 0%, rgba(4,8,18,.36) 48%, rgba(4,8,18,0) 70%), linear-gradient(180deg, rgba(4,8,18,.40) 0%, rgba(4,8,18,0) 28%, rgba(4,8,18,.62) 100%)",
    "background: linear-gradient(90deg, rgba(4,8,18,.56) 0%, rgba(4,8,18,.22) 46%, rgba(4,8,18,0) 66%), linear-gradient(180deg, rgba(4,8,18,.16) 0%, rgba(4,8,18,0) 24%, rgba(4,8,18,.34) 100%)")
one("box-shadow: inset 0 0 190px 50px rgba(0,0,0,.62)", "box-shadow: inset 0 0 150px 24px rgba(0,0,0,.36)")
one('<img src="/_blob/01122877f6f1ec5024f8a0361dc93d13" alt="" style="width: 74px; filter: brightness(.55) saturate(.8) drop-shadow(0 6px 4px rgba(0,0,0,.5)); animation: bob 2.6s ease-in-out infinite">',
    '<img src="/_blob/01122877f6f1ec5024f8a0361dc93d13" alt="" style="width: 74px; filter: brightness(.8) drop-shadow(0 6px 4px rgba(0,0,0,.5)); animation: bob 2.6s ease-in-out infinite">')
# small texts that now sit on a lit sky get a shadow of their own
one("letter-spacing: 7px; color: #FFE7A0; animation: up .45s ease-out .9s both\">SET SAIL. GROW STRONGER.", "letter-spacing: 7px; color: #FFF3C8; text-shadow: 0 2px 8px rgba(0,0,0,.95), 0 0 3px rgba(0,0,0,.9); animation: up .45s ease-out .9s both\">SET SAIL. GROW STRONGER.")
one('<span style="font-family: Michroma, sans-serif; font-size: 10.5px; letter-spacing: 3px; color: #C9D6EC">ARC 18 OF 18 · NEW WORLD</span>', '<span style="font-family: Michroma, sans-serif; font-size: 10.5px; letter-spacing: 3px; color: #FFFFFF; text-shadow: 0 2px 8px rgba(0,0,0,.95), 0 0 3px rgba(0,0,0,.9)">ARC 18 OF 18 · NEW WORLD</span>')
one("font-size: 15px; font-weight: 700; line-height: 1.4; color: #DCE4F0; animation: up .4s ease-out .5s both\">A country of samurai", "font-size: 15px; font-weight: 700; line-height: 1.4; color: #FFFFFF; text-shadow: 0 2px 8px rgba(0,0,0,.95), 0 0 3px rgba(0,0,0,.9); animation: up .4s ease-out .5s both\">A country of samurai")
io.open(p, 'w', encoding='utf-8', newline=NL).write(s)
print('relit', len(s))
