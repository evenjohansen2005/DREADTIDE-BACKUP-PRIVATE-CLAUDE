class DCLogic{}

class Component extends DCLogic {
  setup() {
    if (this.ready) return;
    this.ready = true;
    this.A = {
 "shrine": "/_blob/e1e251adeae14e3e833b50da44a0ca1c",
 "skyM": "/_blob/485d9abe9dec1dba7d58e5f036e4c1f3",
 "skyS": "/_blob/cac176337e4f2a368008052e2fdc5ea5",
 "spin": "/_blob/6ff5300952cf6b466817d46641f5c96a",
 "glow": "/_blob/f45b22cb697c78f05a0f9a2e36ca1e81",
 "fruits": "/_blob/f2315d22b7d8b49fc9e37dfabcf9295a"
};
    // rarities, rarest last: word, colour, chance in percent (the game's Pools.RarityRates), "1 in N"
    this.R = [['COMMON', '#AAB2BE', 53.9, 2], ['UNCOMMON', '#50D76E', 25, 4], ['RARE', '#3C96FF', 14, 7], ['EPIC', '#AF5AFF', 5, 20], ['LEGENDARY', '#FFB428', 1.5, 67], ['MYTHICAL', '#FF3C6E', 0.5, 200], ['SECRET', '#FFFFFF', 0.1, 1000]];
    // one fruit per rarity for this test, with its real moves from the game (name, % of your attack, what else it does)
    this.items = [
      { name: 'Bomb Fruit', r: 0, dmg: 12, cell: 0, el: 'smoke', moves: [['Bomb Fist', 130, ''], ['Detonate', 200, 'Burn']] },
      { name: 'Bubble Fruit', r: 1, dmg: 24, cell: 1, el: 'bubble', moves: [['Bubble Trap', 135, 'Weaken'], ['Bubble Palace', 0, 'Shield 18% HP'], ['Foam Burst', 245, '+35% vs weakened']] },
      { name: 'Ice Fruit', r: 2, dmg: 36, cell: 2, el: 'ice', moves: [['Ice Lance', 190, 'Bleed'], ['Frozen Field', 0, 'Bleed + Slow'], ['Glacial Rush', 270, '+35% vs slowed']] },
      { name: 'Flame Fruit', r: 3, dmg: 58, cell: 3, el: 'fire', moves: [['Flame Fist', 320, 'Burn'], ['Inferno', 385, 'Burn + Expose'], ['Burning Will', 450, 'costs 12% of your HP']] },
      { name: 'Magma Fruit', r: 4, dmg: 88, cell: 4, el: 'magma', moves: [['Volcano Fist', 450, 'Burn'], ['Meteor Barrage', 0, 'Burn + Weaken'], ['Great Eruption', 495, 'Burn + Expose']] },
      { name: 'Flame Fruit: Awakened', r: 5, dmg: 130, cell: 5, el: 'whitefire', moves: [['Fire God\'s Fist', 595, 'Burn + Weaken'], ['White Flames', 630, 'Burn + Expose'], ['Inferno Storm', 735, '+35% vs burning']], passive: 'Undying Flame: your burns last 1 turn longer' },
      { name: 'Sun God Fruit', r: 6, dmg: 156, cell: 6, el: 'sun', moves: [['Power Shift', 615, '+20 dodge'], ['Sun God\'s Fist', 725, 'Stun + Bleed + Expose'], ['Gatling', 800, '5 punches of 160%']], passive: 'Freedom\'s Body: survive one killing blow, heal 3% a turn' }
    ];
    this.EL = {
      smoke: ['#C9CED8', '#5B6272', 'puff'], bubble: ['#9FFFF0', '#2FB6C8', 'bub'], ice: ['#E4F6FF', '#4DB4FF', 'fall'], fire: ['#FFD25A', '#FF5A1E', 'rise'],
      magma: ['#FF8A2A', '#B81808', 'rise'], whitefire: ['#FFFFFF', '#FFB03A', 'rise'], sun: ['#FFFFFF', '#FFD86A', 'rise']
    };
    this.base = 8000;                         // your damage before the fruit
    this.yours = this.items[2]; this.stash = null;
    this.tokens = 37;
    this.singles = [3, 0, 4]; this.batches = [[0, 1, 0, 0, 2, 0, 1, 0, 0, 4]];   // the first rolls are set so a short look shows the range; then the real odds
    this.D = [520, 560, 620, 720, 880, 1150, 1500];                             // how long the fruit trembles at each level before it either climbs or opens
    this.stage = 'idle'; this.lots = []; this.L = -1; this.n = 0; this.clock = 0; this.scale = 1; this.freezeUntil = 0; this.lastReal = 0;
    this.beatAt = 0; this.beatDur = 1; this.fastf = 1; this.res = null; this.at = 0; this.arriveAt = -9999; this.stepAt = -9999; this.beatenAt = -9999; this.eatAt = -9999;
    this.shake = 0; this.flash = 0; this.zoom = 0; this.haul = []; this.tally = [0, 0, 0, 0, 0, 0, 0]; this.better = false; this.seq = 0; this.fxList = []; this.seed = 20261209;
    this.CX = 640; this.CY = 316; this.HS = 1.36;       // where the big fruit floats, and its scale (1 = 230px wide)
    var self = this;
    this.tabs = ['HOME', 'FIGHT', 'JOBS', 'REROLLS', 'TRAIN', 'MORE'].map(function (label, n) { return { label: label, isHome: n === 0, isFight: n === 1, isJobs: n === 2, isRolls: n === 3, isTrain: n === 4, isMore: n === 5, text: 'font-family:Michroma,sans-serif;font-size:9.5px;letter-spacing:2px;color:' + (n === 3 ? '#FFC440' : '#A8B8D2') }; });
    // where the unspent fruits hang on the arch of roots
    this.spots = [];
    for (var i = 0; i < 14; i++) {
      var h = i * 5 % 14, a = (h < 7 ? 186 + h / 6 * 58 : 296 + (h - 7) / 6 * 58) * Math.PI / 180, j = this.rand();
      this.spots.push({ x: 640 + 330 * Math.cos(a) + (j - 0.5) * 10, y: 366 + 300 * Math.sin(a) + 6, len: h % 2 ? 44 + this.rand() * 14 : 12 + this.rand() * 10, k: 0.19 + this.rand() * 0.04, d: (3 + this.rand() * 2).toFixed(2), o: (-this.rand() * 4).toFixed(2) });
    }
    this.onRoll = function () { self.start(1); };
    this.onRoll10 = function () { self.start(Math.min(10, self.tokens)); };
    this.onSkip = function () { if (self.stage === 'wind' || self.stage === 'climb') self.fastf = 0.12; };
    this.onEat = function () { self.decide('eat'); }; this.onStash = function () { self.decide('stash'); }; this.onToss = function () { self.decide('toss'); };
    this.onMore = function () { self.tokens += 10; self.arriveAt = self.clock; self.forceUpdate(); };
  }
  rand() { this.seed = (this.seed * 16807) % 2147483647; return this.seed / 2147483647; }
  tone(freq, dur, type, vol, to) {
    if (this.props.sound === false) return;
    try {
      var AC = window.AudioContext || window.webkitAudioContext; this.ac = this.ac || new AC();
      var o = this.ac.createOscillator(), g = this.ac.createGain(), n = this.ac.currentTime;
      o.type = type; o.frequency.setValueAtTime(freq, n); if (to) o.frequency.exponentialRampToValueAtTime(to, n + dur);
      g.gain.setValueAtTime(vol, n); g.gain.exponentialRampToValueAtTime(0.0001, n + dur);
      o.connect(g); g.connect(this.ac.destination); o.start(n); o.stop(n + dur);
    } catch (e) {}
  }
  boom(dur, vol) {
    if (this.props.sound === false) return;
    try {
      var ac = this.ac; if (!ac) return;
      var len = Math.floor(ac.sampleRate * dur), buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
      for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.2);
      var s = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900;
      s.buffer = buf; g.gain.value = vol; s.connect(f); f.connect(g); g.connect(ac.destination); s.start();
    } catch (e) {}
  }
  spd() { return this.props.speed === 'quick' ? 0.5 : 1; }
  // what a fruit is worth to you: its hardest move, with the damage the fruit adds
  hitOf(it) { var top = 100; it.moves.forEach(function (m) { if (m[1] > top) top = m[1]; }); return this.base * (1 + it.dmg / 100) * top / 100; }
  fmt(v) { return v >= 1000 ? (v / 1000).toFixed(1) + 'K' : String(Math.round(v)); }
  draw() {
    var want = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary', 'Mythical', 'Secret'].indexOf(this.props.nextRoll);
    if (want >= 0) return want;
    var x = this.rand() * 100, acc = 0;
    for (var i = 0; i < 7; i++) { acc += this.R[i][2]; if (x < acc) return i; }
    return 0;
  }
  // ---- a roll: n fruits leave the tree and climb together
  start(n) {
    if ((this.stage !== 'idle' && this.stage !== 'pop') || this.tokens < 1 || n < 1) return;
    var self = this, now = this.clock, forced = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary', 'Mythical', 'Secret'].indexOf(this.props.nextRoll), rs = [];
    if (n === 1) rs = [forced >= 0 ? forced : (this.singles.length ? this.singles.shift() : this.draw())];
    else if (forced < 0 && this.batches.length && n === 10) rs = this.batches.shift();
    else { for (var i = 0; i < n; i++) rs.push(forced >= 0 && i === n - 1 ? forced : (forced >= 0 ? Math.min(this.draw(), forced) : this.draw())); }
    this.tokens -= n; this.n = n; this.L = -1; this.fastf = 1; this.res = null; this.haul = []; this.tally = [0, 0, 0, 0, 0, 0, 0]; this.beatenAt = -9999; this.fxList = [];
    this.lots = rs.map(function (r, i) {
      var sp = self.spots[(i * 5 + 3) % 14], first = i === 0;
      return { id: ++self.seq, it: self.items[r], level: -1, open: false, hero: n === 1, stepAt: -9999, openAt: -9999, spin: self.rand() * 24,
        fx: first ? self.CX : sp.x, fy: first ? self.CY : sp.y + 40, fs: first ? self.HS : 0.2, tx: self.CX, ty: self.CY, ts: self.HS, mAt: now, mDur: 380 };
    });
    this.stage = 'wind'; this.at = now; this.windDur = (n === 1 ? 300 : 520) * this.spd();
    if (n > 1) this.layout();
    this.tone(196, 0.18, 'triangle', 0.08, 130); this.zoom = 0.4;
  }
  place(lot, x, y, s, dur) { var p = this.pos(lot); lot.fx = p.x; lot.fy = p.y; lot.fs = p.s; lot.tx = x; lot.ty = y; lot.ts = s; lot.mAt = this.clock; lot.mDur = dur; }
  pos(lot) {
    var k = Math.max(0, Math.min(1, (this.clock - lot.mAt) / lot.mDur)); k = 1 - Math.pow(1 - k, 3);
    return { x: lot.fx + (lot.tx - lot.fx) * k, y: lot.fy + (lot.ty - lot.fy) * k, s: lot.fs + (lot.ts - lot.fs) * k };
  }
  // the fruits still climbing share the stage; the last one gets all of it
  layout() {
    var self = this, up = this.lots.filter(function (l) { return !l.open; }), m = up.length;
    if (m === 1) { up[0].hero = true; this.place(up[0], this.CX, this.CY, this.HS, 420); return; }
    var per = m > 5 ? Math.ceil(m / 2) : m, w = Math.min(190, 700 / per), s = Math.min(0.8, w / 230 * 0.92);
    up.forEach(function (l, i) { var row = m > 5 ? Math.floor(i / per) : 0, n = m > 5 ? (row ? m - per : per) : m, col = i - row * per; self.place(l, 640 + (col - (n - 1) / 2) * w, m > 5 ? 232 + row * 138 : 300, s, 380); });
  }
  beat() {
    var self = this, now = this.clock, up = [], out = [], climbers = this.lots.filter(function (l) { return !l.open; });
    if (this.L === -1) { climbers.forEach(function (l) { l.level = 0; l.stepAt = now; }); this.L = 0; this.step(0, climbers.length); }
    else {
      var nl = this.L + 1;
      climbers.forEach(function (l) { (l.it.r >= nl ? up : out).push(l); });
      if (!up.length) { this.resolve(out); return; }
      out.forEach(function (l) { self.openLot(l); });
      up.forEach(function (l) { l.level = nl; l.stepAt = now; });
      this.L = nl; this.step(nl, up.length);
      if (this.n > 1) this.layout();
    }
    this.stage = 'climb'; this.beatAt = now; this.beatDur = this.D[this.L] * this.spd() * this.fastf;
    this.tone(150 + 30 * this.L, this.beatDur / 1000, 'sawtooth', 0.012 + 0.003 * this.L, 300 + 90 * this.L);   // the tension rises until the next beat
  }
  step(L, count) {
    var c = this.clock, notes = [262, 330, 392, 494, 587, 740, 988];
    this.stepAt = c; this.shake = 3 + 2.6 * L; this.flash = Math.max(this.flash, 0.06 + 0.05 * L); this.zoom = 1;
    this.freezeUntil = performance.now() + (L === 0 ? 0 : 36 + 14 * L);
    this.tone(notes[L], 0.34, 'triangle', 0.10 + 0.012 * L); this.tone(notes[L] * 2, 0.22, 'sine', 0.04 + 0.01 * L);
    if (L > 0) this.tone(110, 0.22, 'sine', 0.22 + 0.03 * L, 42);
    if (L >= 4) { this.tone(notes[L] * 3, 0.5, 'sine', 0.05); this.boom(0.35, 0.10 + 0.04 * (L - 4)); }
    if (L > this.yours.r && this.beatenAt < 0) { this.beatenAt = c; this.tone(880, 0.3, 'square', 0.05, 1320); }
  }
  // a fruit that did not climb opens where it stands and goes to the haul
  openLot(lot) {
    var i = this.haul.length; lot.open = true; lot.openAt = this.clock; this.tally[lot.it.r]++; this.haul.push(lot);
    if (!lot.hero) this.place(lot, 640 + (i - (this.n - 1) / 2) * 62, 606, 0.2, 420);
    this.tone(180 + 40 * lot.it.r, 0.1, 'sine', 0.05);
  }
  resolve(out) {
    var self = this, hero = out.filter(function (l) { return l.hero; })[0] || out.slice().sort(function (a, b) { return self.hitOf(b.it) - self.hitOf(a.it); })[0];
    out.forEach(function (l) { if (l !== hero) self.openLot(l); });
    hero.hero = true; hero.open = true; hero.openAt = this.clock; this.tally[hero.it.r]++; this.haul.push(hero);
    this.place(hero, this.CX, this.CY, this.HS, 260);
    var it = hero.it, r = it.r; this.res = it; this.better = this.hitOf(it) > this.hitOf(this.yours); this.minor = r <= 1 && !this.better;
    this.at = this.clock; this.scale = 1;
    if (this.minor) { this.stage = 'pop'; this.flash = 0.10; this.shake = 3; this.tone(220, 0.16, 'triangle', 0.08, 160); return; }
    this.stage = 'burst'; this.flash = 0.55 + 0.07 * r; this.shake = 8 + 4 * r; this.zoom = 1.6; this.freezeUntil = performance.now() + 60 + 22 * r;
    this.tone(196, 0.6, 'triangle', 0.14); this.tone(392, 0.6, 'triangle', 0.10); this.tone(587, 0.7, 'sine', 0.08); this.boom(0.6, 0.16 + 0.03 * r);
    // what the fruit is made of fills the page
    var el = this.EL[it.el], kind = el[2], count = 22 + 6 * r; this.fxList = [];
    for (var i = 0; i < count; i++) {
      var x = this.rand() * 1280, sz = 4 + this.rand() * (kind === 'bub' ? 18 : 9), dur = (1.6 + this.rand() * 2.2).toFixed(2), del = (this.rand() * 2.4).toFixed(2), c = this.rand() < 0.5 ? el[0] : el[1];
      var shape = kind === 'bub' ? 'border-radius:50%;border:1.5px solid ' + el[0] + ';background:radial-gradient(circle at 30% 30%,rgba(255,255,255,.7),rgba(255,255,255,0) 45%)' : kind === 'fall' ? 'background:' + c + ';transform:rotate(45deg);box-shadow:0 0 8px ' + el[1] : kind === 'puff' ? 'border-radius:50%;background:' + c + ';filter:blur(3px)' : 'border-radius:50%;background:' + c + ';box-shadow:0 0 10px 2px ' + el[1];
      this.fxList.push({ wrap: 'left:' + x.toFixed(0) + 'px;top:' + (kind === 'fall' ? -20 : 730) + 'px;animation:' + (kind === 'fall' ? 'fxfall' : 'fxrise') + ' ' + dur + 's linear ' + del + 's infinite;--o:' + (0.5 + this.rand() * 0.5).toFixed(2) + ';--x:' + ((this.rand() - 0.5) * 160).toFixed(0) + 'px', dot: 'width:' + sz.toFixed(0) + 'px;height:' + sz.toFixed(0) + 'px;' + shape });
    }
  }
  decide(what) {
    if (this.stage !== 'show') return;
    if (what === 'eat') { this.stash = this.yours; this.yours = this.res; this.eatAt = this.clock; this.tone(523, 0.2, 'triangle', 0.1); this.tone(784, 0.35, 'triangle', 0.1); }
    else if (what === 'stash') { this.stash = this.res; this.tone(440, 0.2, 'triangle', 0.08); }
    else this.tone(180, 0.18, 'sine', 0.08, 110);
    this.stage = 'leave'; this.at = this.clock;
  }
  toIdle() { this.stage = 'idle'; this.lots = []; this.res = null; this.fxList = []; this.L = -1; this.arriveAt = this.clock; this.haul = []; }
  componentDidMount() {
    this.setup();
    var self = this; this.lastReal = performance.now(); this.arriveAt = 0; this.pre = [];
    if (typeof Image !== 'undefined') [this.A.spin, this.A.glow, this.A.fruits, this.A.shrine, this.A.skyM, this.A.skyS].forEach(function (u) { var im = new Image(); im.src = u; if (im.decode) im.decode().catch(function () {}); self.pre.push(im); });
    this.iv = setInterval(function () { self.tick(); }, 16);
  }
  componentWillUnmount() { clearInterval(this.iv); }
  tick() {
    var real = performance.now(), dt = Math.min(100, real - this.lastReal); this.lastReal = real;
    var sc = real < this.freezeUntil ? 0 : 1; this.clock += dt * sc;
    var c = this.clock, f = Math.pow(0.86, dt / 33);
    this.shake *= f; this.flash *= Math.pow(0.80, dt / 33); this.zoom *= Math.pow(0.90, dt / 33);
    this.lots.forEach(function (l) { var p = Math.max(0, 1 - (c - l.stepAt) / 300); l.spin += (l.level < 0 ? 0 : 9 + 4.5 * l.level + 46 * p * p) * dt * sc / 1000; });
    if (this.stage === 'wind' && c >= this.at + this.windDur * this.fastf) this.beat();
    else if (this.stage === 'climb' && c >= this.beatAt + this.beatDur) this.beat();
    else if (this.stage === 'burst' && c >= this.at + 620) { this.stage = 'show'; this.at = c; }
    else if (this.stage === 'pop' && c >= this.at + (this.n > 1 ? 1900 : 1150)) this.toIdle();
    else if (this.stage === 'leave' && c >= this.at + 320) this.toIdle();
    this.setState({ t: c });
  }
  renderVals() {
    this.setup();
    var self = this, c = this.clock, A = this.A, R = this.R, st = this.stage, none = 'display:none';
    var px = function (v) { return v.toFixed(1) + 'px'; };
    var rgba = function (hex, a) { var n = parseInt(hex.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a.toFixed(3) + ')'; };
    var tier = function (L) { return L === 6 ? 'hsl(' + Math.floor(c / 5 % 360) + ',100%,72%)' : L < 0 ? '#CDB8FF' : R[L][1]; };
    var frame = function (i) { i = ((Math.floor(i) % 24) + 24) % 24; return '-' + (i % 6) * 384 + 'px -' + Math.floor(i / 6) * 384 + 'px'; };
    var cellAt = function (i) { return '-' + (i % 4) * 384 + 'px -' + Math.floor(i / 4) * 384 + 'px'; };
    var sheet = 'background-image:url(' + A.spin + ');background-size:2304px 1536px;', mask = '-webkit-mask-image:url(' + A.glow + ');mask-image:url(' + A.glow + ');-webkit-mask-size:2304px 1536px;mask-size:2304px 1536px;';
    var busy = st === 'wind' || st === 'climb', L = this.L, u = st === 'climb' ? Math.min(1, (c - this.beatAt) / this.beatDur) : 0;
    var circ = function (x, y, rad, rest) { return 'left:' + px(x - rad) + ';top:' + px(y - rad) + ';width:' + px(rad * 2) + ';height:' + px(rad * 2) + ';' + rest; };
    var show = st === 'show', es = show ? (c - this.at) / 1000 : 0, res = this.res, col = res ? tier(res.r) : '#fff';
    // ---- every fruit in play
    var lotView = function (l) {
      var p = self.pos(l), lv = l.level, tc = tier(lv), since = c - l.stepAt, punch = Math.max(0, 1 - since / 260), wob = l.open ? 0 : u * u * (1.2 + 1.1 * Math.max(0, lv));
      var x = p.x + Math.sin(c * 0.09 + l.id) * wob, y = p.y + Math.cos(c * 0.11 + l.id * 2) * wob + (l.idle ? Math.sin(c / 700) * 6 : 0), s = p.s * (1 + 0.24 * punch * punch), rad = 115 * p.s;
      var eo = l.open ? (c - l.openAt) / 1000 : -1, gone = l.open ? Math.max(0, 1 - eo / 0.16) : 1;
      var glowA = lv < 0 ? 0.34 + 0.16 * Math.sin(c / 520) : Math.min(0.92, 0.58 + 0.05 * lv + 0.2 * punch + 0.14 * Math.sin(c * (0.012 + 0.03 * u)));
      var fr = l.spin, mix = fr - Math.floor(fr), big = p.s > 0.6;
      var o = { halo: none, ring: none, shock: none, shock2: none, box: none, a: '', b: '', g: '', h: '', item: none, name: '', nameStyle: none };
      if (gone > 0) {
        o.box = 'transform:translate(' + px(x - 199) + ',' + px(y - 238) + ') scale(' + (s * (l.open ? 1 + (1 - gone) * 0.5 : 1)).toFixed(3) + ') rotate(' + (Math.sin(c * 0.07 + l.id) * wob * 0.6).toFixed(2) + 'deg);opacity:' + gone.toFixed(2);
        o.a = sheet + 'background-position:' + frame(fr) + ';opacity:1';
        o.b = big && lv >= 0 ? sheet + 'background-position:' + frame(fr + 1) + ';opacity:' + mix.toFixed(2) : none;
        o.g = mask + '-webkit-mask-position:' + frame(fr) + ';mask-position:' + frame(fr) + ';background:' + tc + ';opacity:' + glowA.toFixed(2);
        o.h = lv > 0 || punch > 0 ? mask + '-webkit-mask-position:' + frame(fr) + ';mask-position:' + frame(fr) + ';background:#fff;opacity:' + Math.min(0.6, 0.05 * Math.max(0, lv) + 0.34 * punch * punch).toFixed(2) : none;
        o.halo = circ(x, y, rad * (1.9 + 0.14 * Math.max(0, lv)), 'background:radial-gradient(circle,' + (lv < 0 ? 'rgba(205,184,255,.20)' : (lv === 6 ? 'rgba(255,255,255,.55)' : rgba(R[lv][1], 0.30 + 0.05 * lv))) + ',rgba(0,0,0,0) 68%);opacity:' + gone.toFixed(2));
        if (!l.open && st === 'climb') o.ring = circ(x, y, rad * (2.3 - 1.5 * u * u), 'border:' + (1.5 + 0.5 * lv).toFixed(1) + 'px solid ' + tc + ';opacity:' + (u * 0.85).toFixed(2) + ';box-shadow:0 0 ' + (8 + 4 * lv) + 'px ' + tc);
      }
      if (lv >= 0 && since < 460) {
        var e = since / 460;
        o.shock = circ(p.x, p.y, rad * (0.7 + 1.5 * e), 'border:' + ((3 + lv) * (1 - e) + 0.5).toFixed(1) + 'px solid ' + tc + ';opacity:' + ((1 - e) * 0.9).toFixed(2));
        if (lv >= 3 && since > 70) { var e2 = (since - 70) / 460; o.shock2 = circ(p.x, p.y, rad * (0.9 + 2.3 * e2), 'border:' + (2 * (1 - e2) + 0.5).toFixed(1) + 'px solid #fff;opacity:' + (Math.max(0, 1 - e2) * 0.6).toFixed(2)); }
      }
      if (l.open) {
        var pop = Math.min(1.22, 0.4 + eo * 4.2); if (eo > 0.2) pop = 1 + 0.22 * Math.max(0, 1 - (eo - 0.2) / 0.18);
        var hx = p.x, hy = p.y, hs = p.s;
        if (l.hero && show) { var m = Math.max(0, Math.min(1, (es - 0.55) / 0.35)); m = 1 - Math.pow(1 - m, 3); hx = self.CX - 190 * m; hy = self.CY - 14 * m + Math.sin(c / 700) * 5; hs = p.s * (1 - 0.08 * m); }
        if (l.hero && st === 'leave') { hs *= Math.max(0, 1 - (c - self.at) / 300); }
        o.item = 'background-image:url(' + A.fruits + ');background-size:1536px 768px;background-position:' + cellAt(l.it.cell) + ';transform:translate(' + px(hx - 199) + ',' + px(hy - 238) + ') scale(' + (hs * pop).toFixed(3) + ');opacity:' + Math.min(1, eo / 0.1).toFixed(2) + ';filter:drop-shadow(0 0 ' + (l.hero ? 26 : 5 / hs) + 'px ' + tier(l.it.r) + ')';
        if (false) { o.name = R[l.it.r][0]; o.nameStyle = 'left:' + px(p.x - 40) + ';top:' + px(p.y + 30) + ';width:80px;text-align:center;font-family:Michroma,sans-serif;font-size:7px;letter-spacing:1px;color:' + tier(l.it.r) + ';opacity:' + Math.min(1, Math.max(0, eo - 0.3) / 0.2).toFixed(2); }
      }
      return o;
    };
    var lots = this.lots.map(lotView);
    if (st === 'idle' && this.tokens > 0) {
      var sp0 = this.spots[3], ka = Math.max(0, Math.min(1, (c - this.arriveAt) / 420)); ka = 1 - Math.pow(1 - ka, 3);
      lots = [lotView({ id: 0, idle: true, level: -1, open: false, stepAt: -9999, spin: 0, fx: sp0.x + (this.CX - sp0.x) * ka, fy: sp0.y + 40 + (this.CY - sp0.y - 40) * ka, fs: 0.2 + (this.HS - 0.2) * ka, tx: 0, ty: 0, ts: 0, mAt: c + 1, mDur: 1 })];
    }
    // ---- the fruits still on the tree
    var hangN = Math.max(0, Math.min(14, this.tokens - (st === 'idle' ? 1 : 0)));
    if (!this.hangC || this.hangC.n !== hangN) {
      this.hangC = { n: hangN, list: this.spots.slice(0, hangN).map(function (s) {
        return { wrap: 'left:' + px(s.x) + ';top:' + px(s.y - s.len) + ';animation:sway ' + s.d + 's ease-in-out ' + s.o + 's infinite alternate', vine: 'height:' + px(s.len + 6), fruit: sheet + 'background-position:0 0;left:' + px(-212 * s.k) + ';top:' + px(s.len - 46 * s.k) + ';transform:scale(' + s.k.toFixed(3) + ')', glow: mask + '-webkit-mask-position:0 0;mask-position:0 0;left:' + px(-212 * s.k) + ';top:' + px(s.len - 46 * s.k) + ';transform:scale(' + s.k.toFixed(3) + ');animation:breathe ' + s.d + 's ease-in-out ' + s.o + 's infinite alternate' };
      }) };
    }
    // ---- the ladder: every step up, its odds, where your own fruit stands, and what stopped where
    var lit = busy || st === 'burst' || show || st === 'pop' ? (res ? res.r : L) : -1, beaten = this.beatenAt > 0 && (busy || st === 'burst' || show);
    var ry = function (k) { return 548 - 62 * k; };
    var rungs = R.map(function (r, k) {
      var on = k <= lit, cur = k === lit, tc = tier(k), slam = cur ? Math.max(0, 1 - (c - self.stepAt) / 220) : 0;
      return { name: r[0], odds: '1 in ' + (r[3] >= 1000 ? '1,000' : r[3]), tally: self.n > 1 && self.tally[k] ? '×' + self.tally[k] : '',
        gem: 'top:' + px(ry(k) - 8) + ';background:' + (on ? tc : 'rgba(20,24,44,.9)') + ';border:1.5px solid ' + (on ? '#fff' : 'rgba(160,185,230,.45)') + ';box-shadow:' + (on ? '0 0 ' + (cur ? 18 : 8) + 'px ' + tc : 'none') + ';transform:rotate(45deg) scale(' + (cur ? 1.25 + 0.6 * slam : 1).toFixed(2) + ')',
        label: 'top:' + px(ry(k) - 13) + ';color:' + (on ? tc : '#B4C0DA') + ';opacity:' + (on ? 1 : 0.9) + ';transform:scale(' + (1 + 0.25 * slam).toFixed(2) + ');transform-origin:0 50%',
        tallyStyle: 'top:' + px(ry(k) - 10) + ';color:' + tc };
    });
    var fillTo = lit < 0 ? 0 : (548 - ry(lit)), yr = this.yours.r, bt = (c - this.beatenAt) / 1000;
    // ---- the big readout under the fruit while it climbs
    var slamT = Math.max(0, 1 - (c - this.stepAt) / 200), climbers = this.lots.filter(function (l) { return !l.open; }).length;
    var rdShow = (busy && L >= 0) || st === 'burst' || (show && es < 0.6), rdL = res ? res.r : Math.max(0, L), rdCol = tier(rdL);
    // ---- the reveal: name, odds, moves one by one, then what it does to your damage
    var mv = res && show ? res.moves : [], t0 = 1.0, rowY = 286;
    var moves = mv.map(function (m, i) {
      var e = es - (t0 + i * 0.26), k = Math.max(0, Math.min(1, e / 0.16)), last = i === mv.length - 1;
      return { name: m[0], fx: m[2], pct: m[1] ? m[1] + '%' : '', pctNote: m[1] ? 'DAMAGE' : '',
        style: 'top:' + (rowY + i * 50) + 'px;opacity:' + k.toFixed(2) + ';transform:translateX(' + px((1 - k) * 60) + ') scale(' + (1 + 0.12 * Math.max(0, 1 - Math.max(0, e - 0.16) / 0.2) * (e > 0.16 ? 1 : 0)).toFixed(3) + ');border-left:4px solid ' + col,
        pctStyle: 'font-size:' + (last ? 34 : 28) + 'px;color:' + (last ? '#FFF6D0' : '#fff') + ';text-shadow:0 0 14px ' + col };
    });
    var tEnd = t0 + mv.length * 0.26 + 0.1, pasY = rowY + mv.length * 50 + 2, hasPas = !!(res && res.passive), dY = pasY + (hasPas ? 40 : 6), dk = Math.max(0, Math.min(1, (es - tEnd - (hasPas ? 0.3 : 0)) / 0.4));
    var oldD = this.hitOf(this.yours), newD = res ? this.hitOf(res) : oldD, cnt = oldD + (newD - oldD) * (1 - Math.pow(1 - dk, 3)), pctUp = Math.round((newD / oldD - 1) * 100);
    var btnOn = show && es > tEnd + (hasPas ? 0.3 : 0) + 0.45;
    var nm = res ? res.name.toUpperCase() : '', nk = Math.max(0, Math.min(1, (es - 0.62) / 0.14)), nSlam = Math.max(0, 1 - Math.max(0, es - 0.76) / 0.22);
    // ---- the haul of a roll of many
    // ---- the page itself reacts
    var lv = Math.max(0, lit), dark = st === 'idle' ? 0.10 : Math.min(0.72, 0.22 + 0.075 * lv), sk = lit >= 5 ? 1 : 0;
    var sx = Math.sin(c * 0.31) * this.shake, sy = Math.cos(c * 0.27) * this.shake, zm = 1 + (busy || st === 'burst' ? 0.012 * lv : 0) + 0.018 * this.zoom;
    var el = res && (show || st === 'burst') ? this.EL[res.el] : null, edgeA = el ? Math.min(1, (st === 'burst' ? (c - this.at) / 500 : 1)) * (st === 'leave' ? 0 : 1) : 0;
    var bursting = (st === 'burst' || show) && res, be = st === 'burst' ? (c - this.at) / 620 : 1;
    var sparks = [];
    if (st === 'burst' || (show && es < 0.5)) {
      var se = st === 'burst' ? (c - this.at) / 900 : 0.69 + es / 1.6;
      for (var i = 0; i < 20; i++) { var a = i * 18 + (i % 3) * 7, d = 70 + (260 + (i % 4) * 60) * (1 - Math.pow(1 - se, 3)); sparks.push({ style: 'left:' + px(this.CX + Math.cos(a * Math.PI / 180) * d) + ';top:' + px(this.CY + Math.sin(a * Math.PI / 180) * d) + ';width:' + (22 - 14 * se).toFixed(0) + 'px;height:3px;background:' + (i % 2 ? '#fff' : col) + ';transform:rotate(' + a + 'deg);opacity:' + Math.max(0, 1 - se).toFixed(2) + ';box-shadow:0 0 8px ' + col }); }
    }
    var ym = this.yours.moves, eatP = Math.max(0, 1 - (c - this.eatAt) / 600), popS = st === 'pop', pe = popS ? (c - this.at) / 1000 : 0;
    var hx = this.CX - 190, hy = this.CY - 14;
    return {
      tabs: this.tabs, lots: lots, hang: this.hangC.list, rungs: rungs, moves: moves, fx: this.fxList, sparks: sparks, skip: this.onSkip,
      roll: this.onRoll, roll10: this.onRoll10, eat: this.onEat, stashIt: this.onStash, toss: this.onToss, more: this.onMore,
      shrine: A.shrine, skySrc: lit === 6 ? A.skyS : A.skyM, skyStyle: 'opacity:' + sk,
      cam: 'transform:translate(' + px(sx) + ',' + px(sy) + ') scale(' + zm.toFixed(4) + ')',
      wash: 'background:radial-gradient(circle at 640px 316px,' + (lit >= 0 ? rgba(lit === 6 ? '#FFFFFF' : R[lv][1], 0.10 + 0.03 * lv) : 'rgba(0,0,0,0)') + ' 0%,rgba(4,4,14,' + dark.toFixed(2) + ') 55%,rgba(2,2,10,' + Math.min(0.9, dark + 0.2).toFixed(2) + ') 100%)',
      flash: 'opacity:' + Math.min(1, this.flash).toFixed(3),
      edge: el ? 'box-shadow:inset 0 0 150px 30px ' + rgba(el[1].length === 7 ? el[1] : '#FFFFFF', 0.55) + ',inset 0 -120px 160px -40px ' + rgba(el[0].length === 7 ? el[0] : '#FFFFFF', 0.35) + ';opacity:' + edgeA.toFixed(2) : none,
      rays: bursting ? circ(st === 'burst' ? this.CX : hx + 190 * (1 - Math.min(1, Math.max(0, (es - 0.55) / 0.35))), this.CY, 330, 'background:repeating-conic-gradient(' + rgba(res.r === 6 ? '#FFFFFF' : R[res.r][1], 0.34) + ' 0deg 7deg,rgba(0,0,0,0) 7deg 20deg);-webkit-mask-image:radial-gradient(circle,#000 18%,rgba(0,0,0,0) 68%);mask-image:radial-gradient(circle,#000 18%,rgba(0,0,0,0) 68%);opacity:' + (st === 'leave' ? 0 : Math.min(1, be)).toFixed(2)) : none,
      // ladder
      railFill: 'height:' + px(fillTo) + ';top:' + px(548 - fillTo) + ';background:linear-gradient(0deg,' + R[0][1] + ',' + tier(lv) + ');box-shadow:0 0 12px ' + tier(lv),
      yoursStyle: 'top:' + px(ry(yr) - 15) + ';border-color:' + (beaten ? '#7BF0A4' : R[yr][1]) + ';color:' + (beaten ? '#7BF0A4' : '#EEF2F8') + ';transform:scale(' + (beaten ? 1 + 0.3 * Math.max(0, 1 - bt / 0.3) : 1).toFixed(2) + ')',
      yoursText: beaten ? 'BEATEN!' : 'YOURS',
      // readout
      rdStyle: rdShow ? 'color:' + rdCol + ';transform:scale(' + (1 + 0.7 * slamT * slamT).toFixed(3) + ');opacity:' + (show ? Math.max(0, 1 - es / 0.5) : 1).toFixed(2) + ';text-shadow:0 0 ' + (16 + 30 * slamT).toFixed(0) + 'px ' + rdCol : none,
      rdWord: R[rdL][0], rdOdds: '1 IN ' + (R[rdL][3] >= 1000 ? '1,000' : R[rdL][3]),
      rdNote: beaten && busy ? 'PAST YOUR ' + this.yours.name.toUpperCase() : this.n > 1 && busy && climbers > 1 ? climbers + ' STILL CLIMBING' : this.n > 1 && busy ? 'LAST ONE STANDING' : '', rdNoteStyle: beaten && busy ? 'color:#7BF0A4' : this.n > 1 && busy ? '' : none,
      skipStyle: busy ? '' : none,
      // reveal
      showCard: show, nameText: nm, nameStyle: 'font-size:' + (nm.length > 14 ? 34 : 50) + 'px;opacity:' + nk.toFixed(2) + ';transform:scale(' + (1 + 0.3 * (1 - nk) + 0.12 * nSlam).toFixed(3) + ');transform-origin:0 60%;text-shadow:0 0 22px ' + col,
      pillText: res ? R[res.r][0] + '  ·  1 IN ' + (R[res.r][3] >= 1000 ? '1,000' : R[res.r][3]) : '', pillStyle: 'background:' + col + ';box-shadow:0 0 18px ' + col + ';opacity:' + nk.toFixed(2),
      hasPassive: show && hasPas, passive: res && res.passive ? res.passive : '', passiveStyle: 'top:' + pasY + 'px;opacity:' + Math.max(0, Math.min(1, (es - tEnd) / 0.25)).toFixed(2) + ';border-color:' + col,
      deltaStyle: 'top:' + dY + 'px;opacity:' + Math.min(1, dk * 4).toFixed(2), oldDmg: this.fmt(oldD), newDmg: this.fmt(cnt),
      newDmgStyle: 'color:' + (this.better ? '#7BF0A4' : '#FF8A8A') + ';transform:scale(' + (1 + 0.25 * (dk > 0 && dk < 1 ? 1 : 0)).toFixed(2) + ')', deltaPct: (pctUp >= 0 ? '+' : '') + pctUp + '%',
      deltaPctStyle: 'background:' + (this.better ? '#7BF0A4' : 'rgba(255,138,138,.25)') + ';color:' + (this.better ? '#0B2A16' : '#FFB0B0') + ';opacity:' + (dk >= 1 ? 1 : 0),
      verdict: this.better ? 'STRONGER THAN YOUR ' + this.yours.name.toUpperCase() : 'YOUR ' + this.yours.name.toUpperCase() + ' HITS HARDER',
      btnStyle: btnOn ? 'opacity:1' : 'opacity:0;pointer-events:none', eatStyle: this.better ? 'background:linear-gradient(180deg,#FFE27A,#FFB428 55%,#D98A10);color:#2A1406;border:2.5px solid #2A1406' : 'background:rgba(10,14,30,.85);color:#EEF2F8;border:2px solid rgba(160,185,230,.5)',
      tossStyle: this.better ? 'background:rgba(10,14,30,.85);color:#C9D6EC;border:2px solid rgba(160,185,230,.4)' : 'background:linear-gradient(180deg,#FFE27A,#FFB428 55%,#D98A10);color:#2A1406;border:2.5px solid #2A1406',
      // a weak one: named, and gone
      showPop: popS, popName: res ? res.name.toUpperCase() : '', popStyle: 'opacity:' + Math.min(1, pe / 0.12, Math.max(0, ((this.n > 1 ? 1.9 : 1.15) - pe) / 0.2)).toFixed(2) + ';color:' + col, popNote: this.n > 1 ? 'nothing beat your ' + this.yours.name + ' this time' : 'weaker than your ' + this.yours.name + '  ·  tossed',
      // you
      myName: this.yours.name.toUpperCase(), myRar: R[yr][0], myRarStyle: 'color:' + R[yr][1], myDmg: this.fmt(oldD), myCell: 'background-image:url(' + A.fruits + ');background-size:288px 144px;background-position:-' + (this.yours.cell % 4) * 72 + 'px -' + Math.floor(this.yours.cell / 4) * 72 + 'px',
      myMoves: ym.map(function (m) { return { name: m[0], pct: m[1] ? m[1] + '%' : m[2] }; }), stashText: this.stash ? this.stash.name : 'empty',
      myStyle: 'transform:scale(' + (1 + 0.08 * eatP).toFixed(3) + ');box-shadow:0 0 ' + (30 * eatP).toFixed(0) + 'px ' + R[yr][1] + ',0 10px 30px rgba(0,0,0,.5);border-color:' + rgba(R[yr][1], 0.7),
      // buttons
      showRoll: (st === 'idle' || popS) && this.tokens > 0, showEmpty: st === 'idle' && this.tokens < 1, treeText: this.tokens + ' ON THE TREE', roll10Text: 'ROLL ' + Math.min(10, this.tokens), show10: this.tokens > 1
    };
  }
}

let NOW = 1000, TICK = null; globalThis.performance = { now: () => NOW }; globalThis.setInterval = (fn) => { TICK = fn; return 1; }; globalThis.clearInterval = () => {};
const mk = (props) => { const c = new Component(); c.props = Object.assign({ sound: false, nextRoll: "by the odds", speed: "full show" }, props || {}); c.state = { t: 0 }; c.forceUpdate = () => {}; c.setState = function (o) { Object.assign(this.state, o); }; return c; };
const c = mk();
const bad = (x) => x === undefined || x === null || (typeof x === "string" && /NaN|undefined|Infinity/.test(x)) || (typeof x === "number" && !isFinite(x));
function check(tag, comp) { const v = (comp || c).renderVals(); for (const k of Object.keys(v)) { const x = v[k]; if (bad(x)) throw new Error(tag + ": bad " + k + " = " + x); if (Array.isArray(x)) for (const it of x) for (const kk of Object.keys(it)) if (bad(it[kk])) throw new Error(tag + ": bad " + k + "." + kk + " = " + it[kk]); } return v; }
let v = check("before mount"); const keys = Object.keys(v), NEEDK = ["btnStyle", "cam", "deltaPct", "deltaPctStyle", "deltaStyle", "eat", "eatStyle", "edge", "flash", "fx", "hang", "hasPassive", "lots", "more", "moves", "myCell", "myDmg", "myMoves", "myName", "myRar", "myRarStyle", "myStyle", "nameStyle", "nameText", "newDmg", "newDmgStyle", "oldDmg", "passive", "passiveStyle", "pillStyle", "pillText", "popName", "popNote", "popStyle", "railFill", "rays", "rdNote", "rdNoteStyle", "rdOdds", "rdStyle", "rdWord", "roll", "roll10", "roll10Text", "rungs", "show10", "showCard", "showEmpty", "showPop", "showRoll", "shrine", "skip", "skipStyle", "skySrc", "skyStyle", "sparks", "stashIt", "stashText", "tabs", "toss", "tossStyle", "treeText", "verdict", "wash", "yoursStyle", "yoursText"], SUB = {"hang": ["fruit", "glow", "vine", "wrap"], "lots": ["a", "b", "box", "g", "h", "halo", "item", "name", "nameStyle", "ring", "shock", "shock2"], "sparks": ["style"], "fx": ["dot", "wrap"], "myMoves": ["name", "pct"], "rungs": ["gem", "label", "name", "odds", "tally", "tallyStyle"], "moves": ["fx", "name", "pct", "pctStyle", "style"], "tabs": ["isFight", "isHome", "isJobs", "isMore", "isRolls", "isTrain", "label", "text"]};
console.log("missing holes:", NEEDK.filter(k => !keys.includes(k)), "| unused keys:", keys.filter(k => !NEEDK.includes(k)));
for (const lst of Object.keys(SUB)) { const one = v[lst] && v[lst][0]; if (one) { const miss = SUB[lst].filter(k => !(k in one)); if (miss.length) throw new Error("list " + lst + " lacks " + miss); } }
c.componentDidMount(); const T = TICK;
const step = (comp, tick) => { NOW += 16; tick(); };
function until(cond, max, comp, tick) { let i = 0; while (!cond() && i++ < (max || 4000)) { step(comp || c, tick || T); if (i % 4 === 0) check("until", comp || c); } return i * 0.016; }
until(() => false, 60);
const seen = [];
for (let n = 0; n < 3; n++) {
  c.onRoll(); const levels = []; let last = -2;
  const tc = until(() => { if (c.L !== last) { last = c.L; levels.push(c.L); } return c.stage === "show" || c.stage === "pop"; });
  v = check("after roll"); for (const lst of Object.keys(SUB)) { const one = v[lst] && v[lst][0]; if (one) { const miss = SUB[lst].filter(k => !(k in one)); if (miss.length) throw new Error("list " + lst + " lacks " + miss); } }
  seen.push("single " + c.res.name + " (" + c.R[c.res.r][0] + ") in " + tc.toFixed(2) + "s -> " + c.stage + " | levels " + levels.join(">") + " | beaten " + (c.beatenAt > 0));
  if (c.stage === "show") { until(() => c.renderVals().btnStyle === "opacity:1"); v = check("show"); seen.push("   moves: " + v.moves.map(m => m.name + " " + m.pct).join(", ") + " | " + v.oldDmg + " > " + v.newDmg + " " + v.deltaPct + " | " + v.verdict); (c.better ? c.onEat : c.onToss)(); }
  until(() => c.stage === "idle");
}
console.log(seen.join("\n")); v = check("x"); console.log("you now:", v.myName, v.myDmg, "| stash:", v.stashText, "| tokens", c.tokens, "| hanging", v.hang.length);
c.onRoll10(); let maxUp = 0, sizes = []; const tb = until(() => { const up = c.lots.filter(l => !l.open).length; if (c.stage === "climb" && sizes[sizes.length - 1] !== up) sizes.push(up); return c.stage === "show" || c.stage === "pop"; });
v = check("ten"); console.log("roll 10:", tb.toFixed(2) + "s, still climbing per beat:", sizes.join(">"), "| best", c.res.name, "| tally", c.tally.join(","), "| rungs tally", v.rungs.map(r => r.tally || "-").join(" "), "| stage", c.stage);
if (c.stage === "show") { until(() => c.renderVals().btnStyle === "opacity:1"); c.onStash(); } until(() => c.stage === "idle"); console.log("after ten: tokens", c.tokens, "stash", check("y").stashText);
for (const fate of ["Common", "Uncommon", "Rare", "Epic", "Legendary", "Mythical", "Secret"]) {
  c.props.nextRoll = fate; c.onRoll(); const t1 = until(() => c.stage === "show" || c.stage === "pop"); const stg = c.stage, nm = c.res.name, fxn = c.fxList.length; if (stg === "show") { until(() => c.renderVals().btnStyle === "opacity:1"); v = check(fate); c.onToss(); } until(() => c.stage === "idle");
  console.log(fate.padEnd(10), t1.toFixed(2) + "s ->", stg.padEnd(5), nm.padEnd(22), "particles", fxn, stg === "show" ? "| passive: " + (v.hasPassive ? v.passive : "-") : "");
}
c.props.nextRoll = "Secret"; c.onRoll10(); const ts = until(() => c.stage === "show"); console.log("ten with a Secret:", ts.toFixed(2) + "s, best", c.res.name); c.onEat(); until(() => c.stage === "idle");
c.props.nextRoll = "by the odds"; c.props.speed = "quick"; c.onRoll(); c.onSkip(); const tq = until(() => c.stage === "show" || c.stage === "pop"); console.log("quick + skip:", tq.toFixed(2) + "s", c.res.name); if (c.stage === "show") { until(() => c.renderVals().btnStyle === "opacity:1"); c.onToss(); } until(() => c.stage === "idle");
let g = 0; while (c.tokens > 0 && g++ < 30) { c.onRoll10(); until(() => c.stage === "show" || c.stage === "pop"); if (c.stage === "show") { until(() => c.renderVals().btnStyle === "opacity:1"); c.onToss(); } until(() => c.stage === "idle"); }
v = check("empty"); console.log("empty:", v.showEmpty, "tokens", c.tokens, "lots", v.lots.length); c.onMore(); console.log("after refill:", c.tokens);
