class Component extends DCLogic {
  setup() {
    if (this.ready) return;
    this.ready = true;
    this.A = __ASSETS__;
    // the owner's decided rebirth (Shared/Economy.lua, rebirth = {...}); the page reads only these
    this.K = { mult: 1.3, prestige: 3, paradiseMult: 1.15, pointsPerNewStage: 4, rollsPerKind: 5, kinds: 4, gates: [37, 49, 68], paradiseBounty: 50e6, hold: 1.5 };
    this.GATE = [['The Sand Warlord', 'Desert Kingdom'], ['The Leopard Assassin', 'Shipwright City'], ['The Magma Admiral', 'Great Prison']];      // the arc boss on each gate stage (stand-in names from the story table)
    // the points shop (docs/game/07, 7.8): name, what it does, cost. Left out: the three perks the server never reads, and Keep T1 Upgrades (the decided rebirth keeps every upgrade)
    this.ONCE = [['Gem Pack', '+150 gems', 50], ["Veteran's Instinct", 'Start fights Focused, 1 turn', 75], ['Lucky Fisher', '+3 fish luck', 75], ['Bounty Hunter', '+15% Bounty', 100], ['Fish Auto-Cast', '1 s faster casting', 100], ['Reroll Fortune', '+1 of every roll per rebirth', 250], ['Haki Prodigy', '+25% Haki XP', 300], ['Auto-Upgrade', 'Buys upgrades for you', 400]];
    this.MANY = [['Eternal Strength', '+5% damage', 10, 15], ['Eternal Vitality', '+5% HP', 15, 15], ['Beli Mastery', '+5% Beli', 15, 10], ['XP Mastery', '+5% XP', 15, 10], ['Critical Eye', '+1% crit', 20, 15], ['Dodge Mastery', '+1% dodge', 20, 15], ['Anti-Dodge Mastery', '+2 anti-dodge', 20, 15], ['Speed Demon', '+3 speed', 15, 10], ['Defense Wall', '+2% defense', 20, 15]];
    this.EYE = [336, 606]; this.CHEST = [372, 330];      // the eye of the whirlpool and the phoenix's chest, in board pixels
    this.n = 0; this.nw = false; this.stageNow = 36; this.lastGate = 0; this.bountyOk = false; this.points = 0; this.got = {}; this.tab = 'rebirth';
    this.fire = 0; this.ph = 0; this.hold = 0; this.holding = false; this.autoHold = false; this.stage = 'idle'; this.seqAt = -1; this.ui = 1; this.wasReady = false; this.beatAt = 0; this.pulse = -9999; this.haveAt = -9999;
    this.won = null; this.gp = []; this.fxs = []; this.tip = null; this.clock = 0; this.lastReal = 0; this.MUSIC = 0.34; this.musicBackAt = -1; this.cues = []; this.shake = 0; this.seed = 9091; this.emit = 0;
    var self = this;
    this.tabs = ['HOME', 'FIGHT', 'JOBS', 'REROLLS', 'TRAIN', 'MORE'].map(function (label, i) { return { label: label, isHome: i === 0, isFight: i === 1, isJobs: i === 2, isRolls: i === 3, isTrain: i === 4, isMore: i === 5, text: 'font-family:Michroma,sans-serif;font-size:9.5px;letter-spacing:2px;color:' + (i === 5 ? '#FFC440' : '#A8B8D2') }; });
    this.onTabA = function (e) { self.grab(e); self.tab = 'rebirth'; self.snd('ui_tap', 0.35); };
    this.onTabB = function (e) { self.grab(e); self.tab = 'shop'; self.snd('ui_tap', 0.35); };
    this.onGate = function (e) { self.grab(e); if (self.stage !== 'idle') return; if (self.n < self.K.prestige) self.stageNow = self.K.gates[self.n]; else self.bountyOk = true; self.snd('ui_tap', 0.35); };
    // a short press only explains; a press from the keyboard (no pointer to hold) starts and stops a hold of its own
    this.onHoldTap = function (e) { self.grab(e); if (self.stage !== 'idle') return; if (!self.isReady()) { self.snd('ui_tap', 0.45, 0.6); self.say(self.missing()); return; } if (e && e.detail === 0) self.autoHold = !self.autoHold; else if (self.hold < 0.5) self.say('Hold the button down.'); };
    this.onBuy = this.ONCE.concat(this.MANY).map(function (it, i) { return function (e) { self.grab(e); self.buy(i); }; });
  }
  rand() { this.seed = (this.seed * 16807) % 2147483647; return this.seed / 2147483647; }
  grab(e) {
    if (e) this.auInit();
    if (this.cv && this.cv.isConnected) return;
    var root = e && e.target && e.target.getRootNode ? e.target.getRootNode() : null, cv = null, self = this;
    if (root && root.querySelector) cv = root.querySelector('#gx');
    if (!cv && typeof document !== 'undefined') cv = document.getElementById('gx') || document.querySelector('#gx');
    if (!cv || !cv.getContext) return;
    this.cv = cv; this.glOk = this.glInit(cv); if (cv.addEventListener && !cv.__safe) { cv.__safe = 1; var me = this; cv.addEventListener('webglcontextlost', function (ev) { ev.preventDefault(); me.glOk = false; cv.style.visibility = 'hidden'; }); cv.addEventListener('webglcontextrestored', function () { try { me.glOk = me.glInit(cv); } catch (x) { me.glOk = false; } cv.style.visibility = me.glOk ? '' : 'hidden'; }); } if (!this.glOk && cv.style) cv.style.visibility = 'hidden';
    // the hold: down on the button starts it, up anywhere ends it
    var host = cv.getRootNode ? cv.getRootNode() : null, up = function () { self.holding = false; };
    if (host && host.addEventListener) { host.addEventListener('pointerdown', function (ev) { var t = ev.target; if (t && t.closest && t.closest('#hold')) { self.auInit(); self.holding = true; } }); host.addEventListener('pointerup', up); host.addEventListener('pointercancel', up); }
    if (typeof window !== 'undefined' && window.addEventListener) { window.addEventListener('pointerup', up); window.addEventListener('blur', up); }
  }
  /*__ENGINE__*/
  /*__AUDIO__*/
  x(v) { return 'x' + v.toFixed(2); }
  power(n, nw) { return Math.pow(this.K.mult, Math.min(n, this.K.prestige)) * (nw ? this.K.paradiseMult : 1); }
  isReady() { return this.nw ? false : this.n < this.K.prestige ? this.stageNow >= this.K.gates[this.n] : this.bountyOk; }
  missing() { if (this.nw) return 'The New World is open. Nothing more to do here.'; if (this.n >= this.K.prestige) return 'Reach 50M Bounty first.'; var g = this.K.gates[this.n] - this.stageNow; return 'Beat ' + this.GATE[this.n][0] + ' first: ' + g + (g === 1 ? ' stage to go.' : ' stages to go.'); }
  pointsNext() { return this.n < this.K.prestige ? (this.K.gates[this.n] - this.lastGate) * this.K.pointsPerNewStage : 0; }
  say(text) { this.tip = { text: text, until: this.clock + 3600 }; this.forceUpdate(); }
  costOf(i) { var o = this.ONCE.length; return i < o ? this.ONCE[i][2] : this.MANY[i - o][2] + this.MANY[i - o][3] * (this.got[i] || 0); }
  buy(i) {
    var o = this.ONCE.length, have = this.got[i] || 0, max = i < o ? 1 : 20, cost = this.costOf(i);
    if (have >= max) { this.snd('ui_tap', 0.4, 0.6); return; }
    if (this.points < cost) { this.snd('ui_tap', 0.45, 0.6); this.say('That costs ' + cost + ' points. You have ' + this.points + '.'); return; }
    this.points -= cost; this.got[i] = have + 1; this.pulse = this.clock; this.snd('stash', 0.5); this.snd('ding', 0.35, 1 + 0.03 * have, 0.12);
  }
  commit() {   // the hold is full: no way back from here
    this.stage = 'pull'; this.seqAt = this.clock; this.hold = 1; this.holding = false; this.autoHold = false; this.tab = 'rebirth';
    this.loop('hum', 0.0001, 1, 0.5); this.loop('music', 0.0001, 1, 0.7); this.musicBackAt = this.clock + 9500;
    this.snd('morph', 0.6); this.snd('roll_start', 0.5, 0.7); this.snd('heartbeat', 0.7, 0.7, 1.9);
  }
  erupt() {   // the rules happen here
    var K = this.K, i, a, v;
    if (this.n < K.prestige) { var pts = this.pointsNext(); this.won = { small: 'STRONGER FOR GOOD', big: 'REBIRTH ' + (this.n + 1), stamps: [['ALL POWER', this.x(this.power(this.n + 1)), 'was ' + this.x(this.power(this.n))], ['ROLLS', '+' + K.rollsPerKind * K.kinds, K.rollsPerKind + ' of each kind'], ['POINTS', '+' + pts, 'spend them in the shop']] };
      this.points += pts; this.lastGate = K.gates[this.n]; this.n++; this.stageNow = 0; }
    else { this.won = { small: 'NOTHING RESETS', big: 'THE NEW WORLD', stamps: [['ALL POWER', this.x(this.power(this.n, true)), 'was ' + this.x(this.power(this.n))], ['THE STORY', '+5 ARCS', 'arcs 13 to 17 are open'], ['YOU KEEP', 'ALL', 'nothing starts over']] }; this.nw = true; }
    this.stage = 'erupt'; this.fire = 2.0; this.shake = 18; this.haveAt = this.clock + 900;
    for (i = 0; i < 260; i++) { a = this.rand() * 6.283; v = 120 + this.rand() * 620; this.gp.push({ x: this.CHEST[0] + (this.rand() - 0.5) * 120, y: this.CHEST[1] + (this.rand() - 0.5) * 200, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, g: 160, s: 4 + this.rand() * 9, c: [1, 0.55 + this.rand() * 0.4, 0.15 + this.rand() * 0.2], a: 1, l: 0, m: 0.8 + this.rand() * 1.6 }); }
    this.fxs.push({ x: this.CHEST[0], y: this.CHEST[1], s: 1500, kind: 1, col: [1, 0.8, 0.4], at: this.clock, life: 900 }, { x: this.CHEST[0], y: this.CHEST[1], s: 900, kind: 0, col: [1, 0.7, 0.3], at: this.clock, life: 1400 }, { x: this.CHEST[0], y: this.CHEST[1] - 90, s: 700, kind: 3, col: [1, 0.9, 0.6], at: this.clock, life: 1100 });
    this.snd('slam', 0.9); this.snd('el_fire', 0.7); this.snd('ignite', 0.6, 0.8); this.snd('horn', 0.5, 1, 0.1); this.snd('fanfare', 0.7, 1, 0.3);
    this.snd('power', 0.5, 1, 0.8); this.snd('ding', 0.45, 1.0, 1.25); this.snd('ding', 0.45, 1.12, 1.7); this.snd('glory', 0.5, 1, 2.1);
  }
  componentDidMount() {
    this.setup();
    var self = this; this.lastReal = performance.now();
    this.iv = setInterval(function () { self.tick(); }, 16); this.auInit();
  }
  componentWillUnmount() { clearInterval(this.iv); if (this.au) { try { this.au.close(); } catch (e) {} this.au = null; } }
  tick() {
    var real = performance.now(), dtm = Math.min(60, real - this.lastReal), dt = dtm / 1000; this.lastReal = real;
    this.clock += dtm; this.grab(null);
    var c = this.clock, K = this.K, rdy = this.isReady(), i, s = this.seqAt >= 0 ? (c - this.seqAt) / 1000 : -1;
    this.shake *= Math.pow(0.03, dt);
    if (this.stage === 'idle') {
      if (rdy && !this.wasReady) { this.snd('ignite', 0.6); this.snd('power', 0.4, 1, 0.25); this.fxs.push({ x: this.CHEST[0], y: this.CHEST[1], s: 800, kind: 1, col: [1, 0.75, 0.35], at: c, life: 800 }); this.shake = 6; }      // the phoenix wakes
      var on = (this.holding || this.autoHold) && rdy, was = this.hold;
      this.hold = Math.max(0, Math.min(1, this.hold + (on ? dt / K.hold : -dt * 2.4)));
      if (on && was === 0) this.loop('hum', 0.3, 0.8, 0.2);
      if (on) { this.loop('hum', 0.3 + 0.4 * this.hold, 0.8 + 0.9 * this.hold, 0.1); if (c >= this.beatAt) { this.beatAt = c + 430 - 200 * this.hold; this.snd('heartbeat', 0.45 + 0.4 * this.hold, 1 + 0.5 * this.hold); } this.shake = Math.max(this.shake, 7 * this.hold); }
      else if (was > 0 && this.hold === 0) this.loop('hum', 0.0001, 1, 0.3);
      if (this.hold >= 1) this.commit();
      this.fire += ((rdy ? 1 + 0.35 * this.hold : 0) - this.fire) * Math.min(1, dt * (rdy ? 2.2 : 0.5));
      this.ui += (1 - this.ui) * Math.min(1, dt * 4);
    } else {
      this.ui += (0 - this.ui) * Math.min(1, dt * 7);
      if (this.stage === 'pull') { this.fire += (0.5 - this.fire) * Math.min(1, dt * 2); if (s >= 2.5) this.erupt(); }
      else { this.fire += (1.12 - this.fire) * Math.min(1, dt * 1.6); if (s >= 8.2) { this.stage = 'idle'; this.seqAt = -1; this.won = null; this.hold = 0; } }
    }
    this.wasReady = rdy;
    this.ph += dt * (0.07 + 0.16 * Math.min(1, this.fire) + 1.3 * this.hold * (this.stage === 'idle' ? 1 : 0) + (this.stage === 'pull' ? 2.6 : 0));
    // embers: grey motes while it sleeps, sparks off the fire when awake, and a ring of them pulled into the eye while you hold
    var lit = Math.min(1.5, this.fire), dark = this.stage === 'pull' && s > 1.5;
    this.emit += dt * (dark ? 0 : 5 + 46 * lit);
    while (this.emit >= 1) { this.emit -= 1; var hot = this.rand() < lit; this.gp.push({ x: this.EYE[0] + (this.rand() - 0.5) * 300, y: 250 + this.rand() * 350, vx: (this.rand() - 0.5) * 34, vy: -(30 + this.rand() * 100) * (hot ? 1 : 0.4), g: -18, s: hot ? 3 + this.rand() * 5 : 2 + this.rand() * 2, c: hot ? [1, 0.5 + this.rand() * 0.35, 0.14] : [0.45, 0.55, 0.8], a: 1, l: 0, m: 1.4 + this.rand() * 1.8 }); }
    if (this.hold > 0 && this.stage === 'idle') for (i = 0; i < 3; i++) { var a = this.rand() * 6.283, life = 0.45 + this.rand() * 0.3, px = this.EYE[0] + Math.cos(a) * 330, py = this.EYE[1] + Math.sin(a) * 125; this.gp.push({ x: px, y: py, vx: (this.EYE[0] - px) / life, vy: (this.EYE[1] - py) / life, g: 0, s: 3 + this.rand() * 4, c: [1, 0.8, 0.45], a: 1, l: 0, m: life }); }
    var out = []; for (i = 0; i < this.gp.length; i++) { var q = this.gp[i]; q.l += dt; if (q.l >= q.m) continue; q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; out.push(q); } this.gp = out;
    this.fxs = this.fxs.filter(function (f) { return c - f.at < f.life; });
    if (this.tip && c > this.tip.until) this.tip = null;
    if (this.musicBackAt >= 0 && c >= this.musicBackAt) { this.musicBackAt = -1; this.loop('music', this.MUSIC, 1, 3); }
    if (this.au) this.auMeter();
    if (this.glOk) { try { this.glFrame(this.state3d()); } catch (x) { this.glErr = String(x); this.glOk = false; } }
    this.setState({ t: c });
  }
  state3d() {
    var c = this.clock, t = c / 1000, cl = function (v) { return Math.max(0, Math.min(1, v)); }, sm = function (v) { v = cl(v); return v * v * (3 - 2 * v); }, E = this.EYE, s = this.seqAt >= 0 ? (c - this.seqAt) / 1000 : -1, i;
    var S = { dim: 1, t: t, fire: this.fire, ph: this.ph, twist: 0, eye: E, fx: [], zoom: 1 + 0.07 * this.hold, focus: E, shake: [(Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake], flash: 0, flashCol: [1, 0.86, 0.55], vig: 0.3 + 0.25 * this.hold, shock: [0, 0, 9, 0], bloom: 0.22 + 0.22 * Math.min(1.4, this.fire) + 0.25 * this.hold };
    S.fx.push({ x: E[0], y: E[1], s: 300 + 160 * this.hold, kind: 0, col: [1, 0.6, 0.2], a: (0.10 + 0.5 * this.hold) * cl(this.fire) });
    if (this.stage === 'pull') {   // wrung into the eye, then dark, with one small light left
      var k = sm(s / 1.7); S.twist = 6.5 * k * k; S.zoom = 1.07 + 0.95 * k; S.dim = 1 - 0.985 * sm((s - 0.5) / 1.2); S.vig = 0.55 + 0.4 * k;
      if (s > 1.7) { S.dim = 0.012; S.twist = 0; S.zoom = 1.25; S.bloom = 1.2; S.fx.push({ x: E[0], y: E[1] - 20, s: 60 + 40 * Math.sin((s - 1.7) * 9), kind: 0, col: [1, 0.75, 0.4], a: 0.5 + 9 * Math.max(0, s - 2.25) }); }
    } else if (this.stage === 'erupt') {
      var e = s - 2.5; S.flash = Math.pow(cl(1 - e / 0.7), 2); S.zoom = 1.0 + 0.12 * Math.pow(cl(1 - e / 1.4), 2); S.focus = this.CHEST; S.bloom = 0.42 + 0.5 * cl(1 - e / 1.6); S.vig = 0.25;
      S.shock = [this.CHEST[0], this.CHEST[1], e < 1 ? e * 0.9 : 9, e < 1 ? 1 - e : 0];
    }
    for (i = 0; i < this.fxs.length; i++) { var f = this.fxs[i], fk = (c - f.at) / f.life; if (fk < 0) continue; S.fx.push({ x: f.x, y: f.y, s: f.s * (f.kind === 0 ? 0.6 + 0.6 * fk : 1), kind: f.kind, col: f.col, a: (1 - fk) * 0.85, k: fk * 0.95, rot: t * 0.3 }); }
    return S;
  }
  renderVals() {
    this.setup();
    var self = this, c = this.clock, t = c / 1000, K = this.K, n = this.n, none = 'display:none', cl = function (v) { return Math.max(0, Math.min(1, v)); };
    var rdy = this.isReady(), last = n >= K.prestige, done = this.nw, s = this.seqAt >= 0 ? (c - this.seqAt) / 1000 : -1, ui = this.ui, H = this.hold, o = this.ONCE.length;
    var gold = 'background:linear-gradient(180deg,#FFE27A,#FFB428 55%,#D98A10);color:#2A1406;border:3px solid #2A1406;box-shadow:0 7px 0 #7A4A08,0 0 ' + (22 + 10 * Math.sin(t * 4) + 40 * H).toFixed(0) + 'px rgba(255,180,40,.75)';
    var cur = this.power(n, this.nw), nxt = last ? this.power(n, true) : this.power(n + 1), gate = last ? 0 : K.gates[n], togo = gate - this.stageNow;
    var gets = done ? [['ALL POWER', this.x(cur), 'yours for good'], ['THE STORY', 'OPEN', 'arcs 13 to 17'], ['REBIRTHS', '3 OF 3', 'all done']]
      : last ? [['ALL POWER', 'x' + K.paradiseMult.toFixed(2), this.x(cur) + ' to ' + this.x(nxt) + ', forever'], ['THE STORY', '+5 ARCS', 'arcs 13 to 17 open'], ['STARTS OVER', 'NOTHING', 'you keep it all']]
      : [['ALL POWER', 'x' + K.mult.toFixed(2), this.x(cur) + ' to ' + this.x(nxt) + ', forever'], ['ROLLS', '+' + K.rollsPerKind * K.kinds, K.rollsPerKind + ' of each kind'], ['POINTS', '+' + this.pointsNext(), 'for the points shop']];
    var track = [0, 1, 2, 3].map(function (i) { var isDone = i < n || (i === 3 && done), isCur = !isDone && i === Math.min(n, 3), x = 340 + i * 75 - (i === 3 ? 0 : 0);
      return { text: i === 3 ? '★' : String(i + 1), style: 'left:' + x + 'px;' + (isDone ? 'background:linear-gradient(180deg,#FFE27A,#D98A10);color:#2A1406;border:2.5px solid #2A1406;box-shadow:0 0 14px rgba(255,180,40,.7)' : isCur ? 'background:rgba(40,26,4,.95);color:#FFE7A0;border:2.5px solid #FFC440;box-shadow:0 0 ' + (10 + 6 * Math.sin(t * 4)).toFixed(0) + 'px rgba(255,196,64,.8)' : 'background:rgba(8,12,26,.9);color:#6F7FA0;border:2px solid rgba(160,185,230,.35)') }; });
    var cards = this.ONCE.concat(this.MANY).map(function (it, i) { var many = i >= o, have = self.got[i] || 0, max = many ? 20 : 1, full = have >= max, cost = self.costOf(i), can = !full && self.points >= cost, col = many ? i - o : i;
      return { name: it[0], effect: it[1], cost: full ? (many ? 'MAXED' : 'OWNED') : cost + ' points', count: many ? have + ' / 20' : '', tap: self.onBuy[i],
        costStyle: 'color:' + (full ? '#7BF0A4' : can ? '#FFE7A0' : '#8FA0C2'), style: 'left:' + (12 + (col % 3) * 200) + 'px;top:' + ((many ? 332 : 92) + Math.floor(col / 3) * 73) + 'px;background:rgba(8,12,26,' + (can ? '.86' : '.72') + ');border:1.5px solid ' + (full ? 'rgba(123,240,164,.7)' : can ? 'rgba(255,196,64,.8)' : 'rgba(160,185,230,.25)') + (can ? ';box-shadow:0 0 10px rgba(255,180,40,.3)' : '') }; });
    var W = this.won, e = s - 2.5, stamps = [];
    if (W && this.stage === 'erupt') stamps = W.stamps.map(function (st, i) { var k = (e - 0.8 - i * 0.45) / 0.3; return { label: st[0], big: st[1], sub: st[2], style: k <= 0 ? 'opacity:0' : 'opacity:' + cl(k * 2).toFixed(2) + ';transform:scale(' + (1 + 0.9 * Math.pow(1 - cl(k), 2)).toFixed(3) + ')' }; });
    var slam = cl(e / 0.28), fade = this.stage === 'erupt' ? cl((8.2 - s) / 0.6) : 0, hp = cl(1 - Math.abs(c - this.haveAt - 200) / 400), pp = cl(1 - (c - this.pulse) / 300);
    return {
      tabs: this.tabs, bgStyle: 'background-image:url(' + this.A.phoenix + ')', uiStyle: 'opacity:' + ui.toFixed(2) + (ui < 0.5 ? ';pointer-events:none' : ''),
      haveTitle: done ? 'THE NEW WORLD IS OPEN' : 'YOUR REBIRTHS', haveText: n + '  ·  POWER ' + this.x(cur), haveStyle: 'transform:scale(' + (1 + 0.2 * hp).toFixed(3) + ')',
      tabRebirth: this.onTabA, tabShop: this.onTabB, shopTabText: 'POINTS SHOP  ·  ' + this.points,
      tabAStyle: this.tab === 'rebirth' ? 'background:rgba(40,26,4,.95);color:#FFE7A0;border:2px solid #FFC440' : 'background:rgba(8,12,26,.8);color:#A9BBDB;border:1.5px solid rgba(160,185,230,.4)',
      tabBStyle: (this.tab === 'shop' ? 'background:rgba(40,26,4,.95);color:#FFE7A0;border:2px solid #FFC440' : 'background:rgba(8,12,26,.8);color:#A9BBDB;border:1.5px solid rgba(160,185,230,.4)') + ';transform:scale(' + (1 + 0.1 * hp).toFixed(3) + ')',
      showMain: this.tab === 'rebirth', showShop: this.tab === 'shop',
      title: done ? 'NEW WORLD' : last ? 'THE NEW WORLD' : 'REBIRTH ' + (n + 1), titleStyle: 'color:' + (rdy ? '#FFE7A0' : '#E6ECF8') + (rdy ? ';text-shadow:0 0 26px rgba(255,170,40,.8)' : ''),
      track: track, trackText: done ? 'ALL DONE' : last ? 'THE LAST ONE: NOTHING RESETS' : (K.prestige - n) + (K.prestige - n === 1 ? ' REBIRTH' : ' REBIRTHS') + ' TO THE NEW WORLD',
      gets: gets.map(function (g, i) { return { label: g[0], big: g[1], sub: g[2], style: 'left:' + (12 + i * 200) + 'px' }; }),
      keeps: ['Training and Haki levels', 'Every upgrade', 'Fruit, style, weapon, bloodline', 'Gear, crew, rolls, gems, points'].map(function (x) { return { t: x }; }),
      loseTitle: last ? 'STARTS OVER' : 'STARTS OVER', loses: (last ? ['Nothing'] : ['Beli', 'The story']).map(function (x) { return { t: x }; }), loseNote: last ? 'This one only gives.' : 'Stages you outpower are skipped.',
      reqSmall: done ? 'DONE' : last ? 'IT TAKES' : 'IT TAKES  ·  ' + this.GATE[n][1].toUpperCase() + ', STAGE ' + gate, reqName: done ? 'THE NEW WORLD IS OPEN' : last ? 'A BOUNTY OF 50M' : 'BEAT ' + this.GATE[n][0].toUpperCase(),
      reqCount: done ? '' : last ? (rdy ? 'DONE' : 'NOT YET') : rdy ? 'DONE' : this.stageNow + ' / ' + gate, reqNameStyle: 'color:' + (rdy || done ? '#7BF0A4' : '#EEF2F8'),
      reqBox: 'border-color:' + (rdy || done ? 'rgba(123,240,164,.7)' : 'rgba(160,185,230,.35)'), reqBar: 'width:' + (done || rdy ? 100 : last ? 0 : Math.round(100 * this.stageNow / gate)) + '%;background:' + (rdy || done ? '#7BF0A4' : '#FFC440'),
      holdTap: this.onHoldTap, holdText: done ? 'ALL DONE' : rdy ? (H > 0.02 ? 'KEEP HOLDING' : last ? 'HOLD TO SAIL' : 'HOLD TO REBIRTH') : last ? 'NOT YET' : togo + (togo === 1 ? ' STAGE TO GO' : ' STAGES TO GO'),
      holdSub: done ? 'THE NEW WORLD IS OPEN' : rdy ? (H > 0.02 ? 'LET GO TO STOP' : 'NO WAY BACK ONCE IT IS FULL') : last ? 'REACH 50M BOUNTY' : 'BEAT ' + this.GATE[n][0].toUpperCase(),
      holdStyle: rdy ? gold + ';transform:scale(' + (1 + 0.03 * H).toFixed(3) + ')' : 'background:rgba(8,12,26,.85);color:#8FA0C2;border:2px solid rgba(160,185,230,.35)', holdFill: 'width:' + (100 * H).toFixed(1) + '%;background:linear-gradient(90deg,rgba(255,255,255,.25),rgba(255,255,255,.75))',
      hint: this.tip ? this.tip.text : rdy ? 'The phoenix is awake.' : done ? '' : 'The phoenix sleeps until the boss falls.',
      pointsText: this.points + ' POINTS', pointsSub: done || last ? 'Points come from rebirths.' : 'The next rebirth gives ' + this.pointsNext() + ': 4 for every stage past your record.', cards: cards,
      seqStyle: this.stage === 'erupt' ? 'opacity:' + fade.toFixed(2) : none, seqSmall: W ? W.small : '', seqSmallStyle: 'opacity:' + cl((e - 0.3) / 0.3).toFixed(2), seqBig: W ? W.big : '', seqBigStyle: 'transform:scale(' + (1 + 1.6 * Math.pow(1 - slam, 2)).toFixed(3) + ');opacity:' + cl(slam * 3).toFixed(2), stamps: stamps,
      demoGate: this.onGate, demoGateText: done ? 'ALL DONE' : last ? 'REACH 50M BOUNTY' : 'BEAT ' + this.GATE[n][0].toUpperCase()
    };
  }
}
