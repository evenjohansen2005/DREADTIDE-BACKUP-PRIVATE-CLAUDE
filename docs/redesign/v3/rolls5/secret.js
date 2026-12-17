class Component extends DCLogic {
  setup() {
    if (this.ready) return;
    this.ready = true;
    this.R = [['COMMON', [0.67, 0.70, 0.75], '1 IN 2'], ['UNCOMMON', [0.31, 0.84, 0.43], '1 IN 4'], ['RARE', [0.24, 0.59, 1.0], '1 IN 7'], ['EPIC', [0.69, 0.35, 1.0], '1 IN 20'], ['LEGENDARY', [1.0, 0.71, 0.16], '1 IN 67'], ['MYTHICAL', [1.0, 0.24, 0.43], '1 IN 200'], ['SECRET', [1.0, 1.0, 1.0], '1 IN 1,000']];
    // the moment, in seconds from the press. No words on screen but the rarity, and at the end the name.
    this.T = { steps: [0.30, 0.68, 1.04, 1.40, 1.80, 2.26], stall: 2.7, cut: 3.5, hb: [4.05, 4.4, 5.2, 5.5], morph: 5.0, ignite: 6.7, drums: [6.7, 7.05, 7.22, 7.6, 7.9, 8.07, 8.3, 8.42, 8.52, 8.6], hit: 8.7, stamp: 9.5, name: 9.8, end: 11.6 };
    this.NAME = 'SUN GOD FRUIT';
    this.clock = 0; this.lastReal = 0; this.t0 = -1; this.gp = []; this.done = {}; this.shake = 0; this.pulse = -9; this.wave0 = -9; this.seed = 9091; this.next = 0;
    this.rotY = 0.4; this.rotV = 0.5; this.rotX = 0.10; this.dragging = false; this.lastX = 0;
    var self = this;
    this.onRoll = function (e) { self.grab(e); self.begin(); };
    this.onAgain = function (e) { self.grab(e); self.begin(); };
  }
  rand() { this.seed = (this.seed * 16807) % 2147483647; return this.seed / 2147483647; }
  grab(e) {
    if (this.cv && this.cv.isConnected) return;
    var root = e && e.target && e.target.getRootNode ? e.target.getRootNode() : null, cv = null, self = this;
    if (root && root.querySelector) cv = root.querySelector('#gx');
    if (!cv && typeof document !== 'undefined') cv = document.getElementById('gx') || document.querySelector('#gx');
    if (!cv || !cv.getContext) return;
    this.cv = cv; this.glOk = this.glInit(cv);
    if (cv.addEventListener) {   // grab the fruit and turn it
      cv.addEventListener('pointerdown', function (ev) { self.dragging = true; self.lastX = ev.clientX; self.lastY = ev.clientY; try { cv.setPointerCapture(ev.pointerId); } catch (x) {} });
      cv.addEventListener('pointermove', function (ev) { if (!self.dragging) return; var dx = ev.clientX - self.lastX, dy = ev.clientY - self.lastY; self.lastX = ev.clientX; self.lastY = ev.clientY; self.rotY += dx * 0.012; self.rotV = dx * 0.7; self.rotX = Math.max(-0.5, Math.min(0.6, self.rotX + dy * 0.006)); });
      var up = function () { self.dragging = false; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    }
  }
  begin() { this.t0 = this.clock; this.gp = []; this.done = {}; this.shake = 0; this.wave0 = -9; }
  /*__ENGINE__*/
  componentDidMount() {
    this.setup();
    var self = this; this.lastReal = performance.now();
    this.iv = setInterval(function () { self.tick(); }, 16);
  }
  componentWillUnmount() { clearInterval(this.iv); }
  spark(n, fn) { for (var i = 0; i < n && this.gp.length < 2500; i++) this.gp.push(fn(i)); }
  tick() {
    var real = performance.now(), dt = Math.min(60, real - this.lastReal) / 1000; this.lastReal = real; this.clock += dt;
    this.grab(null);
    var T = this.T, s = this.t0 < 0 ? -1 : this.clock - this.t0, self = this, r = function () { return self.rand(); };
    this.shake *= Math.pow(0.03, dt);
    var once = function (key, at, fn) { if (s >= at && !self.done[key]) { self.done[key] = 1; fn(); } };
    if (s >= 0) {
      T.steps.forEach(function (x, i) { once('s' + i, x, function () { self.pulse = self.clock; self.shake = 3 + 1.5 * i; self.wave0 = self.clock; self.waveK = 0.25 + 0.06 * i; self.rotV += 2.5 + i;
        var col = self.R[i + 1][1]; self.spark(70 + 20 * i, function () { var a = r() * 6.283, e = (r() - 0.5) * 1.6, d = 2.6 + r() * 1.4; return { x: Math.cos(a) * d, y: 0.2 + e, z: Math.sin(a) * d, vx: 0, vy: 0, vz: 0, k: 1, s: 0.05 + r() * 0.07, c: col, a: 1, l: 0, m: 0.5 + r() * 0.3 }; }); }); });
      T.hb.forEach(function (x, i) { once('h' + i, x, function () { self.pulse = self.clock; self.shake = 2; }); });
      T.drums.forEach(function (x, i) { once('d' + i, x, function () { self.pulse = self.clock; self.shake = 3 + i * 0.6; self.wave0 = self.clock; self.waveK = 0.18; }); });
      once('hit', T.hit, function () { self.shake = 26; self.wave0 = self.clock; self.waveK = 1; self.rotV = 22;
        var cols = [[1, 1, 1], [1, 0.91, 0.63], [1, 0.77, 0.25], [1, 0.96, 0.85]];
        self.spark(1500, function (i) { var a = r() * 6.283, e = Math.acos(2 * r() - 1), v = 2.5 + r() * r() * 16; return { x: 0, y: 0.25, z: 0, vx: Math.sin(e) * Math.cos(a) * v, vy: Math.cos(e) * v * 0.8 + 1.2, vz: Math.sin(e) * Math.sin(a) * v, k: 0, dr: 0.12, g: -1.6, s: 0.05 + r() * 0.10, c: cols[i % 4], a: 1, l: 0, m: 0.7 + r() * 1.6 }; }); });
    }
    // motes: drawn in toward the fruit while it climbs, drifting up in the light afterwards
    var lit = s >= T.hit;
    this.next -= dt; while (this.next <= 0 && (lit || s < 0)) { this.next += lit ? 0.012 : 0.06; var a = r() * 6.283, d = 1.3 + r() * 3.6; this.spark(1, function () { return { x: Math.cos(a) * d, y: -1.2 + r() * 0.4, z: Math.sin(a) * d * 0.8, vx: (r() - 0.5) * 0.1, vy: 0.25 + r() * 0.6, vz: (r() - 0.5) * 0.1, k: 0, dr: 1, g: 0, s: 0.025 + r() * 0.045, c: lit ? [1, 0.9, 0.6] : [0.5, 0.62, 0.9], a: lit ? 0.9 : 0.5, l: 0, m: 2.5 + r() * 2.5 }; }); }
    if (this.next <= 0) this.next = 0.05;
    var out = [];
    for (var i = 0; i < this.gp.length; i++) { var p = this.gp[i]; p.l += dt; if (p.l >= p.m) continue;
      if (p.k === 1) { var f = p.l / p.m, e2 = 1 - f * f; p.x *= Math.pow(e2, dt * 9); p.z *= Math.pow(e2, dt * 9); p.y += (0.25 - p.y) * dt * 6 * f; }   // sucked in
      else { var dd = Math.pow(p.dr, dt); p.vx *= dd; p.vy = p.vy * dd + p.g * dt; p.vz *= dd; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; }
      out.push(p); }
    this.gp = out;
    if (!this.dragging) { this.rotY += this.rotV * dt; var base = s < 0 ? 0.45 : s < T.cut ? 1.2 + s * 1.6 : s < T.hit ? 0.35 : 0.5; this.rotV += (base - this.rotV) * Math.min(1, dt * 2.2); }
    if (this.glOk) { try { this.glFrame(this.state3d(s)); } catch (e) { this.glErr = String(e); this.glOk = false; } }
    this.setState({ t: this.clock });
  }
  // everything the picture needs for this instant
  state3d(s) {
    var T = this.T, t = this.clock, R = this.R, cl = function (x) { return Math.max(0, Math.min(1, x)); }, ez = function (x) { x = cl(x); return x * x * (3 - 2 * x); };
    var pulse = Math.max(0, 1 - (t - this.pulse) / 0.30), lvl = 0; if (s >= 0) T.steps.forEach(function (x, i) { if (s >= x) lvl = i + 1; });
    var wv = (t - this.wave0) / 0.9, post = s >= T.hit ? cl((s - T.hit) / 0.5) : 0, dark = s >= T.cut && s < T.ignite, ign = s >= T.ignite && s < T.hit ? ez((s - T.ignite) / (T.hit - T.ignite)) : 0;
    var cols = new Float32Array(21); for (var i = 0; i < 7; i++) { cols[i * 3] = R[i][1][0]; cols[i * 3 + 1] = R[i][1][1]; cols[i * 3 + 2] = R[i][1][2]; }
    var tier = R[Math.min(6, lvl)][1], stall = s > T.stall && s < T.cut, hi = s - T.hit;
    var S = { t: t, fruit: 1, rotY: this.rotY, rotX: this.rotX, scale: 1, lift: 0.12 * Math.sin(t * 1.5), dist: 11.5, fov: 0.50, shake: [(Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake],
      morph: 0, take: 0, vein: tier, rim: [0.35, 0.5, 1.0], hot: 0, sil: 0, glow: 1, cloud: 0, sun: 0, dark: 0, energy: 0.25, colA: [0.3, 0.45, 1.0], colB: [0.15, 0.2, 0.5],
      lit: -1, pulse: pulse, allGold: 0, ringFade: 1, ringCols: cols, wave: wv > 0 && wv < 1 ? ez(wv) * 1.3 : 9, waveA: wv > 0 && wv < 1 ? (1 - wv) * (this.waveK || 0) : 0, ab: 0.15 * pulse, flash: 0, bloom: 0.45, shaft: 0.0, impact: 0, bars: 0, vig: 0.75 };
    if (s < 0) return S;
    if (s < T.cut) {                                             // the climb: each lock, the veins take more of it
      S.lit = lvl; S.take = lvl <= 0 ? 0.001 : cl((lvl - 1 + ez((s - T.steps[lvl - 1]) / 0.3)) / 6) * 1.25; S.energy = 0.3 + 0.12 * lvl + 0.3 * pulse; S.colA = tier; S.colB = [tier[0] * 0.5, tier[1] * 0.5, tier[2] * 0.5]; S.rim = tier; S.hot = 0.2 * lvl * 0.3 + pulse * 0.6;
      S.scale = 1 + 0.06 * pulse; S.glow = 1 + pulse; S.bloom = 0.55 + 0.35 * pulse; S.ab = 0.25 * pulse + (stall ? 0.5 * (s - T.stall) / (T.cut - T.stall) : 0);
      if (stall) { var k = (s - T.stall) / (T.cut - T.stall); S.vein = [1, 1, 1]; S.lit = Math.sin(t * 70) > 0 ? 6 : 5; S.dist = 11.5 - 1.6 * k * k; this.shake = Math.max(this.shake, 6 * k); S.bars = 0.08 * ez(k * 1.5); S.energy = 0.6 + 0.5 * k; S.take = 1.3; S.glow = 1.3 + 1.2 * k; }
      return S;
    }
    S.bars = hi > 1.2 ? 0.08 * (1 - ez((hi - 1.2) / 0.8)) : 0.08; S.take = 1.3; S.vein = [1, 1, 1]; S.lit = -1; S.ringFade = 0;
    S.morph = ez((s - T.morph) / (T.ignite - T.morph - 0.1));     // in the dark the swirls rise out of its skin
    S.cloud = ez((s - T.ignite - 0.3) / 1.2) * (1 + 0.25 * Math.sin(Math.min(1, cl((s - T.ignite - 0.3) / 1.2)) * 3.1416));
    if (dark) { S.dark = 1; S.sil = 1; S.glow = 0.25 + 2.2 * pulse; S.rim = [0.9, 0.9, 1.0]; S.hot = -0.3 + 0.5 * pulse; S.energy = 0; S.bloom = 0.9; S.dist = 9.9 - 0.4 * (s - T.cut); S.vig = 1.0; S.ab = 0.3 * pulse; return S; }
    if (s < T.hit) {                                             // a star catches fire behind it
      S.sun = ign * 0.8 + 0.15 * pulse; S.dark = 1 - ign; S.sil = 1 - 0.08 * ign; S.rim = [1.0, 0.62, 0.22]; S.hot = 0.5 * ign + 0.5 * pulse; S.glow = 0.4 + 1.2 * pulse; S.energy = 0; S.bloom = 0.55 + 0.25 * ign; S.shaft = 0.75 * ign; S.dist = 8.6 - 1.6 * ign; S.vig = 0.9; S.ab = 0.35 * pulse + 0.2 * ign; return S;
    }
    // the hit, and after
    S.impact = hi < 0.05 ? 0 : hi < 0.11 ? 1 : hi < 0.17 ? 2 : 0; S.flash = hi < 0.05 ? 1 : hi < 0.17 ? 0 : Math.pow(cl(1 - (hi - 0.17) / 0.8), 2) * 0.9;
    S.sun = 0.85 + 0.6 * Math.pow(cl(1 - hi / 1.2), 2) + 0.08 * pulse; S.sil = 0; S.rim = [1.0, 0.70, 0.30]; S.hot = 0.35; S.glow = 0.9 + 0.3 * Math.sin(t * 3); S.vein = [1.0, 0.70, 0.18];
    S.colA = [0.9, 0.5, 0.25]; S.colB = [0.30, 0.12, 0.45]; S.energy = 0.35; S.allGold = 1; S.ringFade = post; S.lit = 6;
    S.scale = 1 + 0.55 * Math.pow(cl(1 - hi / 0.6), 3); S.dist = 7.0 + 5.2 * ez(hi / 1.4); S.bloom = 0.5 + 0.9 * Math.pow(cl(1 - hi / 1.5), 2); S.shaft = 0.40 + 0.8 * Math.pow(cl(1 - hi / 2.5), 2); S.ab = 1.6 * Math.pow(cl(1 - hi / 0.7), 2); S.vig = 0.6;
    return S;
  }
  renderVals() {
    this.setup();
    var T = this.T, t = this.clock, s = this.t0 < 0 ? -1 : t - this.t0, none = 'display:none';
    var cl = function (x) { return Math.max(0, Math.min(1, x)); }, back = function (x) { x = cl(x); var c = 1.70158; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
    var lvl = 0; T.steps.forEach(function (x, i) { if (s >= x) lvl = i + 1; });
    var climbing = s >= 0 && s < T.cut, pulse = Math.max(0, 1 - (t - this.pulse) / 0.3), stall = s > T.stall && s < T.cut, c = this.R[lvl][1], css = 'rgb(' + Math.round(c[0] * 255) + ',' + Math.round(c[1] * 255) + ',' + Math.round(c[2] * 255) + ')';
    var letters = this.NAME.split('').map(function (ch, i) { var p = (s - T.name - i * 0.06) / 0.2, sw = (t * 0.8 - i * 0.09) % 2.6, glow = sw > 0 && sw < 0.35 ? Math.sin(sw / 0.35 * 3.1416) : 0;
      return { ch: ch, style: s < T.name + i * 0.06 ? 'opacity:0' : 'opacity:1;transform:scale(' + (3.4 - 2.4 * back(p)).toFixed(3) + ') translateY(' + (-6 * glow).toFixed(1) + 'px);text-shadow:0 0 ' + (18 + 30 * glow).toFixed(0) + 'px rgba(255,216,106,' + (0.7 + 0.3 * glow).toFixed(2) + ');color:' + (glow > 0.3 ? '#FFF3B8' : '#fff') }; });
    return {
      roll: this.onRoll, again: this.onAgain, letters: letters,
      tierStyle: climbing && !stall ? 'color:' + css + ';transform:scale(' + (1 + 0.6 * pulse * pulse).toFixed(3) + ');text-shadow:0 0 ' + (16 + 30 * pulse).toFixed(0) + 'px ' + css : none,
      tierWord: this.R[lvl][0], tierOdds: this.R[lvl][2],
      stampStyle: s < T.stamp ? 'opacity:0' : 'opacity:1;transform:rotate(-3deg) scale(' + (2.6 - 1.6 * back((s - T.stamp) / 0.22)).toFixed(3) + ')',
      showRoll: s < 0, showAgain: s >= T.end, err: this.glErr ? String(this.glErr).slice(0, 400) : ''
    };
  }
}
