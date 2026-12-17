# Builds the ONE shareable artifact into game/out/: index.html (the shell: top bar, the page, bottom bar, the MORE popup, Settings as a
# popup), pages/<key>.js (one per board, cut out of project/<Board>.dc.html) and assets/ (copies of the art, see fetch_art.py).
# usage: python fetch_art.py   (once)   then   python build.py
import io, re, json, os, shutil
NL = chr(10)
amap = json.load(io.open('assets/map.json', encoding='utf-8'))
# key -> [board file or None for COMING SOON, name on the bar or tile, cell on the menu's icon sheet (6 x 3), on the bottom bar?]
PAGES = [('home', 'Main', 'HOME', 0, 1), ('fight', None, 'FIGHT', 1, 1), ('jobs', 'Jobs2', 'JOBS', 2, 1), ('rerolls', 'Rolls5', 'REROLLS', 3, 1), ('train', 'TrainingGround', 'TRAIN', 4, 1),
         ('daily', 'Daily2', 'DAILY', 5, 0), ('pass', 'Pass2', 'BATTLE PASS', 6, 0), ('upgrades', 'Upgrades', 'UPGRADES', 7, 0), ('skills', 'Skills2', 'SKILLS', 8, 0), ('gear', 'Gear2', 'GEAR', 15, 0), ('crew', 'Crew2', 'CREW', 10, 0),
         ('dungeon', None, 'DUNGEON', 11, 0), ('fishing', 'Fishing2', 'FISHING', 12, 0), ('rebirth', 'Rebirth2', 'REBIRTH', 13, 0), ('rankings', 'Rank2', 'RANKINGS', 14, 0), ('premium', 'Premium2', 'PREMIUM SHOP', 16, 0), ('settings', 'Settings2', 'SETTINGS', 17, -1)]
LOOK = os.environ.get('LOOK', '')
OUT = 'out_' + LOOK if LOOK else 'out'      # look examples build beside the real one
os.makedirs(OUT + '/pages', exist_ok=True); os.makedirs(OUT + '/assets', exist_ok=True)
for f in amap.values():
    if not os.path.exists(OUT + '/assets/' + f): shutil.copyfile('assets/' + f, OUT + '/assets/' + f)
for n in ('fight', 'dungeon'): shutil.copyfile('../../art/' + n + '.jpg', OUT + '/assets/soon_' + n + '.jpg')
for f in os.listdir('assets'):      # the demo's own sounds (sfx/demo/make.py): always the newest copy
    if f.startswith('s_') or f.startswith('x_'): shutil.copyfile('assets/' + f, OUT + '/assets/' + f)      # s_ = the demo's sounds, x_ = art for the look examples
def local(s): return re.sub(r'/_blob/([0-9a-f]{32})', lambda m: 'assets/' + amap[m.group(1)], s)
def cut(s, a, z):
    assert s.count(a) == 1 and s.count(z) == 1, (a, s.count(a), z, s.count(z)); return s[:s.index(a)] + s[s.index(z):]
def swap(s, pairs):
    for a, z in pairs:
        assert s.count(a) == 1, (s.count(a), a[:80]); s = s.replace(a, z)
    return s
# ONE WALLET (the demo only, the canvas boards are untouched): every board starts from the shell's Beli (window.WALLET, plain Beli) and the shell reads it back.
# Home and Upgrades counted in T and Q while every other board counts a few million, so here those two are relabelled K and M. One list, easy to drop.
# (text to find, text to put, how many times it must be there)
WALLET = {
    'jobs': [('this.wallet = mid ? 184200 : 0', 'this.wallet = window.WALLET', 1)],
    'fishing': [('this.wallet = mid ? 4200000 : 0', 'this.wallet = window.WALLET', 1)],
    'daily': [('this.wallet = 4820000', 'this.wallet = window.WALLET', 1)],
    'pass': [('this.wallet = 4820000', 'this.wallet = window.WALLET', 1)],
    'crew': [('this.wallet = 1250000', 'this.wallet = window.WALLET', 1)],
    'gear': [('this.wallet = this.K.wallet', 'this.wallet = window.WALLET', 1)],
    'upgrades': [('this.beli = 5780', 'this.beli = window.WALLET / 1000', 1),
                 ("(v / 1000).toFixed(2) + 'Q' : v >= 100 ? v.toFixed(0) + 'T' : v.toFixed(1) + 'T'", "(v / 1000).toFixed(2) + 'M' : v >= 100 ? v.toFixed(0) + 'K' : v.toFixed(1) + 'K'", 1),
                 ("'A NORMAL FISH SELLS FOR', 8, 'T']", "'A NORMAL FISH SELLS FOR', 8, 'K']", 1),
                 ('+4.8T every second', '+4.8K every second', 1)],
}
# ONE BELI READOUT (the demo only): the shell's top bar already shows the wallet, so a page's own big coin and number right under it go.
# What stood beside or under them moves up into the space. (text to find, text to put); each must be there exactly once.
COIN = '<div style="width: 40px; height: 40px; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #FFF1B0, #FFC440 45%, #B8780E); border: 2.5px solid #5A3606; box-shadow: 0 0 16px rgba(255,196,64,.6)'
WAL = "transform-origin: 0 50%; {{walStyle}}\">{{walText}}</div>"
ONEBELI = {
    'jobs': [('font-size: 9px; letter-spacing: 2.5px; font-weight: 700; margin-top: 3px; text-shadow: 0 1px 6px #05060E; {{rateStyle}}', 'font-size: 11px; letter-spacing: 2.5px; font-weight: 700; margin-top: 8px; text-shadow: 0 1px 6px #05060E; {{rateStyle}}')],
    'daily': [('<div style="margin-left: 14px; height: 30px; padding: 0 12px;', '<div style="height: 30px; padding: 0 12px;')],
    'pass': [('<div style="margin-left: 14px; height: 30px; padding: 0 12px;', '<div style="height: 30px; padding: 0 12px;')],
    'crew': [('<div style="position: absolute; left: 22px; top: 62px; width: 600px; white-space: nowrap; pointer-events: none">', '<div style="position: absolute; left: 22px; top: 18px; width: 600px; white-space: nowrap; pointer-events: none">')],
    'fishing': [('<div style="position: absolute; left: 22px; top: 66px; width: 236px; height: 70px; border-radius: 14px;', '<div style="position: absolute; left: 22px; top: 16px; width: 236px; height: 70px; border-radius: 14px;')],
}
def onebeli(key, body):
    if key not in ONEBELI: return body
    assert body.count(COIN) == 1 and body.count(WAL) == 1, (key, body.count(COIN), body.count(WAL))
    body = body.replace(COIN, COIN.replace('<div style="', '<div style="display: none; ')).replace(WAL, "display: none; " + WAL)
    return swap(body, ONEBELI[key])
# LOOK EXAMPLES (python build.py with LOOK=sun in the environment): the same pages re-lit as "sunlit and bold", to compare beside the live ones.
# Nothing here is in the normal build. (text to find, text to put); each must be there exactly once.
SUN = {
    'crew': [
        ('"cabin": "/_blob/ed54af68add5f22608383092a10a5d7e"', '"cabin": "assets/x_deck.jpg"'),                                   # the ship's deck at noon instead of the cabin at night
        ('port: [[300, 231, 37], [800, 229, 40]]', 'port: [[-900, -900, 1], [-900, -900, 1]]'),                                   # no portholes to ripple
        ('vig: 0.35, shock: [0, 0, 9, 0], bloom: 0.7 }', 'vig: 0.06, shock: [0, 0, 9, 0], bloom: 0.25 }'),
        ('br = front ? 1 : 0.74;', 'br = front ? 1.06 : 1.0;'),
        ('var L = [[226, 196, 1.2], [732, 232, 0.5], [900, 250, 0.6], [1134, 190, 1.0], [542, 302, 0.55], [1100, 430, 0.9]];', 'var L = [];'),      # no lanterns burning at noon
        ('tint: [br * (0.62 + 0.42 * warm), br * (0.56 + 0.30 * warm), br * (0.62 + 0.10 * warm)]', 'tint: [br * 1.06, br * 1.02, br * 0.96]'),      # daylight on the figures: their own colours
        (": [1.0, 0.62, 0.22], a: f.a,", ": [1.0, 0.93, 0.62], a: f.a,"),                                                         # the rim is the sun
        (": [0.30, 0.44, 0.78]) : st === 'away'", ": [0.75, 0.86, 1.0]) : st === 'away'"),
        ("i === nx ? [0.10, 0.09, 0.10] : [0.045, 0.065, 0.13]", "i === nx ? [0.50, 0.40, 0.24] : [0.30, 0.40, 0.56]"),         # not recruited yet: a pale shape in the sea haze, not a black blob
        ("vec3 c=t.rgb*uTint+uRimCol*rim*.85;", "float o=0.;for(int k=0;k<8;k++){float g=float(k)*.7854;o=max(o,texture2D(uTex,vT+vec2(cos(g),sin(g))*uPx*3.2).a);}vec3 c=t.rgb*uTint+uRimCol*rim*.55;"),
        ("gl_FragColor=vec4(c*a*uA,a*uA);}');", "float e=clamp(o-a,0.,1.);gl_FragColor=vec4((c*a+vec3(.13,.07,.04)*e*(1.-.55*uSil))*uA,max(a,e*(1.-.55*uSil))*uA);}');"),      # a drawn ink line round every figure
    ],
}
SUN['rebirth'] = [      # the sleeping phoenix is not ash until the boss falls: its embers glow brighter the nearer you are (36 of 37 stages = nearly awake)
    ('(rdy ? 1 + 0.35 * this.hold : 0)', '(rdy ? 1 + 0.35 * this.hold : this.n < this.K.prestige ? 0.66 * Math.pow(Math.min(1, this.stageNow / this.K.gates[this.n]), 2) : 0.3)'),
    ("'The phoenix sleeps until the boss falls.'", "'The phoenix stirs. One more boss and it wakes.'"),
]
# LOOK=crewsw: the crew page with the NEW figures (figures/swordsman, figures/navigator: animated sheets of 32 frames, 8 x 4 cells of 256 x 384, neighbouring frames blended) in place of the old ones.
CREWSW = {'crew': [
    ("    this.tCrew = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.tCrew);",
     "    this.tAnim = []; ['assets/x_swordsman_idle.png', 'assets/x_navigator_idle.png', 'assets/x_sniper_idle.png'].forEach(function (src, k) { var tx = gl.createTexture(); self.tAnim[k] = tx; gl.bindTexture(gl.TEXTURE_2D, tx); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0]));\n"
     "      if (typeof Image !== 'undefined') { var ia = new Image(); ia.onload = function () { gl.bindTexture(gl.TEXTURE_2D, tx); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, ia); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); }; ia.src = src; } });\n"
     "    this.tCrew = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.tCrew);"),
    ("gl.uniform4f(u.uUV, (c.i % 5) * 0.2, (c.i >> 2 > 0 && c.i >= 5 ? 0.5 : 0), 0.2, 0.5);",
     "if (this.M[c.i].anim !== undefined) { var ft = S.t * 10 + c.i * 11, fr = Math.floor(ft) % 32; this._f2 = ft - Math.floor(ft); this._fn = (fr + 1) % 32; tex(u.uTex, 0, this.tAnim[this.M[c.i].anim]); gl.uniform2f(u.uPx, 1 / 2048, 1 / 1536); gl.uniform4f(u.uUV, (fr % 8) * 0.125, (fr >> 3) * 0.25, 0.125, 0.25); } else { tex(u.uTex, 0, this.tCrew); gl.uniform2f(u.uPx, 1 / 1280, 1 / 768); gl.uniform4f(u.uUV, (c.i % 5) * 0.2, (c.i >> 2 > 0 && c.i >= 5 ? 0.5 : 0), 0.2, 0.5); }"),
    ("this.SP = [[222, 372],", "this.SP = [[184, 361],"),
    ("this.SP = [[184, 361], [225, 372],", "this.SP = [[184, 361], [176, 326],"),
    ("this.SP = [[184, 361], [176, 326], [244, 328],", "this.SP = [[184, 361], [176, 326], [200, 350],"),      # the new Navigator's size inside her cell
    # THE CREW IS EIGHT (owner, 2026-12-13: the Marine Captain and the Surgeon are not crew; "get rid of him"). Each keeps its picture cell in the old sheet (pic).
    ("[180, 372], [243, 372], [233, 372], [244, 296], [183, 372], [234, 372]];", "[243, 372], [233, 372], [244, 296], [234, 372]];"),
    ("    this.T = [['SHORT', 1]", "    this.M = this.M.filter(function (m) { return m.n !== 'Marine Captain' && m.n !== 'Surgeon'; }); var PIC = [0, 1, 2, 3, 5, 6, 7, 9]; for (var pk = 0; pk < this.M.length; pk++) this.M[pk].pic = PIC[pk]; this.M[0].baked = 1; this.M[0].anim = 0; this.M[1].baked = 1; this.M[1].anim = 1; this.M[2].baked = 1; this.M[2].anim = 2; this.M[2].fx = -0.0449; this.M[0].fx = 0.0957; this.M[1].fx = 0.0586;      // baked = a new figure that arrives already lit for this room\n    this.T = [['SHORT', 1]"),
    ("gl.uniform4f(u.uUV, (c.i % 5) * 0.2, (c.i >> 2 > 0 && c.i >= 5 ? 0.5 : 0), 0.2, 0.5); }", "var pc = this.M[c.i].pic; gl.uniform4f(u.uUV, (pc % 5) * 0.2, (pc >= 5 ? 0.5 : 0), 0.2, 0.5); }"),
    # THE CABIN SHOWS ONLY WHO YOU HAVE PLUS THE NEXT ONE (owner picked this on 2026-12-13: ten shapes at once was an overload). The rest are not drawn until their turn.
    ("    var n = 0, r = 0; for (var j = 0; j < this.M.length; j++) if (this.slots.indexOf(j) < 0) { if (j === i) r = n; n++; }\n    return [62 + (r + 0.5) * 790 / n, this.BY + (r % 2 ? 12 : 0), 158, 1]; }",
     "    var nx = -1, n = 0, r = 0, j; for (j = 0; j < this.M.length; j++) if (!this.owned(j)) { nx = j; break; }\n    if (!this.owned(i) && i !== nx) return [this.fig[i] ? this.fig[i].x : 700, this.BY, 158, 0];\n    for (j = 0; j < this.M.length; j++) if (this.slots.indexOf(j) < 0 && (this.owned(j) || j === nx)) { if (j === i) r = n; n++; }\n    return [215 + (r + 0.5) * 640 / Math.max(n, 4), this.BY + (r % 2 ? 12 : 0), 158, 1]; }"),      # the bench starts to the right of slot 1, so nobody stands hidden behind the figure in it
    # THE GLOW (owner: "it makes him harder to see ... I do like a glow tho ... tone it down a bit"): it was painted ON TOP of the picked figure. Now it sits BEHIND him,
    # and a figure that arrives lit is not lit a second time (no warm tint, a third of the edge light and of the lift).
    ("var sf = this.fig[this.sel]; if (sf.a > 0.3) S.fx.push({ x: sf.x, y: sf.y - sf.h * 0.5, s: sf.h * 1.1, kind: 0, col: [1, 0.7, 0.3], a: 0.20 + 0.05 * Math.sin(t * 3) });",
     "var sf = this.fig[this.sel]; if (sf.a > 0.3) S.halo = { x: sf.x, y: sf.y - sf.h * 0.52, s: sf.h * 0.95, col: [1, 0.72, 0.32], a: (window.GLOWA || 0.34) * (1 + 0.15 * Math.sin(t * 3)) };"),      # owner, 2026-12-13: "The Glow strong on the right is better"
    ("S.crew.push({ i: i, x: f.x,", "S.crew.push({ i: i, x: f.x - (self.M[i].fx || 0) * f.h * 256 / 384,"),
    ("+ 0.6 * jn }); }", "+ 0.6 * jn }); if (self.M[i].baked && st !== 'locked' && st !== 'away') { var lc = S.crew[S.crew.length - 1]; lc.tint = [br, br, br]; lc.rim = [lc.rim[0] * 0.35, lc.rim[1] * 0.35, lc.rim[2] * 0.35]; lc.lit *= 0.3; } }"),
    ("    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); u = use(this.pSpr);", "    if (S.halo) { gl.blendFunc(gl.ONE, gl.ONE); u = use(this.pFx); var e0 = S.halo; gl.uniform2f(u.uC, e0.x / 640 - 1, 1 - e0.y / 360); gl.uniform2f(u.uS, e0.s / 640, e0.s / 360); gl.uniform1f(u.uRot, 0); gl.uniform3fv(u.uCol, e0.col); gl.uniform1f(u.uKind, 0); gl.uniform1f(u.uA, e0.a); gl.uniform1f(u.uK, 0); quad(this.pFx); }\n    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); u = use(this.pSpr);"),
    # the next frame is drawn on top, fading in: 32 frames at 10 a second look continuous instead of stepped
    ("gl.uniform1f(u.uLit, c.lit); quad(this.pSpr); }",
     "gl.uniform1f(u.uLit, c.lit); quad(this.pSpr); if (this.M[c.i].anim !== undefined && this._f2 > 0.004) { gl.uniform4f(u.uUV, (this._fn % 8) * 0.125, (this._fn >> 3) * 0.25, 0.125, 0.25); gl.uniform1f(u.uA, c.a * this._f2); quad(this.pSpr); } }"),
]}
LOOKS = {'sun': SUN, 'crewsw': CREWSW}
def look(key, body, js):
    for a, z in LOOKS.get(LOOK, {}).get(key, []):
        assert body.count(a) + js.count(a) == 1, (key, body.count(a) + js.count(a), a[:70]); body = body.replace(a, z); js = js.replace(a, z)
    return body, js
def wallet(key, body, js):
    for a, z, n in WALLET.get(key, []):
        assert body.count(a) + js.count(a) == n, (key, body.count(a) + js.count(a), a[:70]); body = body.replace(a, z); js = js.replace(a, z)
    return body, js
# NO SYNTH: Upgrades and Training only had oscillator beeps. Their one beep function becomes a switchboard to the demo's recorded sounds (window.SND).
SYNTH = {
    'upgrades': """    var S = window.SND || function () {};
    if (type === 'square') return S('deny');                                   // cannot afford it
    if (freq === 220) return S('open', 0.8, 1.2);                               // another ring of the chart
    if (dur === 0.15) { S('comet', 1, 0.7); return S('plink', 0.9, [0.6513, 0.7309, 0.8204, 0.9756, 1.0951, 1.3023, 1.4618, 1.6408][this.chain % 8]); }      // a piece bought: the comet leaves, and the note climbs D major while you hold
    if (freq === 1568) return S('star', 1, 0.5136);                             // a star of the picture lights (tuned to F#7)
    if (freq === 784) return S('constel', 1, 0.891);                            // the whole picture is finished
    if (freq === 1175) return;
    return S('tap');""",
    'train': """    var S = window.SND || function () {}, sc = this.cur ? this.cur().scene : 'break';
    if (type === 'square' && freq > 100) return S('deny');                      // locked, or pressed too early
    if (type === 'square' || type === 'sawtooth' || freq === 1175 || freq === 1568) return;      // the old beeps' extra layers
    if (type === 'triangle' && dur === 0.16) {                                  // a perfect one: a touch higher for each in a row
      if (sc === 'break') return S('hitp', 1, 0.94 + (freq - 660) / 70 * 0.05);
      S(sc === 'sight' ? 'iris' : 'roar', 0.9, sc === 'sight' ? 1.6 : 1.08); return S('plink', 0.8, 1.3023); }
    if (freq === 180) return sc === 'break' ? S('hit', 1, 0.96 + Math.random() * 0.08) : S(sc === 'sight' ? 'iris' : 'roar', 0.7, sc === 'sight' ? 1.4 : 0.95);
    if (freq === 784) { S('shatter'); return S('levelup', 0.9, 1.1225); }       // level up: it breaks, and the fanfare (tuned to D)
    if (freq === 70) return S('stamp', 1.1, 0.8);                               // the next thing lands
    if (freq === 1320) return S('plink', 0.9, 1.3023);                          // the numbers it raised pop
    return S('tap');""",
}
def home(body, js):
    # Home in the shell: its own header and bottom bar go (the shell has the real ones), what you can tap leads to its page (data-go),
    # coins fly to the shell's Beli counter, and the counter starts from the shell's number (window.BELI0)
    body = cut(body, '        <!-- header -->', '        <!-- next island -->')
    body = swap(body, [
        ('        <!-- next island -->', '        <i id="homeOn"></i>'),
        ('<button class="sail" onMouseEnter="{{bossIn}}"', '<button class="sail" data-go="fight" onMouseEnter="{{bossIn}}"'),
        ('<button class="sail" style="height: 74px; padding: 0 26px;', '<button class="sail" data-go="fight" style="height: 74px; padding: 0 26px;'),
        ('<div style="margin-left: 10px; display: flex; align-items: center; gap: 12px; animation: up', '<div data-go="fight" style="cursor: pointer; margin-left: 10px; display: flex; align-items: center; gap: 12px; animation: up'),
        ('<div class="cd" style="{{passCard}}">', '<div class="cd" data-go="pass" style="{{passCard}}">'),
        ('<div class="cd" style="{{dailyCard}}">', '<div class="cd" data-go="daily" style="{{dailyCard}}">'),
        ('<div class="cd" style="width: 250px;', '<div class="cd" data-go="jobs" style="width: 250px;'),
        ('width: 300px; height: 432px; pointer-events: none; {{posterShift}}">', 'width: 300px; height: 432px; cursor: pointer; {{posterShift}}" data-go="rankings">'),
    ])
    # Home's own coins go: the shell throws the coins for every page, and they land on the real counter
    body = cut(body, '  <sc-for list="{{flights}}" as="f"', '  <div style="position: absolute; inset: 0; background: #FFFFFF; pointer-events: none; {{flashStyle}}">')
    body = cut(body, '        <img src="/_blob/d5fcb905635420ad3a5725e9353ccf88" alt="" style="position: absolute; left: 600px; top: 566px;', '        <!-- nav -->')
    body = cut(body, '        <!-- nav -->', '        <button onClick="{{replay}}"')
    js = swap(js, [
        ('this.bossHot = 0; this.bossT = 0; this.beli = 5.78;', 'this.bossHot = 0; this.bossT = 0; this.beli = window.BELI_NOW || window.BELI0 || 5.78;'),
        ('self.lastTap = -9999; self.beli = 5.78;', 'self.lastTap = -9999; window.BELI0 = self.beli;'),
        ('var beliTarget = 5.78 + ', 'var beliTarget = (window.BELI0 || 5.78) + '),
    ])
    return body, js
for key, board, name, cell, bar in PAGES:
    if not board: continue
    s = io.open('home_v2.dc.html' if key == 'home' else '../project/' + board + '.dc.html', encoding='utf-8').read()      # Home: the demo's own cut of the intro (intro_v2.py), the canvas board stays as accepted
    body = s[s.index('<x-dc>') + 6:s.index('</x-dc>')]
    hm = re.search(r'<helmet>(.*?)</helmet>', body, re.S); head = hm.group(1) if hm else ''; body = body.replace(hm.group(0), '') if hm else body
    if key != 'home' and NL + '  <!-- nav -->' in body: body = body[:body.index(NL + '  <!-- nav -->')] + NL + '</div>'      # the board's own bottom bar goes: the shell has the real one
    sm = re.search(r'<script type="text/x-dc"([^>]*)>(.*?)</script>', s, re.S); js = sm.group(2)
    if key == 'home': body, js = home(body, js)
    body, js = wallet(key, body, js)
    body = onebeli(key, body)
    body, js = look(key, body, js)
    if key in SYNTH:
        a = '  blip(freq, dur, type, vol) {' + NL; assert js.count(a) == 1, (key, js.count(a)); js = js.replace(a, a + SYNTH[key] + NL)
    # ONE SOUND SET: the pages' three everyday sounds (tap, small win, coins) become the demo's new, tuned ones; their special sounds stay their own
    for old, new in (('ui_tap', 's_tap.wav'), ('ding', 's_plink.wav'), ('coins', 's_pour.mp3')):
        js = re.sub(r'("' + old + r'": ")/_blob/[0-9a-f]{32}', lambda m: m.group(1) + 'SWAP/' + new, js)
    if key != 'rerolls': js = re.sub(r'"music": "/_blob/[0-9a-f]{32}",?\s*', '', js)      # a page's own copy of the old music never loads: the shell's track is the music (Rerolls keeps its own, it is part of the roll)
    pm = re.search(r"data-props='([^']*)'", sm.group(1)); props = {k: v.get('default') for k, v in json.loads(pm.group(1)).items() if isinstance(v, dict) and 'default' in v} if pm else {}
    page = {'head': head, 'tpl': local(body), 'props': props}
    # the board's class goes in as code, not as text: the artifact's sandbox may refuse eval
    io.open(OUT + '/pages/' + key + '.js', 'w', encoding='utf-8', newline=NL).write('PAGES[' + json.dumps(key) + '] = ' + json.dumps(page, ensure_ascii=False)[:-1] + ', make: function () { return (' + local(js).strip().replace('SWAP/', 'assets/') + '); } };' + NL)
    print(key, board, len(body) // 1024, 'K template,', len(js) // 1024, 'K script, props', props)
shell = io.open('shell.html', encoding='utf-8').read()
shell = shell.replace('/*__MDC__*/', io.open('mdc.js', encoding='utf-8').read()).replace('/*__MAP__*/', json.dumps([[k, bool(b), n, c, bar] for k, b, n, c, bar in PAGES]))
io.open(OUT + '/index.html', 'w', encoding='utf-8', newline=NL).write(shell)
print('built out/index.html', len(shell), '| files in out/assets:', len(os.listdir(OUT + '/assets')))
