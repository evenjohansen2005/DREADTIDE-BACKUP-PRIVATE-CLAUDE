class Component extends DCLogic {
  setup() {
    if (this.ready) return;
    this.ready = true;
    this.A = __ASSETS__;
    // the game's crew (docs/game/10-crew.md): name, the boss that brings them, how many bosses that is, what they do while in a slot, a short form of it,
    // then their three missions: cost, Beli they bring (low, high), chance of a gear piece in percent, what else
    this.M = [
      { n: 'Swordsman', boss: 'Captain Ironaxe', need: 1, pas: '+10% damage in fights', tag: '+10% DAMAGE', cost: [2000, 8000, 25000], beli: [[100e3, 220e3], [500e3, 1e6], [1.6e6, 3.2e6]], gear: [20, 45, 85], ex: ['', '', '+1 Style roll'] },
      { n: 'Navigator', boss: 'The Clown', need: 2, pas: '+8% Beli from jobs, fights and missions', tag: '+8% BELI', cost: [2000, 8000, 25000], beli: [[200e3, 400e3], [900e3, 1.8e6], [3.2e6, 6.4e6]], gear: [15, 40, 70], ex: ['', '', '+1 Style roll'] },
      { n: 'Sniper', boss: 'The Black Cat', need: 3, pas: '+6% crit and +6 anti-dodge', tag: '+6% CRIT', cost: [2000, 8000, 25000], beli: [[150e3, 320e3], [700e3, 1.4e6], [2.4e6, 4.8e6]], gear: [18, 40, 75], ex: ['', '', '+1 Fruit roll'] },
      { n: 'Cook', boss: 'The Armored Pirate', need: 4, pas: '+8% training speed', tag: '+8% TRAINING', cost: [2000, 8000, 25000], beli: [[120e3, 260e3], [600e3, 1.2e6], [2e6, 4e6]], gear: [15, 35, 70], ex: ['training x1.20 for 30 min', 'training x1.35 for 90 min', 'training x1.50 for 4 h, +1 Style roll'] },
      { n: 'Marine Captain', boss: 'The Smoke Marine', need: 6, pas: '+15% Haki training', tag: '+15% HAKI', cost: [10000, 40000, 120000], beli: [[1e6, 2e6], [4.5e6, 9e6], [16e6, 32e6]], gear: [15, 40, 75], ex: ['', '', '+1 Bloodline roll'] },
      { n: 'Doctor', boss: 'The Tin King', need: 7, pas: 'heals 2% of your HP every round of a fight', tag: 'HEALS YOU', cost: [30000, 100000, 350000], beli: [[3e6, 6e6], [13e6, 26e6], [48e6, 96e6]], gear: [18, 40, 80], ex: ['', '', '+1 Fruit roll'] },
      { n: 'Archaeologist', boss: 'The Sand Warlord', need: 8, pas: 'a 6th move slot in fights', tag: '+1 MOVE SLOT', cost: [80000, 300000, 1e6], beli: [[8e6, 16e6], [33e6, 66e6], [120e6, 240e6]], gear: [18, 42, 80], ex: ['', '', '+1 Bloodline roll'] },
      { n: 'Shipwright', boss: 'The Leopard Assassin', need: 10, pas: 'your moves come back one round sooner', tag: 'FASTER MOVES', cost: [200000, 800000, 2.5e6], beli: [[10e6, 20e6], [45e6, 90e6], [160e6, 320e6]], gear: [18, 42, 80], ex: ['', '', '+1 Weapon roll'] },
      { n: 'Surgeon', boss: 'The Shadow Warlord', need: 11, pas: '+12% crit', tag: '+12% CRIT', cost: [500000, 2e6, 6e6], beli: [[20e6, 40e6], [90e6, 180e6], [320e6, 640e6]], gear: [20, 45, 85], ex: ['', '', '+1 Fruit roll'] },
      { n: 'Knight of the Sea', boss: 'The Soul Empress', need: 17, pas: '+8% defense and +6% HP', tag: '+8% DEFENSE', cost: [1e6, 4e6, 12e6], beli: [[40e6, 80e6], [165e6, 330e6], [580e6, 1.16e9]], gear: [20, 45, 85], ex: ['', '', '+1 Bloodline roll'] }];
    this.T = [['SHORT', 1], ['MEDIUM', 3], ['LONG', 8]];      // the three missions: name, hours (real time: they finish while you are away)
    this.BOSSES = ['Captain Ironaxe', 'The Clown', 'The Black Cat', 'The Armored Pirate', 'Shark Captain', 'The Smoke Marine', 'The Tin King', 'The Sand Warlord', 'The Thunder God', 'The Leopard Assassin', 'The Shadow Warlord', 'The Light Admiral', 'The Magma Admiral', 'The Steroid Shark', 'The Gas Scientist', 'The String Warlord', 'The Soul Empress', 'The Dragon Emperor'];
    this.SP = [[222, 372], [225, 372], [244, 328], [244, 344], [180, 372], [243, 372], [233, 372], [244, 296], [183, 372], [234, 372]];      // each figure's size inside its 256 x 384 cell
    this.FRONT = [150, 320, 490, 660]; this.FY = 612; this.BY = 468;      // where the four crew places are, the floor line of the front row and of the back row
    this.B = 4; this.slots = [0, -1, -1, -1]; this.open = 1; this.pass4 = false; this.sel = 0; this.wallet = 1250000; this.shown = this.wallet;
    this.mis = {}; this.skew = 0; this.haul = null; this.fig = []; this.numList = []; this.gp = []; this.fxs = []; this.tip = { text: 'Tap a crew member.', until: 9000 }; this.walAt = -9999; this.selAt = -9999; this.joinAt = -9999; this.joinWho = -1;
    this.clock = 0; this.lastReal = 0; this.stage = 'idle'; this.MUSIC = 0.34; this.musicBackAt = -1; this.cues = []; this.shake = 0; this.seed = 4242;
    for (var i = 0; i < this.M.length; i++) { var p = this.spot(i); this.fig.push({ x: p[0], y: p[1], h: p[2], a: p[3] }); }
    var self = this;
    this.tabs = ['HOME', 'FIGHT', 'JOBS', 'REROLLS', 'TRAIN', 'MORE'].map(function (label, n) { return { label: label, isHome: n === 0, isFight: n === 1, isJobs: n === 2, isRolls: n === 3, isTrain: n === 4, isMore: n === 5, text: 'font-family:Michroma,sans-serif;font-size:9.5px;letter-spacing:2px;color:' + (n === 5 ? '#FFC440' : '#A8B8D2') }; });
    this.onMain = function (e) { self.grab(e); self.equip(); };
    this.onSend = [0, 1, 2].map(function (t) { return function (e) { self.grab(e); self.send(t); }; });
    this.onCollect = function (e) { self.grab(e); self.collect(self.sel); };
    this.onPass = function (e) { self.grab(e); self.pass4 = true; self.snd('unlock', 0.6); self.snd('coins', 0.45, 1, 0.3); self.say('Fourth slot open. In the game this is the +1 Crew Slot pass: one more passive, one more mission at a time.'); };
    this.onLater = function (e) { self.grab(e); self.skew += 3 * 3600000; self.snd('ui_tap', 0.35); self.say('Three hours later.'); };
    this.onBoss = function (e) { self.grab(e); self.beatBoss(); };
    this.onFinish = function (e) { self.grab(e); var m = self.mis[self.sel]; if (m && self.now() < m.end) { m.end = self.now(); self.snd('unlock', 0.5); } };      // NEW RULE, the owner's to approve: pay Robux to bring one home now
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
    if (cv.addEventListener) cv.addEventListener('pointerdown', function (ev) { var r = cv.getBoundingClientRect(); self.auInit(); self.tapAt((ev.clientX - r.left) * 1280 / r.width, (ev.clientY - r.top) * 720 / r.height); });
  }
  /*__ENGINE__*/
  /*__AUDIO__*/
  fmt(v) { v = Math.floor(v); if (v < 1e6) return v.toLocaleString('en-US'); if (v < 1e9) return (v / 1e6).toFixed(v < 1e7 ? 2 : 1) + 'M'; if (v < 1e12) return (v / 1e9).toFixed(v < 1e10 ? 2 : 1) + 'B'; return (v / 1e12).toFixed(2) + 'T'; }
  short(v) { return v < 1000 ? String(v) : v < 1e6 ? +(v / 1e3).toFixed(v < 1e5 ? 1 : 0) + 'K' : v < 1e9 ? +(v / 1e6).toFixed(v < 1e8 ? 1 : 0) + 'M' : +(v / 1e9).toFixed(2) + 'B'; }
  clockText(ms) { var s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return h + ':' + (m < 10 ? '0' : '') + m + ':' + (x < 10 ? '0' : '') + x; }
  now() { return this.clock + this.skew; }
  owned(i) { return this.B >= this.M[i].need; }
  slotOf(i) { return this.slots.indexOf(i); }
  slotOpen(k) { return k < this.open || (k === 3 && this.pass4); }
  // 'locked' not recruited yet; 'bench' recruited, not in a slot; 'slot' in the crew, here; 'away' on a mission; 'back' returned with a haul
  status(i) { if (!this.owned(i)) return 'locked'; var m = this.mis[i]; if (m) return this.now() >= m.end ? 'back' : 'away'; return this.slotOf(i) >= 0 ? 'slot' : 'bench'; }
  // where a figure should stand: x, floor line, height, how visible
  spot(i) { var k = this.slotOf(i); if (k >= 0) return [this.FRONT[k], this.FY, 236, this.status(i) === 'away' ? 0.30 : 1];
    var n = 0, r = 0; for (var j = 0; j < this.M.length; j++) if (this.slots.indexOf(j) < 0) { if (j === i) r = n; n++; }
    return [62 + (r + 0.5) * 790 / n, this.BY + (r % 2 ? 12 : 0), 158, 1]; }
  say(text) { this.tip = { text: text, until: this.clock + 4200 }; this.forceUpdate(); }
  num(x, y, text, size, col, delay) { this.numList.push({ x: x, y: y, text: text, size: size, col: col, at: this.clock + (delay || 0) }); if (this.numList.length > 8) this.numList.shift(); }
  tapAt(x, y) {   // a tap on the stage: the figure under it is picked (the front row is tried first)
    var best = -1, bd = 1e9; for (var i = 0; i < this.M.length; i++) { var f = this.fig[i]; if (f.a < 0.1) continue; var w = f.h * 256 / 384 * (f.h > 200 ? 0.5 : 0.75); if (x > f.x - w / 2 && x < f.x + w / 2 && y > f.y - f.h && y < f.y + 8) { var d = Math.abs(x - f.x) - (f.h > 200 ? 1000 : 0); if (d < bd) { bd = d; best = i; } } }
    if (best < 0) return; this.pick(best);
  }
  pick(i) { this.sel = i; this.selAt = this.clock; this.haul = null; this.snd('ui_tap', 0.4); if (this.status(i) === 'back') this.collect(i); this.forceUpdate(); }
  equip() {
    var i = this.sel, k = this.slotOf(i), st = this.status(i), M = this.M[i], j;
    if (st === 'locked') { this.snd('ui_tap', 0.45, 0.6); this.say('Beat ' + M.boss + ' and the ' + M.n + ' joins you.'); return; }
    if (k >= 0) { if (st !== 'slot') { this.snd('ui_tap', 0.45, 0.6); this.say('The ' + M.n + ' is on a mission and cannot leave the crew now.'); return; } this.slots[k] = -1; this.snd('letgo', 0.5); return; }
    for (j = 0; j < 4; j++) if (this.slotOpen(j) && this.slots[j] < 0) { this.slots[j] = i; this.snd('stash', 0.55); this.snd('ding', 0.3, 1.1, 0.15); return; }
    for (j = 0; j < 4; j++) if (this.slotOpen(j) && this.status(this.slots[j]) === 'slot') { this.slots[j] = i; this.snd('stash', 0.55); return; }      // every place taken: swap with one who is here
    this.snd('ui_tap', 0.45, 0.6); this.say('Everyone in your crew is away on a mission. Wait for one to come back.');
  }
  send(t) {
    var i = this.sel, M = this.M[i], st = this.status(i);
    if (st !== 'slot') { this.snd('ui_tap', 0.45, 0.6); this.say(st === 'bench' ? 'Put the ' + M.n + ' in your crew first.' : st === 'locked' ? 'Not recruited yet.' : 'Already on a mission.'); return; }
    if (this.wallet < M.cost[t]) { this.snd('ui_tap', 0.45, 0.6); this.say('This mission costs ' + this.fmt(M.cost[t]) + ' Beli.'); return; }
    this.wallet -= M.cost[t]; this.walAt = this.clock; this.mis[i] = { tier: t, end: this.now() + this.T[t][1] * 3600000 }; this.haul = null;
    var f = this.fig[i]; for (var q = 0; q < 46; q++) { var life = 0.55 + this.rand() * 0.5, sx = f.x + (this.rand() - 0.5) * 90, sy = f.y - this.rand() * f.h; this.gp.push({ x: sx, y: sy, vx: (300 - sx) / life, vy: (236 - sy) / life, g: 0, s: 4 + this.rand() * 5, c: [0.6, 0.8, 1], a: 1, l: 0, m: life }); }      // off through the porthole, out to sea
    this.fxs.push({ x: f.x, y: f.y - f.h * 0.5, s: 300, kind: 1, col: [0.6, 0.8, 1], at: this.clock, life: 600 }); this.fxs.push({ x: 300, y: 236, s: 170, kind: 0, col: [0.7, 0.85, 1], at: this.clock + 500, life: 900 });
    this.snd('letgo', 0.5); this.snd('coins', 0.3, 1.2, 0.05); this.say('The ' + M.n + ' is off. Back in ' + this.T[t][1] + (this.T[t][1] === 1 ? ' hour' : ' hours') + ', also if you leave the game.');
  }
  collect(i) {   // the game's rule: Beli between the low and the high, a chance of gear, the extra of a long mission
    var m = this.mis[i], M = this.M[i]; if (!m || this.now() < m.end) return;
    var t = m.tier, lo = M.beli[t][0], hi = M.beli[t][1], nav = this.slotOf(1) >= 0 ? 1.08 : 1, beli = Math.floor((lo + this.rand() * (hi - lo)) * nav), gear = this.rand() * 100 < M.gear[t], f = this.fig[i];
    delete this.mis[i]; this.wallet += beli; this.walAt = this.clock + 300; this.shake = 6; this.sel = i;
    this.haul = { beli: beli, gear: gear, ex: M.ex[t], who: M.n, at: this.clock };
    this.num(f.x - 60, f.y - 290, '+' + this.fmt(beli), 38, '#FFE7A0', 0); if (gear) this.num(f.x - 60, f.y - 250, '+1 GEAR', 26, '#AF5AFF', 350); if (M.ex[t]) this.num(f.x - 60, f.y - 215, M.ex[t].toUpperCase(), 22, '#7BF0A4', gear ? 700 : 350);
    for (var q = 0; q < 40; q++) { var a = -1.57 + (this.rand() - 0.5) * 2.2, v = 200 + this.rand() * 360; this.gp.push({ x: f.x, y: f.y - 120, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 620, s: 5 + this.rand() * 6, c: [1, 0.8, 0.35], a: 1, l: 0, m: 0.6 + this.rand() * 0.5 }); }
    this.fxs.push({ x: f.x, y: f.y - 120, s: 300, kind: 1, col: [1, 0.82, 0.4], at: this.clock, life: 650 });
    this.snd('coins', 0.5); this.snd('ding', 0.35, 1, 0.3); if (gear) this.snd('reveal_epic', 0.45, 1, 0.35); if (M.ex[t]) this.snd('reveal_rare', 0.4, 1, gear ? 0.7 : 0.35);
  }
  beatBoss() {   // DEMO: what this page does when a boss falls somewhere else in the game
    if (this.B >= this.BOSSES.length) return;
    var name = this.BOSSES[this.B]; this.B++; var got = -1; for (var i = 0; i < this.M.length; i++) if (this.M[i].need === this.B) got = i;
    if (got >= 0) { this.sel = got; this.joinAt = this.clock; this.joinWho = got; this.haul = null; this.snd('unlock', 0.5); this.snd('glory', 0.4, 1, 0.15); this.say(name + ' beaten. The ' + this.M[got].n + ' joins your crew.'); }
    else { this.snd('ui_tap', 0.4); this.say(name + ' beaten. Nobody joins after this one.'); }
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
    var c = this.clock, i;
    this.shake *= Math.pow(0.02, dt);
    for (i = 0; i < this.M.length; i++) { var f = this.fig[i], p = this.spot(i), e = Math.min(1, dt * 5.5); f.x += (p[0] - f.x) * e; f.y += (p[1] - f.y) * e; f.h += (p[2] - f.h) * e; f.a += (p[3] - f.a) * Math.min(1, dt * 7); }
    var out = []; for (i = 0; i < this.gp.length; i++) { var q = this.gp[i]; q.l += dt; if (q.l >= q.m) continue; q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; out.push(q); } this.gp = out;
    this.fxs = this.fxs.filter(function (x) { return c - x.at < x.life; });
    this.numList = this.numList.filter(function (n) { return c - n.at < 1700; });
    if (c >= this.walAt) this.shown += (this.wallet - this.shown) * Math.min(1, dt * 8); if (Math.abs(this.wallet - this.shown) < 1) this.shown = this.wallet;
    for (var w in this.mis) { var mm2 = this.mis[w]; if (!mm2.told && this.now() >= mm2.end) { mm2.told = true; var bf = this.fig[w]; this.fxs.push({ x: bf.x, y: bf.y - bf.h * 0.5, s: 340, kind: 1, col: [1, 0.85, 0.45], at: c, life: 700 }); this.snd('ding', 0.4, 1.2); this.snd('stash', 0.4, 1, 0.1); } }
    if (this.tip && c > this.tip.until) this.tip = null;
    if (this.musicBackAt >= 0 && c >= this.musicBackAt) { this.musicBackAt = -1; this.loop('music', this.MUSIC, 1, 3); }
    if (this.au) this.auMeter();
    if (this.glOk) { try { this.glFrame(this.state3d()); } catch (x) { this.glErr = String(x); this.glOk = false; } }
    this.setState({ t: c });
  }
  state3d() {
    var c = this.clock, t = c / 1000, cl = function (x) { return Math.max(0, Math.min(1, x)); }, self = this, i;
    var S = { dim: 1, t: t, port: [[300, 231, 37], [800, 229, 40]], crew: [], fx: [], zoom: 1.0, focus: [640, 360], shake: [(Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake], flash: 0, flashCol: [1, 0.86, 0.5], vig: 0.35, shock: [0, 0, 9, 0], bloom: 0.7 };
    var order = []; for (i = 0; i < this.M.length; i++) order.push(i); order.sort(function (a, b) { return self.fig[a].y - self.fig[b].y || a - b; });
    var nx = -1; for (i = 0; i < this.M.length; i++) if (!this.owned(i)) { nx = i; break; }
    for (var o = 0; o < order.length; o++) { i = order[o]; var f = this.fig[i], st = this.status(i), front = f.h > 200, isSel = i === this.sel, sp = cl(1 - (c - this.selAt) / 260) * (isSel ? 1 : 0), jn = i === this.joinWho ? cl(1 - (c - this.joinAt) / 900) : 0;
      var lx = cl(1 - Math.abs(f.x - 230) / 620), warm = 0.55 + 0.35 * lx + (front ? 0.12 : 0), br = front ? 1 : 0.74;      // nearer the left lantern is warmer; the back row sits in the dark of the room
      S.crew.push({ i: i, x: f.x, y: f.y + (st === 'back' ? -5 * Math.abs(Math.sin(t * 6)) : 0), w: f.h * 256 / 384 * (1 + 0.05 * sp + 0.012 * Math.sin(t * 1.7 + i)), h: f.h * (1 + 0.07 * sp + 0.014 * Math.sin(t * 2.1 + i * 1.3) + 0.25 * jn * jn), rot: 0.012 * Math.sin(t * 1.3 + i * 2),
        tint: [br * (0.62 + 0.42 * warm), br * (0.56 + 0.30 * warm), br * (0.62 + 0.10 * warm)], rim: st === 'locked' ? (i === nx ? [1.0, 0.75, 0.3] : [0.30, 0.44, 0.78]) : st === 'away' ? [0.5, 0.7, 1] : [1.0, 0.62, 0.22], a: f.a, sil: st === 'locked' || st === 'away' ? 1 : 0,
        silCol: st === 'away' ? [0.30, 0.46, 0.80] : i === nx ? [0.10, 0.09, 0.10] : [0.045, 0.065, 0.13], lit: (isSel ? 0.20 + 0.06 * Math.sin(t * 4) : 0) + 0.6 * jn }); }
    var sf = this.fig[this.sel]; if (sf.a > 0.3) S.fx.push({ x: sf.x, y: sf.y - sf.h * 0.5, s: sf.h * 1.1, kind: 0, col: [1, 0.7, 0.3], a: 0.20 + 0.05 * Math.sin(t * 3) });
    var L = [[226, 196, 1.2], [732, 232, 0.5], [900, 250, 0.6], [1134, 190, 1.0], [542, 302, 0.55], [1100, 430, 0.9]];      // the lanterns, the candle and the stove of the painting
    for (i = 0; i < L.length; i++) S.fx.push({ x: L[i][0], y: L[i][1], s: 150 * L[i][2], kind: 0, col: [1, 0.55, 0.16], a: 0.22 + 0.06 * Math.sin(t * 7.3 + i * 2.1) * Math.sin(t * 3.1 + i) });
    for (i = 0; i < this.fxs.length; i++) { var x = this.fxs[i], fk = (c - x.at) / x.life; if (fk < 0) continue; S.fx.push({ x: x.x, y: x.y, s: x.s, kind: x.kind, col: x.col, a: (1 - fk) * 0.8, k: fk * 0.95 }); }
    if (this.joinWho >= 0 && c - this.joinAt < 900) { var jf = this.fig[this.joinWho], jk = (c - this.joinAt) / 900; S.fx.push({ x: jf.x, y: jf.y - jf.h * 0.5, s: 320, kind: 1, col: [1, 0.85, 0.5], a: 1 - jk, k: jk * 0.9 }); S.flash = 0.25 * (1 - jk) * (1 - jk); }
    return S;
  }
  renderVals() {
    this.setup();
    var self = this, c = this.clock, t = c / 1000, M = this.M, T = this.T, none = 'display:none', cl = function (x) { return Math.max(0, Math.min(1, x)); };
    var i = this.sel, S = M[i], st = this.status(i), k = this.slotOf(i), mi = this.mis[i], now = this.now(), wp = cl(1 - Math.abs(c - this.walAt - 150) / 300), own = 0, nx = -1;
    for (var q = 0; q < M.length; q++) { if (this.owned(q)) own++; else if (nx < 0) nx = q; }
    var gold = 'background:linear-gradient(180deg,#FFE27A,#FFB428 55%,#D98A10);color:#2A1406;border:2.5px solid #2A1406', plain = 'background:rgba(10,14,30,.88);color:#8FA0C2;border:2px solid rgba(160,185,230,.35)';
    var rings = this.FRONT.map(function (x, s) { var op = self.slotOpen(s), who = self.slots[s], lab = op ? (who >= 0 ? '' : 'SLOT ' + (s + 1) + '  ·  EMPTY') : s === 3 ? 'ONE MORE PASSIVE' + String.fromCharCode(10) + 'ONE MORE MISSION' : 'SLOT ' + (s + 1) + '  ·  LOCKED' + String.fromCharCode(10) + 'CREW PERMIT UPGRADE';
      return { style: 'left:' + x + 'px;top:' + (self.FY - 2) + 'px;' + (op ? 'border:2.5px solid rgba(255,196,64,' + (who >= 0 ? 0.85 : 0.45 + 0.2 * Math.sin(t * 3 + s)).toFixed(2) + ');background:radial-gradient(ellipse,rgba(255,196,64,.22),rgba(255,196,64,0) 70%);box-shadow:0 0 ' + (who >= 0 ? 16 : 6) + 'px rgba(255,180,40,.5)' : 'border:2px dashed rgba(160,185,230,.35);background:rgba(6,10,24,.35)'),
        label: lab, labelStyle: 'left:' + x + 'px;top:' + (self.FY - (op ? 34 : 46)) + 'px;color:' + (op ? '#FFE7A0' : '#8FA0C2') + ';text-shadow:0 1px 6px #05060E;' + (op && who >= 0 ? 'display:none' : '') }; });
    var tags = [];
    for (var s2 = 0; s2 < 4; s2++) { var w = this.slots[s2]; if (w < 0) continue; var ws = this.status(w), f = this.fig[w];
      if (ws === 'away') tags.push({ text: 'BACK IN ' + this.clockText(this.mis[w].end - now), style: 'left:' + this.FRONT[s2] + 'px;top:' + (this.FY + 4) + 'px;background:rgba(6,10,24,.92);color:#BFD8FF;border:1.5px solid rgba(150,190,255,.6)' });
      else if (ws === 'back') tags.push({ text: 'BACK!  TAP', style: 'left:' + f.x.toFixed(0) + 'px;top:' + (f.y - f.h - 30).toFixed(0) + 'px;background:#FFC440;color:#2A1406;border:2px solid #2A1406;box-shadow:0 0 ' + (14 + 6 * Math.sin(t * 6)).toFixed(0) + 'px #FFC440;transform:translateX(-50%) scale(' + (1 + 0.08 * Math.sin(t * 6)).toFixed(3) + ')' });
      else tags.push({ text: M[w].tag, style: 'left:' + this.FRONT[s2] + 'px;top:' + (this.FY + 4) + 'px;background:rgba(6,10,24,.92);color:#7BF0A4;border:1.5px solid rgba(123,240,164,.6)' }); }
    if (nx >= 0) { var nf = this.fig[nx]; tags.push({ text: 'NEXT  ·  BEAT ' + M[nx].boss.toUpperCase(), style: 'left:' + Math.max(110, Math.min(740, nf.x)).toFixed(0) + 'px;top:' + (nf.y - nf.h - 28).toFixed(0) + 'px;font-size:11px;background:rgba(40,26,4,.92);color:#FFE7A0;border:1.5px solid rgba(255,196,64,.7);box-shadow:0 0 ' + (8 + 4 * Math.sin(t * 3)).toFixed(0) + 'px rgba(255,196,64,.5)' }); }
    var mis = T.map(function (tt, n) { var can = st === 'slot', afford = self.wallet >= S.cost[n];
      return { box: 'top:' + (232 + n * 78) + 'px;' + (st === 'locked' ? 'opacity:.45' : ''), name: tt[0] + '  ·  ' + tt[1] + (tt[1] === 1 ? ' HOUR' : ' HOURS'), pay: self.short(S.beli[n][0]) + ' to ' + self.short(S.beli[n][1]) + ' Beli', extra: S.gear[n] + '% gear' + (S.ex[n] ? '  ·  ' + S.ex[n] : ''),
        tap: self.onSend[n], btnText: mi && mi.tier === n ? (st === 'back' ? 'DONE' : 'AWAY') : 'SEND', cost: mi && mi.tier === n ? '' : self.short(S.cost[n]) + ' Beli', btn: can && afford ? gold : mi && mi.tier === n ? 'background:rgba(123,240,164,.14);color:#7BF0A4;border:2px solid rgba(123,240,164,.6)' : plain }; });
    var H = this.haul, stTitle, stBig, stSmall, stBox, stTitleStyle = 'color:#A9BBDB', stBigStyle = 'color:#EEF2F8';
    if (st === 'away') { stTitle = 'ON A ' + T[mi.tier][0] + ' MISSION  ·  BACK IN'; stBig = this.clockText(mi.end - now); stSmall = 'The passive keeps working.'; stBox = 'background:rgba(255,255,255,.05);border:1.5px solid rgba(160,185,230,.3)'; }
    else if (st === 'back') { stTitle = 'BACK FROM THE MISSION'; stBig = 'A HAUL'; stSmall = 'Collect it.'; stBox = 'background:rgba(40,26,4,.9);border:1.5px solid #FFC440;box-shadow:0 0 ' + (16 + 6 * Math.sin(t * 5)).toFixed(0) + 'px rgba(255,196,64,.5)'; stTitleStyle = 'color:#FFC440'; stBigStyle = 'color:#FFE7A0'; }
    else if (H) { stTitle = 'THE ' + H.who.toUpperCase() + ' BROUGHT BACK'; stBig = '+' + this.fmt(H.beli) + ' BELI'; stSmall = (H.gear ? '+1 gear piece' : 'no gear this time') + (H.ex ? '  ·  ' + H.ex : ''); stBox = 'background:rgba(123,240,164,.10);border:1.5px solid rgba(123,240,164,.6)'; stTitleStyle = 'color:#7BF0A4'; stBigStyle = 'color:#FFE7A0'; }
    else { stTitle = 'MISSIONS RUN IN REAL TIME'; stBig = st === 'slot' ? 'READY' : st === 'bench' ? 'NOT IN THE CREW' : 'NOT RECRUITED'; stSmall = st === 'slot' ? 'Send them and come back later.' : st === 'bench' ? 'Only crew in a slot can be sent.' : 'Beat ' + S.boss + '.'; stBox = 'background:rgba(255,255,255,.04);border:1.5px solid rgba(160,185,230,.22)'; stBigStyle = 'color:' + (st === 'slot' ? '#7BF0A4' : '#8FA0C2'); }
    var free = -1; for (var z = 0; z < 4; z++) if (this.slotOpen(z) && this.slots[z] < 0) { free = z; break; }
    return {
      tabs: this.tabs, rings: rings, tags: tags, mis: mis, bgStyle: 'background-image:url(' + this.A.cabin + ')',
      nums: this.numList.map(function (n) { var kk = (c - n.at) / 1700; if (kk < 0) return { text: '', style: none }; var pop = cl(kk / 0.07); return { text: n.text, style: 'left:' + n.x.toFixed(0) + 'px;top:' + (n.y - 34 * kk).toFixed(1) + 'px;font-size:' + n.size + 'px;color:' + n.col + ';opacity:' + cl((1 - kk) / 0.3).toFixed(2) + ';transform:scale(' + (0.5 + 0.5 * pop + 0.3 * Math.max(0, 1 - kk / 0.15)).toFixed(2) + ')' }; }),
      walText: this.fmt(Math.round(this.shown)), walStyle: 'transform:scale(' + (1 + 0.14 * wp).toFixed(3) + ')',
      crewCount: 'YOUR CREW  ·  ' + own + ' OF ' + M.length, nextText: nx >= 0 ? 'BEAT BOSSES TO RECRUIT THE REST' : 'EVERYONE IS ABOARD',
      showPass: !this.pass4 && this.open < 4, passTap: this.onPass,
      panel: 'border-color:' + (st === 'locked' ? 'rgba(160,185,230,.3)' : 'rgba(255,196,64,.45)'), selName: S.n.toUpperCase(),
      selLine: st === 'locked' ? 'NOT RECRUITED  ·  BEAT ' + S.boss.toUpperCase() : st === 'bench' ? 'RECRUITED  ·  NOT IN YOUR CREW' : 'IN YOUR CREW  ·  SLOT ' + (k + 1) + (st === 'away' ? '  ·  AWAY' : st === 'back' ? '  ·  BACK' : ''), selLineStyle: 'color:' + (st === 'locked' ? '#FF9A8A' : st === 'bench' ? '#A9BBDB' : '#7BF0A4'),
      pasBox: 'background:' + (k >= 0 ? 'rgba(123,240,164,.10)' : 'rgba(255,255,255,.05)') + ';border:1.5px solid ' + (k >= 0 ? 'rgba(123,240,164,.55)' : 'rgba(160,185,230,.25)'), pasTitle: k >= 0 ? 'ACTIVE NOW, ALSO WHILE AWAY' : 'WHILE IN YOUR CREW', pasText: S.pas.charAt(0).toUpperCase() + S.pas.slice(1),
      mainTap: this.onMain, mainText: st === 'locked' ? 'LOCKED' : k >= 0 ? 'TAKE OUT OF THE CREW' : 'PUT IN THE CREW', mainSub: st === 'locked' ? 'BEAT ' + S.boss.toUpperCase() : k >= 0 ? (st === 'slot' ? 'THE PASSIVE STOPS' : 'NOT WHILE ON A MISSION') : free >= 0 ? 'GOES IN SLOT ' + (free + 1) : 'SWAPS WITH ONE WHO IS HERE',
      mainStyle: k >= 0 || st === 'locked' ? plain : gold + ';animation:pulse 1.3s ease-in-out infinite',
      misTitle: 'SEND ON A MISSION', stTitle: stTitle, stBig: stBig, stSmall: stSmall, stBox: stBox, stTitleStyle: stTitleStyle, stBigStyle: stBigStyle, showCollect: st === 'back', collect: this.onCollect, showFinish: st === 'away', finish: this.onFinish,
      demoLater: this.onLater, demoBoss: this.onBoss, demoBossText: this.B < this.BOSSES.length ? 'BEAT ' + this.BOSSES[this.B].toUpperCase() : 'ALL BOSSES BEATEN',
      showTip: !!this.tip, tipText: this.tip ? this.tip.text : ''
    };
  }
}
