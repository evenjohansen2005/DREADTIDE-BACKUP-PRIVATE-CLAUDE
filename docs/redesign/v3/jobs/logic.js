class Component extends DCLogic {
  setup() {
    if (this.ready) return;
    this.ready = true;
    this.A = __ASSETS__;
    // the game's jobs: name, pay for one cycle, the boss that opens it, how many bosses that is (Progression.Jobs; docs/game/07 section 7.3)
    this.JOBS = [['Odd Jobs', 1000, '', 0], ['Dock Work', 2750, 'Captain Ironaxe', 1], ['Delivery Routes', 7500, 'The Clown', 2], ['Village Guard', 20000, 'The Black Cat', 3], ['Bounty Hunting', 55000, 'The Armored Pirate', 4], ['Escort Mission', 150000, 'Shark Captain', 5],
      ['Pirate Raid', 400000, 'The Smoke Marine', 6], ['Navy Evasion', 1100000, 'The Sand Warlord', 8], ['Open Sea Scout', 3000000, 'The Thunder God', 9], ['Warlord Contact', 8000000, 'The Leopard Assassin', 10], ['Revolutionary Work', 22000000, 'The Shadow Warlord', 11],
      ['Navy HQ Defector', 60000000, 'The Magma Admiral', 13], ['Seafist Training', 165000000, 'The Steroid Shark', 14], ['Chemical Smuggling', 450000000, 'The Gas Scientist', 15], ['Colosseum Champion', 1200000000, 'The String Warlord', 16], ['Sweet Domain', 3300000000, 'The Soul Empress', 17], ['Demon Island Raider', 9000000000, 'The Dragon Emperor', 18]];
    this.BOSSES = ['Captain Ironaxe', 'The Clown', 'The Black Cat', 'The Armored Pirate', 'Shark Captain', 'The Smoke Marine', 'The Tin King', 'The Sand Warlord', 'The Thunder God', 'The Leopard Assassin', 'The Shadow Warlord', 'The Light Admiral', 'The Magma Admiral', 'The Steroid Shark', 'The Gas Scientist', 'The String Warlord', 'The Soul Empress', 'The Dragon Emperor'];
    // the knobs: cycle in ms, pay growth per boss beaten, the share paid while away, the hours the hold fills for (free, VIP, VIP+), what a Rush multiplies, minutes a Rush adds
    this.K = { cycle: 10000, perBoss: 1.42, away: 0.25, hours: [4, 8, 12], rush: 3, rushMin: 15, spill: 0.10, spillMax: 6 };      // spill: NEW, not in the game: a coin that lands on the pier is worth this share of a pay when you pick it up
    // where things are in the painting, in board pixels
    this.P = { sign: [234, 262], ship: [520, 392], chest: [322, 570], wallet: [42, 32], lanterns: [[208, 125, 1], [105, 258, 0.9], [20, 347, 0.8], [720, 573, 0.7]], windows: [[414, 250], [507, 312], [345, 272], [548, 346], [578, 356]] };
    var mid = this.props.start === 'a few bosses in';
    this.B = mid ? 3 : 0; this.job = mid ? 2 : -1; this.sel = mid ? 3 : 0; this.cyc = 0; this.wallet = mid ? 184200 : 0; this.shown = this.wallet; this.done = 0;
    this.pass2 = false; this.vip = 0; this.rushUntil = -1; this.hold = 0; this.holdSecs = 0;
    this.clock = 0; this.lastReal = 0; this.stage = 'idle'; this.MUSIC = 0.34; this.musicBackAt = -1; this.cues = [];
    this.coins = []; this.gp = []; this.fxs = []; this.numList = []; this.tip = null; this.promoAt = -9999; this.payAt = -9999; this.walAt = -9999; this.litAt = -9999; this.litJob = -1; this.rushAt = -9999; this.shake = 0; this.seed = 20261210; this.cid = 0;
    var self = this;
    this.tabs = ['HOME', 'FIGHT', 'JOBS', 'REROLLS', 'TRAIN', 'MORE'].map(function (label, n) { return { label: label, isHome: n === 0, isFight: n === 1, isJobs: n === 2, isRolls: n === 3, isTrain: n === 4, isMore: n === 5, text: 'font-family:Michroma,sans-serif;font-size:9.5px;letter-spacing:2px;color:' + (n === 2 ? '#FFC440' : '#A8B8D2') }; });
    this.onSel = this.JOBS.map(function (j, i) { return function (e) { self.grab(e); self.sel = i; self.snd('ui_tap', 0.35); self.forceUpdate(); }; });
    this.onStart = function (e) { self.grab(e); self.startJob(self.sel); };
    this.onCollect = function (e) { self.grab(e); self.collect(); };
    this.onRush = function (e) { self.grab(e); self.rushUntil = Math.max(self.rushUntil, self.clock) + self.K.rushMin * 60000; self.rushAt = self.clock; self.snd('coins', 0.5); self.snd('luck_on', 0.5, 1, 0.1); self.say('Beli Rush: every job on this server pays x' + self.K.rush + ' for ' + self.K.rushMin + ' more minutes.'); };
    this.onPass = function (e) { self.grab(e); self.pass2 = !self.pass2; self.snd(self.pass2 ? 'coins' : 'ui_tap', 0.45); self.say(self.pass2 ? 'In the game this is the 2x Beli pass. Tap again to see the page without it.' : 'Without the 2x Beli pass.'); };
    this.onVip = function (e) { self.grab(e); self.vip = (self.vip + 1) % 3; self.snd('ui_tap', 0.35); self.say(['No VIP: the hold fills for 4 hours.', 'In the game this is VIP: the hold fills for 8 hours.', 'In the game this is VIP+: the hold fills for 12 hours.'][self.vip]); };
    this.onBoss = function (e) { self.grab(e); self.beatBoss(); };
    this.onAway = function (e) { self.grab(e); self.comeBack(3 * 3600); };
  }
  rand() { this.seed = (this.seed * 16807) % 2147483647; return this.seed / 2147483647; }
  grab(e) {   // find the canvas once and start the stage; every click also wakes the sound
    if (e) this.auInit();
    if (this.cv && this.cv.isConnected) return;
    var root = e && e.target && e.target.getRootNode ? e.target.getRootNode() : null, cv = null;
    if (root && root.querySelector) cv = root.querySelector('#gx');
    if (!cv && typeof document !== 'undefined') cv = document.getElementById('gx') || document.querySelector('#gx');
    if (!cv || !cv.getContext) return;
    this.cv = cv; this.glOk = this.glInit(cv); if (cv.addEventListener && !cv.__safe) { cv.__safe = 1; var me = this; cv.addEventListener('webglcontextlost', function (ev) { ev.preventDefault(); me.glOk = false; cv.style.visibility = 'hidden'; }); cv.addEventListener('webglcontextrestored', function () { try { me.glOk = me.glInit(cv); } catch (x) { me.glOk = false; } cv.style.visibility = me.glOk ? '' : 'hidden'; }); } if (!this.glOk && cv.style) cv.style.visibility = 'hidden'; var self = this;
    if (cv.addEventListener) cv.addEventListener('pointerdown', function (ev) { var r = cv.getBoundingClientRect(); self.auInit(); self.pick((ev.clientX - r.left) * 1280 / r.width, (ev.clientY - r.top) * 720 / r.height); });
  }
  /*__ENGINE__*/
  /*__AUDIO__*/
  fmt(v) { v = Math.floor(v); if (v < 1e6) return v.toLocaleString('en-US'); if (v < 1e9) return (v / 1e6).toFixed(v < 1e7 ? 2 : 1) + 'M'; if (v < 1e12) return (v / 1e9).toFixed(v < 1e10 ? 2 : 1) + 'B'; return (v / 1e12).toFixed(2) + 'T'; }
  rushOn() { return this.rushUntil > this.clock; }
  open(j) { return this.B >= this.JOBS[j][3]; }
  best() { var b = 0; for (var j = 0; j < this.JOBS.length; j++) if (this.open(j)) b = j; return b; }
  boosts() { return this.pass2 ? 2 : 1; }
  // one cycle's pay, the game's rule for a job that pays by itself: reward x Beli boosts x 1.42 per boss beaten x the event
  payOf(j, pass, rush) { return Math.floor(this.JOBS[j][1] * (pass === undefined ? this.boosts() : pass) * Math.pow(this.K.perBoss, this.B) * ((rush === undefined ? this.rushOn() : rush) ? this.K.rush : 1)); }
  // what waits after being away: the best open job at 25%, for at most the hold's hours, never more than 3,600 cycles of base pay
  awayPay(secs, vip) { var j = this.best(), s = Math.min(secs, this.K.hours[vip === undefined ? this.vip : vip] * 3600); return Math.min(Math.floor(this.JOBS[j][1] / (this.K.cycle / 1000) * this.boosts() * this.K.away * s), this.JOBS[j][1] * 3600); }
  say(text) { this.tip = { text: text, until: this.clock + 4200 }; this.forceUpdate(); }
  num(x, y, text, size, col) { this.numList.push({ x: x, y: y, text: text, size: size, col: col, at: this.clock }); if (this.numList.length > 8) this.numList.shift(); }
  // coins thrown from a point of the painting into the chest (a few miss and land on the pier)
  throwCoins(n, sx, sy, gap, spill) {
    var rest = 0; for (var q = 0; q < this.coins.length; q++) if (this.coins[q].st === 'rest' && !this.coins[q].pier) rest++;
    var onPier = 0; for (var w = 0; w < this.coins.length; w++) if (this.coins[w].tip) onPier++;
    for (var i = 0; i < n; i++) { var pier = i < (spill || 0) && onPier + i < this.K.spillMax, rr = Math.sqrt(this.rand()), an = this.rand() * 6.283;
      this.coins.push({ id: this.cid++, st: 'fly', pier: pier, tip: pier, sx: sx + (this.rand() - 0.5) * 30, sy: sy + (this.rand() - 0.5) * 20, tx: pier ? 428 + this.rand() * 240 : this.P.chest[0] + Math.cos(an) * rr * 56, ty: pier ? 608 + this.rand() * 30 : this.P.chest[1] + Math.sin(an) * rr * 11 - Math.min(22, (rest + i) * 0.2),
        t0: this.clock + i * (gap || 42), dur: 620 + this.rand() * 260, arc: 110 + this.rand() * 90, r: 13 + this.rand() * 4, a: this.rand() * 6.283, va: (this.rand() - 0.5) * 9, tilt: this.rand() * 6.283, vt: 7 + this.rand() * 8, spin: this.rand() * 6.283, vs: 5 + this.rand() * 9, rt: 1.10 + this.rand() * 0.22, x: sx, y: sy }); }
  }
  pay() {
    var amt = this.payOf(this.job), c = this.P.chest;
    this.wallet += amt; this.done++; this.payAt = this.clock; this.walAt = this.clock + 700;
    this.throwCoins(Math.max(5, Math.min(16, Math.round(2 + Math.log(amt) / Math.LN10 * 2.4)) * (this.rushOn() ? 2 : 1)), this.P.ship[0], this.P.ship[1], 42, 1);
    this.num(c[0] - 10, c[1] - 62, '+' + this.fmt(amt), 30, this.rushOn() ? '#FFF1B0' : '#FFE7A0');
    this.snd('coins', 0.32, 0.94 + this.rand() * 0.12, 0.55);
    if (this.done === 1) this.say('It keeps paying while you fight, train or roll.');
  }
  startJob(j) {
    var J = this.JOBS[j], was = this.job, s = this.P.sign, self = this;
    if (!this.open(j)) { this.snd('ui_tap', 0.45, 0.6); this.say('Beat ' + J[2] + ' to unlock ' + J[0] + '.'); return; }
    if (j === was) return;
    this.job = j; this.cyc = 0; this.promoAt = this.clock; this.shake = 9; this.stage = 'work';
    this.throwCoins(was >= 0 && j > was ? 26 : 10, s[0], s[1] + 30, 26, was >= 0 && j > was ? 3 : 1);
    this.num(s[0] - 80, s[1] - 128, was < 0 ? 'HIRED!' : j > was ? 'PAY x' + (J[1] / this.JOBS[was][1]).toFixed(2) : 'SWITCHED', 40, '#FFE7A0');
    for (var i = 0; i < 46; i++) { var a = this.rand() * 6.283, v = 120 + this.rand() * 260; this.gp.push({ x: s[0], y: s[1], vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, g: 260, s: 5 + this.rand() * 7, c: [1, 0.78, 0.3], a: 1, l: 0, m: 0.5 + this.rand() * 0.5 }); }
    this.fxs.push({ x: s[0], y: s[1], s: 260, kind: 1, col: [1, 0.8, 0.4], at: this.clock, life: 600 });
    this.snd('stash', 0.6); this.snd('coins', 0.4, 1, 0.2); if (was >= 0 && j > was) this.snd('glory', 0.4, 1, 0.1);
  }
  pick(x, y) {   // a tap on the stage: a coin lying on the pier is picked up
    var best = null, bd = 34 * 34; for (var i = 0; i < this.coins.length; i++) { var k = this.coins[i]; if (!k.tip || k.st !== 'rest') continue; var d = (k.x - x) * (k.x - x) + (k.y - y) * (k.y - y); if (d < bd) { bd = d; best = k; } }
    if (!best) return; var w = this.P.wallet, amt = Math.max(1, Math.floor(this.payOf(this.job >= 0 ? this.job : this.best()) * this.K.spill));
    best.st = 'col'; best.tip = false; best.sx = best.x; best.sy = best.y; best.tx = w[0]; best.ty = w[1]; best.t0 = this.clock; best.dur = 520; best.arc = 90; best.va = 9; best.vt = 10; best.vs = 11;
    this.wallet += amt; this.walAt = this.clock + 500; this.picked = (this.picked || 0) + 1; this.num(best.x - 20, best.y - 40, '+' + this.fmt(amt), 22, '#FFF1B0'); this.snd('ding', 0.3, 1.25 + 0.05 * (this.picked % 5));
  }
  beatBoss() {   // DEMO: what the page does when a boss falls somewhere else in the game
    if (this.B >= this.BOSSES.length) return;
    var name = this.BOSSES[this.B]; this.B++;
    var got = -1; for (var j = 0; j < this.JOBS.length; j++) if (this.JOBS[j][3] === this.B) got = j;
    this.litAt = this.clock; this.litJob = got; if (got >= 0) this.sel = got;
    this.snd('unlock', 0.5); this.snd('ding', 0.35, 1.2, 0.25);
    this.say(name + ' beaten: every job pays ' + Math.round((this.K.perBoss - 1) * 100) + '% more' + (got >= 0 ? ', and ' + this.JOBS[got][0] + ' is open.' : '.'));
  }
  comeBack(secs) {   // DEMO: the hold after time away
    var cap = this.K.hours[this.vip] * 3600; this.holdSecs = Math.min(cap, this.holdSecs + secs); this.hold = this.awayPay(this.holdSecs);
    var c = this.P.chest; for (var i = 0; i < 60; i++) { var rr = Math.sqrt(this.rand()), an = this.rand() * 6.283, pier = i % 3 === 0;
      this.coins.push({ id: this.cid++, st: 'rest', pier: pier, x: pier ? 410 + this.rand() * 270 : c[0] + Math.cos(an) * rr * 60, y: pier ? 610 + this.rand() * 34 : c[1] + Math.sin(an) * rr * 12 - 4 - this.rand() * 24, r: 10 + this.rand() * 3, a: this.rand() * 6.283, tilt: 1.10 + this.rand() * 0.22, spin: (this.rand() - 0.5) * 0.3, restAt: this.clock - 999 }); }
    this.snd('coins', 0.45); this.say('Your crew kept working while you were away.');
  }
  collect() {
    if (this.hold <= 0) return;
    var amt = this.hold, w = this.P.wallet, n = 0; this.hold = 0; this.holdSecs = 0; this.wallet += amt; this.walAt = this.clock + 900; this.shake = 7;
    for (var i = 0; i < this.coins.length; i++) { var c = this.coins[i]; if (c.st !== 'rest' || c.tip) continue; c.st = 'col'; c.sx = c.x; c.sy = c.y; c.tx = w[0]; c.ty = w[1]; c.t0 = this.clock + n * 14; c.dur = 620 + this.rand() * 300; c.arc = 60 + this.rand() * 120; c.va = (this.rand() - 0.5) * 12; c.vt = 9; c.vs = 10; n++; }
    this.num(this.P.chest[0] - 40, this.P.chest[1] - 90, '+' + this.fmt(amt), 44, '#FFF1B0');
    this.fxs.push({ x: this.P.chest[0], y: this.P.chest[1], s: 300, kind: 1, col: [1, 0.85, 0.45], at: this.clock, life: 700 });
    this.snd('coins', 0.55); this.snd('coins', 0.4, 1.15, 0.35); this.snd('ding', 0.35, 1, 0.9);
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
    var c = this.clock, self = this, i;
    this.shake *= Math.pow(0.02, dt);
    if (this.job >= 0) { this.cyc += dtm; if (this.cyc >= this.K.cycle) { this.cyc -= this.K.cycle; this.pay(); } }
    // coins: flying to the chest, lying there, or flying to your Beli
    var keep = [], lying = 0;
    for (i = this.coins.length - 1; i >= 0; i--) if (this.coins[i].st === 'rest' && !this.coins[i].pier) lying++;
    for (i = 0; i < this.coins.length; i++) { var k = this.coins[i];
      if (k.st === 'rest') { if (!k.pier && lying > 120) { lying--; continue; } if (k.pier && c - k.restAt > 45000 && this.hold <= 0) continue; keep.push(k); continue; }
      var u = (c - k.t0) / k.dur;
      if (u < 0) { k.hide = true; keep.push(k); continue; } k.hide = false;
      if (u >= 1) { if (k.st === 'col') { this.gp.push({ x: k.tx + (this.rand() - 0.5) * 20, y: k.ty + (this.rand() - 0.5) * 16, vx: (this.rand() - 0.5) * 160, vy: (this.rand() - 0.5) * 160, g: 0, s: 3.5, c: [1, 0.72, 0.25], a: 0.6, l: 0, m: 0.3 }); continue; }
        k.st = 'rest'; k.x = k.tx; k.y = k.ty; k.tilt = k.rt; k.spin = (this.rand() - 0.5) * 0.3; k.r *= k.tip ? 1 : 0.78; k.restAt = c; if (k.tip && !this.toldSpill) { this.toldSpill = true; this.say('A coin spilled on the pier. Tap it: it is yours.'); } for (var q = 0; q < 2; q++) this.gp.push({ x: k.x, y: k.y, vx: (this.rand() - 0.5) * 140, vy: -40 - this.rand() * 120, g: 420, s: 4 + this.rand() * 4, c: [1, 0.8, 0.35], a: 1, l: 0, m: 0.3 + this.rand() * 0.3 }); keep.push(k); continue; }
      var e = k.st === 'col' ? u * u : u; k.x = k.sx + (k.tx - k.sx) * e; k.y = k.sy + (k.ty - k.sy) * e - k.arc * 4 * u * (1 - u); k.a += k.va * dt; k.tilt += k.vt * dt; k.spin += k.vs * dt; keep.push(k); }
    this.coins = keep;
    var out = []; for (i = 0; i < this.gp.length; i++) { var p = this.gp[i]; p.l += dt; if (p.l >= p.m) continue; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; out.push(p); } this.gp = out;
    this.fxs = this.fxs.filter(function (f) { return c - f.at < f.life; });
    this.numList = this.numList.filter(function (n) { return c - n.at < 1500; });
    if (c >= this.walAt - 700) this.shown += (this.wallet - this.shown) * Math.min(1, dt * 7); if (Math.abs(this.wallet - this.shown) < 1) this.shown = this.wallet;
    if (this.tip && c > this.tip.until) this.tip = null;
    if (this.musicBackAt >= 0 && c >= this.musicBackAt) { this.musicBackAt = -1; this.loop('music', this.MUSIC, 1, 3); }
    if (this.au) this.auMeter();
    if (this.glOk) { try { this.glFrame(this.state3d()); } catch (x) { this.glErr = String(x); this.glOk = false; } }
    this.setState({ t: c });
  }
  // everything the picture needs for this instant
  state3d() {
    var c = this.clock, t = c / 1000, P = this.P, cl = function (x) { return Math.max(0, Math.min(1, x)); }, i;
    var pk = cl(1 - (c - this.promoAt) / 600), pay = cl(1 - (c - this.payAt - 600) / 500) * (c - this.payAt > 600 ? 1 : 0), rush = this.rushOn(), rk = cl(1 - (c - this.rushAt) / 900), wv = (c - this.promoAt) / 700;
    var S = { dim: 1, rush: rush ? 0.5 + 0.06 * Math.sin(t * 2.2) : 0, coins: [], fx: [], zoom: 1.02 + 0.045 * pk * pk, focus: [P.sign[0] + 120, P.sign[1] + 60], shake: [(Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake],
      flash: 0.30 * pk * pk + 0.35 * rk * rk, flashCol: [1, 0.86, 0.5], vig: 0.42, shock: [P.sign[0], P.sign[1], wv > 0 && wv < 1 ? wv * 0.55 : 9, wv > 0 && wv < 1 ? 1 - wv : 0], bloom: 0.85 + 0.5 * pk + 0.3 * pay };
    for (i = 0; i < this.coins.length; i++) { var k = this.coins[i]; if (k.hide) continue; var rest = k.st === 'rest', land = rest ? cl(1 - (c - k.restAt) / 260) : 0;
      S.coins.push({ x: k.x, y: k.y - (rest ? 7 * land * Math.abs(Math.sin(land * 6)) : 0), z: rest ? 30 + k.y * 0.2 : 220, r: k.r, a: k.a, tilt: k.tilt, spin: k.spin, dim: rest ? 0.92 : 1.08, gl: rest ? Math.pow(Math.max(0, Math.sin(t * 1.3 + k.id * 7.13)), 24) : 0.4 }); }
    for (i = 0; i < this.coins.length; i++) { var tc = this.coins[i]; if (tc.tip && tc.st === 'rest') S.fx.push({ x: tc.x, y: tc.y, s: 44, kind: 0, col: [1, 0.8, 0.35], a: 0.30 + 0.16 * Math.sin(t * 5 + tc.id) }); }
    for (i = 0; i < P.windows.length; i++) S.fx.push({ x: P.windows[i][0], y: P.windows[i][1], s: 46, kind: 0, col: [1, 0.6, 0.2], a: 0.16 + 0.07 * Math.sin(t * 2.3 + i * 1.7) * Math.sin(t * 5.1 + i) });
    for (i = 0; i < P.lanterns.length; i++) { var L = P.lanterns[i], fl = 0.72 + 0.16 * Math.sin(t * 7.3 + i * 2.1) * Math.sin(t * 3.1 + i) + 0.6 * pk; S.fx.push({ x: L[0], y: L[1], s: 120 * L[2], kind: 0, col: [1, 0.55, 0.16], a: 0.30 * fl }); }
    if (this.job >= 0) { var ch = cl((this.cyc / this.K.cycle - 0.7) / 0.3); if (ch > 0) { S.fx.push({ x: P.ship[0], y: P.ship[1], s: 50 + 70 * ch, kind: 0, col: [1, 0.78, 0.3], a: 0.55 * ch }); S.fx.push({ x: P.ship[0], y: P.ship[1], s: 26 + 30 * ch, kind: 3, col: [1, 0.95, 0.7], a: ch * ch, rot: t * 2 }); } }      // the next pay gathers on the ship before it flies
    S.fx.push({ x: P.chest[0], y: P.chest[1] - 6, s: 150, kind: 0, col: [1, 0.72, 0.25], a: 0.16 + 0.5 * pay + 0.05 * Math.sin(t * 2) + (this.hold > 0 ? 0.22 + 0.1 * Math.sin(t * 5) : 0) });
    for (i = 0; i < 7; i++) { var tw = Math.pow(Math.max(0, Math.sin(t * (0.7 + i * 0.13) + i * 1.9)), 12); if (tw > 0.02) S.fx.push({ x: 760 + ((i * 137) % 480), y: 40 + ((i * 71) % 170), s: 16, kind: 3, col: [0.8, 0.9, 1], a: 0.8 * tw }); }
    for (i = 0; i < this.fxs.length; i++) { var f = this.fxs[i], fk = (c - f.at) / f.life; S.fx.push({ x: f.x, y: f.y, s: f.s, kind: f.kind, col: f.col, a: (1 - fk) * 0.9, k: fk * 0.95 }); }
    if (this.litJob >= 0 && c - this.litAt < 900) { var lk = (c - this.litAt) / 900, lp = this.ladPos(this.litJob); S.fx.push({ x: lp[0], y: lp[1], s: 90, kind: 1, col: [1, 0.8, 0.4], a: 1 - lk, k: lk * 0.9 }); S.fx.push({ x: lp[0], y: lp[1], s: 80, kind: 0, col: [1, 0.75, 0.3], a: 0.8 * (1 - lk) }); }
    return S;
  }
  ladPos(i) { return [812 + 20 + (i % 9) * 46 + 18, 70 + 218 + Math.floor(i / 9) * 46 + 18]; }      // the middle of a job's lantern, in board pixels
  renderVals() {
    this.setup();
    var self = this, c = this.clock, t = c / 1000, J = this.JOBS, K = this.K, none = 'display:none', cl = function (x) { return Math.max(0, Math.min(1, x)); };
    var job = this.job, sel = this.sel, pj = job >= 0 ? job : sel, SJ = J[sel], rush = this.rushOn(), pk = cl(1 - (c - this.promoAt) / 450), wp = cl(1 - Math.abs(c - this.walAt) / 300);
    var payNow = job >= 0 ? this.payOf(job) : 0, payPj = this.payOf(pj), bossMult = Math.pow(K.perBoss, this.B);
    var rows = [{ label: J[pj][0] + ': base pay', val: this.fmt(J[pj][1]), style: 'top:36px', lStyle: 'color:#EEF2F8', vStyle: 'color:#EEF2F8' },
      { label: this.B + (this.B === 1 ? ' boss' : ' bosses') + ' beaten (+' + Math.round((K.perBoss - 1) * 100) + '% each)', val: 'x' + bossMult.toFixed(2), style: 'top:64px', lStyle: 'color:' + (this.B ? '#EEF2F8' : '#8FA0C2'), vStyle: 'color:' + (this.B ? '#7BF0A4' : '#8FA0C2') }];
    var lads = J.map(function (j, i) { var op = self.open(i), cur = i === job, se = i === sel, lit = i === self.litJob ? cl(1 - (c - self.litAt) / 900) : 0;
      return { tap: self.onSel[i], text: op ? String(i + 1) : '', style: 'left:' + (20 + (i % 9) * 46) + 'px;top:' + (218 + Math.floor(i / 9) * 46) + 'px;' + (op ? 'background:radial-gradient(circle at 40% 35%,#FFE9A8,#FFB428 55%,#A8660A);color:#2A1406;border:2px solid ' + (cur ? '#FFFFFF' : '#5A3606') + ';box-shadow:0 0 ' + (cur ? 16 + 5 * Math.sin(t * 4) : 7 + 20 * lit).toFixed(0) + 'px rgba(255,180,40,' + (cur ? 0.95 : 0.55) + ')' : 'background:rgba(10,14,30,.9);border:1.5px solid rgba(160,185,230,.28);color:#5A6A8C') + (se ? ';outline:2px solid #7BF0A4;outline-offset:3px' : '') + ';transform:scale(' + (1 + 0.35 * lit).toFixed(2) + ')' }; });
    var bestJ = this.best(), openSel = this.open(sel), better = openSel && sel > job, nx = -1; for (var q = 0; q < J.length; q++) if (!this.open(q)) { nx = q; break; }
    var hrs = K.hours[this.vip], capPay = this.awayPay(hrs * 3600), nextVip = this.vip < 2 ? this.awayPay(K.hours[this.vip + 1] * 3600, this.vip + 1) : 0, rLeft = Math.max(0, (this.rushUntil - c) / 1000), rm = Math.floor(rLeft / 60), rs = Math.floor(rLeft % 60);
    var gold = 'background:linear-gradient(180deg,#FFE27A,#FFB428 55%,#D98A10);color:#2A1406;border:3px solid #2A1406', plain = 'background:rgba(10,14,30,.88);color:#8FA0C2;border:2px solid rgba(160,185,230,.35)', green = 'background:linear-gradient(180deg,#B8FF8A,#4FD060);color:#0B2A10;border:3px solid #0B2A10';
    return {
      tabs: this.tabs, rows: rows, lads: lads, bgStyle: 'background-image:url(' + this.A.harbour + ')',
      nums: this.numList.map(function (n) { var k = (c - n.at) / 1500, pop = cl(k / 0.08); return { text: n.text, style: 'left:' + n.x + 'px;top:' + (n.y - 46 * k).toFixed(1) + 'px;font-size:' + n.size + 'px;color:' + n.col + ';opacity:' + cl((1 - k) / 0.3).toFixed(2) + ';transform:scale(' + (0.5 + 0.5 * pop + 0.25 * Math.max(0, 1 - k / 0.2)).toFixed(2) + ')' }; }),
      walText: this.fmt(Math.round(this.shown)), walStyle: 'transform:scale(' + (1 + 0.14 * wp).toFixed(3) + ')', coinStyle: 'transform:scale(' + (1 + 0.2 * wp).toFixed(3) + ')',
      rateText: job >= 0 ? '+' + this.fmt(payNow * 60000 / K.cycle) + ' A MINUTE' + (rush ? '  ·  RUSH x' + K.rush : '') : 'NO INCOME YET', rateStyle: 'color:' + (job >= 0 ? '#7BF0A4' : '#8FA0C2'),
      signTop: job >= 0 ? 'WORKING NOW' : 'NO JOB YET', signName: job >= 0 ? J[job][0].toUpperCase() : 'PICK A JOB', signNameStyle: 'font-size:' + (job >= 0 && J[job][0].length > 13 ? 17 : 21) + 'px',
      signStyle: 'transform:rotate(-1.2deg) scale(' + (1 + 0.45 * pk * pk).toFixed(3) + ')', signPay: job >= 0 ? '+' + this.fmt(payNow) : 'IT PAYS', signSub: job >= 0 ? 'EVERY 10 SECONDS' : 'BY ITSELF, FOREVER',
      ringStyle: 'background:conic-gradient(#FFE9BF ' + (job >= 0 ? this.cyc / K.cycle * 100 : 0).toFixed(1) + '%,rgba(20,10,3,.6) 0)', ringText: job >= 0 ? String(Math.ceil((K.cycle - this.cyc) / 1000)) : '?',
      ruBox: rush ? 'background:rgba(40,26,4,.92);border-color:#FFC440;box-shadow:0 0 ' + (16 + 6 * Math.sin(t * 5)).toFixed(0) + 'px rgba(255,196,64,.7)' : 'background:rgba(10,14,30,.85);border-color:rgba(160,185,230,.3)',
      ruFill: 'width:' + (rush ? Math.min(100, rLeft / 1800 * 100) : 0).toFixed(1) + '%;background:linear-gradient(90deg,rgba(255,196,64,.10),rgba(255,196,64,.34))', ruLabel: rush && rLeft < 60 ? 'ENDING SOON' : 'SERVER BELI RUSH', ruLabelStyle: 'color:' + (rush ? '#FFC440' : '#8FA0C2'),
      ruVal: rush ? 'x' + K.rush + '  ' + rm + ':' + (rs < 10 ? '0' : '') + rs : 'OFF', ruValStyle: 'color:' + (!rush ? '#5A6A8C' : rLeft < 60 ? '#FF9A6A' : '#FFFFFF'),
      ruOdds: (rush ? 'YOU: ' : 'x' + K.rush + ' = ') + this.fmt(this.payOf(pj, undefined, true) * 60000 / K.cycle) + ' A MINUTE', ruOddsStyle: 'color:' + (rush ? '#FFE7A0' : '#8FA0C2'), ruBuy: this.onRush,
      payTitle: job >= 0 ? 'WHAT YOUR JOB PAYS' : 'WHAT ' + J[pj][0].toUpperCase() + ' WOULD PAY',
      passTap: this.onPass, passLabel: '2x Beli pass', passVal: this.pass2 ? 'x2' : 'WITH IT: ' + this.fmt(this.payOf(pj, 2) * 60000 / K.cycle) + ' A MINUTE', passStyle: this.pass2 ? 'background:rgba(123,240,164,.14);border:1.5px solid rgba(123,240,164,.6);color:#7BF0A4' : 'background:rgba(255,196,64,.08);border:1.5px dashed rgba(255,196,64,.6);color:#FFE7A0',
      totVal: this.fmt(payPj), totStyle: 'transform-origin:0 50%;transform:scale(' + (1 + 0.18 * cl(1 - (c - this.payAt) / 300)).toFixed(3) + ')', minVal: this.fmt(payPj * 60000 / K.cycle),
      ladTitle: 'ALL ' + J.length + ' JOBS  ·  ' + (bestJ + 1) + ' OPEN',
      selBox: 'background:' + (better ? 'rgba(255,196,64,.10)' : 'rgba(255,255,255,.04)') + ';border:1.5px solid ' + (better ? 'rgba(255,196,64,.7)' : 'rgba(160,185,230,.25)'),
      selTag: 'JOB ' + (sel + 1) + ' OF ' + J.length, selTagStyle: 'color:' + (openSel ? '#FFC440' : '#8FA0C2'), selName: SJ[0].toUpperCase(), selPay: this.fmt(this.payOf(sel)) + ' every 10 s',
      selNote: !openSel ? 'Beat ' + SJ[2] + ' to unlock it.' : sel === job ? 'You are working this job.' : job < 0 ? 'It pays while you fight, train or roll.' : sel > job ? 'Pays ' + (SJ[1] / J[job][1]).toFixed(2) + ' times your job.' : 'Pays less than your job.',
      selNoteStyle: 'color:' + (!openSel ? '#FF9A8A' : better ? '#7BF0A4' : '#A9BBDB'),
      start: this.onStart, startText: !openSel ? 'LOCKED' : sel === job ? 'WORKING' : job < 0 ? 'START' : sel > job ? 'PROMOTION' : 'SWITCH', startSub: !openSel ? 'BEAT THE BOSS' : sel === job ? 'PAYS BY ITSELF' : job < 0 ? 'START WORKING' : sel > job ? 'TAKE THE BETTER JOB' : 'PAYS LESS',
      startStyle: (!openSel || sel === job ? plain : better ? gold + ';animation:pulse 1.1s ease-in-out infinite' : plain.replace('#8FA0C2', '#EEF2F8')),
      holdBox: this.hold > 0 ? 'background:rgba(40,26,4,.90);border-color:#FFC440;box-shadow:0 0 ' + (18 + 8 * Math.sin(t * 5)).toFixed(0) + 'px rgba(255,196,64,.55)' : 'background:rgba(6,10,24,.78);border-color:rgba(160,185,230,.28)',
      holdTitle: this.hold > 0 ? 'THE HOLD  ·  EARNED WHILE YOU WERE AWAY' : 'THE HOLD  ·  WAITING WHEN YOU COME BACK', holdTitleStyle: 'color:' + (this.hold > 0 ? '#FFC440' : '#A9BBDB'),
      holdVal: this.hold > 0 ? this.fmt(this.hold) : 'UP TO ' + this.fmt(capPay), holdValStyle: 'color:' + (this.hold > 0 ? '#FFE7A0' : '#EEF2F8'),
      holdFill: 'width:' + (this.hold > 0 ? this.holdSecs / (hrs * 3600) * 100 : 0).toFixed(1) + '%;background:#FFC440;box-shadow:0 0 8px #FFC440',
      holdNote: this.hold > 0 ? Math.round(this.holdSecs / 360) / 10 + ' of ' + hrs + ' hours filled' : Math.round(K.away * 100) + '% pay while you are away, for ' + hrs + ' hours', holdNoteStyle: 'color:#A9BBDB',
      showCollect: this.hold > 0, collect: this.onCollect, showVip: this.hold <= 0, vipTap: this.onVip, vipText: this.vip < 2 ? (this.vip ? 'VIP+' : 'VIP') + ': ' + K.hours[this.vip + 1] + ' HOURS' : 'VIP+ ACTIVE', vipSub: this.vip < 2 ? 'UP TO ' + this.fmt(nextVip) : K.hours[2] + ' HOURS',
      demoBoss: this.onBoss, demoBossText: this.B < this.BOSSES.length ? 'BEAT ' + this.BOSSES[this.B].toUpperCase() : 'ALL BOSSES BEATEN', demoAway: this.onAway,
      showTip: !!this.tip, tipText: this.tip ? this.tip.text : ''
    };
  }
}
