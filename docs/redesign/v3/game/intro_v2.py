# Intro v2: turns the copied Home board (home_v2.dc.html) from "a checklist you wait through" into "a haul you help count".
# Run once on a fresh copy of project/Main.dc.html. Every edit must match exactly.
import io, sys
NL = chr(10)
p = 'home_v2.dc.html'
s = io.open(p, encoding='utf-8').read()
def one(a, z, n=1):
    global s
    assert s.count(a) == n, (s.count(a), n, a[:90]); s = s.replace(a, z)
def between(a, z, new):
    global s
    assert s.count(a) == 1 and s.count(z) == 1, (a[:60], s.count(a), z[:60], s.count(z))
    s = s[:s.index(a)] + new + s[s.index(z):]

COIN = '/_blob/d5fcb905635420ad3a5725e9353ccf88'
# 1. the right side of the loading screen: the haul, the tap, one thin loader
between('  <div style="position: absolute; left: 730px; top: 128px; width: 460px;', '  <sc-if value="{{tapOn}}"', '''  <div style="position: absolute; left: 730px; top: 130px; width: 470px; {{colStyle}}">
    <div style="display: flex; justify-content: space-between; align-items: baseline; font-family: Michroma, sans-serif; font-size: 11px; letter-spacing: 4px; color: #8FA3C6"><span>{{haulLabel}}</span><span style="color: #FFC440">{{haulSide}}</span></div>
    <div style="margin-top: 12px; display: flex; align-items: center; gap: 14px; height: 92px">
      <img src="''' + COIN + '''" alt="" style="width: 68px; height: 68px; flex: none; {{coinStyle}}">
      <span style="font-family: 'Luckiest Guy', cursive; font-size: 74px; line-height: 92px; letter-spacing: 1px; background: linear-gradient(180deg, #FFF3B0 0%, #FFC93F 48%, #E8861A 100%); -webkit-background-clip: text; background-clip: text; color: transparent; -webkit-text-stroke: 5px #2A1406; paint-order: stroke fill; filter: drop-shadow(0 6px 0 #2A1406); transform-origin: 0 60%; {{haulStyle}}">{{haulText}}</span>
    </div>
    <div style="margin-top: 8px; font-size: 15px; font-weight: 700; color: #DCE4F0">{{haulNote}}</div>
    <div style="margin-top: 30px; display: flex; align-items: center; gap: 16px">
      <div style="position: relative; width: 64px; height: 64px; flex: none">
        <div style="position: absolute; left: 17px; top: 17px; width: 30px; height: 30px; border-radius: 50%; border: 2px solid #FFE07A; animation: ripple 1.5s ease-out infinite"></div>
        <div style="position: absolute; left: 17px; top: 17px; width: 30px; height: 30px; border-radius: 50%; border: 2px solid #FFE07A; animation: ripple 1.5s ease-out .75s infinite"></div>
        <div style="position: absolute; left: 20px; top: 20px; width: 24px; height: 24px; box-sizing: border-box; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #FFF3C4, #FFC440 55%, #9A6414); border: 2px solid #2A1406"></div>
      </div>
      <div style="flex: 1; display: flex; flex-direction: column; gap: 4px">
        <span style="font-family: 'Luckiest Guy', cursive; font-size: 30px; line-height: 1; letter-spacing: 1px; color: #FFE7A0; -webkit-text-stroke: 2px #2A1406; paint-order: stroke fill">{{tapTitle}}</span>
        <span style="font-size: 13.5px; font-weight: 700; color: #A8B8D2">{{tapNote}}</span>
      </div>
      <div style="display: flex; align-items: baseline; gap: 6px"><span style="font-family: 'Luckiest Guy', cursive; font-size: 34px; color: #FFC440; -webkit-text-stroke: 2px #2A1406; paint-order: stroke fill">{{bonusText}}</span><span style="font-family: 'Roboto Mono', monospace; font-size: 13px; font-weight: 700; color: #8296BA">/ 50</span></div>
    </div>
    <div style="margin-top: 14px; height: 6px; border-radius: 6px; background: rgba(255,255,255,.08); overflow: hidden"><div style="{{tapBar}}"></div></div>
    <div style="margin-top: 44px; display: flex; gap: 8px">
      <sc-for list="{{stages}}" as="g" hint-placeholder-count="4"><div style="flex: 1; height: 5px; border-radius: 5px; background: rgba(255,255,255,.1); overflow: hidden"><div style="{{g.barStyle}}"></div></div></sc-for>
    </div>
    <div style="margin-top: 10px; display: flex; justify-content: space-between; align-items: baseline"><span style="font-size: 14px; font-weight: 800; color: #C9D6EC">{{stageText}}</span><span style="font-family: 'Roboto Mono', monospace; font-weight: 700; font-size: 13px; color: #8FA3C6">{{assetsPct}}</span></div>
    <div style="margin-top: 22px; font-size: 13.5px; font-weight: 700; color: #8FA3C6">{{tipText}}</div>
  </div>

''')
# 2. tap coins fly INTO the haul; a slow stream of coins runs from the compass to the haul while it is counted
between('  <sc-for list="{{coins}}" as="c" hint-placeholder-count="0">', '  <!-- ============ THE LIVING SCENE', '''  <sc-for list="{{coins}}" as="c" hint-placeholder-count="0">
    <div style="{{c.ringStyle}}"></div>
    <img src="''' + COIN + '''" alt="" style="{{c.style}}">
    <span style="{{c.textStyle}}">{{c.text}}</span>
  </sc-for>
  <sc-for list="{{pour}}" as="q" hint-placeholder-count="0"><img src="''' + COIN + '''" alt="" style="{{q.style}}"></sc-for>

''')
# 3. the timeline: the first button 1.9 s sooner
one("return { d: d, start: 500, lock: lock, poster: lock + 300, iris: lock + 2500, title: lock + 3050, chip: lock + 4000, btn: lock + 4300 };",
    "return { d: d, start: 300, lock: lock - 200, poster: lock, iris: lock + 1300, title: lock + 1850, chip: lock + 2150, btn: lock + 2400 };")
one("var fd = Number(digits[i]), spins = 2 + (i % 4), pos = (fd + 10 * spins) * out3((oT - i * 70) / 1500);", "var fd = Number(digits[i]), spins = 2 + (i % 4), pos = (fd + 10 * spins) * out3((oT - i * 55) / 1100);")
one("oT = t - p.poster - 500;", "oT = t - p.poster - 250;")
# 4. a tap is worth something, and some taps are worth five
one("""      var bonus = Math.min(50, (st.bonus || 0) + 1);
      var now = self.now();
      self.lastTap = now;
      self.note(bonus - 1, bonus > 40 ? 1.5 : 1);""",
    """      var full = (st.bonus || 0) >= 50, bonus = Math.min(50, (st.bonus || 0) + 1);
      var crit = !full && Math.random() < 0.18, amt = full ? 0 : (self.props.player === 'new' ? 1 : 10000) * (crit ? 5 : 1);
      var now = self.now();
      self.lastTap = now;
      self.note(bonus - 1, crit ? 2 : bonus > 40 ? 1.5 : 1); if (crit) self.blip(1568, 0.3, 'sine', 0.07);""")
one("taps.push({ id: ++self.seq, x: x, y: y, t: now, dx: Math.round((x < 640 ? 1 : -1) * (20 + (self.seq % 5) * 12)) });" + NL + "      self.setState({ taps: taps, bonus: bonus });",
    "taps.push({ id: ++self.seq, x: x, y: y, t: now, crit: crit, amt: amt });" + NL + "      self.setState({ taps: taps, bonus: bonus, tapSum: (st.tapSum || 0) + amt });")
one("self.setState({ t: 0, taps: [], bonus: 0, launch: 0, claims: {}, bursts: [] });", "self.setState({ t: 0, taps: [], bonus: 0, tapSum: 0, launch: 0, claims: {}, bursts: [] });")
# 5. what the frame shows
between("    var coins = (st.taps || []).filter(function (c) { return t - c.t < 900; }).map(function (c) {", "    // slot-style bounty:", """    var tapSum = st.tapSum || 0, awayFull = isNew ? 0 : 3530000, haul = awayFull * out3(overall) + tapSum, tx0 = 764, ty0 = 190;
    var coins = (st.taps || []).filter(function (c) { return t - c.t < 900; }).map(function (c) {
      var a = clamp((t - c.t) / 620), e = a * a * (3 - 2 * a), x = c.x + (tx0 - c.x) * e, y = c.y + (ty0 - c.y) * e - 90 * Math.sin(Math.PI * a), sz = (c.crit ? 58 : 40) * (1 - 0.45 * e), ra = clamp((t - c.t) / 520), la = clamp((t - c.t) / 900);
      return {
        style: 'position:absolute;left:' + (x - sz / 2).toFixed(1) + 'px;top:' + (y - sz / 2).toFixed(1) + 'px;width:' + sz.toFixed(1) + 'px;height:' + sz.toFixed(1) + 'px;pointer-events:none;opacity:' + (a >= 1 || !c.amt ? 0 : 1) + ';filter:drop-shadow(0 4px 6px rgba(0,0,0,.5))',
        ringStyle: 'position:absolute;left:' + Math.round(c.x - 30) + 'px;top:' + Math.round(c.y - 30) + 'px;width:60px;height:60px;box-sizing:border-box;border-radius:50%;border:' + (c.crit ? '3px solid #FF8A6A' : '2px solid #FFE07A') + ';pointer-events:none;transform:scale(' + (0.2 + (c.crit ? 3.2 : 2.2) * ra).toFixed(2) + ');opacity:' + (0.9 * (1 - ra)).toFixed(2),
        textStyle: "position:absolute;left:" + Math.round(c.x + 20) + "px;top:" + Math.round(c.y - 26 - 46 * la) + "px;pointer-events:none;white-space:nowrap;font-family:'Luckiest Guy',cursive;font-size:" + (c.crit ? 34 : 22) + "px;color:" + (c.crit ? '#FF9A6A' : '#FFE07A') + ";-webkit-text-stroke:" + (c.crit ? 3 : 2) + "px #2A1406;paint-order:stroke fill;opacity:" + (c.amt ? 1 - la * la : 0).toFixed(2) + ";transform:scale(" + (c.crit ? 1 + 0.5 * Math.exp(-(t - c.t) / 90) : 1).toFixed(2) + ")",
        text: c.amt ? (c.crit ? 'CRIT +' : '+') + c.amt.toLocaleString('en-US') : ''
      };
    });
    var pour = [];
    if (!isNew && overall > 0 && !locked) {
      for (i = 0; i < 7; i++) {
        var born = (Math.floor(t / 130) - i) * 130, pa = (t - born) / 800;
        if (pa < 0 || pa > 1 || born < p.start) continue;
        var se = Math.sin(born * 12.9898) * 43758.5453, rn = se - Math.floor(se), pe = pa * pa * (3 - 2 * pa), sx = 400 + 120 * Math.cos(rn * 6.283), sy = 350 + 120 * Math.sin(rn * 6.283);
        pour.push({ style: 'position:absolute;left:' + (sx + (tx0 - sx) * pe - 13).toFixed(1) + 'px;top:' + (sy + (ty0 - sy) * pe - 70 * Math.sin(Math.PI * pa) - 13).toFixed(1) + 'px;width:26px;height:26px;pointer-events:none;opacity:' + Math.min(1, pa * 5, (1 - pa) * 6).toFixed(2) });
      }
    }
    var cur4 = Math.min(3, done), stageText = locked ? 'Ready to sail' : labels[cur4] + ': ' + subs[cur4].charAt(0).toLowerCase() + subs[cur4].slice(1);
""")
one("stages: stages, coins: coins,", "stages: stages, coins: coins, pour: pour,")
one("      bonusText: String(st.bonus || 0),", """      bonusText: String(st.bonus || 0),
      haulText: Math.round(haul).toLocaleString('en-US'), haulStyle: 'display:inline-block;transform:scale(' + (1 + 0.1 * tapPulse).toFixed(3) + ')',
      haulLabel: isNew ? 'YOUR FIRST BELI' : 'WHILE YOU WERE AWAY', haulSide: isNew ? '' : '1 H 50 MIN',
      haulNote: isNew ? 'Yours the moment the game opens.' : 'Delivery Routes kept paying a quarter while you were gone.',
      tapTitle: (st.bonus || 0) >= 50 ? 'THAT IS THE LOT' : 'TAP THE SEA', tapNote: isNew ? 'One Beli a tap. Some taps find five.' : '10,000 Beli a tap. Some taps find 50,000.',
      tapBar: 'height:100%;border-radius:6px;width:' + ((st.bonus || 0) * 2) + '%;background:linear-gradient(90deg,#FFC440,#FFF3B0);box-shadow:0 0 10px rgba(255,196,64,.8)',
      stageText: stageText, assetsPct: Math.round(overall * 100) + '%',""")
one("awayText: (3.53 * awayT).toFixed(2) + 'T',", "awayText: Math.round((3530000 + tapSum) * awayT).toLocaleString('en-US'),")
# 6. SET SAIL pays the haul into the wallet; the job is the one the Jobs page shows
one("    var beliTarget = 5.78 + (go || jump ? 0.00353 * clamp((goT - 500) / 600) : 0) + 0.0012 * Math.max(0, Math.floor(homeT / 4000)) + cl('pass') + cl('daily');",
    "    var away = jump ? (window.AWAY || 3.53) : 3.53 + tapSum / 1e6; if (!jump) window.AWAY = away;      // Home counts in millions" + NL +
    "    var beliTarget = 5.78 + (go || jump ? away * out3((goT - 400) / 1500) : 0) + 0.021474 * Math.max(0, Math.floor(homeT / 10000)) + cl('pass') + cl('daily');")
one("'Claimed · +25T Beli'", "'Claimed · +25K Beli'", 2)
one("Navy HQ Defector", "Delivery Routes")
one("Working · +1.2T every 4 s", "Working · +21,474 every 10 s")
one("animation: jobring 4s linear infinite", "animation: jobring 10s linear infinite")
io.open(p, 'w', encoding='utf-8', newline=NL).write(s)
print('intro v2 written', len(s))
