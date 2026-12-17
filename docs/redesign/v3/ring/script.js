class Component extends DCLogic {
  setup() {
    if (this.ready) return;
    this.ready = true;
    var self = this, i;
    // every drawn thing on this page: objects cut into shards with their cracks, and the icons (made by a script, modelled in Blender later)
    this.D = __DATA__;
    this.mx = 0; this.my = 0; this.sx = 0; this.sy = 0; this.seq = 0; this.toastList = []; this.cometList = [];
    this.hit = 1240; this.hp = 18400; this.crit = 27; this.dodge = 18;
    this.shown = { hit: 1240, hp: 18400, crit: 27, dodge: 18 }; this.revealAt = 0; this.rowPop = [0, 0, 0, 0];
    this.phase = 0; this.streak = 0; this.prevStreak = 0; this.used = false; this.good = false; this.pulse = 0; this.pop = 0;
    this.lastHit = -9999; this.lastPlain = false; this.lastPress = -9999; this.shakeAmp = 0; this.freeze = 0; this.n = 0; this.cracksBefore = 0;
    this.away = 6; this.boom = null; this.flashAt = -9999; this.lnExtra = 0; this.lnShown = 0;
    // id, name, plain name, what it raises, colour, icon, level, hits done, scene, verb, what you face by level: [level, drawing, words, short label]
    this.list = [
      { id: 'phy', name: 'BODY', plain: 'STRENGTH', what: 'Hit harder, more health', c: '#FFC440', icon: 'fist', level: 19, reps: 3, scene: 'fist', verb: 'HIT!', ln: 0.0344, open: true, scale: 'STRENGTH SCALE: WHAT YOUR PUNCH BREAKS', goal: 'Break ',
        feats: [[0, 'boulder', 'a boulder', 'BOULDER'], [20, 'anchor', "a ship's anchor", 'ANCHOR'], [25, 'cannon', 'a cannon', 'CANNON'], [35, 'boat', 'a whole boat', 'BOAT'], [50, 'mountain', 'a mountain', 'MOUNTAIN']] },
      { id: 'arm', name: 'ARMOR HAKI', plain: 'HARDENED FISTS', what: 'Hit much harder, crit more', c: '#E83A40', icon: 'fist', level: 11, reps: 4, scene: 'fist', verb: 'STRIKE!', ln: 0.0291, open: true, scale: 'HARDNESS SCALE: WHAT YOUR BLACK FIST BREAKS', goal: 'Break ',
        feats: [[0, 'plate', 'an iron plate', 'IRON PLATE'], [15, 'shield', 'a steel shield', 'STEEL SHIELD'], [30, 'vault', 'a vault door', 'VAULT DOOR']] },
      { id: 'obs', name: 'SIGHT HAKI', plain: 'SEEING IT COMING', what: 'More enemy hits miss you', c: '#28C8D2', icon: 'eye', level: 10, reps: 2, scene: 'sight', verb: 'DODGE!', ln: 0, open: true, scale: 'SIGHT SCALE: WHAT YOU CAN DODGE', goal: 'Dodge ',
        feats: [[0, 'ball', 'a cannonball', 'CANNONBALL'], [15, 'blind', 'with your eyes shut', 'EYES SHUT'], [30, 'bullet', 'a bullet', 'BULLET']] },
      { id: 'con', name: "KING'S HAKI", plain: 'THE WILL OF A KING', what: 'Big hit and health; shakes the enemy', c: '#9B5CF6', icon: 'crown', level: 0, reps: 0, scene: 'king', verb: 'ROAR!', ln: 0.0721, open: false, lock: 'Opens at Body 25', scale: "KING'S SCALE: WHO DROPS WHEN YOU LOOK AT THEM", goal: 'Drop ',
        feats: [[0, 'pawn', 'weak enemies', 'THE WEAK'], [10, 'crown', 'strong enemies', 'THE STRONG']] }
    ];
    this.sel = 'phy'; this.pick = {};
    this.list.forEach(function (g) {
      self.pick[g.id] = function () {
        if (!g.open) { self.say(560, 250, g.lock, '#FF9A9D', 24); self.blip(120, 0.18, 'square', 0.05); self.forceUpdate(); return; }
        if (self.sel === g.id) return;
        self.sel = g.id; self.streak = 0; self.phase = 0; self.used = false; self.good = false; self.boom = null; self.lastHit = -9999; self.lastPlain = false; self.away = 0;
        self.blip(260, 0.2, 'triangle', 0.06); self.blip(390, 0.25, 'sine', 0.04); self.forceUpdate();
      };
    });
    var seed = 9, rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    this.sky = [];
    for (i = 0; i < 80; i++) { var d = (1 + rnd() * 2.2).toFixed(1); this.sky.push({ style: 'position:absolute;left:' + Math.round(rnd() * 1280) + 'px;top:' + Math.round(rnd() * 640) + 'px;width:' + d + 'px;height:' + d + 'px;border-radius:50%;background:#DCE8FF;animation:tw ' + (2 + rnd() * 4).toFixed(1) + 's ease-in-out ' + (rnd() * 3).toFixed(1) + 's infinite alternate' }); }
    // the crowd for King's Haki: two rings of small enemies, and the order they drop in
    this.foes = [];
    for (i = 0; i < 28; i++) { var inner = i < 12, a = inner ? i / 12 * 6.2832 + 0.26 : (i - 12) / 16 * 6.2832, r = inner ? 104 : 152; this.foes.push({ x: 560 + Math.cos(a) * r, y: 340 + Math.sin(a) * r * 0.96, rank: (inner ? 0 : 12) + rnd() * 12, side: rnd() < 0.5 ? -1 : 1 }); }
    var order = this.foes.map(function (e, k) { return k; }).sort(function (p, q) { return self.foes[p].rank - self.foes[q].rank; });
    order.forEach(function (k, pos) { self.foes[k].pos = pos; });
    this.tabs = ['HOME', 'FIGHT', 'JOBS', 'REROLLS', 'TRAIN', 'MORE'].map(function (label, n) { return { label: label, isHome: n === 0, isFight: n === 1, isJobs: n === 2, isRolls: n === 3, isTrain: n === 4, isMore: n === 5, text: 'font-family:Michroma,sans-serif;font-size:9.5px;letter-spacing:2px;color:' + (n === 4 ? '#FFC440' : '#A8B8D2') }; });
    this.onMove = function (e) { var r = e.currentTarget.getBoundingClientRect(); self.mx = ((e.clientX - r.left) / r.width - 0.5) * 2; self.my = ((e.clientY - r.top) / r.height - 0.5) * 2; };
    this.onPress = function (e) { if (e && e.preventDefault) e.preventDefault(); self.pressNow(); };
  }
  now() { return performance.now() - (this.t0 || performance.now()); }
  cur() { var s = this.sel; return this.list.filter(function (g) { return g.id === s; })[0]; }
  need(g) { return 10 + Math.floor(g.level / 10) * 2; }
  feat(g) { var f = g.feats[0]; g.feats.forEach(function (x) { if (g.level >= x[0]) f = x; }); return f; }
  big(x) { return x >= 1000 ? Math.round(x).toLocaleString('en-US') : x % 1 ? x.toFixed(1) : String(x); }
  // a press as the ring closes is a perfect one: it counts double, and a run of them climbs to 2.75 (the game's active bonus)
  worth() { return this.streak > 0 ? 1.75 + 0.25 * this.streak : 1; }
  cracks(g) { var o = this.D.obj[this.feat(g)[1]]; return o ? Math.round(o.c.length * Math.min(1, g.reps / this.need(g))) : 0; }
  say(x, y, text, color, size) { this.toastList.push({ id: ++this.seq, x: x, y: y, text: text, color: color || '#FFE07A', size: size || 30, t: this.now() }); }
  blip(freq, dur, type, vol) {
    if (this.props.sound === false) return;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      this.ac = this.ac || new AC();
      var o = this.ac.createOscillator(), g = this.ac.createGain(), n = this.ac.currentTime;
      o.type = type; o.frequency.setValueAtTime(freq, n);
      g.gain.setValueAtTime(vol, n); g.gain.exponentialRampToValueAtTime(0.0001, n + dur);
      o.connect(g); g.connect(this.ac.destination); o.start(n); o.stop(n + dur);
    } catch (err) {}
  }
  pressNow() {
    var t = this.now(), g = this.cur();
    if (t - this.lastPress < 120) return;
    this.lastPress = t;
    if (this.phase < 0.1 && this.lastPlain && t - this.lastHit < 280) {
      // a hair late still counts for the hit that just landed
      this.lastPlain = false; this.streak = Math.min(4, this.prevStreak + 1); this.pulse = 1; this.shakeAmp = 9;
      this.say(560, 196, this.streak > 1 ? 'PERFECT ×' + this.worth().toFixed(2) : 'PERFECT!', '#FFFFFF', 30); this.blip(660 + this.streak * 70, 0.16, 'triangle', 0.08);
      this.cracksBefore = this.cracks(g); this.addReps(g, this.worth() - 1); return;
    }
    if (this.used) return;
    this.used = true;
    if (this.phase >= 0.76) { this.good = true; this.pulse = 0.5; }
    else { this.streak = 0; this.say(560, 210, 'TOO EARLY', '#A8B8D2', 22); this.blip(160, 0.14, 'square', 0.04); }
  }
  // the ring has closed: one hit lands, pressed or not
  strike() {
    var g = this.cur(), t = this.now(), perfect = this.good;
    this.prevStreak = this.streak; this.streak = perfect ? Math.min(4, this.streak + 1) : 0;
    var w = perfect ? this.worth() : 1;
    this.lastHit = t; this.lastPlain = !perfect; this.good = false; this.used = false; this.n++;
    this.shakeAmp = perfect ? 9 : 5;
    if (perfect) { this.pulse = 1; this.freeze = t + 80; }
    if (g.scene === 'fist') this.say(596 + (this.n * 53) % 50, 232, this.big(this.hit * w) + (perfect ? '!' : ''), perfect ? '#FFFFFF' : '#FFE07A', perfect ? 38 : 28);
    else if (g.scene === 'sight') this.say(560, 250, perfect ? 'PERFECT DODGE' : 'MISSED YOU', perfect ? '#FFFFFF' : '#7FE9F0', perfect ? 30 : 24);
    else this.say(560, 236, perfect ? 'PERFECT ROAR' : 'ROAR!', perfect ? '#FFFFFF' : '#D9C2FF', perfect ? 30 : 26);
    if (perfect && this.streak > 1) this.say(560, 190, '×' + w.toFixed(2), '#FFE07A', 22);
    this.blip(perfect ? 660 + this.streak * 70 : 180, perfect ? 0.16 : 0.09, perfect ? 'triangle' : 'sine', perfect ? 0.08 : 0.05); this.blip(90, 0.12, 'square', 0.04);
    this.cracksBefore = this.cracks(g);
    this.addReps(g, w);
    if (this.away > 0) this.away--;
  }
  addReps(g, n) { g.reps += n; while (g.reps >= this.need(g)) { g.reps -= this.need(g); this.levelUp(g); } }
  rows(g) { return [g.id !== 'obs', g.id === 'phy' || g.id === 'con', g.id === 'arm', g.id === 'obs']; }
  levelUp(g) {
    var t = this.now(), before = this.feat(g), self = this;
    g.level++; this.pop = 1; this.flashAt = t; this.lnExtra += g.ln; this.shakeAmp = 14; this.freeze = t + 130; this.cracksBefore = 0;
    if (g.id === 'phy') { this.hit *= 1.04; this.hp *= 1.03; var k = this.list[3]; if (g.level >= 25 && !k.open) { k.open = true; this.say(560, 110, "KING'S HAKI UNLOCKED", '#E4D0FF', 28); } }
    if (g.id === 'arm') { this.hit *= 1.06; this.crit += 0.5; }
    if (g.id === 'obs') this.dodge += 1;
    if (g.id === 'con') { this.hit *= 1.10; this.hp *= 1.05; }
    this.revealAt = t + 620;
    this.boom = { kind: g.scene === 'fist' ? before[1] : null, at: t };
    // the pieces fly into the numbers they raise
    this.rows(g).forEach(function (on, j) { if (on) for (var q = 0; q < 4; q++) self.cometList.push({ id: ++self.seq, j: j, q: q, t0: t + 60 + q * 70 }); });
    this.say(560, 300, 'LEVEL ' + g.level, '#FFFFFF', 46);
    var after = this.feat(g);
    if (after !== before) this.say(560, 150, 'NEW: ' + after[3], '#7BF0A4', 30);
    this.blip(784, 0.35, 'triangle', 0.07); this.blip(1175, 0.45, 'triangle', 0.06); this.blip(1568, 0.5, 'sine', 0.05); this.blip(70, 0.3, 'sawtooth', 0.06);
  }
  componentDidMount() {
    this.setup();
    var self = this; this.t0 = performance.now(); this.last = 0;
    this.iv = setInterval(function () {
      var t = self.now(), dt = Math.min(0.1, (t - self.last) / 1000), j; self.last = t;
      self.sx += (self.mx - self.sx) * 0.12; self.sy += (self.my - self.sy) * 0.12; self.pop *= 0.9; self.pulse *= 0.88; self.shakeAmp *= 0.82;
      for (j = 0; j < 4; j++) self.rowPop[j] *= 0.88;
      // the hits you earned while away play out fast when the page opens
      if (t >= self.freeze) self.phase += dt / 1.7 * (self.away > 0 ? 5.5 : 1);
      if (self.phase >= 1) { self.phase -= 1; self.strike(); }
      if (self.revealAt && t >= self.revealAt) { self.revealAt = 0; self.shown = { hit: self.hit, hp: self.hp, crit: self.crit, dodge: self.dodge }; self.rows(self.cur()).forEach(function (on, q) { if (on) self.rowPop[q] = 1; }); self.blip(1320, 0.12, 'sine', 0.05); }
      self.toastList = self.toastList.filter(function (b) { return t - b.t < 1100; });
      self.cometList = self.cometList.filter(function (c) { return t - c.t0 < 620; });
      self.setState({ t: t });
    }, 33);
  }
  componentWillUnmount() { clearInterval(this.iv); }
  renderVals() {
    this.setup();
    if (this.props.unlockKing && !this.list[3].open) this.list[3].open = true;
    var self = this, st = this.state || {}, t = st.t || 0, g = this.cur(), ph = this.phase, i;
    var f = this.feat(g), need = this.need(g), since = (t - this.lastHit) / 1000, CX = 560, CY = 340, R = 188, big = function (x) { return self.big(x); };
    var px = function (v) { return v.toFixed(1) + 'px'; }, clamp = function (v) { return Math.max(0, Math.min(1, v)); }, smooth = function (v) { v = clamp(v); return v * v * (3 - 2 * v); };
    var inWin = ph >= 0.76, done = Math.floor(g.reps + 0.001), left = Math.max(1, Math.ceil(need - g.reps - 0.001));
    // ---- the ring: one tick per hit, a closing ring to time the press ----
    var ticks = [];
    for (i = 0; i < need; i++) ticks.push({ style: 'position:absolute;left:557px;top:332px;width:6px;height:16px;border-radius:3px;background:' + (i === done - 1 && since < 0.25 ? '#FFFFFF' : i < done ? g.c : 'rgba(150,172,214,.28)') + (i < done ? ';box-shadow:0 0 10px ' + g.c : '') + ';transform:rotate(' + ((i + 0.5) * 360 / need).toFixed(1) + 'deg) translateY(-201px)' + (i === done - 1 && since < 0.25 ? ' scaleY(' + (1.9 - 3.6 * since).toFixed(2) + ')' : '') });
    var rt = g.scene === 'fist' ? 84 : g.scene === 'sight' ? 28 : 46, ra = rt + (R - rt) * Math.pow(1 - ph, 1.15);
    var circle = function (r) { return 'left:' + px(CX - r) + ';top:' + px(CY - r) + ';width:' + px(2 * r) + ';height:' + px(2 * r) + ';box-sizing:border-box;border-radius:50%'; };
    var approach = circle(ra) + ';border:' + (inWin ? '4px solid #FFFFFF' : '2.5px solid #FFE7A0') + ';opacity:' + (0.25 + 0.75 * ph).toFixed(2) + (inWin ? ';box-shadow:0 0 22px #FFE07A,inset 0 0 14px #FFE07A' : '');
    var aim = circle(rt) + ';border:2px dashed ' + (inWin ? '#FFE07A' : 'rgba(255,255,255,.3)');
    // ---- fist scenes: an object made of shards; cracks light up as it takes hits ----
    var isFist = g.scene === 'fist', shards = [], crackD = '', crackNew = '', objStyle = 'display:none', fistStyle = 'display:none', impact = 'display:none', speed = [], chips = [], objLabel = '', leftText = '', featText = '';
    if (isFist) {
      var tb = this.boom ? (t - this.boom.at) / 1000 : 9, isBoom = !!(this.boom && this.boom.kind) && tb < 0.9, arrive = this.boom && this.boom.kind && !isBoom ? clamp((tb - 0.9) / 0.3) : 1;
      var kind = isBoom ? this.boom.kind : f[1], O = this.D.obj[kind], S = 156, dmg = isBoom ? 1 : Math.min(1, g.reps / need);
      var rec = since < 0.5 ? 12 * Math.exp(-since * 10) : 0, bob = Math.sin(t / 800) * 3;
      objStyle = 'left:' + px(CX - S / 2 + rec) + ';top:' + px(CY - S / 2 + bob) + ';width:' + S + 'px;height:' + S + 'px;opacity:' + arrive.toFixed(2) + ';transform:scale(' + (0.55 + 0.45 * arrive + 0.1 * Math.sin(arrive * 3.1416)).toFixed(3) + ');filter:drop-shadow(0 0 1px #E8D9A8) drop-shadow(0 0 ' + (4 + 16 * dmg).toFixed(0) + 'px rgba(255,196,64,' + (0.2 + 0.6 * dmg).toFixed(2) + '))';
      shards = O.s.map(function (s, n) {
        var base = s[1] === 1 ? [124, 138, 176] : s[1] === -1 ? [62, 74, 106] : [86, 100, 138], k = 1.12 - 0.26 * s[3] / 100 + ((n * 37) % 9 - 4) * 0.012;
        var style = 'position:absolute;left:0;top:0;width:100%;height:100%';
        if (isBoom) {
          var vx = s[2] - 14, vy = s[3] - 52, L = Math.sqrt(vx * vx + vy * vy) || 1, sp = 170 + (n * 71) % 110;
          style += ';transform-origin:' + s[2] + '% ' + s[3] + '%;transform:translate(' + px(vx / L * sp * tb) + ',' + px(vy / L * sp * tb - 70 * tb + 460 * tb * tb) + ') rotate(' + (((n * 131) % 200 - 100) * 3.2 * tb).toFixed(0) + 'deg);opacity:' + (1 - clamp((tb - 0.45) / 0.45)).toFixed(2);
        }
        return { d: s[0], fill: 'rgb(' + Math.min(255, Math.round(base[0] * k)) + ',' + Math.min(255, Math.round(base[1] * k)) + ',' + Math.min(255, Math.round(base[2] * k)) + ')', style: style };
      });
      if (!isBoom) { var kc = Math.round(O.c.length * dmg); crackD = O.c.slice(0, kc).join(' '); if (since < 0.22) crackNew = O.c.slice(Math.min(this.cracksBefore, kc), kc).join(' '); }
      var wind = smooth((ph - 0.5) / 0.42), punch = since < 0.07 ? since / 0.07 : since < 0.16 ? 1 : since < 0.42 ? 1 - (since - 0.16) / 0.26 : 0, FS = 88, fxp = 372 - 18 * wind + 46 * punch;
      var edge = g.id === 'arm' ? '#E83A40' : '#2A1406';
      fistStyle = 'left:' + px(fxp) + ';top:' + px(CY - FS / 2 + 4 + Math.sin(t / 500) * 2) + ';width:' + FS + 'px;height:' + FS + 'px;transform:scale(' + (1 + 0.12 * this.pulse).toFixed(3) + ');filter:drop-shadow(0 0 1.2px ' + edge + ') drop-shadow(0 0 1.2px ' + edge + ') drop-shadow(0 0 ' + (6 + 14 * this.pulse + 10 * punch + (this.streak >= 4 ? 12 + 4 * Math.sin(t / 90) : 0)).toFixed(0) + 'px ' + (this.streak >= 4 ? '#FFF3B0' : g.c) + ')';
      if (since < 0.2) impact = 'left:445px;top:299px;width:90px;height:90px;border-radius:50%;background:radial-gradient(closest-side,#FFFFFF,' + g.c + ' 45%,rgba(0,0,0,0) 72%);opacity:' + (1 - since / 0.2).toFixed(2) + ';transform:scale(' + (0.6 + since * 4).toFixed(2) + ')';
      if (since < 0.16) for (i = 0; i < 3; i++) speed.push({ style: 'position:absolute;left:' + px(fxp - 44 + i * 7) + ';top:' + px(CY - 18 + i * 20) + ';width:' + (40 - i * 6) + 'px;height:3px;border-radius:2px;background:linear-gradient(90deg,rgba(255,255,255,0),' + g.c + ');opacity:' + (1 - since / 0.16).toFixed(2) });
      // chips fly off the object on every hit
      if (since < 0.5 && !isBoom) for (i = 0; i < 7; i++) { var ca = 3.1416 + (i - 3) * 0.42 + ((this.n * 7 + i * 3) % 5 - 2) * 0.06, cs = 110 + (this.n * 31 + i * 47) % 110, cz = 4 + (i * 5 + this.n) % 4; chips.push({ style: 'position:absolute;left:' + px(486 + Math.cos(ca) * cs * since) + ';top:' + px(CY + (i - 3) * 6 + Math.sin(ca) * cs * since + 420 * since * since) + ';width:' + cz + 'px;height:' + cz + 'px;border-radius:1px;background:' + (i % 3 ? '#8FA0C8' : '#FFE07A') + ';transform:rotate(' + (since * (300 + i * 90)).toFixed(0) + 'deg);opacity:' + (1 - since / 0.5).toFixed(2) }); }
      var kg = 100 * Math.pow(1.09, g.level), amount = g.id === 'phy' ? (kg >= 1000 ? (kg / 1000).toFixed(1) + ' tons' : Math.round(kg) + ' kg') : (2 + g.level) + ' cm';
      featText = g.id === 'phy' ? 'Your punch breaks ' + f[2] + ' that weighs ' + amount : 'Your black fist breaks ' + f[2] + ' ' + amount + ' thick';
      objLabel = isBoom ? 'BROKEN!' : f[3] + ' · ' + amount.toUpperCase(); leftText = isBoom ? 'a tougher one is coming' : left + (left === 1 ? ' hit' : ' hits') + ' to break it';
    }
    // ---- sight: a cannonball only shows its path once it is inside your sight ring ----
    var isSight = g.scene === 'sight', sightRing = '', sightLabel = '', sightText = '', pathLine = 'display:none', ballStyle = 'display:none', pastBall = 'display:none', youStyle = '';
    if (isSight) {
      var rs = Math.min(172, 70 + g.level * 3), a = (this.n * 137.5 % 360) * Math.PI / 180, a0 = ((this.n - 1) * 137.5 % 360) * Math.PI / 180, dist = (1 - ph) * 180, seen = dist < rs;
      var bx = CX + Math.cos(a) * dist, by = CY + Math.sin(a) * dist, lean = smooth((ph - 0.74) / 0.26), outv = since < 0.45 ? 1 - smooth(since / 0.45) : 0;
      var ox = 26 * (-Math.sin(a) * lean - Math.sin(a0) * outv), oy = 26 * (Math.cos(a) * lean + Math.cos(a0) * outv);
      sightRing = circle(rs) + ';border:2px solid ' + g.c + ';background:radial-gradient(closest-side,rgba(40,200,210,.03),rgba(40,200,210,.16));box-shadow:0 0 ' + (10 + 30 * this.pop).toFixed(0) + 'px ' + g.c;
      sightLabel = 'left:' + (CX - 110) + 'px;top:' + px(CY - rs - 19) + ';width:220px;text-align:center;font-family:Michroma,sans-serif;font-size:8.5px;letter-spacing:2px;color:#7FE9F0'; sightText = 'YOU SEE THIS FAR · ' + (g.level + 2) + ' M';
      ballStyle = 'left:' + px(bx - 11) + ';top:' + px(by - 11) + ';width:22px;height:22px;border-radius:50%;background:' + (seen ? 'radial-gradient(circle at 35% 30%,#FFFFFF,' + g.c + ' 60%)' : 'rgba(150,172,214,.4)') + (seen ? ';box-shadow:0 0 16px ' + g.c : '');
      if (seen) pathLine = 'left:' + CX + 'px;top:' + (CY - 1) + 'px;width:' + px(dist) + ';height:2px;transform-origin:0 50%;transform:rotate(' + (a * 180 / Math.PI).toFixed(1) + 'deg);background:repeating-linear-gradient(90deg,' + g.c + ' 0 8px,rgba(0,0,0,0) 8px 14px);opacity:.85';
      if (since < 0.32 && this.n > 0) pastBall = 'left:' + px(CX - Math.cos(a0) * since * 520 - 11) + ';top:' + px(CY - Math.sin(a0) * since * 520 - 11) + ';width:22px;height:22px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#FFFFFF,' + g.c + ' 60%);opacity:' + (1 - since / 0.32).toFixed(2);
      youStyle = 'left:' + px(CX + ox - 9) + ';top:' + px(CY + oy - 9) + ';width:18px;height:18px;box-sizing:border-box;transform:rotate(45deg);background:#FFE07A;border:2px solid #2A1406;box-shadow:0 0 ' + (10 + 18 * this.pulse).toFixed(0) + 'px #FFE07A';
      featText = g.level >= 30 ? 'You dodge a bullet' : g.level >= 15 ? 'You dodge with your eyes shut' : 'You see a hit coming from ' + (g.level + 2) + ' metres away';
      objLabel = 'CANNONBALL · ' + (60 + g.level * 6) + ' KM/H'; leftText = left + (left === 1 ? ' dodge' : ' dodges') + ' to the next level';
    }
    // ---- king: a crowd that drops in a spreading wave ----
    var isKing = g.scene === 'king', crowd = [], roarStyle = 'display:none', boltStyle = 'display:none', boltD = '', crownStyle = '';
    if (isKing) {
      var down = Math.round(28 * Math.min(1, g.reps / need));
      crowd = this.foes.map(function (e) {
        var isDown = e.pos < down, col = isDown ? '#5E557E' : '#CDB8FF';
        return { style: 'position:absolute;left:' + px(e.x - 9) + ';top:' + px(e.y - 14) + ';width:18px;height:28px;transform-origin:50% 100%;transition:transform .35s cubic-bezier(.3,1.5,.5,1),opacity .35s;transform:rotate(' + (isDown ? 90 * e.side : 0) + 'deg);opacity:' + (isDown ? 0.45 : 1),
          head: 'position:absolute;left:4px;top:0;width:10px;height:10px;border-radius:50%;background:' + col, body: 'position:absolute;left:2px;top:11px;width:14px;height:17px;border-radius:5px 5px 2px 2px;background:' + col };
      });
      if (since < 0.7) roarStyle = circle(46 + since / 0.7 * 150) + ';border:4px solid ' + g.c + ';box-shadow:0 0 30px ' + g.c + ',inset 0 0 30px ' + g.c + ';opacity:' + (1 - since / 0.7).toFixed(2);
      if (since < 0.3) {
        boltStyle = 'opacity:' + (1 - since / 0.3).toFixed(2); var fr = Math.floor(t / 60);
        for (i = 0; i < 4; i++) { var ba = (this.n * 2.4 + i * 1.57), pts = 'M188 188', s; for (s = 1; s <= 6; s++) { var jit = (((fr + i * 7 + s * 13) * 9301 + 49297) % 233280) / 233280 * 22 - 11, rr = 30 + s * 26; pts += ' L' + (188 + Math.cos(ba) * rr - Math.sin(ba) * jit).toFixed(1) + ' ' + (188 + Math.sin(ba) * rr + Math.cos(ba) * jit).toFixed(1); } boltD += pts + ' '; }
      }
      crownStyle = 'left:' + (CX - 34) + 'px;top:' + px(CY - 38 - 5 * smooth(ph)) + ';width:68px;height:68px;transform:scale(' + (1 + 0.14 * this.pulse + 0.08 * ph).toFixed(3) + ');filter:drop-shadow(0 0 ' + (6 + 20 * ph).toFixed(0) + 'px ' + g.c + ')';
      featText = 'Your look alone drops ' + f[2] + ' up to ' + (3 + g.level * 3) + ' metres away';
      objLabel = down + ' OF 28 ARE DOWN'; leftText = left + (left === 1 ? ' roar' : ' roars') + ' until they all drop';
    }
    // ---- a full run of perfect hits: lightning runs round the ring ----
    var stormD = '', stormStyle = 'display:none';
    if (this.streak >= 4) {
      stormStyle = 'opacity:.9;filter:drop-shadow(0 0 6px #FFC440)'; var f2 = Math.floor(t / 70);
      for (i = 0; i < 3; i++) { var sa = t / 600 + i * 2.09, p2 = '', q; for (q = 0; q <= 6; q++) { var j2 = (((f2 + i * 11 + q * 17) * 9301 + 49297) % 233280) / 233280 * 16 - 8, an = sa + q * 0.09; p2 += (q ? ' L' : 'M') + (188 + Math.cos(an) * (188 + j2)).toFixed(1) + ' ' + (188 + Math.sin(an) * (188 + j2)).toFixed(1); } stormD += p2 + ' '; }
    }
    // ---- the numbers this training raises ----
    var up = { hit: g.id === 'phy' ? 1.04 : g.id === 'arm' ? 1.06 : g.id === 'con' ? 1.10 : 0, hp: g.id === 'phy' ? 1.03 : g.id === 'con' ? 1.05 : 0, crit: g.id === 'arm' ? 0.5 : 0, dodge: g.id === 'obs' ? 1 : 0 }, sh = this.shown;
    var row = function (j, label, now, next, act) { return { label: label, now: now, next: act ? '→ ' + next : '', nowStyle: 'transform:scale(' + (1 + 0.28 * self.rowPop[j]).toFixed(3) + ')' + (self.rowPop[j] > 0.3 ? ';color:#FFE07A' : ''), row: 'display:flex;align-items:center;gap:10px;padding:7px 10px;border-radius:12px;background:' + (act ? 'rgba(255,255,255,.07)' : 'transparent') + ';border:1.5px solid ' + (act ? g.c : 'rgba(120,150,200,.18)') + (act ? ';box-shadow:0 0 ' + (22 * self.rowPop[j]).toFixed(0) + 'px ' + g.c : ''), dot: 'width:10px;height:10px;border-radius:50%;flex:none;background:' + (act ? g.c : '#51607F') + (act ? ';box-shadow:0 0 10px ' + g.c : '') }; };
    var stats = [row(0, 'YOUR BASIC HIT', big(sh.hit), big(sh.hit * (up.hit || 1)), !!up.hit), row(1, 'YOUR HEALTH', big(sh.hp), big(sh.hp * (up.hp || 1)), !!up.hp), row(2, 'HITS THAT ARE CRITICAL', big(sh.crit) + '%', big(sh.crit + up.crit) + '%', !!up.crit), row(3, 'ENEMY HITS THAT MISS YOU', big(sh.dodge) + '%', big(sh.dodge + up.dodge) + '%', !!up.dodge)];
    var comets = this.cometList.map(function (c) {
      var u = clamp((t - c.t0) / 560), e = u * u * (3 - 2 * u), ty = 153 + c.j * 58, cx = 360, cy = Math.min(ty, 340) - 130 + c.q * 34;
      var x = (1 - e) * (1 - e) * CX + 2 * (1 - e) * e * cx + e * e * 168, y = (1 - e) * (1 - e) * CY + 2 * (1 - e) * e * cy + e * e * ty, sz = 12 - 5 * e;
      return { style: 'position:absolute;left:' + px(x - sz / 2) + ';top:' + px(y - sz / 2) + ';width:' + px(sz) + ';height:' + px(sz) + ';border-radius:50%;pointer-events:none;background:#FFFFFF;box-shadow:0 0 10px 3px ' + g.c + ',0 0 22px 6px ' + g.c + '88;opacity:' + (u <= 0 ? 0 : 1) };
    });
    var rack = this.list.map(function (r) {
      var act = r.id === self.sel;
      return { pick: self.pick[r.id], d: r.icon === 'fist' ? '' : self.D.icon[r.icon], u: r.icon === 'fist' ? self.D.icon.fist : '', fill: r.open ? r.c : '#51607F', name: r.name, what: r.what, aria: r.name + (r.open ? ', level ' + r.level : ', locked'),
        lv: r.open ? 'LV ' + r.level : 'LOCKED', sub: r.open ? (act ? 'TRAINING NOW' : 'paused') : r.lock,
        style: 'width:100%;height:76px;box-sizing:border-box;display:flex;align-items:center;gap:14px;padding:0 16px;border-radius:14px;background:' + (act ? 'rgba(40,28,6,.92)' : 'rgba(12,22,42,.88)') + ';border:' + (act ? '2.5px solid ' + r.c : '1.5px solid rgba(120,150,200,.3)') + (act ? ';box-shadow:0 0 24px ' + r.c + '55' : '') + (r.open ? '' : ';opacity:.75'),
        nameStyle: 'color:' + (r.open ? '#FFFFFF' : '#8FA3C6'), lvStyle: 'color:' + (r.open ? r.c : '#8FA3C6'), subStyle: 'color:' + (act ? '#FFE07A' : r.open ? '#A8B8D2' : '#FF9A9D') };
    });
    var scale = g.feats.map(function (x) {
      var got = g.level >= x[0], nowOn = x === f;
      return { d: isFist ? '' : self.D.icon[x[1]], u: isFist ? self.D.obj[x[1]].u : '', fill: nowOn ? g.c : got ? '#B98A2E' : 'rgba(150,172,214,.3)', name: x[3], lv: nowOn ? 'NOW' : got ? 'DONE' : 'LV ' + x[0],
        box: 'flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;gap:3px;padding:7px 2px 6px;border-radius:10px;border:1.5px solid ' + (nowOn ? g.c : 'rgba(120,150,200,.16)') + ';background:' + (nowOn ? 'rgba(255,255,255,.06)' : 'transparent'),
        nameStyle: 'color:' + (got ? '#FFE7A0' : '#8FA3C6') + ';white-space:nowrap', lvStyle: 'color:' + (nowOn ? '#FFFFFF' : got ? '#B98A2E' : '#C9D6EC') };
    });
    var goals = [];
    g.feats.forEach(function (x) { if (x[0] > g.level) goals.push({ at: 'LV ' + x[0], text: g.goal + x[2] }); });
    if (g.id === 'phy' && g.level < 25) goals.push({ at: 'LV 25', text: "King's Haki opens" });
    goals.sort(function (p, q) { return parseInt(p.at.slice(3), 10) - parseInt(q.at.slice(3), 10); }); goals = goals.slice(0, 3);
    goals.push({ at: 'ALWAYS', text: 'It keeps training while you are away, at half speed' });
    this.lnShown += (this.lnExtra - this.lnShown) * 0.14;
    var train = 23.7 * Math.exp(this.lnShown), num = function (v) { return v >= 1000 ? Math.round(v).toLocaleString('en-US') : v >= 100 ? v.toFixed(0) : v.toFixed(1); };
    var toasts = this.toastList.map(function (b) { return { text: b.text, style: 'position:absolute;left:' + (b.x - 200) + 'px;top:' + b.y + 'px;width:400px;text-align:center;pointer-events:none;font-family:Luckiest Guy,cursive;font-size:' + b.size + 'px;color:' + b.color + ';-webkit-text-stroke:3px #0A1222;paint-order:stroke fill;animation:floatUp 1.05s ease-out both' }; });
    var sk = this.shakeAmp;
    return {
      move: this.onMove, press: this.onPress, sky: this.sky, tabs: this.tabs, stats: stats, rack: rack, goals: goals, toasts: toasts, comets: comets, ticks: ticks, scale: scale, scaleTitle: g.scale,
      skyShift: 'transform:translate(' + (-this.sx * 12 + Math.sin(t / 23) * sk * 0.5).toFixed(1) + 'px,' + (-this.sy * 8).toFixed(1) + 'px)',
      aura: 'background:radial-gradient(closest-side,' + g.c + '33,' + g.c + '00)',
      shake: 'transform:translate(' + (Math.sin(t / 23) * sk + this.sx * 5).toFixed(1) + 'px,' + (Math.cos(t / 17) * sk * 0.7 + this.sy * 4).toFixed(1) + 'px)',
      ringGlow: 'box-shadow:0 0 ' + (16 + 40 * this.pulse + 30 * this.pop).toFixed(0) + 'px rgba(255,196,64,' + (0.18 + 0.5 * this.pulse).toFixed(2) + '),inset 0 0 50px rgba(255,196,64,.08)',
      approach: approach, aim: aim,
      isFist: isFist, objStyle: objStyle, shards: shards, crackD: crackD, crackNew: crackNew, fistStyle: fistStyle, fistD: this.D.icon.fist, fistFill: g.id === 'arm' ? '#17121F' : '#FFC440', impact: impact, speed: speed, chips: chips,
      isSight: isSight, sightRing: sightRing, sightLabel: sightLabel, sightText: sightText, pathLine: pathLine, ballStyle: ballStyle, pastBall: pastBall, youStyle: youStyle,
      isKing: isKing, crowd: crowd, roarStyle: roarStyle, boltStyle: boltStyle, boltD: boltD, crownStyle: crownStyle, crownD: this.D.icon.crown,
      stormD: stormD, stormStyle: stormStyle,
      headText: g.plain + ' · LEVEL ' + g.level, levelPop: 'transform:scale(' + (1 + 0.3 * this.pop).toFixed(3) + ')', featText: featText, featStyle: 'color:' + g.c,
      objLabel: objLabel, leftText: leftText, verb: g.verb,
      flash: t - this.flashAt < 700 && t > 800,
      awayOn: t < 2600, awayText: 'WHILE YOU WERE AWAY · 6 HITS',
      btnGlow: 'box-shadow:0 6px 0 #4A2C04,0 0 ' + (inWin ? 26 : 0) + 'px ' + (inWin ? 8 : 0) + 'px rgba(255,224,122,.9)',
      streakText: this.worth().toFixed(2), streakNote: this.streak >= 4 ? 'the most it can be' : this.streak > 0 ? 'keep the run going' : 'perfect press: ×2',
      streakStyle: 'color:' + (this.streak > 0 ? '#FFE07A' : '#8FA3C6') + ';-webkit-text-stroke:2px #0A1222;paint-order:stroke fill;display:inline-block;transform:scale(' + (1 + 0.3 * this.pulse).toFixed(3) + ')',
      trainText: num(train), powerText: num(6.2 * 1.69 * train),
      trainChip: 'transform:scale(' + (1 + 0.14 * this.pop).toFixed(3) + ');box-shadow:0 0 ' + (30 * this.pop).toFixed(0) + 'px rgba(255,196,64,.9)'
    };
  }
}
