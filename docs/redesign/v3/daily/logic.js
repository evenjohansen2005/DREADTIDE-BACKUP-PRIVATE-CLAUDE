class Component extends DCLogic {
  setup() {
    if (this.ready) return;
    this.ready = true;
    this.A = __ASSETS__;
    // the game's daily rules (docs/game/08-income.md 8.4 to 8.6). bestJob stands in for "your best job's pay", which every Beli reward here multiplies
    this.K = { bestJob: 260000, kinds: 4,
      streak: [[1, 1], [2, 2], [5, 3], [8, 4], [15, 5], [25, 6], [50, 7]],      // day 1..7: Beli = best job x this, rolls of every kind
      streakXp: [100, 25],                                                       // pass XP: 100 + 25 x day
      play: [[15, 3, 2, '2 rolls'], [45, 8, 4, '1 of every roll'], [90, 15, 8, '2 of every roll'], [180, 30, 12, '3 of every roll']],      // minutes today, Beli x, rolls in all, in words
      task: [[1, 150], [2, 250], [3, 400]] };                                    // easy / medium / hard: rolls of every kind, pass XP
    // today's five (1 easy, 2 medium, 2 hard): what, how many, how far you are, how hard, the page it is done on
    this.T = [['Use 2 Rerolls', 2, 2, 0, 'Rerolls'], ['Win 5 Fights', 5, 3, 1, 'Fight'], ['Fish 15 Times', 15, 15, 1, 'Fishing'], ['Complete 25 Jobs', 25, 11, 2, 'Jobs'], ['Send 2 Crew Missions', 2, 0, 2, 'Crew']];
    this.CELL = [[129, 150], [147, 150], [150, 150], [150, 87], [150, 113], [149, 150], [150, 139], [94, 150]];      // the icon sheet: gift, dice, coin, pass book, crown, crate, gem, hourglass
    this.FY = 588;
    this.day = 3; this.got = false; this.playMin = 52; this.playGot = [true, false, false, false]; this.taskGot = [false, false, false, false, false];
    this.wallet = 4820000; this.shown = this.wallet; this.rolls = 12; this.xp = 4350; this.resetAt = 5 * 3600 + 12 * 60 + 44;
    this.openAt = -1; this.popAt = -9999; this.numList = []; this.gp = []; this.fxs = []; this.tip = { text: 'Tap today\'s gift.', until: 9000 }; this.walAt = -9999; this.rollAt = -9999; this.xpAt = -9999; this.glint = 0;
    this.clock = 0; this.lastReal = 0; this.stage = 'idle'; this.MUSIC = 0.34; this.musicBackAt = -1; this.cues = []; this.shake = 0; this.seed = 7717;
    var self = this;
    this.tabs = ['HOME', 'FIGHT', 'JOBS', 'REROLLS', 'TRAIN', 'MORE'].map(function (label, n) { return { label: label, isHome: n === 0, isFight: n === 1, isJobs: n === 2, isRolls: n === 3, isTrain: n === 4, isMore: n === 5, text: 'font-family:Michroma,sans-serif;font-size:9.5px;letter-spacing:2px;color:' + (n === 5 ? '#FFC440' : '#A8B8D2') }; });
    this.onTask = [0, 1, 2, 3, 4].map(function (i) { return function (e) { self.grab(e); self.claimTask(i); }; });
    this.onPlay = [0, 1, 2, 3].map(function (i) { return function (e) { self.grab(e); self.claimPlay(i); }; });
    this.onDemoPlay = function (e) { self.grab(e); self.playMin = Math.min(240, self.playMin + 40); self.T.forEach(function (t) { t[2] = Math.min(t[1], t[2] + Math.ceil(t[1] * 0.5)); }); self.snd('ui_tap', 0.35); };
    this.onDemoDay = function (e) { self.grab(e); if (self.openAt >= 0) return; self.day = self.day % 7 + 1; self.got = false; self.playMin = 0; self.playGot = [false, false, false, false]; self.taskGot = [false, false, false, false, false]; self.T.forEach(function (t) { t[2] = 0; }); self.resetAt = 24 * 3600 - 1; self.snd('unlock', 0.4); self.say('A new day. A new gift.'); };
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
  fmt(v) { v = Math.floor(v); if (v < 1e6) return v.toLocaleString('en-US'); if (v < 1e9) return (v / 1e6).toFixed(v < 1e7 ? 2 : 1) + 'M'; return (v / 1e9).toFixed(2) + 'B'; }
  short(v) { return v < 1000 ? String(v) : v < 1e6 ? +(v / 1e3).toFixed(v < 1e5 ? 1 : 0) + 'K' : v < 1e9 ? +(v / 1e6).toFixed(v < 1e8 ? 1 : 0) + 'M' : +(v / 1e9).toFixed(2) + 'B'; }
  clockText(s) { s = Math.max(0, Math.floor(s)); var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return h + ':' + (m < 10 ? '0' : '') + m + ':' + (x < 10 ? '0' : '') + x; }
  say(text) { this.tip = { text: text, until: this.clock + 3800 }; this.forceUpdate(); }
  gift(d) { var big = d === 7, s = 74 + (d - 1) * 9 + (big ? 14 : 0); return { x: 84 + (d - 1) * 114, s: s }; }      // where day d's gift stands and how big it is: the week grows towards day 7
  num(x, y, text, size, col, delay) { this.numList.push({ x: x, y: y, text: text, size: size, col: col, at: this.clock + (delay || 0) }); if (this.numList.length > 9) this.numList.shift(); }
  burst(x, y, n, col) { for (var q = 0; q < n; q++) { var a = -1.57 + (this.rand() - 0.5) * 2.4, v = 220 + this.rand() * 420; this.gp.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 700, s: 5 + this.rand() * 7, c: col || [1, 0.8, 0.35], a: 1, l: 0, m: 0.6 + this.rand() * 0.6 }); } }
  left() { var n = (this.got ? 0 : 1); for (var i = 0; i < 5; i++) if (!this.taskGot[i]) n++; for (var j = 0; j < 4; j++) if (!this.playGot[j]) n++; return n; }
  tapAt(x, y) { var g = this.gift(this.day); if (Math.abs(x - g.x) < g.s * 0.6 && y > this.FY - g.s - 20 && y < this.FY + 14) this.openGift(); else for (var d = 1; d <= 7; d++) { var o = this.gift(d); if (d !== this.day && Math.abs(x - o.x) < o.s * 0.5 && y > this.FY - o.s && y < this.FY + 10) { this.snd('ui_tap', 0.4, 0.7); this.say(d < this.day ? 'Day ' + d + ' is claimed.' : 'Day ' + d + ' opens in ' + (d - this.day) + (d - this.day === 1 ? ' day.' : ' days.')); } } }
  openGift() {
    if (this.openAt >= 0) return;
    if (this.got) { this.snd('ui_tap', 0.45, 0.6); this.say('Claimed. The next gift opens in ' + this.clockText(this.resetAt) + '.'); return; }
    this.openAt = this.clock; this.snd('roll_start', 0.5, 1.2); this.snd('drum', 0.5);
  }
  pop() {   // the game's rule for a streak claim
    var K = this.K, d = this.day, r = K.streak[d - 1], beli = K.bestJob * r[0], g = this.gift(d), y = this.FY - g.s * 0.5, x = Math.max(150, g.x);
    this.got = true; this.openAt = -1; this.popAt = this.clock; this.wallet += beli; this.walAt = this.clock + 350; this.rolls += r[1]; this.rollAt = this.clock + 750; this.xp += K.streakXp[0] + K.streakXp[1] * d; this.xpAt = this.clock + 1150; this.shake = 9;
    this.burst(g.x, y, 70); this.fxs.push({ x: g.x, y: y, s: 420, kind: 1, col: [1, 0.82, 0.4], at: this.clock, life: 700 }, { x: g.x, y: y, s: 300, kind: 3, col: [1, 0.9, 0.6], at: this.clock, life: 600 });
    this.num(x - 110, y - 150, '+' + this.fmt(beli) + ' BELI', 40, '#FFE7A0', 0); this.num(x - 110, y - 104, '+' + r[1] + ' OF EVERY ROLL', 27, '#FFFFFF', 400); this.num(x - 110, y - 70, '+' + (K.streakXp[0] + K.streakXp[1] * d) + ' PASS XP', 22, '#D9B8FF', 800);
    this.snd('slam', 0.6); this.snd('coins', 0.55, 1, 0.05); this.snd('ding', 0.4, 1, 0.4); this.snd('ding', 0.4, 1.15, 0.8); this.snd(d === 7 ? 'fanfare' : 'reveal_rare', 0.5, 1, 0.1);
    this.say(d === 7 ? 'Day 7. The week starts again tomorrow.' : 'Tomorrow: ' + this.short(K.bestJob * K.streak[d][0]) + ' Beli and ' + K.streak[d][1] + ' of every roll.');
  }
  claimTask(i) {
    var t = this.T[i], K = this.K, r = K.task[t[3]];
    if (this.taskGot[i]) { this.snd('ui_tap', 0.4, 0.6); return; }
    if (t[2] < t[1]) { this.snd('ui_tap', 0.4); this.say('In the game this button takes you to ' + t[4] + '.'); return; }
    this.taskGot[i] = true; this.rolls += r[0]; this.rollAt = this.clock + 150; this.xp += r[1]; this.xpAt = this.clock + 450;
    var y = 66 + 64 + i * 62 + 20; this.burst(1090, y, 22, [0.6, 1, 0.7]); this.num(900, y - 14, '+' + r[0] + ' OF EVERY ROLL', 22, '#FFFFFF', 0); this.num(900, y + 12, '+' + r[1] + ' PASS XP', 17, '#D9B8FF', 250);
    this.snd('stash', 0.5); this.snd('ding', 0.4, 1 + 0.06 * i, 0.12); if (this.left() === 0) this.allDone();
  }
  claimPlay(i) {
    var p = this.K.play[i];
    if (this.playGot[i]) { this.snd('ui_tap', 0.4, 0.6); return; }
    if (this.playMin < p[0]) { this.snd('ui_tap', 0.45, 0.6); this.say((p[0] - this.playMin) + ' more minutes of play today.'); return; }
    var beli = this.K.bestJob * p[1], x = 872 + 20 + i * 89 + 41;
    this.playGot[i] = true; this.wallet += beli; this.walAt = this.clock + 250; this.rolls += Math.max(1, Math.floor(p[2] / this.K.kinds)); this.rollAt = this.clock + 500;
    this.burst(x, 560, 26); this.num(x - 90, 470, '+' + this.fmt(beli), 26, '#FFE7A0', 0); this.snd('coins', 0.5); this.snd('ding', 0.4, 1.1, 0.15); if (this.left() === 0) this.allDone();
  }
  allDone() { this.fxs.push({ x: 137, y: 151, s: 420, kind: 1, col: [1, 0.85, 0.45], at: this.clock + 500, life: 800 }); this.snd('glory', 0.5, 1, 0.5); this.say('Everything for today is claimed.'); }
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
    this.shake *= Math.pow(0.02, dt); this.resetAt = Math.max(0, this.resetAt - dt);
    if (this.openAt >= 0 && c - this.openAt >= 520) this.pop();
    // the gold glints
    this.glint += dt * 9; while (this.glint >= 1) { this.glint -= 1; var gy = 110 + this.rand() * 330, gx = 832 - (gy - 85) * 0.42 + (this.rand() - 0.5) * 2 * (20 + (gy - 85) * 1.0); if (gx < 860 && gx > 250) this.fxs.push({ x: gx, y: gy, s: 20 + this.rand() * 38, kind: 3, col: [1, 0.92, 0.65], at: c, life: 380 + this.rand() * 400 }); }
    if (this.gp.length < 60 && this.rand() < dt * 8) this.gp.push({ x: 640 + this.rand() * 300, y: 60 + this.rand() * 330, vx: (this.rand() - 0.5) * 10, vy: 6 + this.rand() * 10, g: 0, s: 2 + this.rand() * 2.5, c: [1, 0.85, 0.5], a: 1, l: 0, m: 3 + this.rand() * 3 });      // dust in the light from the hatch
    var out = []; for (i = 0; i < this.gp.length; i++) { var q = this.gp[i]; q.l += dt; if (q.l >= q.m) continue; q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; out.push(q); } this.gp = out;
    this.fxs = this.fxs.filter(function (x) { return c - x.at < x.life; });
    this.numList = this.numList.filter(function (n) { return c - n.at < 1900; });
    if (c >= this.walAt) this.shown += (this.wallet - this.shown) * Math.min(1, dt * 7); if (Math.abs(this.wallet - this.shown) < 1) this.shown = this.wallet;
    if (this.tip && c > this.tip.until) this.tip = null;
    if (this.musicBackAt >= 0 && c >= this.musicBackAt) { this.musicBackAt = -1; this.loop('music', this.MUSIC, 1, 3); }
    if (this.au) this.auMeter();
    if (this.glOk) { try { this.glFrame(this.state3d()); } catch (x) { this.glErr = String(x); this.glOk = false; } }
    this.setState({ t: c });
  }
  state3d() {
    var c = this.clock, t = c / 1000, cl = function (x) { return Math.max(0, Math.min(1, x)); }, i;
    var pk = cl(1 - (c - this.popAt) / 700);
    var S = { dim: 1, px: [1 / 1280, 1 / 160], crew: [], fx: [], zoom: 1 + 0.03 * pk, focus: [this.gift(this.day).x, this.FY - 60], shake: [(Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake], flash: 0.22 * pk * pk, flashCol: [1, 0.86, 0.5], vig: 0.3, shock: [0, 0, 9, 0], bloom: 0.55 + 0.4 * pk };
    for (var d = 1; d <= 7; d++) { var g = this.gift(d), done = d < this.day || (d === this.day && this.got), today = d === this.day && !this.got, op = today && this.openAt >= 0 ? (c - this.openAt) / 520 : 0, h = g.s * (this.CELL[0][1] / 150), w = g.s * (this.CELL[0][0] / 150);
      var lx = cl(1 - Math.abs(g.x - 560) / 620), br = today ? 1.05 : 0.72 + 0.14 * lx, hop = today ? 9 * Math.abs(Math.sin(t * 3.2)) * (op > 0 ? 0 : 1) : 0, sc = 1 + (today ? 0.04 * Math.sin(t * 6.4) : 0) + 0.25 * op * op;
      S.crew.push({ uv: [0, 0, 0.125, 1], x: g.x + (op > 0 ? Math.sin(c * 0.09) * 5 * op : 0), y: this.FY - hop, w: g.s * 1.0667 * sc, h: g.s * 1.0667 * sc, rot: op > 0 ? Math.sin(c * 0.075) * 0.16 * op : today ? 0.05 * Math.sin(t * 3.2) : 0,
        tint: [br * 1.0, br * 0.92, br * 0.84], rim: [1.0, 0.7, 0.3], a: done ? 0.5 : 1, sil: done ? 1 : 0, silCol: [0.05, 0.06, 0.11], lit: today ? 0.16 + 0.08 * Math.sin(t * 6.4) + 0.8 * op : 0 });
      if (today) S.fx.push({ x: g.x, y: this.FY - g.s * 0.5, s: g.s * 2.6, kind: 0, col: [1, 0.72, 0.3], a: 0.26 + 0.08 * Math.sin(t * 3.2) + 0.5 * op });
      if (d === 7 && !done) S.crew.push({ uv: [0.5, 0, 0.125, 1], x: g.x, y: this.FY - g.s * 1.02 - 6 - 4 * Math.sin(t * 2), w: 58, h: 58, rot: 0.08 * Math.sin(t * 1.4), tint: [1, 0.95, 0.85], rim: [1, 0.8, 0.4], a: 1, sil: 0, silCol: [0, 0, 0], lit: 0.1 }); }      // a crown over the seventh day
    var L = [[360, 235, 1], [543, 139, 0.8], [663, 100, 0.7], [967, 135, 0.8], [1017, 121, 0.9]];      // the hanging lanterns of the painting
    for (i = 0; i < L.length; i++) S.fx.push({ x: L[i][0], y: L[i][1], s: 150 * L[i][2], kind: 0, col: [1, 0.6, 0.2], a: 0.2 + 0.06 * Math.sin(t * 7.1 + i * 2.3) * Math.sin(t * 3.3 + i) });
    S.fx.push({ x: 804, y: 60, s: 560, kind: 0, col: [1, 0.85, 0.5], a: 0.10 + 0.03 * Math.sin(t * 0.9) });
    for (i = 0; i < this.fxs.length; i++) { var x = this.fxs[i], fk = (c - x.at) / x.life; if (fk < 0) continue; S.fx.push({ x: x.x, y: x.y, s: x.s, kind: x.kind, col: x.col, a: x.kind === 3 ? Math.sin(fk * 3.1416) * 0.9 : (1 - fk) * 0.8, k: fk * 0.95, rot: x.kind === 3 ? 0.4 * fk : 0 }); }
    return S;
  }
  renderVals() {
    this.setup();
    var self = this, c = this.clock, t = c / 1000, K = this.K, none = 'display:none', cl = function (x) { return Math.max(0, Math.min(1, x)); };
    var gold = 'background:linear-gradient(180deg,#FFE27A,#FFB428 55%,#D98A10);color:#2A1406;border:2.5px solid #2A1406;box-shadow:0 4px 0 #7A4A08', plain = 'background:rgba(10,14,30,.88);color:#A9BBDB;border:1.5px solid rgba(160,185,230,.4)', doneS = 'background:rgba(123,240,164,.10);color:#7BF0A4;border:1.5px solid rgba(123,240,164,.5)';
    var pop = function (at) { return cl(1 - Math.abs(c - at - 150) / 300); }, left = this.left(), all = 10;
    var days = [1, 2, 3, 4, 5, 6, 7].map(function (d) { var g = self.gift(d), r = K.streak[d - 1], done = d < self.day || (d === self.day && self.got), today = d === self.day && !self.got, next = self.got && d === self.day + 1, tagY = self.FY - g.s * 1.07 - (d === 7 ? 74 : 30);
      return { style: 'left:' + g.x + 'px', name: 'DAY ' + d, nameStyle: 'color:' + (done ? '#7BF0A4' : today ? '#FFE7A0' : '#fff') + ';text-shadow:0 1px 6px #05060E', pay: done ? 'CLAIMED' : '+' + self.short(K.bestJob * r[0]), payStyle: 'color:' + (done ? '#7BF0A4' : '#FFE7A0'), rolls: done ? '' : r[1] + ' of every roll',
        tag: today ? 'TAP!' : next ? 'TOMORROW' : done ? '✓' : d === 7 ? r[1] * K.kinds + ' ROLLS' : '', tagStyle: 'left:' + g.x + 'px;top:' + tagY.toFixed(0) + 'px;' + (today ? 'background:#FFC440;color:#2A1406;border:2px solid #2A1406;box-shadow:0 0 ' + (14 + 6 * Math.sin(t * 6)).toFixed(0) + 'px #FFC440;transform:translateX(-50%) translateY(' + (-9 * Math.abs(Math.sin(t * 3.2))).toFixed(1) + 'px)' + (self.openAt >= 0 ? ';opacity:0' : '')
          : next ? 'background:rgba(6,10,24,.9);color:#FFE7A0;border:1.5px solid rgba(255,196,64,.7)' : done ? 'top:' + (self.FY - g.s * 0.62).toFixed(0) + 'px;background:rgba(6,20,12,.9);color:#7BF0A4;border:1.5px solid rgba(123,240,164,.7);font-size:14px' : d === 7 ? 'background:rgba(40,26,4,.92);color:#FFE7A0;border:1.5px solid rgba(255,196,64,.7)' : none) }; });
    var tasks = this.T.map(function (k, i) { var got = self.taskGot[i], ok = k[2] >= k[1], r = K.task[k[3]];
      return { box: 'top:' + (64 + i * 62) + 'px;' + (got ? 'background:rgba(123,240,164,.06);border:1.5px solid rgba(123,240,164,.3);opacity:.72' : ok ? 'background:rgba(255,196,64,.10);border:1.5px solid rgba(255,196,64,.7);box-shadow:0 0 ' + (8 + 4 * Math.sin(t * 4 + i)).toFixed(0) + 'px rgba(255,180,40,.35)' : 'background:rgba(255,255,255,.045);border:1.5px solid rgba(160,185,230,.25)'),
        name: k[0], nameStyle: 'color:' + (got ? '#7BF0A4' : '#fff'), bar: 'width:' + Math.round(100 * Math.min(1, k[2] / k[1])) + '%;background:' + (ok ? '#7BF0A4' : '#FFC440'), count: Math.min(k[1], k[2]) + ' / ' + k[1], pay: r[0] + ' of every roll  ·  ' + r[1] + ' pass XP',
        tap: self.onTask[i], btnText: got ? 'DONE ✓' : ok ? 'CLAIM' : 'GO', btn: got ? doneS + ';font-size:12.5px' : ok ? gold : plain }; });
    var plays = K.play.map(function (p, i) { var got = self.playGot[i], ok = self.playMin >= p[0];
      return { box: 'left:' + (20 + i * 89) + 'px;' + (got ? 'background:rgba(123,240,164,.06);border:1.5px solid rgba(123,240,164,.3);opacity:.72' : ok ? 'background:rgba(255,196,64,.10);border:1.5px solid rgba(255,196,64,.7)' : 'background:rgba(255,255,255,.045);border:1.5px solid rgba(160,185,230,.25)'),
        time: p[0] < 60 ? p[0] + ' MIN' : p[0] === 90 ? '90 MIN' : p[0] / 60 + ' HOURS', beli: '+' + self.short(K.bestJob * p[1]), rolls: p[2] + ' rolls', tap: self.onPlay[i], footText: got ? '✓' : ok ? 'CLAIM' : (p[0] - self.playMin) + ' MIN', foot: got ? doneS : ok ? gold : plain }; });
    return {
      tabs: this.tabs, days: days, tasks: tasks, plays: plays, bgStyle: 'background-image:url(' + this.A.hold + ')',
      nums: this.numList.map(function (n) { var kk = (c - n.at) / 1900; if (kk < 0) return { text: '', style: none }; var pp = cl(kk / 0.07); return { text: n.text, style: 'left:' + n.x.toFixed(0) + 'px;top:' + (n.y - 30 * kk).toFixed(1) + 'px;font-size:' + n.size + 'px;color:' + n.col + ';opacity:' + cl((1 - kk) / 0.3).toFixed(2) + ';transform:scale(' + (0.5 + 0.5 * pp + 0.3 * Math.max(0, 1 - kk / 0.15)).toFixed(2) + ')' }; }),
      walText: this.fmt(Math.round(this.shown)), walStyle: 'transform:scale(' + (1 + 0.14 * pop(this.walAt)).toFixed(3) + ')',
      rollText: 'ROLLS  ' + this.rolls + ' OF EACH', rollStyle: 'transform:scale(' + (1 + 0.16 * pop(this.rollAt)).toFixed(3) + ')', xpText: 'PASS XP  ' + this.xp.toLocaleString('en-US'), xpStyle: 'transform:scale(' + (1 + 0.16 * pop(this.xpAt)).toFixed(3) + ')',
      streakText: 'DAILY STREAK  ·  DAY ' + this.day, streakRule: 'Miss a day and it waits for you, once. Miss two and it starts over.',
      todayText: left === 0 ? 'ALL CLAIMED' : (all - left) + ' OF ' + all + ' CLAIMED', todayStyle: 'color:' + (left === 0 ? '#7BF0A4' : '#FFE7A0'), todayBar: 'width:' + (100 * (all - left) / all) + '%',
      resetText: 'NEW IN ' + this.clockText(this.resetAt), playText: 'PLAYTIME TODAY  ·  ' + (this.playMin < 60 ? this.playMin + ' MIN' : Math.floor(this.playMin / 60) + ' H ' + (this.playMin % 60) + ' MIN'), playBar: 'width:' + (100 * Math.min(1, this.playMin / 180)).toFixed(1) + '%',
      demoPlay: this.onDemoPlay, demoDay: this.onDemoDay, showTip: !!this.tip, tipText: this.tip ? this.tip.text : ''
    };
  }
}
