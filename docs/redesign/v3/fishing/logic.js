class Component extends DCLogic {
  setup() {
    if (this.ready) return;
    this.ready = true;
    this.A = __ASSETS__;
    // the game's catch table (docs/game/08 section 8.3): name, weight, extra weight per point of fishing luck, Beli before multipliers, what else it gives, its colour, the shadow it throws (size, box shape, glow), its sound
    this.CATCH = [
      { name: 'Old Boot', tag: 'JUNK', w: 120, lk: 0, beli: 0, extra: '', col: '#8A93A6', sz: 0.022, box: 0, glow: [0, 0, 0], snd: 'letgo' },
      { name: 'Small Fish', tag: 'COMMON', w: 380, lk: 0, beli: 10000, extra: '', col: '#C9D6EC', sz: 0.020, box: 0, glow: [0, 0, 0], snd: 'reveal_low' },
      { name: 'Reef Fish', tag: 'RARE', w: 180, lk: 2, beli: 50000, extra: '', col: '#3C96FF', sz: 0.028, box: 0, glow: [0, 0, 0], snd: 'reveal_rare' },
      { name: 'Big Fish', tag: 'EPIC', w: 90, lk: 1, beli: 200000, extra: '', col: '#AF5AFF', sz: 0.046, box: 0, glow: [0, 0, 0], snd: 'reveal_epic' },
      { name: 'Golden Fish', tag: 'LEGENDARY', w: 25, lk: 0.5, beli: 1000000, extra: '', col: '#FFB428', sz: 0.034, box: 0, glow: [1, 0.78, 0.2], snd: 'reveal_legend' },
      { name: 'Supply Crate', tag: 'SUPPLY', w: 6, lk: 0, beli: 0, extra: '+1 STYLE OR WEAPON ROLL', col: '#50D76E', sz: 0.030, box: 1, glow: [0, 0, 0], snd: 'reveal_rare' },
      { name: 'Treasure Chest', tag: 'TREASURE', w: 3, lk: 0.25, beli: 500000, extra: '+1 ROLL', col: '#FF3C6E', sz: 0.034, box: 1, glow: [1, 0.78, 0.2], snd: 'reveal_mythic' },
      { name: 'Devil Fruit', tag: 'DEVIL FRUIT', w: 3, lk: 0.15, beli: 0, extra: '+1 FRUIT ROLL', col: '#FFFFFF', sz: 0.028, box: 0, glow: [0.75, 0.4, 1], snd: 'reveal_legend' }];
    // the knobs: seconds between casts, Beli doubling per boss beaten, streak bonus per catch and its cap, what a boot costs; then the timing of one cast in ms
    this.K = { cool: 5000, perBoss: 2, streakStep: 0.05, streakCap: 1.0, boot: 3, fly: 550, bite: 900, perfect: [0.62, 0.92], reel: 450, show: 1150 };
    this.PT = { from: [455, 742], fl: [1035, 545], hold: [865, 330], bucket: [200, 548], wallet: [42, 32], lantern: [227, 200] };
    var mid = this.props.start === 'a few bosses in';
    this.B = mid ? 3 : 0; this.luck = mid ? 6 : 0; this.streak = mid ? 12 : 0; this.wallet = mid ? 4200000 : 0; this.shown = this.wallet; this.casts = 0;
    this.script = mid ? [] : [1, 2, 1, 0, 3, 1, 4, 1, 7];      // the first casts on this board are set, so the whole range is seen; after that it is the real odds
    this.hist = mid ? [1, 1, 2, 0, 1, 3, 1, 2, 1, 1, 4, 1] : [];
    this.stage = 'idle'; this.at = 0; this.castAt = -99999; this.res = 1; this.q = 1; this.waitDur = 1400; this.auto = false; this.autoHookAt = 0; this.gain = 0; this.lost = 0; this.safe = false;
    this.clock = 0; this.lastReal = 0; this.MUSIC = 0.34; this.musicBackAt = -1; this.cues = [];
    this.gp = []; this.fxs = []; this.numList = []; this.ripA = -99999; this.ripB = -99999; this.landAt = -99999; this.walAt = -99999; this.stAt = -99999; this.shake = 0; this.seed = 8128; this.tip = { text: 'Tap the water to cast. When something bites, tap again as the ring turns green.', until: 9000 };
    var self = this;
    this.tabs = ['HOME', 'FIGHT', 'JOBS', 'REROLLS', 'TRAIN', 'MORE'].map(function (label, n) { return { label: label, isHome: n === 0, isFight: n === 1, isJobs: n === 2, isRolls: n === 3, isTrain: n === 4, isMore: n === 5, text: 'font-family:Michroma,sans-serif;font-size:9.5px;letter-spacing:2px;color:' + (n === 5 ? '#FFC440' : '#A8B8D2') }; });
    this.onAct = function (e) { self.grab(e); self.act(); };
    this.onAuto = function (e) { self.grab(e); self.auto = !self.auto; self.snd('ui_tap', 0.35); self.say(self.auto ? 'In the game this is the Auto Fish pass: it casts and hooks for you. It never hooks perfect.' : 'Auto-fish off.'); };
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
    if (cv.addEventListener) cv.addEventListener('pointerdown', function () { self.auInit(); self.act(); });
  }
  /*__ENGINE__*/
  /*__AUDIO__*/
  fmt(v) { v = Math.floor(v); if (v < 1e6) return v.toLocaleString('en-US'); if (v < 1e9) return (v / 1e6).toFixed(v < 1e7 ? 2 : 1) + 'M'; if (v < 1e12) return (v / 1e9).toFixed(v < 1e10 ? 2 : 1) + 'B'; return (v / 1e12).toFixed(2) + 'T'; }
  short(v) { return v < 1000 ? String(v) : v < 1e6 ? +(v / 1e3).toFixed(v < 1e5 ? 1 : 0) + 'K' : v < 1e9 ? +(v / 1e6).toFixed(v < 1e8 ? 1 : 0) + 'M' : v < 1e12 ? +(v / 1e9).toFixed(1) + 'B' : +(v / 1e12).toFixed(1) + 'T'; }      // a number for a small tile
  weight(i) { var C = this.CATCH[i]; return C.w + Math.floor(C.lk * this.luck); }
  total() { var s = 0; for (var i = 0; i < this.CATCH.length; i++) s += this.weight(i); return s; }
  bonus(streak) { return Math.min(streak * this.K.streakStep, this.K.streakCap); }
  beliOf(i, streak) { return Math.floor(this.CATCH[i].beli * Math.pow(this.K.perBoss, this.B) * (1 + this.bonus(streak))); }      // the game's rule: base x 2 per boss beaten x the streak
  canCast() { return this.stage === 'idle' && this.clock >= this.castAt + this.K.cool; }
  say(text) { this.tip = { text: text, until: this.clock + 4200 }; this.forceUpdate(); }
  num(x, y, text, size, col) { this.numList.push({ x: x, y: y, text: text, size: size, col: col, at: this.clock }); if (this.numList.length > 6) this.numList.shift(); }
  drops(n, x, y, up, col) { for (var i = 0; i < n; i++) { var a = -1.57 + (this.rand() - 0.5) * 1.9, v = up * (0.4 + this.rand() * 0.8); this.gp.push({ x: x + (this.rand() - 0.5) * 26, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 900, s: 3 + this.rand() * 5, c: col, a: 0.9, l: 0, m: 0.5 + this.rand() * 0.5 }); } }
  act() {   // one button does it all: cast, then hook
    if (this.stage === 'bite') { this.hook(); return; }
    if (this.stage === 'fly' || this.stage === 'wait') { this.num(this.PT.fl[0] - 70, this.PT.fl[1] - 120, 'NOT YET', 22, '#C9D6EC'); return; }
    if (this.canCast()) this.cast();
  }
  cast() {
    var forced = ['Old Boot', 'Small Fish', 'Reef Fish', 'Big Fish', 'Golden Fish', 'Supply Crate', 'Treasure Chest', 'Devil Fruit'].indexOf(this.props.nextCatch), r = -1;
    if (forced >= 0) r = forced; else if (this.script.length) r = this.script.shift(); else { var x = this.rand() * this.total(), acc = 0; for (var i = 0; i < this.CATCH.length; i++) { acc += this.weight(i); if (x < acc) { r = i; break; } } }
    this.res = r < 0 ? 1 : r; this.stage = 'fly'; this.at = this.clock; this.castAt = this.clock; this.casts++; this.waitDur = 900 + this.rand() * 1000; this.q = 1; this.tip = null;
    this.snd('cast', 0.5);
  }
  hook(late) {
    var p = (this.clock - this.at) / this.K.bite, f = this.PT.fl;
    this.q = late ? 0 : p >= this.K.perfect[0] && p <= this.K.perfect[1] && !this.autoNow ? 2 : 1; this.autoNow = false;
    this.stage = 'reel'; this.at = this.clock; this.snd('reel', 0.4);
    this.num(f[0] - (this.q === 2 ? 96 : 70), f[1] - 150, this.q === 2 ? 'PERFECT!' : this.q === 1 ? 'HOOKED' : 'LATE', this.q === 2 ? 40 : 28, this.q === 2 ? '#7BF0A4' : this.q === 1 ? '#FFFFFF' : '#C9D6EC');
    if (this.q === 2) this.snd('ding', 0.4, 1.3);
  }
  land() {   // the catch comes out of the water: this is where the game's rules are applied
    var C = this.CATCH[this.res], f = this.PT.fl, hex = function (h) { var n = parseInt(h.slice(1), 16); return [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
    this.gain = this.beliOf(this.res, this.streak); this.safe = false; this.lost = 0;
    if (this.res === 0) { if (this.q === 2) this.safe = true; else { this.lost = Math.min(this.streak, this.K.boot); this.streak -= this.lost; } }      // NEW, not in the game: a perfect hook keeps the streak when it is a boot...
    else this.streak += this.q === 2 ? 2 : 1;                                                                                                              // ...and builds it twice as fast
    this.wallet += this.gain; this.walAt = this.clock + 450; this.stAt = this.clock; this.hist.push(this.res); this.hist = this.hist.slice(-12);
    this.stage = 'show'; this.at = this.clock; this.landAt = this.clock; this.ripB = this.clock; this.shake = 3 + this.res * 1.6;
    this.drops(26 + this.res * 8, f[0], f[1], 520 + this.res * 40, [0.8, 0.95, 1]); this.fxs.push({ x: f[0], y: f[1], s: 200 + this.res * 30, kind: 1, col: hex(C.col), at: this.clock, life: 600 });
    this.snd('splash', 0.5); this.snd(C.snd, this.res === 0 ? 0.3 : 0.55, 1, 0.12); if (this.res >= 6) this.snd('glory', 0.4, 1, 0.3); if (this.res === 4 || this.res === 6) this.snd('coins', 0.4, 1, 0.5);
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
    var c = this.clock, st = this.stage, K = this.K, f = this.PT.fl, i;
    this.shake *= Math.pow(0.02, dt);
    if (st === 'fly' && c >= this.at + K.fly) { this.stage = 'wait'; this.at = c; this.ripA = c; this.drops(8, f[0], f[1], 220, [0.8, 0.95, 1]); this.snd('plop', 0.35); }
    else if (st === 'wait' && c >= this.at + this.waitDur) { this.stage = 'bite'; this.at = c; this.ripB = c; this.drops(10, f[0], f[1], 260, [0.8, 0.95, 1]); this.snd('ring_lock', 0.35, 1.3); this.autoHookAt = c + K.bite * 0.45; }
    else if (st === 'bite') { if (this.auto && c >= this.autoHookAt) { this.autoNow = true; this.hook(); } else if (c >= this.at + K.bite) this.hook(true); }
    else if (st === 'reel' && c >= this.at + K.reel) this.land();
    else if (st === 'show' && c >= this.at + K.show) this.stage = 'idle';
    else if (st === 'idle' && this.auto && this.canCast()) this.cast();
    var out = []; for (i = 0; i < this.gp.length; i++) { var p = this.gp[i]; p.l += dt; if (p.l >= p.m) continue; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; out.push(p); } this.gp = out;
    this.fxs = this.fxs.filter(function (x) { return c - x.at < x.life; });
    this.numList = this.numList.filter(function (n) { return c - n.at < 1300; });
    if (c >= this.walAt) this.shown += (this.wallet - this.shown) * Math.min(1, dt * 8); if (Math.abs(this.wallet - this.shown) < 1) this.shown = this.wallet;
    if (this.tip && c > this.tip.until) this.tip = null;
    if (this.musicBackAt >= 0 && c >= this.musicBackAt) { this.musicBackAt = -1; this.loop('music', this.MUSIC, 1, 3); }
    if (this.au) this.auMeter();
    if (this.glOk) { try { this.glFrame(this.state3d()); } catch (x) { this.glErr = String(x); this.glOk = false; } }
    this.setState({ t: c });
  }
  // where the float is right now (board pixels), and how much of it shows
  floatAt() {
    var c = this.clock, t = c / 1000, st = this.stage, a = this.PT.from, f = this.PT.fl, u;
    if (st === 'fly') { u = Math.min(1, (c - this.at) / this.K.fly); return [a[0] + (f[0] - a[0]) * u, a[1] - 40 + (f[1] - a[1] + 40) * u - 190 * 4 * u * (1 - u), 1]; }
    if (st === 'wait') { u = (c - this.at) / this.waitDur; return [f[0], f[1] + 2.5 * Math.sin(t * 3) + (u > 0.7 ? 4 * Math.abs(Math.sin(t * 17)) : 0), 1]; }
    if (st === 'bite') return [f[0] + 2 * Math.sin(t * 40), f[1] + 11 + 3 * Math.sin(t * 31), 0.6];
    if (st === 'reel') return [f[0] + 3 * Math.sin(t * 50), f[1] + 14, 0.45];
    return [f[0], f[1], 0];
  }
  state3d() {
    var c = this.clock, t = c / 1000, st = this.stage, f = this.PT.fl, C = this.CATCH[this.res], cl = function (x) { return Math.max(0, Math.min(1, x)); }, i;
    var fp = this.floatAt(), ra = (c - this.ripA) / 1000, rb = (c - this.ripB) / 1000, lk = cl(1 - (c - this.landAt) / 500), hex = function (h) { var n = parseInt(h.slice(1), 16); return [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
    var S = { t: t, dim: 1, fl: [f[0], f[1]], rip: [Math.max(0, ra), Math.max(0, rb), ra >= 0 && ra < 6 ? 1 : 0, rb >= 0 && rb < 6 ? 1.7 : 0], sh: [f[0], f[1], C.sz, 0], shCol: C.glow, shBox: C.box, fx: [],
      zoom: 1.01 + 0.03 * lk * lk * (this.res >= 3 ? 1 : 0.4), focus: [f[0] - 120, f[1] - 60], shake: [(Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake],
      flash: this.res >= 4 ? 0.26 * lk * lk : 0, flashCol: hex(C.col), vig: 0.30, shock: [f[0], f[1], 9, 0], bloom: 0.20 + 0.45 * lk };      // a bright painting: little glow, or the sunset washes out
    if (st === 'wait') { var k = cl((c - this.at) / this.waitDur), R = 150 * Math.pow(1 - k, 1.5) + 14, an = 2.2 + k * 5; S.sh = [f[0] + Math.cos(an) * R, f[1] + Math.sin(an) * R * 0.42 + 12, C.sz * 1.45, cl(k * 2.2)]; }
    else if (st === 'bite') S.sh = [f[0] + 5 * Math.sin(t * 23), f[1] + 10 + 3 * Math.sin(t * 19), C.sz * 1.6, 1];
    else if (st === 'reel') S.sh = [f[0], f[1] + 8, C.sz * (1.6 + 0.5 * (c - this.at) / this.K.reel), 1 - (c - this.at) / this.K.reel];
    var wv = (c - this.landAt) / 600; if (wv > 0 && wv < 1) S.shock = [f[0], f[1], wv * 0.4, (1 - wv) * (0.5 + 0.1 * this.res)];
    S.fx.push({ x: this.PT.lantern[0], y: this.PT.lantern[1], s: 120, kind: 0, col: [1, 0.6, 0.2], a: 0.24 + 0.05 * Math.sin(t * 7.1) * Math.sin(t * 3.3) });
    for (i = 0; i < 9; i++) { var tw = Math.pow(Math.max(0, Math.sin(t * (0.9 + i * 0.17) + i * 2.3)), 10); if (tw > 0.03) S.fx.push({ x: 880 + ((i * 163) % 380), y: 452 + ((i * 97) % 240), s: 14 + (i % 3) * 5, kind: 3, col: [1, 0.95, 0.8], a: 0.75 * tw }); }      // the sun on the water
    if (st === 'bite') S.fx.push({ x: f[0], y: f[1], s: 90, kind: 0, col: C.glow[0] + C.glow[1] > 0 ? C.glow : [1, 1, 1], a: 0.25 + 0.15 * Math.sin(t * 20) });
    for (i = 0; i < this.fxs.length; i++) { var x = this.fxs[i], fk = (c - x.at) / x.life; S.fx.push({ x: x.x, y: x.y, s: x.s, kind: x.kind, col: x.col, a: (1 - fk) * 0.5, k: fk * 0.95 }); }
    if (lk > 0 && this.res > 0) S.fx.push({ x: f[0], y: f[1] - 30, s: 170, kind: 0, col: hex(C.col), a: 0.22 * lk });
    return S;
  }
  renderVals() {
    this.setup();
    var self = this, c = this.clock, t = c / 1000, st = this.stage, K = this.K, T = this.CATCH, C = T[this.res], P = this.PT, none = 'display:none', cl = function (x) { return Math.max(0, Math.min(1, x)); }, ease = function (x) { x = cl(x); return 1 - Math.pow(1 - x, 3); };
    var rgba = function (hex, a) { var n = parseInt(hex.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a.toFixed(3) + ')'; };
    var es = (c - this.at) / 1000, fp = this.floatAt(), total = this.total(), ready = this.canCast(), wp = cl(1 - Math.abs(c - this.walAt - 150) / 300), sp = cl(1 - (c - this.stAt) / 350);
    // the line: ten short pieces along a curve from your hands to the float; slack while it waits, tight when something pulls
    var segs = [];
    if (fp[2] > 0) { var a = P.from, sag = st === 'fly' ? 26 : st === 'wait' ? 44 + 5 * Math.sin(t * 1.4) : -8 + 2 * Math.sin(t * 60), mx = (a[0] + fp[0]) / 2, my = (a[1] + fp[1]) / 2 + sag, px = a[0], py = a[1];
      for (var i = 1; i <= 10; i++) { var u = i / 10, x = (1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * mx + u * u * fp[0], y = (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * my + u * u * fp[1];
        segs.push({ style: 'left:' + px.toFixed(1) + 'px;top:' + py.toFixed(1) + 'px;width:' + (Math.sqrt((x - px) * (x - px) + (y - py) * (y - py)) + 0.6).toFixed(1) + 'px;transform:rotate(' + (Math.atan2(y - py, x - px) * 57.2958).toFixed(2) + 'deg)' }); px = x; py = y; } }
    // the ring that closes on the float while it bites
    var ringOut = none, ringIn = none, bang = none;
    if (st === 'bite') { var p = cl((c - this.at) / K.bite), d = 150 - 100 * p, ok = p >= K.perfect[0] && p <= K.perfect[1];
      ringIn = 'left:' + (P.fl[0] - 33) + 'px;top:' + (P.fl[1] - 33) + 'px;width:66px;height:66px;border:3px solid rgba(255,255,255,.9);box-shadow:0 0 12px rgba(255,255,255,.6)';
      ringOut = 'left:' + (P.fl[0] - d / 2).toFixed(1) + 'px;top:' + (P.fl[1] - d / 2).toFixed(1) + 'px;width:' + d.toFixed(1) + 'px;height:' + d.toFixed(1) + 'px;border:5px solid ' + (ok ? '#7BF0A4' : '#FFC440') + ';box-shadow:0 0 ' + (ok ? 22 : 10) + 'px ' + (ok ? '#7BF0A4' : '#FFC440');
      bang = 'left:' + (P.fl[0] - 12) + 'px;top:' + (P.fl[1] - 128) + 'px;transform:scale(' + (1 + 0.8 * Math.max(0, 1 - p / 0.2)).toFixed(2) + ') rotate(' + (6 * Math.sin(t * 30)).toFixed(1) + 'deg)'; }
    // the catch: bursts out of the water, hangs for a moment, then goes in the bucket (a boot is thrown back)
    var catchStyle = none, plateOn = st === 'show' && es > 0.22 && es < 1.08;
    if (st === 'show') { var h = P.hold, cx, cy, sc, rot, op = 1;
      if (es < 0.35) { var u1 = ease(es / 0.35); cx = P.fl[0] + (h[0] - P.fl[0]) * u1; cy = P.fl[1] + (h[1] - P.fl[1]) * u1 - 50 * Math.sin(Math.PI * u1); sc = 0.3 + 1.0 * u1; rot = -50 * (1 - u1); }
      else if (es < 0.8) { cx = h[0]; cy = h[1] + 6 * Math.sin(t * 5); sc = 1.3 + 0.05 * Math.sin(t * 9); rot = 7 * Math.sin(t * 6); }
      else { var u2 = cl((es - 0.8) / 0.33), to = this.res === 0 ? [1380, 470] : P.bucket; cx = h[0] + (to[0] - h[0]) * u2; cy = h[1] + (to[1] - h[1]) * u2 - 90 * Math.sin(Math.PI * u2); sc = 1.3 - (this.res === 0 ? 0.5 : 0.95) * u2; rot = (this.res === 0 ? 540 : -30) * u2; op = 1 - cl((u2 - 0.8) / 0.2); }
      catchStyle = 'left:' + cx.toFixed(1) + 'px;top:' + cy.toFixed(1) + 'px;background-image:url(' + this.A.catches + ');background-position:-' + (this.res % 4) * 160 + 'px -' + (this.res >> 2) * 160 + 'px;transform:scale(' + sc.toFixed(3) + ') rotate(' + rot.toFixed(1) + 'deg);opacity:' + op.toFixed(2) + ';filter:drop-shadow(0 0 ' + (this.res >= 4 ? 22 : 8) + 'px ' + rgba(C.col, 0.8) + ') drop-shadow(0 8px 10px rgba(0,0,0,.4))'; }
    var gainText = this.res === 0 ? (this.safe ? 'PERFECT HOOK: STREAK SAFE' : this.lost ? 'STREAK -' + this.lost : 'NOTHING') : (this.gain ? '+' + this.fmt(this.gain) + ' BELI' : '') + (this.gain && C.extra ? '  ' : '') + C.extra;
    var bon = this.bonus(this.streak), maxed = bon >= K.streakCap, hot = this.streak >= 10;
    var tiles = T.map(function (X, i2) { var w = self.weight(i2), n = total / w, isNow = st === 'show' && i2 === self.res, lit = isNow ? cl(1 - es / 1.1) : 0;
      return { box: 'left:' + (290 + i2 * 122) + 'px;background:rgba(6,10,24,' + (isNow ? 0.92 : 0.72) + ');border-color:' + rgba(X.col, isNow ? 1 : 0.5) + ';box-shadow:0 0 ' + (isNow ? 12 + 16 * lit : 0).toFixed(0) + 'px ' + rgba(X.col, 0.8) + ';transform:scale(' + (1 + 0.10 * lit).toFixed(3) + ')',
        pic: 'background-image:url(' + self.A.catches + ');background-position:-' + (i2 % 4) * 48 + 'px -' + (i2 >> 2) * 48 + 'px', name: X.name.toUpperCase(), nameStyle: 'color:' + X.col, odds: '1 IN ' + (n >= 20 ? Math.round(n) : n.toFixed(1)),
        pay: X.beli ? self.short(self.beliOf(i2, self.streak)) + (X.extra ? ' + ROLL' : ' BELI') : i2 === 0 ? 'STREAK -' + K.boot : i2 === 7 ? 'FRUIT ROLL' : 'A ROLL', payStyle: 'color:' + (i2 === 0 ? '#FF9A8A' : X.beli ? '#FFE7A0' : '#7BF0A4') }; });
    var hist = [], hn = this.hist.length; for (var h2 = 0; h2 < 12; h2++) { var hv = h2 < hn ? this.hist[h2] : -1; hist.push({ style: 'left:' + (11 + (h2 % 6) * 15.4).toFixed(1) + 'px;top:' + (22 + Math.floor(h2 / 6) * 17) + 'px;' + (hv < 0 ? 'border:1.5px solid rgba(160,185,230,.22)' : 'background:' + T[hv].col + (hv >= 3 ? ';box-shadow:0 0 8px ' + T[hv].col : '') + (h2 === hn - 1 ? ';transform:scale(' + (1 + 0.9 * sp).toFixed(2) + ')' : '')) }); }
    var gold = 'background:linear-gradient(180deg,#FFE27A,#FFB428 55%,#D98A10);color:#2A1406;border:3px solid #2A1406;box-shadow:0 7px 0 #7A4A08,0 14px 30px rgba(0,0,0,.5)', plain = 'background:rgba(10,14,30,.88);color:#C9D6EC;border:2px solid rgba(160,185,230,.4);box-shadow:0 6px 0 rgba(0,0,0,.45)', hookSt = 'background:linear-gradient(180deg,#B8FF8A,#4FD060);color:#0B2A10;border:3px solid #0B2A10;box-shadow:0 7px 0 #1E6A2A,0 0 30px rgba(123,240,164,.8);animation:pulse .35s ease-in-out infinite';
    var cool = cl((c - this.castAt) / K.cool), leftS = Math.max(0, (this.castAt + K.cool - c) / 1000);
    return {
      tabs: this.tabs, segs: segs, tiles: tiles, hist: hist, bgStyle: 'background-image:url(' + this.A.pier + ')',
      nums: this.numList.map(function (n) { var k = (c - n.at) / 1300, pop = cl(k / 0.08); return { text: n.text, style: 'left:' + n.x + 'px;top:' + (n.y - 40 * k).toFixed(1) + 'px;font-size:' + n.size + 'px;color:' + n.col + ';opacity:' + cl((1 - k) / 0.3).toFixed(2) + ';transform:scale(' + (0.5 + 0.5 * pop + 0.3 * Math.max(0, 1 - k / 0.2)).toFixed(2) + ')' }; }),
      floatStyle: fp[2] > 0 ? 'left:' + fp[0].toFixed(1) + 'px;top:' + fp[1].toFixed(1) + 'px;opacity:' + fp[2].toFixed(2) : none, ringOut: ringOut, ringIn: ringIn, bangStyle: bang, catchStyle: catchStyle,
      plate: 'opacity:' + (plateOn ? Math.min(cl((es - 0.22) / 0.12), cl((1.08 - es) / 0.15)) : 0).toFixed(2), pillText: C.tag, pillStyle: 'background:' + C.col + ';box-shadow:0 0 16px ' + C.col,
      nameText: C.name.toUpperCase(), nameStyle: 'transform:scale(' + (1 + 0.5 * Math.pow(Math.max(0, 1 - (es - 0.22) / 0.3), 2)).toFixed(3) + ');text-shadow:0 0 24px ' + rgba(C.col, 0.8), gainText: gainText, gainStyle: 'color:' + (this.res === 0 ? (this.safe ? '#7BF0A4' : '#FF9A8A') : this.gain ? '#FFE7A0' : '#7BF0A4'),
      walText: this.fmt(Math.round(this.shown)), walStyle: 'transform:scale(' + (1 + 0.14 * wp).toFixed(3) + ')', coinStyle: 'transform:scale(' + (1 + 0.2 * wp).toFixed(3) + ')',
      stBox: 'background:' + (hot ? 'rgba(48,22,4,.82)' : 'rgba(6,10,24,.74)') + ';border-color:' + (maxed ? '#FFC440' : hot ? 'rgba(255,150,60,.8)' : 'rgba(160,185,230,.3)') + ';box-shadow:0 0 ' + (hot ? 14 + 5 * Math.sin(t * 5) : 0).toFixed(0) + 'px rgba(255,140,40,.6)',
      stNum: String(this.streak), stNumStyle: 'color:' + (hot ? '#FFB06A' : '#EEF2F8') + ';transform:scale(' + (1 + 0.5 * sp).toFixed(3) + ')', stBonus: maxed ? 'x2 BELI' : '+' + Math.round(bon * 100) + '% BELI', stBonusStyle: 'color:' + (maxed ? '#FFC440' : bon > 0 ? '#7BF0A4' : '#8FA0C2'),
      stFill: 'width:' + (Math.min(1, bon / K.streakCap) * 100).toFixed(1) + '%;background:linear-gradient(90deg,#FFB428,#FF6A2A);box-shadow:0 0 8px #FF8A2A',
      act: this.onAct, actText: st === 'bite' ? 'HOOK!' : st === 'fly' || st === 'wait' ? 'WAIT...' : 'CAST', actSub: st === 'bite' ? 'TAP WHEN THE RING IS GREEN' : st === 'fly' || st === 'wait' ? 'SOMETHING IS COMING' : ready ? 'OR TAP THE WATER' : 'READY IN ' + leftS.toFixed(1) + ' s',
      actStyle: st === 'bite' ? hookSt : ready ? gold + ';animation:pulse 1.4s ease-in-out infinite' : st === 'idle' || st === 'show' || st === 'reel' ? gold + ';filter:saturate(.55) brightness(.8)' : plain, coolFill: 'width:' + (ready || st === 'bite' ? 0 : cool * 100).toFixed(1) + '%',
      auto: this.onAuto, autoText: this.auto ? 'AUTO ON' : 'AUTO', autoSub: this.auto ? 'NEVER PERFECT' : 'GAME PASS', autoStyle: this.auto ? 'background:linear-gradient(180deg,#B8FF8A,#4FD060);color:#0B2A10;border:2.5px solid #0B2A10' : 'background:rgba(10,14,30,.88);color:#EEF2F8;border:2px solid rgba(160,185,230,.5)',
      showTip: !!this.tip, tipText: this.tip ? this.tip.text : ''
    };
  }
}
