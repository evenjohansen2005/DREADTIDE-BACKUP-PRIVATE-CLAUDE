class Component extends DCLogic {
  setup() {
    if (this.ready) return;
    this.ready = true;
    this.A = __ASSETS__;
    // the story as the game has it (build.py reads docs/game/catalogs/stages.md): 18 arcs, each [name, its stages]; the last stage of an arc is its boss
    this.ARCS = this.A.arcs;
    // the seas the arcs lie in, the Bounty titles, and what a win is worth in this demo
    this.K = { seas: [[6, 'EAST BLUE'], [13, 'GRAND LINE'], [18, 'NEW WORLD']], titles: [[0, 'UNKNOWN'], [1e5, 'WANTED'], [1e7, 'NOTORIOUS'], [1e8, 'SUPERNOVA'], [1e9, 'WARLORD'], [1e10, 'EMPEROR']], win: 1.5e6, bossWin: 1.2e7 };
    this.NEAR = [556, 524]; this.ISLE = [436, 372];      // the route on the water: from just ahead of your bow to the island on the horizon
    this.a = 2; this.c = 1; this.bounty = 1.342e8; this.shownB = this.bounty; this.dmg = 12480; this.hp = 96300; this.roll = 252; this.crew = 9; this.surgeAt = -9999; this.landAt = -9999; this.landName = ''; this.winAt = -9999; this.arcAt = 0; this.tip = null;
    this.clock = 0; this.lastReal = 0; this.stage = 'idle'; this.MUSIC = 0.34; this.musicBackAt = -1; this.cues = []; this.gp = [];
    var self = this;
    this.tabs = ['HOME', 'FIGHT', 'JOBS', 'REROLLS', 'TRAIN', 'MORE'].map(function (label, n) { return { label: label, isHome: n === 0, isFight: n === 1, isJobs: n === 2, isRolls: n === 3, isTrain: n === 4, isMore: n === 5, text: 'font-family:Michroma,sans-serif;font-size:9.5px;letter-spacing:2px;color:' + (n === 0 ? '#FFC440' : '#A8B8D2') }; });
    this.onSail = function (e) { self.grab(e); self.win(); };
    this.onSignal = ['Rerolls', 'Daily', 'Crew', 'Battle Pass', 'Jobs', 'Fishing'].map(function (p) { return function (e) { self.grab(e); self.snd('ui_tap', 0.35); self.say('In the game this takes you to ' + p + '.'); }; });
  }
  grab(e) { if (e) this.auInit(); }      // no 3D canvas on this board
  /*__ENGINE__*/
  /*__AUDIO__*/
  say(text) { this.tip = { text: text, until: this.clock + 3200 }; this.forceUpdate(); }
  fmt(v) { return Math.round(v).toLocaleString('en-US'); }
  clockText(s) { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
  win() {   // DEMO: in the game SET SAIL opens the fight. Here it wins the stage for you, so the voyage can be seen moving
    if (this.clock - this.landAt < 1900) return;
    var arc = this.ARCS[this.a], n = arc[1].length, boss = this.c === n - 1;
    this.c++; this.winAt = this.clock; this.surgeAt = this.clock; this.bounty += boss ? this.K.bossWin : this.K.win; this.dmg += boss ? 310 : 40; this.hp += boss ? 2300 : 300;
    this.snd('splash', 0.5, 0.9); this.snd('coins', 0.4, 1, 0.15); this.snd('ding', 0.4, 1 + 0.06 * this.c, 0.1);
    if (boss) { this.landAt = this.clock; this.landName = arc[0]; this.snd('horn', 0.55, 1, 0.1); this.snd('fanfare', 0.5, 1, 0.3); }
    else if (!this.told) { this.told = true; this.say('Demo: SET SAIL wins the stage for you. In the game it opens the fight.'); }
  }
  componentDidMount() {
    this.setup();
    var self = this; this.lastReal = performance.now();
    this.iv = setInterval(function () { self.tick(); }, 16); this.auInit();
  }
  componentWillUnmount() { clearInterval(this.iv); if (this.au) { try { this.au.close(); } catch (e) {} this.au = null; } }
  tick() {
    var real = performance.now(), dtm = Math.min(60, real - this.lastReal), dt = dtm / 1000; this.lastReal = real;
    this.clock += dtm; var c = this.clock;
    this.roll = Math.max(0, this.roll - dt); this.crew = Math.max(0, this.crew - dt);
    this.shownB += (this.bounty - this.shownB) * Math.min(1, dt * 6); if (Math.abs(this.bounty - this.shownB) < 1) this.shownB = this.bounty;
    if (this.landAt > 0 && c - this.landAt >= 1900 && this.c >= this.ARCS[this.a][1].length) { this.a = (this.a + 1) % this.ARCS.length; this.c = 0; this.arcAt = c; }      // the island is reached: the next one rises on the horizon
    if (this.tip && c > this.tip.until) this.tip = null;
    if (this.musicBackAt >= 0 && c >= this.musicBackAt) { this.musicBackAt = -1; this.loop('music', this.MUSIC, 1, 3); }
    if (this.au) this.auMeter();
    this.setState({ t: c });
  }
  state3d() { return { fx: [] }; }      // nothing is drawn in 3D on this board
  renderVals() {
    this.setup();
    var self = this, c = this.clock, t = c / 1000, K = this.K, none = 'display:none', cl = function (x) { return Math.max(0, Math.min(1, x)); };
    var arc = this.ARCS[this.a], st = arc[1], n = st.length, cur = Math.min(this.c, n - 1), boss = st[n - 1], atBoss = this.c >= n - 1, done = this.c >= n;
    var sg = cl(1 - (c - this.surgeAt) / 900), surge = Math.sin(sg * 3.1416), lk = cl(1 - (c - this.landAt) / 1900), ak = cl((c - this.arcAt) / 900), wk = cl(1 - (c - this.winAt) / 500);
    var sea = 'EAST BLUE'; for (var q = 0; q < K.seas.length; q++) if (this.a < K.seas[q][0]) { sea = K.seas[q][1]; break; }
    var title = K.titles[0][1]; K.titles.forEach(function (x) { if (self.bounty >= x[0]) title = x[1]; });
    // the buoys: one for every stage before the boss, nearest first; the boss waits on the island itself
    var buoys = []; for (var i = 0; i < n - 1; i++) { var u = (i + 0.55) / (n - 1) * 0.86 + 0.06, x = this.NEAR[0] + (this.ISLE[0] - this.NEAR[0]) * Math.pow(u, 0.85), y = this.NEAR[1] + (this.ISLE[1] - this.NEAR[1]) * u, s = 1.5 - 1.05 * u, clear = i < this.c, now = i === this.c, col = clear ? '123,240,164' : now ? '255,196,64' : '150,170,210', pop = i === this.c - 1 ? wk : 0;
      buoys.push({ style: 'left:' + x.toFixed(1) + 'px;top:' + (y + 3 * Math.sin(t * 1.7 + i * 1.9) * s).toFixed(1) + 'px;transform:scale(' + (s * (1 + 0.5 * pop)).toFixed(3) + ') rotate(' + (5 * Math.sin(t * 1.3 + i * 2.3)).toFixed(1) + 'deg);opacity:' + ak.toFixed(2),
        wake: 'background:radial-gradient(ellipse,rgba(' + col + ',' + (clear || now ? '.8' : '.25') + '),rgba(' + col + ',0) 70%)', lamp: 'background:radial-gradient(circle at 38% 30%,#fff,rgb(' + col + ') 50%);box-shadow:0 0 ' + (clear ? 14 : now ? 18 + 8 * Math.sin(t * 5) : 4).toFixed(0) + 'px rgba(' + col + ',' + (clear || now ? '1' : '.4') + ')' + (clear || now ? '' : ';opacity:.55'),
        tag: 'NEXT  ·  ' + st[i].toUpperCase(), tagWrap: now ? 'transform:scale(' + (1 / s).toFixed(3) + ') translateY(' + (-4 * Math.abs(Math.sin(t * 3))).toFixed(1) + 'px);transform-origin:50% 100%' : none }); }
    var spray = []; for (var j = 0; j < 16; j++) { var ph = (t * (0.7 + 0.05 * (j % 4)) + j * 0.37) % 1, side = j % 2 ? 1 : -1, bx = 640 + side * (60 + (j * 53 % 210)); spray.push({ style: 'left:' + (bx + side * 40 * ph).toFixed(1) + 'px;top:' + (668 - (70 + 90 * surge + (j * 31 % 50)) * Math.sin(ph * 3.1416)).toFixed(1) + 'px;width:' + (3 + j % 4) + 'px;height:' + (3 + j % 4) + 'px;background:#FFF3D0;box-shadow:0 0 8px #FFD88A;opacity:' + (Math.sin(ph * 3.1416) * (0.35 + 0.6 * surge)).toFixed(2) }); }
    var sig = [['FREE ROLL', this.roll > 0 ? 'in ' + this.clockText(this.roll) : 'Ready. Roll it.', this.roll <= 0], ['DAILY GIFT', 'Day 3 is waiting for you', true], ['CREW', this.crew > 0 ? 'Swordsman back in ' + this.clockText(this.crew) : 'The Swordsman is back with a haul', this.crew <= 0], ['BATTLE PASS', '3 rewards to claim', true], ['YOUR JOB', 'Paying 1,240 Beli a second', false], ['FISHING', 'The rod is ready', false]];
    var order = sig.map(function (x, i2) { return i2; }).sort(function (p, r) { return (sig[r][2] ? 1 : 0) - (sig[p][2] ? 1 : 0) || p - r; });
    var signals = order.map(function (id, pos) { var g = sig[id], lit = g[2], left = pos < 3;
      return { tap: self.onSignal[id], name: g[0], line: g[1], style: 'left:' + (left ? 22 : 1022) + 'px;top:' + (396 + (pos % 3) * 70) + 'px;transform:translateY(' + (lit ? 2 * Math.sin(t * 2.2 + pos) : 0).toFixed(1) + 'px)',
        lamp: lit ? 'background:radial-gradient(circle at 38% 30%,#fff,#FFC440 45%,#8A5A0A 100%);border:3px solid #2A1406;box-shadow:0 0 ' + (18 + 8 * Math.sin(t * 4 + pos)).toFixed(0) + 'px rgba(255,190,60,.95)' : 'background:radial-gradient(circle at 38% 30%,#5A6480,#1A2036 70%);border:3px solid #0A0E1E;opacity:.75', nameStyle: 'color:' + (lit ? '#FFE7A0' : '#C9D6EC'), lineStyle: 'color:' + (lit ? '#fff' : '#A9BBDB') }; });
    var rock = 0.45 * Math.sin(t * 0.7), heave = 4 * Math.sin(t * 1.1) - 10 * surge;
    return {
      tabs: this.tabs, buoys: buoys, spray: spray, signals: signals, bgStyle: 'background-image:url(' + this.A.bow + ')',
      seaStyle: 'transform:rotate(' + rock.toFixed(3) + 'deg) translateY(' + heave.toFixed(1) + 'px) scale(' + (1.02 + 0.05 * surge).toFixed(4) + ')', glowStyle: 'opacity:' + (0.55 + 0.2 * Math.sin(t * 0.9) + 0.5 * lk).toFixed(2),
      isleStyle: 'opacity:' + ak.toFixed(2) + ';transform:translateY(' + ((1 - ak) * 16).toFixed(1) + 'px)', isleCap: 'ARC ' + (this.a + 1) + ' OF ' + this.ARCS.length + '  ·  THE ISLAND AHEAD', isleName: arc[0].toUpperCase(), bossLine: boss.toUpperCase() + ' WAITS THERE',
      seaCap: sea + '  ·  STAGE ' + Math.min(n, this.c + 1) + ' OF ' + n, tagline: done ? 'The island is yours.' : atBoss ? boss + ' is all that stands between you and ' + arc[0] + '.' : this.c === 0 ? 'A new coast on the horizon. ' + (n - 1) + ' to beat before ' + boss + '.' : 'Press on. ' + (n - 1 - this.c) + ' more before ' + boss + '.',
      dmgText: 'DAMAGE  ' + this.fmt(this.dmg), hpText: 'HP  ' + this.fmt(this.hp), powStyle: 'transform:scale(' + (1 + 0.1 * wk).toFixed(3) + ')',
      posterStyle: 'transform:rotate(' + (-2 + 0.8 * Math.sin(t * 0.9)).toFixed(2) + 'deg)', titleText: title, bountyText: this.fmt(this.shownB), bountyStyle: 'transform:scale(' + (1 + 0.16 * wk).toFixed(3) + ')',
      sailTap: this.onSail, sailSub: done ? 'THE NEXT ISLAND IS RISING' : atBoss ? 'THE BOSS: ' + boss.toUpperCase() : 'FIGHT: ' + st[cur].toUpperCase(), sailStyle: 'box-shadow:0 7px 0 #7A4A08,0 0 ' + (22 + 10 * Math.sin(t * 4)).toFixed(0) + 'px rgba(255,180,40,.75)' + (atBoss && !done ? ',0 0 0 3px #FF5A5A' : ''),
      landStyle: lk < 0.01 ? none : 'opacity:' + cl(lk * 5).toFixed(2) + ';transform:scale(' + (1 + 0.8 * cl(1 - (c - this.landAt) / 300)).toFixed(3) + ')', landText: this.landName ? this.landName.toUpperCase() + ' IS YOURS' : '',
      showTip: !!this.tip, tipText: this.tip ? this.tip.text : ''
    };
  }
}
