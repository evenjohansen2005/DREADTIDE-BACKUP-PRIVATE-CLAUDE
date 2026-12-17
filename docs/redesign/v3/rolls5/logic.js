class Component extends DCLogic {
  setup() {
    if (this.ready) return;
    this.ready = true;
    this.A = __ASSETS__;
    var hex = function (h) { var n = parseInt(h.slice(1), 16); return [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
    // rarities, rarest last: word, colour, chance in percent (the game's Pools.RarityRates)
    this.R = [['COMMON', '#AAB2BE', 53.9], ['UNCOMMON', '#50D76E', 25], ['RARE', '#3C96FF', 14], ['EPIC', '#AF5AFF', 5], ['LEGENDARY', '#FFB428', 1.5], ['MYTHICAL', '#FF3C6E', 0.5], ['SECRET', '#FFFFFF', 0.1]];
    this.RF = this.R.map(function (r) { return hex(r[1]); });
    this.ringCols = new Float32Array(21); for (var q = 0; q < 7; q++) this.ringCols.set(this.RF[q], q * 3);
    // one fruit per rarity, with its real stats, moves and passive from the game (docs/game/catalogs/rollables.md)
    this.items = [
      { key: 'bomb', name: 'Bomb Fruit', r: 0, dmg: 12, el: 'bomb', stats: ['+12% DAMAGE'], moves: [['Bomb Fist', 'B', 130, 'No cooldown'], ['Detonate', 'P', 200, 'Burns for 3 turns']] },
      { key: 'flower', name: 'Flower Fruit', r: 1, dmg: 22, el: 'flower', stats: ['+22% DAMAGE', '+6 ANTI-DODGE'], moves: [['Clutch', 'B', 140, 'No cooldown'], ['Seis Fleur', 'S', 155, 'Exposes for 3 turns'], ['Mil Fleur Stomp', 'P', 240, '+35% against Exposed']] },
      { key: 'ice', name: 'Ice Fruit', r: 2, dmg: 36, el: 'ice', stats: ['+36% DAMAGE', '+10% DODGE'], moves: [['Ice Lance', 'S', 190, 'Bleeds for 3 turns'], ['Frozen Field', 'S', 0, 'Bleed and Slow'], ['Glacial Rush', 'P', 270, '+35% against Slowed or Bleeding']] },
      { key: 'flame', name: 'Flame Fruit', r: 3, dmg: 58, el: 'fire', stats: ['+58% DAMAGE', '+10% CRIT'], moves: [['Flame Fist', 'S', 320, 'Burns for 3 turns'], ['Flame Pillar', 'S', 0, 'A burn that lasts 5 turns'], ['Inferno', 'P', 385, 'Burn and Expose at once'], ['Burning Will', 'P', 450, 'Costs 12% of your own HP']] },
      { key: 'darkness', name: 'Darkness Fruit', r: 4, dmg: 92, el: 'dark', stats: ['+92% DAMAGE', '+68% HP'], moves: [['Black Hole', 'D', 0, 'Expose, Break and Weaken'], ['Dark Vortex', 'P', 470, '+40% against Exposed or Broken'], ['Liberation', 'P', 490, 'Bleed, Burn and Poison'], ['Blood Pact', 'S', 0, 'Costs 20% HP: every weakness']] },
      { key: 'lightning', name: 'Lightning Fruit: Awakened', r: 5, dmg: 60, el: 'bolt', stats: ['+60% DAMAGE', '+22 SPEED', '+10% CRIT'], moves: [['200M Volt Strike', 'P', 380, 'Stuns for 1 turn'], ['Divine Thunderstrike', 'S', 390, 'Burn and Stun at once'], ['God\'s Mantra', 'D', 0, 'Focused, +20 dodge']], passive: 'LIGHTNING SPEED: you always act first.' },
      { key: 'sungod', name: 'Sun God Fruit', r: 6, dmg: 156, el: 'sun', stats: ['+156% DAMAGE', '+150% HP'], moves: [['Drums of Freedom', 'D', 0, 'Barrier, Regen and Tempo'], ['Power Shift', 'S', 615, '+20 dodge for 3 turns'], ['Sun God\'s Fist', 'P', 725, 'Stun, Bleed and Expose'], ['Drums of Liberation', 'D', 0, 'No debuff can touch you'], ['Gatling', 'P', 800, 'Five punches of 160%']], passive: 'FREEDOM\'S BODY: heal 3% a turn, survive one killing blow.' }
    ];
    this.items.forEach(function (it, i) { it.i = i; });
    this.ROLE = { B: ['BASIC', '#9FB0CC'], S: ['SETUP', '#3CD2C8'], P: ['PAYOFF', '#FFB428'], D: ['DEFENSE', '#7BF0A4'] };
    this.EL = { bomb: ['#FF9A3A', '#3A1A08'], flower: ['#FF8FC0', '#4A1030'], ice: ['#BFE8FF', '#0A3A6A'], fire: ['#FFB03A', '#5A1202'], dark: ['#B06AFF', '#1A0238'], bolt: ['#FFE45A', '#3A2E02'], sun: ['#FFD27A', '#5A2A6A'] };
    this.ELF = {}; for (var k in this.EL) this.ELF[k] = [hex(this.EL[k][0]), hex(this.EL[k][1])];
    this.GROUPS = [6, 5, 6, 9, 8, 6, 2];
    this.base = 8000;
    this.D = [460, 520, 600, 700, 860, 1100, 1300];
    // the Secret's own time in the dark, in seconds from the moment the climb refuses to stop
    this.H = { hb: [0.55, 0.9, 1.7, 2.0], morph: 1.5, ignite: 3.2, drums: [3.2, 3.55, 3.72, 4.1, 4.4, 4.57, 4.8, 4.92, 5.02, 5.1], end: 5.2 };
    var np = this.props.newPlayer === true;
    this.slots = np ? [-1, -1, -1] : [2, 1, -1];
    this.pass2 = this.props.stash2 === true;
    this.found = {}; if (!np) { this.found[0] = 1; this.found[1] = 1; this.found[2] = 1; }
    this.tokens = np ? 1 : 697; this.rollsDone = np ? 0 : 212;
    this.cnt = np ? [0, 0, 0] : [44, 162, 462]; this.cntShown = this.cnt.slice();      // six rolls from a certain Legendary, so the bar under ROLL is hot from the start
    this.singles = np ? [2] : [-1, -1, -1, -1, -1, -1, -1, 6]; this.batches = np ? [] : [[0, 1, 0, 0, 2, 0, 1, 0, 0, 3]];   // set rolls on this board: -1 is the real odds; the eighth single roll is the Secret; the first roll of ten ends Legendary (by pity) over an Epic
    this.count = 1; this.speedMode = 0; this.weakMax = np ? -1 : 1; this.odds = false; this.sel = 0;
    this.stage = 'idle'; this.lots = []; this.L = 0; this.n = 1; this.res = null; this.clock = 0; this.freezeUntil = 0; this.lastReal = 0;
    this.at = 0; this.beatAt = 0; this.beatDur = 1; this.fastf = 1; this.stepAt = -9999; this.burstAt = -9999; this.swapAt = -9999; this.waveAt = -9999; this.waveK = 0; this.beatN = 0;
    this.shake = 0; this.seed = 20261209; this.armed = null; this.undoS = null; this.tip = null; this.isNew = false; this.away = 0;
    this.el = null; this.moodAt = -9999; this.fxList = []; this.boltList = []; this.boltAt = 0; this.placeTo = 0; this.better = false; this.shoutAt = -9999;
    // sound: the lock of each ring climbs a major scale; each rarity's reveal is the one below it plus a new layer (sound, volume, speed, delay in s)
    this.SC = [0.75, 0.84, 0.94, 1, 1.12, 1.26, 1.335]; this.MUSIC = 0.42; this.cues = []; this.auMove = 0; this.auF = {};
    this.TIER = [[['reveal_low', 0.5, 1, 0]], [['reveal_low', 0.5, 1.12, 0], ['ding', 0.3, 1, 0.05]], [['reveal_rare', 0.5, 1, 0]], [['reveal_epic', 0.7, 1, 0]],
      [['reveal_legend', 0.8, 1, 0], ['glory', 0.4, 1, 0.2]], [['reveal_mythic', 0.9, 1, 0], ['horn', 0.4, 1, 0.9]],
      [['hit', 0.9, 1, 0], ['fanfare', 0.85, 1, 0.12], ['luck_on', 0.45, 1, 2.6]]];
    this.auto = false; this.autoN = 0; this.autoAt = 0; this.orbA = 0; this.orbR = 2; this.soloAt = -1; this.pityAt = -9999; this.histAt = -9999; this.musicBackAt = -1; this.hist = np ? [] : [0, 0, 1, 0, 2, 0, 0, 1, 0, 3, 0, 1];
    this.srvUntil = -1; this.srvBuyers = 0; this.srvAt = -9999; this.gp = []; this.next = 0; this.rotY = 0.4; this.rotV = 0.5; this.rotX = 0.10; this.dragging = false;
    var self = this;
    this.tabs = ['HOME', 'FIGHT', 'JOBS', 'REROLLS', 'TRAIN', 'MORE'].map(function (label, n) { return { label: label, isHome: n === 0, isFight: n === 1, isJobs: n === 2, isRolls: n === 3, isTrain: n === 4, isMore: n === 5, text: 'font-family:Michroma,sans-serif;font-size:9.5px;letter-spacing:2px;color:' + (n === 3 ? '#FFC440' : '#A8B8D2') }; });
    this.onRoll = function (e) { self.grab(e); self.start(); };
    this.onSkip = function () { if (self.stage === 'drop' || self.stage === 'climb') self.fastf = 0.12; };
    this.onTap = [0, 1, 2].map(function (k) { return function (e) { self.grab(e); self.tapCase(k); }; });
    this.onStashTo = [1, 2].map(function (k) { return function () { self.auInit(); self.choose(k); }; });
    var ui = function () { self.auInit(); self.snd('ui_tap', 0.35); };
    this.onN = [1, 3, 5, 10].map(function (n) { return function () { ui(); self.count = n; self.forceUpdate(); }; });
    this.onSpeed = function () { ui(); self.speedMode = (self.speedMode + 1) % 3; self.forceUpdate(); };
    this.onWeak = function () { ui(); self.weakMax = self.weakMax >= 2 ? -1 : self.weakMax + 1; self.forceUpdate(); };
    this.onPower = function () { ui(); self.odds = false; self.forceUpdate(); }; this.onOdds = function () { ui(); self.odds = true; self.forceUpdate(); };
    this.onUseSel = function () { self.useSel(); }; this.onDropSel = function () { self.dropSel(); };
    this.onGo = function () { self.letGo(); }; this.onUndo = function () { self.undo(); };
    this.onLuck = function (e) { self.grab(e); self.srvUntil = Math.max(self.srvUntil, self.clock) + 900000; self.srvBuyers++; self.srvAt = self.clock; self.snd('coins', 0.5); self.snd('luck_on', 0.5, 1, 0.12); self.say('+15 minutes of double luck for everyone on this server.'); };
    this.onAuto = function (e) { self.grab(e); self.snd('ui_tap', 0.35); self.auto = !self.auto; self.autoN = 0; self.autoAt = self.clock; self.forceUpdate(); };
    this.onBuy = [5, 25].map(function (n) { return function (e) { self.grab(e); self.tokens += n; self.snd('coins', 0.5); self.snd('ding', 0.3, 1.2, 0.1); self.say('+' + n + ' Fruit rolls.'); }; });
    this.setMood(this.slots[0] >= 0 ? this.items[this.slots[0]].el : null);
  }
  rand() { this.seed = (this.seed * 16807) % 2147483647; return this.seed / 2147483647; }
  grab(e) {   // find the 3D canvas once, start the engine, let the player grab the fruit
    if (e) this.auInit();
    if (this.cv && this.cv.isConnected) return;
    var root = e && e.target && e.target.getRootNode ? e.target.getRootNode() : null, cv = null, self = this;
    if (root && root.querySelector) cv = root.querySelector('#gx');
    if (!cv && typeof document !== 'undefined') cv = document.getElementById('gx') || document.querySelector('#gx');
    if (!cv || !cv.getContext) return;
    this.cv = cv; if (this.props.lite === true) { this.glLite = true; cv.width = 960; cv.height = 540; }
    this.glOk = this.glInit(cv); if (cv.addEventListener && !cv.__safe) { cv.__safe = 1; var me = this; cv.addEventListener('webglcontextlost', function (ev) { ev.preventDefault(); me.glOk = false; cv.style.visibility = 'hidden'; }); cv.addEventListener('webglcontextrestored', function () { try { me.glOk = me.glInit(cv); } catch (x) { me.glOk = false; } cv.style.visibility = me.glOk ? '' : 'hidden'; }); } if (!this.glOk && cv.style) cv.style.visibility = 'hidden';
    if (cv.addEventListener) {
      cv.addEventListener('pointerdown', function (ev) { self.dragging = true; self.lastX = ev.clientX; self.lastY = ev.clientY; try { cv.setPointerCapture(ev.pointerId); } catch (x) {} });
      cv.addEventListener('pointermove', function (ev) { if (!self.dragging) return; var dx = ev.clientX - self.lastX, dy = ev.clientY - self.lastY; self.lastX = ev.clientX; self.lastY = ev.clientY; self.rotY += dx * 0.012; self.rotV = dx * 0.7; self.rotX = Math.max(-0.5, Math.min(0.6, self.rotX + dy * 0.006)); });
      var up = function () { self.dragging = false; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    }
  }
  /*__ENGINE__*/
  /*__AUDIO__*/
  hitOf(it) { var top = 100; it.moves.forEach(function (m) { if (m[2] > top) top = m[2]; }); return this.base * (1 + it.dmg / 100) * top / 100; }
  fmt(v) { return v >= 1000 ? (v / 1000).toFixed(1) + 'K' : String(Math.round(v)); }
  srvOn() { return this.srvUntil > this.clock; }
  script(n) { var v = n === 1 && this.singles.length ? this.singles.shift() : -1; return v >= 0 ? v : this.draw(); }      // a set roll on this board, or the real odds
  popDur() { return this.auto ? 0.52 : this.n > 1 ? 1.5 : 0.9; }                                                           // how long a weak result stays before it is gone, in seconds
  orbP(l) { var a = l.a0 + this.orbA, R = this.orbR; return [Math.cos(a) * R, 0.02 - Math.sin(a) * R * 0.27 + 0.05 * Math.sin(a * 2 + l.a0), Math.sin(a) * R * 0.6]; }      // where one of a roll of several circles the dial
  luck() { var n = this.rollsDone; return n >= 200 ? 3 : n >= 130 ? 2.5 : n >= 80 ? 2 : n >= 40 ? 1.5 : 1; }    // your own luck: the game's table
  rates(srv) {   // the game's own rule: Rare to Legendary x luck, Uncommon half of the bonus, Mythical a quarter, the rest renormalised
    var m = this.luck(), a = this.R.map(function (r) { return r[2]; });
    if (m > 1) { a[2] *= m; a[3] *= m; a[4] *= m; a[1] *= 1 + (m - 1) * 0.5; a[5] *= 1 + (m - 1) * 0.25; }
    a[0] = Math.max(1, 100 - (a[1] + a[2] + a[3] + a[4] + a[5] + a[6]));
    var tot = a.reduce(function (x, y) { return x + y; }, 0); a = a.map(function (x) { return x / tot * 100; });
    // SERVER luck (new, not in the game): doubles the chance of Legendary, Mythical and Secret, taken from Common and Uncommon.
    // The game's own formula above makes a Secret RARER the more luck you have, which no one would pay for.
    if (srv === undefined ? this.srvOn() : srv) { var add = a[4] + a[5] + a[6], low = a[0] + a[1]; a[4] *= 2; a[5] *= 2; a[6] *= 2; a[0] -= add * a[0] / low; a[1] -= add * a[1] / low; }
    return a;
  }
  draw() { var x = this.rand() * 100, acc = 0, a = this.rates(); for (var i = 0; i < 7; i++) { acc += a[i]; if (x < acc) return i; } return 0; }
  count1(r) {
    if (this.cnt[2] + 1 >= 500) r = 6; else if (this.cnt[1] + 1 >= 200) r = Math.max(r, 5); else if (this.cnt[0] + 1 >= 50) r = Math.max(r, 4);
    this.cnt = [r >= 4 ? 0 : this.cnt[0] + 1, r >= 5 ? 0 : this.cnt[1] + 1, r >= 6 ? 0 : this.cnt[2] + 1]; this.rollsDone++;
    return r;
  }
  setMood(el) {
    if (el === this.el) return;
    this.el = el; this.moodAt = this.clock; this.boltList = [];
    var P = { flower: ['fxfall', 16, ['#FF8FC0', '#FFD0E4', '#FF5FA0'], 10, 1], ice: ['fxfall', 26, ['#FFFFFF', '#CFEAFF'], 4, 0], fire: ['fxrise', 26, ['#FFD25A', '#FF7A1E', '#FFF1B0'], 4, 0], dark: ['fxin', 24, ['#B06AFF', '#6A2ACF', '#E0B8FF'], 4, 0] }[el];
    var out = [];
    if (P) for (var i = 0; i < P[1]; i++) {
      var col = P[2][i % P[2].length], sz = P[3] * (0.6 + this.rand() * 0.9), dur = (P[0] === 'fxin' ? 2.2 : 5) + this.rand() * 4, off = this.rand() * dur, wrap, o = (0.35 + this.rand() * 0.55).toFixed(2);
      if (P[0] === 'fxin') { var a = this.rand() * 6.283, rr = 260 + this.rand() * 170; wrap = 'left:640px;top:310px;--x:' + (rr * Math.cos(a)).toFixed(0) + 'px;--y:' + (rr * 0.62 * Math.sin(a)).toFixed(0) + 'px;--o:' + o + ';animation:fxin ' + dur.toFixed(2) + 's ease-in -' + off.toFixed(2) + 's infinite'; }
      else wrap = 'left:' + (300 + this.rand() * 680).toFixed(0) + 'px;top:' + (P[0] === 'fxrise' ? 600 : -20) + 'px;--x:' + ((this.rand() - 0.5) * 160).toFixed(0) + 'px;--r:' + ((this.rand() - 0.5) * 720).toFixed(0) + 'deg;--o:' + o + ';animation:' + P[0] + ' ' + dur.toFixed(2) + 's linear -' + off.toFixed(2) + 's infinite';
      out.push({ wrap: wrap, dot: 'width:' + (P[4] ? sz * 1.5 : sz).toFixed(1) + 'px;height:' + sz.toFixed(1) + 'px;border-radius:' + (P[4] ? '80% 10% 80% 10%' : '50%') + ';background:' + col + ';box-shadow:0 0 ' + (sz * 2).toFixed(0) + 'px ' + col });
    }
    this.fxList = out;
  }
  spark(n, fn) { for (var i = 0; i < n && this.gp.length < 2500; i++) this.gp.push(fn(i)); }
  start() {
    if (this.stage !== 'idle' && this.stage !== 'pop') return;
    if (this.tokens < 1) { this.auto = false; return; }
    var n = Math.min(this.count, this.tokens), forced = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary', 'Mythical', 'Secret'].indexOf(this.props.nextRoll), res = [], batch = n > 1 && this.batches.length ? this.batches.shift() : null;
    this.tokens -= n; this.n = n;
    for (var i = 0; i < n; i++) { var r = batch && i < batch.length ? batch[i] : this.script(n); if (forced >= 0 && i === n - 1) r = forced; res.push(this.count1(r)); }
    var best = 0; res.forEach(function (r, i) { if (r > res[best]) best = i; });
    var j = 0; this.lots = res.map(function (r, i) { return { r: r, main: i === best, open: false, openAt: 0, j: i === best ? -1 : j++, a0: i / n * 6.2832 }; });
    this.res = this.items[res[best]]; this.L = 0; this.stage = 'drop'; this.at = this.clock; this.fastf = Math.min([1, 0.5, 0.12][this.speedMode], this.auto ? 0.5 : 1); this.soloAt = -1; this.orbR = 1.55 + 0.05 * n; if (this.auto) this.autoN += n;
    this.armed = null; this.undoS = null; this.tip = null; this.sel = 0; this.beatN = 0; this.gp = []; this.rotV = 3;
    this.auMove = 0; this.auF = {}; this.snd('roll_start', 0.55); this.loop('hum', 0.10, 0.8, 0.3);
  }
  beat() {
    var c = this.clock, L = this.L, mainR = this.res.r, self = this, r = function () { return self.rand(); };
    if (mainR > L) {
      var opened = 0, cc = this.RF[L]; this.lots.forEach(function (l) { if (!l.open && l.r === L) { l.open = true; l.openAt = c; opened++; var P = self.orbP(l);      // one of a roll of several stops here: it bursts where it was circling
        self.spark(22, function () { var a = r() * 6.283, e = Math.acos(2 * r() - 1), v = 1 + r() * 2.5; return { x: P[0], y: P[1], z: P[2], vx: Math.sin(e) * Math.cos(a) * v, vy: Math.cos(e) * v + 0.6, vz: Math.sin(e) * Math.sin(a) * v, k: 0, dr: 0.10, g: -2.2, s: 0.04 + r() * 0.06, c: cc, a: 1, l: 0, m: 0.35 + r() * 0.35 }; }); } });
      if (opened) this.snd('reveal_low', 0.3, 0.9 + 0.1 * L, 0.02);
      this.L = L + 1; this.stepAt = c; this.shake = 3 + 1.5 * this.L; this.waveAt = c; this.waveK = 0.22 + 0.06 * this.L; this.rotV += 2.5 + this.L;
      this.freezeUntil = performance.now() + (40 + 14 * this.L) * (this.fastf < 0.5 ? 0 : 1);
      var col = this.RF[this.L]; this.spark(60 + 22 * this.L, function () { var a = r() * 6.283, e = (r() - 0.5) * 1.6, d = 2.6 + r() * 1.4; return { x: Math.cos(a) * d, y: 0.2 + e, z: Math.sin(a) * d, k: 1, s: 0.05 + r() * 0.07, c: col, a: 1, l: 0, m: 0.5 + r() * 0.3 }; });
      this.beatAt = c; this.beatDur = this.D[this.L] * this.fastf;
      this.snd('ring_lock', 0.35 + 0.04 * this.L, this.SC[this.L]); this.loop('hum', 0.10 + 0.05 * this.L, 0.8 + 0.12 * this.L);
      if (this.n > 1 && this.soloAt < 0 && this.lots.filter(function (l) { return !l.open; }).length <= 1) this.soloAt = c;      // the last one standing moves to the middle
    } else {
      this.lots.forEach(function (l) { if (!l.open) { l.open = true; l.openAt = c; } }); if (this.soloAt < 0) this.soloAt = c - 450;
      if (mainR >= 5 && this.speedMode < 2) { this.stage = 'hush'; this.at = c; this.hushDur = mainR === 6 ? this.H.end * 1000 : 1500; this.beatN = 0; this.setMood(null);
        this.loop('hum', 0, 1, 0.08); this.loop('music', 0, 1, 0.25); this.musicBackAt = -1; this.snd('cut', mainR === 6 ? 0.6 : 0.4, mainR === 6 ? 1 : 1.2); }      // everything stops: the silence is what makes the hit
      else this.burst();
    }
  }
  burst() {
    var c = this.clock, rr = this.res.r, self = this, r = function () { return self.rand(); };
    this.stage = 'burst'; this.at = c; this.burstAt = c; this.shake = 8 + 3 * rr; this.waveAt = c; this.waveK = 0.4 + 0.1 * rr; this.rotV = rr === 6 ? 22 : 8;
    this.isNew = !this.found[this.res.i]; this.lots.forEach(function (l) { self.found[l.r] = 1; });
    this.setMood(this.res.el); this.resP = this.rates()[rr];      // the odds it was rolled at
    this.loop('hum', 0, 1, 0.06); this.TIER[rr].forEach(function (q) { self.snd(q[0], q[1], q[2], q[3]); });
    this.snd('el_' + this.res.el, 0.4, 1, 0.14);                  // the fruit's own element, on top of its rarity
    if (rr >= 5) this.musicBackAt = c + (rr === 6 ? 9500 : 2500);      // the music stays out while the fanfare plays
    this.lots.forEach(function (l) { self.hist.push(l.r); }); this.hist = this.hist.slice(-12); this.histAt = c; this.cntShown = this.cnt.slice(); this.pityAt = c;      // only now may the strip and the bar show what was rolled
    var cols = rr === 6 ? [[1, 1, 1], [1, 0.91, 0.63], [1, 0.77, 0.25], [1, 0.96, 0.85]] : [this.RF[rr], [1, 1, 1], this.RF[rr]];
    this.spark(160 + 220 * rr, function (i) { var a = r() * 6.283, e = Math.acos(2 * r() - 1), v = 2 + r() * r() * (6 + 1.7 * rr); return { x: 0, y: 0.25, z: 0, vx: Math.sin(e) * Math.cos(a) * v, vy: Math.cos(e) * v * 0.8 + 1, vz: Math.sin(e) * Math.sin(a) * v, k: 0, dr: 0.12, g: -1.6, s: 0.05 + r() * 0.10, c: cols[i % cols.length], a: 1, l: 0, m: 0.6 + r() * (0.8 + 0.15 * rr) }; });
    if (rr >= 5) this.shoutAt = c + 900;
    if (rr === 6) { this.srvUntil = Math.max(this.srvUntil, c) + 300000; this.srvAt = c + 2600; }      // a Secret gives the whole server five minutes of double luck
  }
  live() { return this.stage === 'show' && (this.clock - this.at) / 1000 > (this.res.r >= 5 ? 2.2 : 0.55) + this.res.moves.length * 0.2 + 0.35; }
  arm(key) { var c = this.clock; if (this.armed && this.armed.k === key && c < this.armed.until) { this.armed = null; return true; } this.armed = { k: key, until: c + 3500 }; this.snd('ui_tap', 0.5, 0.6); this.snd('ui_tap', 0.5, 0.6, 0.11); this.forceUpdate(); return false; }
  choose(k) {
    if (!this.live()) return;
    if (k === 2 && !this.pass2) { this.pass2 = true; this.snd('unlock', 0.7); this.snd('coins', 0.5, 1, 0.3); this.say('Stash 2 unlocked. In the game this is the Extra Stash Slot pass.'); return; }
    var cur = this.slots[k];
    if (cur >= 0 && this.items[cur].r >= 2 && !this.arm('p' + k)) return;
    this.slots[k] = this.res.i; this.placeTo = k; this.stage = 'place'; this.at = this.clock; this.armed = null;
    if (k === 0) { this.snd('eat', 0.85); this.snd('power', 0.55, 1, 0.3); } else { this.snd('letgo', 0.4, 1.3); this.snd('stash', 0.75, 1, 0.45); }      // you eat it, or the chest shuts as it lands
    this.undoS = cur >= 0 ? { kind: 'replace', slot: k, was: cur, item: this.res.i, until: this.clock + 8000 } : null;
  }
  letGo() {
    if (!this.live()) return;
    if (this.res.r >= 2 && !this.arm('go')) return;
    this.stage = 'gone'; this.at = this.clock; this.armed = null; this.undoS = { kind: 'gone', item: this.res.i, until: this.clock + 8000 }; this.snd('letgo', 0.6);
  }
  undo() {
    var u = this.undoS; if (!u || this.clock > u.until || (this.stage !== 'idle' && this.stage !== 'pop')) return;
    if (u.kind === 'drop') { this.slots[u.slot] = u.item; this.sel = u.slot; this.setMood(this.items[u.item].el); }
    else { if (u.kind === 'replace') this.slots[u.slot] = u.was; this.res = this.items[u.item]; this.stage = 'show'; this.at = this.clock - 9000; this.n = 1; this.lots = []; this.setMood(this.res.el); }
    this.undoS = null; this.auMove = 99; this.auF = { n: 1, d: 1 }; this.snd('letgo', 0.5, 1.5);
  }
  say(text) { this.tip = { text: text, until: this.clock + 3400 }; this.forceUpdate(); }
  tapCase(k) {
    if (this.stage === 'show') { this.choose(k); return; }
    if (this.stage !== 'idle') return;
    if (k === 2 && !this.pass2) { this.pass2 = true; this.snd('unlock', 0.7); this.snd('coins', 0.5, 1, 0.3); this.say('Stash 2 unlocked. In the game this is the Extra Stash Slot pass.'); return; }
    if (this.slots[k] < 0) { this.say(k === 0 ? 'You hold no fruit yet. Roll one.' : 'Empty. A fruit you roll can go here.'); return; }
    this.sel = k; this.armed = null; this.setMood(this.items[this.slots[k]].el); this.swapAt = this.clock; this.snd('ui_tap', 0.4); this.snd('el_' + this.el, 0.22, 1, 0.05);
  }
  useSel() { if (this.stage !== 'idle' || this.sel === 0 || this.slots[this.sel] < 0) return; var a = this.slots[0]; this.slots[0] = this.slots[this.sel]; this.slots[this.sel] = a; this.sel = 0; this.swapAt = this.clock; this.armed = null; this.snd('eat', 0.8); this.snd('power', 0.5, 1, 0.3); }
  dropSel() {
    if (this.stage !== 'idle' || this.sel === 0 || this.slots[this.sel] < 0) return;
    var it = this.items[this.slots[this.sel]]; if (it.r >= 2 && !this.arm('d' + this.sel)) return;
    this.undoS = { kind: 'drop', slot: this.sel, item: it.i, until: this.clock + 8000 }; this.slots[this.sel] = -1; this.sel = 0; this.armed = null; this.snd('letgo', 0.6); this.setMood(this.slots[0] >= 0 ? this.items[this.slots[0]].el : null);
  }
  toIdle() { this.stage = 'idle'; this.lots = []; this.sel = 0; this.armed = null; this.setMood(this.slots[0] >= 0 ? this.items[this.slots[0]].el : null); }
  componentDidMount() {
    this.setup();
    var self = this, A = this.A; this.lastReal = performance.now();
    if (typeof Image !== 'undefined') [A.fruits, A.icons, A.fx_fire, A.fx_dark, A.fx_mist].forEach(function (u) { var im = new Image(); im.src = u; (self.pre = self.pre || []).push(im); });
    this.iv = setInterval(function () { self.tick(); }, 16); this.auInit();
  }
  componentWillUnmount() { clearInterval(this.iv); if (this.au) { try { this.au.close(); } catch (e) {} this.au = null; } }
  tick() {
    var real = performance.now(), dtm = Math.min(60, real - this.lastReal), dt = dtm / 1000; this.lastReal = real;
    var sc = real < this.freezeUntil ? 0 : 1; this.clock += dtm * sc; this.grab(null);
    var c = this.clock, st = this.stage, self = this, r = function () { return self.rand(); }, H = this.H;
    if (this.glOk && !this.glLite) { this.pfN = (this.pfN || 0) + 1; this.pfT = (this.pfT || 0) + dtm; if (this.pfN === 90 && this.pfT / 90 > 36) { this.glLite = true; this.cv.width = 960; this.cv.height = 540; this.glErr = null; this.glOk = this.glInit(this.cv); } }   // a slow machine gets a lighter picture
    this.shake *= Math.pow(0.03, dt);
    if (st === 'drop' || st === 'climb') { this.orbA += dt * (0.9 + 0.4 * this.L); var lf0 = 0; this.lots.forEach(function (l) { if (!l.open) lf0++; }); this.orbR += (1.55 + 0.05 * lf0 - this.orbR) * Math.min(1, dt * 6); }
    if (this.auto && st === 'idle' && c >= this.autoAt) { if (this.tokens >= 1) this.start(); else this.auto = false; }      // auto roll: straight into the next one
    if (this.musicBackAt >= 0 && c >= this.musicBackAt) { this.musicBackAt = -1; this.loop('music', this.MUSIC, 1, 3); }
    if (st === 'drop' && c >= this.at + 420 * this.fastf) { this.stage = 'climb'; this.beatAt = c; this.beatDur = this.D[0] * this.fastf; this.snd('ring_lock', 0.3, this.SC[0]); }
    else if (st === 'climb' && c >= this.beatAt + this.beatDur) this.beat();
    else if (st === 'hush') {
      var hs = (c - this.at) / 1000, marks = this.res.r === 6 ? H.hb.concat(H.drums) : [0.3, 0.75, 1.2];
      if (this.res.r === 6) { if (!this.auF.m && hs >= H.morph) { this.auF.m = 1; this.snd('morph', 0.55); } if (!this.auF.i && hs >= H.ignite) { this.auF.i = 1; this.snd('ignite', 0.65); } }
      if (this.beatN < marks.length && hs >= marks[this.beatN]) { var bi = this.beatN, dj = bi - H.hb.length;
        if (this.res.r !== 6) this.snd('heartbeat', 0.55 + 0.1 * bi, 1); else if (dj < 0) this.snd('heartbeat', bi % 2 ? 0.55 : 0.75, bi % 2 ? 0.94 : 1); else this.snd('drum', 0.4 + 0.045 * dj, 1);
        this.beatN++; this.stepAt = c; this.shake = this.res.r === 6 && hs > H.ignite ? 3 + this.beatN * 0.5 : 2.5; if (hs > H.ignite || this.res.r === 5) { this.waveAt = c; this.waveK = 0.18; } }
      if (c - this.at >= this.hushDur) this.burst();
    }
    else if (st === 'burst' && c >= this.at + 520) {
      var cur = this.slots[0] >= 0 ? this.items[this.slots[0]] : null;
      this.better = !cur || this.hitOf(this.res) > this.hitOf(cur);
      if (!this.better && (this.res.r <= this.weakMax || (this.auto && !this.isNew))) { this.stage = 'pop'; this.at = c; this.undoS = { kind: 'gone', item: this.res.i, until: c + 8000 }; if (!this.auto) this.snd('letgo', 0.3, 1.2, 0.5); } else { this.stage = 'show'; this.at = c; this.auMove = 0; this.auF = {}; this.auto = false; }
    }
    else if (st === 'pop' && c >= this.at + this.popDur() * 1000) { this.toIdle(); this.autoAt = c + 160; }
    else if ((st === 'place' && c >= this.at + 620) || (st === 'gone' && c >= this.at + 560)) this.toIdle();
    if (this.stage === 'show') {                                   // the name lands, the moves tick in one by one, the number climbs
      var se = (c - this.at) / 1000, ld = this.res.r >= 5 ? 1.7 : 0, nmv = this.res.moves.length;
      if (!this.auF.n && ld && se >= ld) { this.auF.n = 1; this.snd('slam', 0.7); }
      while (this.auMove < nmv && se >= ld + 0.5 + this.auMove * 0.2) { this.snd('ui_tap', 0.15, 1 + 0.05 * this.auMove); this.auMove++; }
      if (!this.auF.d && se >= ld + 1.0 + nmv * 0.2) { this.auF.d = 1; if (this.better) this.snd('power', 0.45); }
    }
    if (this.armed && c > this.armed.until) this.armed = null;
    if (this.tip && c > this.tip.until) this.tip = null;
    // the page steps back for a great one and comes forward again
    var big = this.res && this.res.r >= 5, want = big && (st === 'hush' || st === 'burst' || (st === 'show' && (c - this.at) < 1500)) ? 1 : 0;
    this.away += (want - this.away) * Math.min(1, dt * (want ? 5 : 3.2));
    // sparks: pulled in while it climbs, drifting up in the light of a held Sun God
    var sun = (st === 'idle' && this.slots[this.sel] === 6) || ((st === 'burst' || st === 'show' || st === 'place') && this.res && this.res.r === 6);
    this.next -= dt; if (this.next <= 0) { this.next = sun ? 0.014 : 0.07; var a = r() * 6.283, d = 1.3 + r() * 3.6; if (st !== 'hush') this.spark(1, function () { return { x: Math.cos(a) * d, y: -1.2 + r() * 0.4, z: Math.sin(a) * d * 0.8, vx: (r() - 0.5) * 0.1, vy: 0.25 + r() * 0.6, vz: (r() - 0.5) * 0.1, k: 0, dr: 1, g: 0, s: 0.025 + r() * 0.045, c: sun ? [1, 0.9, 0.6] : [0.5, 0.62, 0.9], a: sun ? 0.9 : 0.45, l: 0, m: 2.5 + r() * 2.5 }; }); }
    var out = [];
    for (var i = 0; i < this.gp.length; i++) { var p = this.gp[i]; p.l += dt; if (p.l >= p.m) continue;
      if (p.k === 1) { var f = p.l / p.m, e2 = 1 - f * f; p.x *= Math.pow(e2, dt * 9); p.z *= Math.pow(e2, dt * 9); p.y += (0.25 - p.y) * dt * 6 * f; }
      else { var dd = Math.pow(p.dr, dt); p.vx *= dd; p.vy = p.vy * dd + p.g * dt; p.vz *= dd; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; }
      out.push(p); }
    this.gp = out;
    if (!this.dragging) { this.rotY += this.rotV * dt; var busy = st === 'drop' || st === 'climb', base = busy ? 1.4 + this.L * 1.1 : 0.45; this.rotV += (base - this.rotV) * Math.min(1, dt * 2.2); }
    // lightning for the Lightning fruit
    if (c >= this.boltAt) {
      var on = this.el === 'bolt' || (st === 'hush' && this.res && this.res.r === 5), list = [];
      if (on && this.rand() < (st === 'idle' ? 0.5 : 0.9)) { var nb = st === 'idle' ? 1 : 3, red = st === 'hush';
        for (var b = 0; b < nb; b++) { var a0 = this.rand() * 6.283, x = 640 + 70 * Math.cos(a0), y = 300 + 60 * Math.sin(a0), len = 150 + this.rand() * 190;
          for (var s = 0; s < 6; s++) { var a2 = a0 + (this.rand() - 0.5) * 1.5, l = len / 6 * (0.7 + this.rand() * 0.6); list.push({ style: 'left:' + x.toFixed(0) + 'px;top:' + y.toFixed(0) + 'px;width:' + l.toFixed(0) + 'px;height:' + (3.4 - s * 0.35).toFixed(1) + 'px;transform:rotate(' + (a2 * 57.3).toFixed(0) + 'deg);background:' + (red ? '#FFD0D8' : '#FFFFFF') + ';box-shadow:0 0 10px ' + (red ? '#FF2A55' : '#FFE45A') + ',0 0 22px ' + (red ? '#FF2A55' : '#6FB8FF') }); x += l * Math.cos(a2); y += l * Math.sin(a2); } } }
      this.boltList = list; this.boltAt = c + (list.length ? 90 : 160 + this.rand() * (st === 'idle' ? 700 : 200));
    }
    if (this.au) this.auMeter();
    if (this.glOk) { try { this.glFrame(this.state3d()); } catch (e) { this.glErr = String(e); this.glOk = false; } }
    this.setState({ t: c });
  }
  // everything the 3D picture needs for this instant
  state3d() {
    var c = this.clock, t = c / 1000, st = this.stage, es = (c - this.at) / 1000, res = this.res, H = this.H, RF = this.RF;
    var cl = function (x) { return Math.max(0, Math.min(1, x)); }, ez = function (x) { x = cl(x); return x * x * (3 - 2 * x); };
    var pulse = Math.max(0, 1 - (c - this.stepAt) / 300), wv = (c - this.waveAt) / 900, busy = st === 'drop' || st === 'climb' || st === 'hush';
    var showing = st === 'idle' ? (this.slots[this.sel] >= 0 ? this.items[this.slots[this.sel]] : null) : busy ? null : res, elf = this.ELF[this.el] || [[0.3, 0.45, 1.0], [0.1, 0.14, 0.4]];
    var S = { t: t, fruit: 0, rotY: this.rotY, rotX: this.rotX, scale: 1, lift: 0.12 * Math.sin(t * 1.5), dist: 11.5, fov: 0.50, shiftY: 0.235 * (1 - this.away) + 0.06 * this.away, shake: [(Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake],
      morph: 0, take: 0, vein: [1, 1, 1], rim: [0.35, 0.5, 1.0], hot: 0, sil: 0, glow: 1, cloud: 0, sun: 0, dark: 0, energy: 0.30, colA: elf[0], colB: elf[1],
      lit: showing ? showing.r : -1, pulse: pulse, allGold: 0, ringFade: 1, ringCols: this.ringCols, wave: wv > 0 && wv < 1 ? ez(wv) * 1.3 : 9, waveA: wv > 0 && wv < 1 ? (1 - wv) * this.waveK : 0, ab: 0.15 * pulse, flash: 0, bloom: 0.45, shaft: 0, impact: 0, bars: 0, vig: 0.7 };
    var sunLook = function (hi) {                                 // the Sun God, revealed: hi = seconds since the hit
      S.fruit = 1; S.morph = 1; S.take = 1.3; S.cloud = 1; S.impact = hi < 0.05 ? 0 : hi < 0.11 ? 1 : hi < 0.17 ? 2 : 0; S.flash = hi < 0.05 ? 1 : hi < 0.17 ? 0 : Math.pow(cl(1 - (hi - 0.17) / 0.8), 2) * 0.9;
      S.sun = 0.85 + 0.6 * Math.pow(cl(1 - hi / 1.2), 2) + 0.08 * pulse; S.rim = [1.0, 0.70, 0.30]; S.hot = 0.35; S.glow = 0.9 + 0.3 * Math.sin(t * 3); S.vein = [1.0, 0.70, 0.18]; S.colA = [0.9, 0.5, 0.25]; S.colB = [0.30, 0.12, 0.45]; S.energy = 0.35; S.allGold = 1; S.lit = 6;
      S.scale = 1 + 0.55 * Math.pow(cl(1 - hi / 0.6), 3); S.dist = 7.0 + 4.5 * ez(hi / 1.4); S.bloom = 0.5 + 0.9 * Math.pow(cl(1 - hi / 1.5), 2); S.shaft = 0.40 + 0.8 * Math.pow(cl(1 - hi / 2.5), 2); S.ab = 1.6 * Math.pow(cl(1 - hi / 0.7), 2); S.vig = 0.6; };
    if (st === 'idle' || st === 'pop' || st === 'place' || st === 'gone') { if (showing && showing.key === 'sungod' && st !== 'pop') sunLook(9); else if (showing) { S.energy = 0.35 + 0.05 * showing.r; } return S; }
    if (st === 'drop' || st === 'climb') {                        // a plain fruit, and the power taking it one rarity at a time
      var L = this.L, tier = RF[Math.min(6, L)], dp = st === 'drop' ? ez(es / (0.42 * this.fastf)) : 1;
      S.fruit = 1; S.lift += 4.5 * (1 - dp) * (1 - dp); S.lit = st === 'drop' ? -1 : L; S.vein = tier; S.rim = tier; S.colA = tier; S.colB = [tier[0] * 0.4, tier[1] * 0.4, tier[2] * 0.4];
      S.take = st === 'drop' ? 0 : cl((L + ez((c - this.beatAt) / Math.max(1, this.beatDur) * 1.6)) / 7) * 1.3 + 0.001; S.energy = 0.3 + 0.12 * L + 0.3 * pulse; S.hot = 0.06 * L + 0.6 * pulse; S.scale = 1 + 0.06 * pulse; S.glow = 1 + pulse; S.bloom = 0.55 + 0.35 * pulse; S.ab = 0.25 * pulse;
      if (this.n > 1) {                                           // a roll of several: they all circle the dial, small; the ones that stop pop; the last one comes to the middle
        var me = this, orb = [], solo = this.soloAt >= 0, sk = solo ? ez((c - this.soloAt) / 450) : 0, s0 = 0.5 - 0.28 * (this.orbR - 1.55);      // the fewer are left, the bigger they are
        this.lots.forEach(function (l, i) {
          var P = me.orbP(l), fall = st === 'drop' ? 1 - ez((es - i * 0.025) / (0.36 * me.fastf)) : 0, k;
          if (l.open) { k = (c - l.openAt) / 260; if (k >= 1) return; orb.push({ x: P[0], y: P[1], z: P[2], s: s0 * (k < 0.3 ? 1 + 0.6 * k / 0.3 : 1.6 * (1 - (k - 0.3) / 0.7)), ry: t * 3 + l.a0, take: 1.3, col: RF[l.r], hot: 0.8, glow: 2.2 }); return; }
          if (l.main && solo) { if (sk < 1) orb.push({ x: P[0] * (1 - sk), y: P[1] + (S.lift - P[1]) * sk, z: P[2] * (1 - sk), s: s0 + (1 - s0) * sk, ry: S.rotY, take: S.take, col: tier, hot: S.hot, glow: S.glow }); return; }
          orb.push({ x: P[0], y: P[1] + 4.5 * fall * fall, z: P[2], s: s0 * (1 + 0.10 * pulse), ry: t * (1.2 + 0.3 * L) + l.a0 * 3, take: S.take, col: tier, hot: S.hot, glow: S.glow });
        });
        S.orb = orb; if (!(solo && sk >= 1)) S.fruit = 0;
      }
      return S;
    }
    if (st === 'hush') {
      S.fruit = 1; S.take = 1.3; S.lit = -1; S.ringFade = 0; S.bars = 0.08 * ez(es / 0.5);
      if (res.r === 5) { var m5 = RF[5]; S.vein = m5; S.rim = m5; S.dark = 0.7; S.colA = m5; S.colB = [0.3, 0.02, 0.08]; S.energy = 0.5 + 0.8 * pulse; S.glow = 1 + 2 * pulse; S.sil = 0.6; S.dist = 11.5 - 2.2 * ez(es / 1.5); S.ab = 0.5 * pulse; S.bloom = 0.8; return S; }
      var ign = es >= H.ignite ? ez((es - H.ignite) / (H.end - H.ignite)) : 0;
      S.morph = ez((es - H.morph) / (H.ignite - H.morph - 0.1)); S.cloud = ez((es - H.ignite - 0.3) / 1.2);
      if (es < H.ignite) { S.dark = cl(es / 0.25); S.sil = cl(es / 0.25); S.glow = 0.25 + 2.2 * pulse; S.rim = [0.9, 0.9, 1.0]; S.hot = -0.3 + 0.5 * pulse; S.energy = 0; S.bloom = 0.9; S.dist = 9.9 - 0.4 * es; S.vig = 1.0; S.ab = 0.3 * pulse; }
      else { S.sun = ign * 0.8 + 0.15 * pulse; S.dark = 1 - ign; S.sil = 1 - 0.08 * ign; S.rim = [1.0, 0.62, 0.22]; S.hot = 0.5 * ign + 0.5 * pulse; S.glow = 0.4 + 1.2 * pulse; S.energy = 0; S.bloom = 0.55 + 0.25 * ign; S.shaft = 0.75 * ign; S.dist = 8.6 - 1.6 * ign; S.vig = 0.9; S.ab = 0.35 * pulse + 0.2 * ign; }
      return S;
    }
    // burst and show
    var hi = st === 'burst' ? es : es + 0.52;
    if (res.r === 6) { sunLook(hi); S.bars = hi > 1.2 ? 0.08 * (1 - ez((hi - 1.2) / 0.8)) : 0.08; return S; }
    S.flash = Math.pow(cl(1 - hi / 0.5), 2) * (0.5 + 0.08 * res.r); S.energy = 0.4 + 0.08 * res.r + 0.5 * cl(1 - hi / 1.2); S.bloom = 0.5 + 0.5 * cl(1 - hi); S.ab = (0.5 + 0.15 * res.r) * Math.pow(cl(1 - hi / 0.6), 2); S.lit = res.r; S.pulse = Math.max(pulse, cl(1 - hi / 0.6));
    if (res.r === 5) S.bars = 0.08 * (1 - ez(hi / 0.8));
    return S;
  }
  renderVals() {
    this.setup();
    var self = this, A = this.A, R = this.R, c = this.clock, t = c / 1000, st = this.stage, res = this.res, none = 'display:none';
    var rgba = function (hex, a) { var n = parseInt(hex.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a.toFixed(3) + ')'; };
    var clamp = function (x) { return Math.max(0, Math.min(1, x)); }, ease = function (x) { x = clamp(x); return 1 - Math.pow(1 - x, 3); };
    var odds = function (p) { var n = 100 / p; return '1 IN ' + (n >= 100 ? Math.round(n / 10) * 10 : n >= 10 ? Math.round(n) : n.toFixed(1)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
    var cn = this.cntShown, rates = this.rates(), es = (c - this.at) / 1000, busy = st === 'drop' || st === 'climb' || st === 'hush';
    var selItem = this.slots[this.sel] >= 0 ? this.items[this.slots[this.sel]] : null, inUse = this.slots[0] >= 0 ? this.items[this.slots[0]] : null;
    var showing = st === 'idle' ? selItem : busy ? null : res, is3d = showing && showing.key === 'sungod';
    var col = showing ? R[showing.r][1] : '#FFC440', el = this.EL[this.el] || ['#FFC440', '#0A1128'];
    var stepP = Math.max(0, 1 - (c - this.stepAt) / 380), CX = 640, CY = 304, away = this.away, big = res && res.r >= 5, lead = big ? 1.7 : 0;   // a great one holds the stage alone before its name comes
    // the fruit as a picture (every fruit but the Sun God, which is real 3D)
    var hero = 'opacity:0';
    if (showing && !is3d) {
      var m = A.meta[showing.key], k0 = Math.min(286 / m[3], 420 / m[2]), x = CX, y = CY + 5 * Math.sin(t * 1.6), k = k0, op = 1, rot = 1.2 * Math.sin(t * 0.9);
      if (st === 'burst') { var p = clamp(es / 0.42); k = k0 * (p < 0.6 ? 1.3 * ease(p / 0.6) : 1.3 - 0.3 * ease((p - 0.6) / 0.4)); op = clamp(es / 0.08); }
      else if (st === 'place') { var q = ease(es / 0.55); x = CX + (72 - CX) * q; y = CY + (150 + 136 * this.placeTo - CY) * q - 60 * Math.sin(Math.PI * q); k = k0 * (1 - 0.72 * q); op = 1 - clamp((es - 0.45) / 0.15); }
      else if (st === 'gone') { var g = clamp(es / 0.5); k = k0 * (1 - 0.5 * g); y = CY + 90 * g * g; op = 1 - g; rot = 30 * g; }
      else if (st === 'pop') { var pe = es / this.popDur(); k = k0 * 0.62; op = clamp((1 - pe) / 0.25); y = CY + 20; }
      else if (st === 'idle') k = k0 * (1 + 0.06 * Math.max(0, 1 - (c - Math.max(this.swapAt, this.moodAt)) / 260));
      hero = 'background-image:url(' + A.fruits + ');background-size:2560px 1280px;background-position:-' + (showing.i % 4) * 640 + 'px -' + (showing.i >> 2) * 640 + 'px;transform-origin:' + m[0] + 'px ' + m[1] + 'px;transform:translate(' + (x - m[0]).toFixed(1) + 'px,' + (y - m[1]).toFixed(1) + 'px) scale(' + k.toFixed(3) + ') rotate(' + rot.toFixed(2) + 'deg);opacity:' + op.toFixed(2) + ';filter:drop-shadow(0 0 ' + (14 + 6 * Math.sin(t * 2)).toFixed(0) + 'px ' + rgba(col, 0.55) + ') drop-shadow(0 10px 12px rgba(0,0,0,.45))';
    }
    var fxBack = [], fxFront = [], spr = function (sheet, x2, y2, sx, sy, ph, o, blend) { var f = Math.floor(t * 13 + ph) % 16; return { style: 'left:' + (x2 - 96) + 'px;top:' + (y2 - 256) + 'px;background-image:url(' + sheet + ');background-size:1536px 512px;background-position:-' + (f % 8) * 192 + 'px -' + (f >> 3) * 256 + 'px;transform:scale(' + sx + ',' + sy + ');opacity:' + o + (blend ? ';mix-blend-mode:screen' : '') }; };
    var elOn = !busy && showing ? clamp((c - this.moodAt) / 400) : 0, eo = function (v) { return (v * elOn).toFixed(2); };
    if (elOn > 0 && st !== 'place' && st !== 'gone' && st !== 'pop') {
      if (this.el === 'fire') fxBack.push(spr(A.fx_fire, 566, 430, 1.35, 1.35, 0, eo(0.8), 1), spr(A.fx_fire, 640, 418, 1.7, 1.75, 5, eo(0.85), 1), spr(A.fx_fire, 716, 430, 1.35, 1.3, 11, eo(0.8), 1));
      else if (this.el === 'dark') fxBack.push(spr(A.fx_dark, 560, 455, 2.0, 1.6, 0, eo(0.9), 0), spr(A.fx_dark, 724, 455, 2.0, 1.6, 12, eo(0.9), 0));
      else if (this.el === 'ice') fxFront.push(spr(A.fx_mist, 560, 500, 2.8, 0.75, 2, eo(0.7), 1), spr(A.fx_mist, 720, 500, 2.8, 0.75, 9, eo(0.7), 1));
    }
    var tray = [], multi = this.n > 1 && this.lots.length > 1;     // a roll of several: one tile each, in the order they drop out
    if (multi) {
      var nl = this.lots.length, ord = this.lots.slice().sort(function (a, b) { return (a.main ? 99 : a.r) - (b.main ? 99 : b.r) || a.j - b.j; }), cc2 = R[Math.min(6, this.L)][1];
      var tk = st === 'show' ? ease((es - lead - 0.1) / 0.35) : st === 'place' || st === 'gone' ? 1 : 0, sz = 50 - 36 * tk, pitch = 58 - 38 * tk, ty = 66 + 78 * tk, x0 = 640 - (nl * pitch - (pitch - sz)) / 2, vis = (1 - away) * (st === 'hush' ? 0 : 1);
      ord.forEach(function (l, i5) { var oc = R[l.r][1], pp = l.open ? Math.max(0, 1 - (c - l.openAt) / 320) : 0, ic = Math.round(sz * 0.86);
        tray.push({ box: 'left:' + (x0 + i5 * pitch).toFixed(1) + 'px;top:' + ty.toFixed(1) + 'px;width:' + sz.toFixed(1) + 'px;height:' + sz.toFixed(1) + 'px;border-radius:' + (12 - 5 * tk).toFixed(0) + 'px;opacity:' + vis.toFixed(2) + ';' + (l.open ? 'border:2px solid ' + oc + ';background:' + rgba(oc, 0.20 + 0.6 * tk) + ';box-shadow:0 0 ' + (8 + 24 * pp).toFixed(0) + 'px ' + rgba(oc, 0.8) + (l.main ? ',0 0 0 2px #FFE27A' : '') + ';transform:scale(' + (1 + 0.4 * pp).toFixed(2) + ')' : 'border:2px dashed ' + rgba(cc2, 0.6) + ';background:' + rgba(cc2, 0.06 + 0.05 * Math.sin(t * 7 + i5))),
          pic: l.open && tk < 0.98 ? 'width:' + ic + 'px;height:' + ic + 'px;margin:-' + (ic / 2).toFixed(1) + 'px 0 0 -' + (ic / 2).toFixed(1) + 'px;background-image:url(' + A.icons + ');background-size:' + ic * 4 + 'px ' + ic * 2 + 'px;background-position:-' + (l.r % 4) * ic + 'px -' + (l.r >> 2) * ic + 'px;opacity:' + (1 - tk).toFixed(2) : 'display:none' }); });
    }
    var rdOn = st === 'climb', rdL = Math.min(6, this.L), rdCol = R[rdL][1], cur0 = inUse ? inUse.r : -1, left = this.lots.filter(function (l) { return !l.open; }).length;
    var plateOn = !!showing && st !== 'pop' && !(st === 'burst') && !(st === 'show' && es < lead), nk = st === 'show' ? clamp((es - lead) / 0.3) : 1, nm = showing ? showing.name.toUpperCase() : '', slam = st === 'show' ? Math.max(0, 1 - (es - lead) / 0.35) : 0;
    // right panel
    var pIt = showing || inUse, pc = pIt ? R[pIt.r][1] : '#8FA0C2', moves = [], stats = [];
    if (pIt) { pIt.moves.forEach(function (mv, i2) { var at2 = lead + 0.5 + i2 * 0.2, k3 = st === 'show' ? clamp((es - at2) / 0.18) : 1, role = self.ROLE[mv[1]];
        moves.push({ style: 'top:' + (172 + i2 * 54) + 'px;border-color:' + role[1] + ';opacity:' + k3.toFixed(2) + ';transform:translateX(' + ((1 - k3) * 24).toFixed(0) + 'px)', role: role[0], roleStyle: 'color:' + role[1], name: mv[0], fx: mv[3], pct: mv[2] ? mv[2] + '%' : '', pctStyle: 'color:' + (mv[2] >= 600 ? '#FFFFFF' : mv[2] >= 380 ? '#FFE7A0' : '#EEF2F8') }); });
      pIt.stats.forEach(function (s2) { stats.push({ text: s2, style: 'background:' + rgba(pc, 0.16) + ';color:' + pc + ';border:1px solid ' + rgba(pc, 0.5) }); }); }
    var tEnd = pIt ? lead + 0.5 + pIt.moves.length * 0.2 : 0, dk = st === 'show' ? clamp((es - tEnd) / 0.5) : 1;
    var myHit = inUse ? this.hitOf(inUse) : this.base, itHit = pIt ? this.hitOf(pIt) : this.base, isMine = pIt === inUse, shown = myHit + (itHit - myHit) * (1 - Math.pow(1 - dk, 3)), pctUp = Math.round((itHit / myHit - 1) * 100), up = itHit >= myHit;
    var names = ['LEGENDARY', 'MYTHICAL', 'SECRET'], caps = [50, 200, 500], pities = [], near = 0;
    for (var q2 = 0; q2 < 3; q2++) { var lf = caps[q2] - cn[q2]; if (lf < caps[near] - cn[near]) near = q2; pities.push({ wrap: 'top:' + (142 + q2 * 42) + 'px', name: names[q2], nameStyle: 'color:' + R[4 + q2][1], left: 'in ' + lf, fill: 'width:' + (cn[q2] / caps[q2] * 100).toFixed(1) + '%;background:' + R[4 + q2][1] + ';box-shadow:0 0 8px ' + R[4 + q2][1] }); }
    var rateRows = R.map(function (r, i3) { return { style: 'top:' + (290 + i3 * 38) + 'px;border-left:4px solid ' + r[1], name: r[0], nameStyle: 'color:' + r[1], odds: odds(rates[i3]) + '  ·  ' + (rates[i3] >= 1 ? rates[i3].toFixed(1) : rates[i3].toFixed(2)) + '%' }; });
    // the three slots
    var choosing = this.live(), armedK = this.armed ? this.armed.k : '', cs = {}, slotNames = ['YOU USE THIS', 'STASH 1', 'STASH 2'];
    for (var s3 = 0; s3 < 3; s3++) {
      var id = this.slots[s3], it = id >= 0 ? this.items[id] : null, locked = s3 === 2 && !this.pass2, rc2 = it ? R[it.r][1] : '#5A6A8C', isSel = st === 'idle' && this.sel === s3 && it, arm = armedK === 'p' + s3;
      var landed = st === 'place' && this.placeTo === s3 ? Math.max(0, 1 - Math.abs(es - 0.5) / 0.2) : 0, hint, hintCol = '#8E9BB8';
      if (locked) hint = ''; else if (choosing) { if (arm) { hint = 'TAP AGAIN: your ' + it.name + ' is lost'; hintCol = '#FF8A8A'; } else if (it) { hint = 'Put it here: replaces this'; hintCol = '#FFC9A0'; } else { hint = 'Put it here: empty, safe'; hintCol = '#7BF0A4'; } }
      else if (!it) hint = s3 === 0 ? 'Roll your first fruit' : 'Empty'; else hint = isSel ? (s3 === 0 ? 'On the stage now' : 'Looking at it') : 'Tap to look at it';
      cs['c' + s3 + '_box'] = 'background:linear-gradient(180deg,' + rgba(rc2, it ? 0.20 : 0.05) + ',rgba(6,8,22,.9));border-color:' + (arm ? '#FF5A5A' : rgba(rc2, isSel || choosing ? 1 : 0.55)) + ';box-shadow:' + (isSel ? '0 0 18px ' + rgba(rc2, 0.6) : choosing && !locked ? '0 0 ' + (10 + 8 * Math.sin(t * 6)).toFixed(0) + 'px ' + rgba(arm ? '#FF5A5A' : '#FFC440', 0.7) : 'none') + ',0 8px 20px rgba(0,0,0,.4);transform:scale(' + (1 + 0.06 * landed).toFixed(3) + ')';
      cs['c' + s3 + '_pic'] = it ? 'background-image:url(' + A.icons + ');background-size:416px 208px;background-position:-' + (it.i % 4) * 104 + 'px -' + (it.i >> 2) * 104 + 'px;filter:drop-shadow(0 0 8px ' + rgba(rc2, 0.6) + ')' : locked ? 'opacity:0' : 'border:2px dashed rgba(160,185,230,.25);border-radius:50%;box-sizing:border-box;transform:scale(.62)';
      cs['c' + s3 + '_slot'] = slotNames[s3]; cs['c' + s3 + '_slotStyle'] = 'color:' + (s3 === 0 ? '#FFC440' : '#A9BBDB');
      cs['c' + s3 + '_name'] = it ? it.name.toUpperCase() : locked ? 'LOCKED' : 'EMPTY'; cs['c' + s3 + '_rar'] = it ? R[it.r][0] : ''; cs['c' + s3 + '_rarStyle'] = 'color:' + rc2;
      cs['c' + s3 + '_hint'] = hint; cs['c' + s3 + '_hintStyle'] = 'color:' + hintCol;
    }
    var dots = [], gi = 0, held = 0, selfFound = this.found;
    this.GROUPS.forEach(function (n4, r4) { for (var j4 = 0; j4 < n4; j4++) { var on4 = j4 === 0 && selfFound[r4]; if (on4) held++; dots.push({ style: 'left:' + (34 + (gi % 14) * 17.7).toFixed(1) + 'px;top:' + (534 + Math.floor(gi / 14) * 22) + 'px;' + (on4 ? 'background:' + R[r4][1] + ';box-shadow:0 0 8px ' + R[r4][1] : 'border:1.5px solid ' + rgba(R[r4][1], 0.35)) }); gi++; } });
    var gold = 'background:linear-gradient(180deg,#FFE27A,#FFB428 55%,#D98A10);color:#2A1406;border:2.5px solid #2A1406', plain = 'background:rgba(10,14,30,.88);color:#EEF2F8;border:2px solid rgba(160,185,230,.5)', red = 'background:linear-gradient(180deg,#FF8A8A,#E03A3A);color:#2A0606;border:2.5px solid #2A0606', green = 'background:linear-gradient(180deg,#B8FF8A,#4FD060);color:#0B2A10;border:2.5px solid #0B2A10';
    var nSt = function (n5) { return self.count === n5 ? 'background:#FFC440;color:#2A1406;border:2px solid #2A1406' : 'background:rgba(10,14,30,.85);color:' + (self.tokens >= n5 ? '#EEF2F8' : '#5A6A8C') + ';border:1.5px solid rgba(160,185,230,.35)'; };
    var stBtn = function (k4) { var cur4 = self.slots[k4] >= 0 ? self.items[self.slots[k4]] : null, lock4 = k4 === 2 && !self.pass2, a4 = armedK === 'p' + k4;
      return { text: a4 ? 'TAP AGAIN' : 'STASH ' + k4, sub: lock4 ? 'locked  ·  unlock 149 R$' : a4 ? 'your ' + cur4.name + ' will be lost' : cur4 ? 'replaces ' + cur4.name : 'empty: nothing lost', style: lock4 ? green : a4 ? red : !cur4 ? gold : plain }; };
    var s1 = stBtn(1), s2b = stBtn(2), nRoll = Math.min(this.count, Math.max(1, this.tokens)), uAlive = this.undoS && c < this.undoS.until && (st === 'idle' || st === 'pop');
    var undoIt = uAlive ? this.items[this.undoS.kind === 'replace' ? this.undoS.was : this.undoS.item] : null;
    var shS = (c - this.shoutAt) / 1000, shOn = big && shS > 0 && shS < 6 && (st === 'show' || st === 'place' || st === 'idle');
    // the server's luck
    var sOn = this.srvOn(), sLeft = Math.max(0, (this.srvUntil - c) / 1000), sm = Math.floor(sLeft / 60), ss = Math.floor(sLeft % 60), sPop = Math.max(0, 1 - Math.abs(c - this.srvAt) / 500);
    // the page steps back: left and right swing away, top and bottom slide out
    // the doom-roll row: the last twelve results, and how close the next certain one is
    var hist = [], hp = Math.max(0, 1 - (c - this.histAt) / 350), hn = this.hist.length;
    for (var h2 = 0; h2 < 12; h2++) { var hv = h2 < hn ? this.hist[h2] : -1, hc = hv >= 0 ? R[hv][1] : '';
      hist.push({ style: 'left:' + (11 + (h2 % 6) * 15.4).toFixed(1) + 'px;top:' + (22 + Math.floor(h2 / 6) * 17) + 'px;' + (hv < 0 ? 'border:1.5px solid rgba(160,185,230,.22)' : 'background:' + hc + (hv >= 3 ? ';box-shadow:0 0 8px ' + hc : '') + (h2 >= hn - this.n ? ';transform:scale(' + (1 + 0.9 * hp).toFixed(2) + ')' : '')) }); }
    var pl = caps[near] - cn[near], pHot = pl <= 10, pcol = R[4 + near][1], ppop = Math.max(0, 1 - (c - this.pityAt) / 400), idleish = st === 'idle' || st === 'pop';
    var grp = function (dx, dy, ry) { return away < 0.002 ? '' : 'transform:perspective(900px) translate(' + (dx * away).toFixed(0) + 'px,' + (dy * away).toFixed(0) + 'px) rotateY(' + (ry * away).toFixed(1) + 'deg);opacity:' + (1 - away).toFixed(2) + (away > 0.5 ? ';pointer-events:none' : ''); };
    return Object.assign({
      tabs: this.tabs, fx: away > 0.3 ? [] : this.fxList, fxBack: fxBack, fxFront: fxFront, bolts: this.boltList, tray: tray, hist: hist, orbN: multi ? String(left) : '', orbNStyle: multi && (st === 'drop' || st === 'climb') && this.soloAt < 0 ? 'font-size:86px;color:' + rdCol + ';opacity:.92;transform:scale(' + (1 + 0.45 * stepP * stepP).toFixed(3) + ')' : none, moves: moves, stats: stats, pities: pities, rates: rateRows, dots: dots,
      skip: this.onSkip, roll: this.onRoll, tap0: this.onTap[0], tap1: this.onTap[1], tap2: this.onTap[2], n1: this.onN[0], n3: this.onN[1], n5: this.onN[2], n10: this.onN[3], speed: this.onSpeed, weak: this.onWeak,
      tabPower: this.onPower, tabOdds: this.onOdds, useSel: this.onUseSel, dropSel: this.onDropSel, stash1: this.onStashTo[0], stash2: this.onStashTo[1], letGo: this.onGo, undo: this.onUndo, slBuy: this.onLuck,
      grpT: grp(0, -110, 0), grpL: grp(-380, 0, 38), grpR: grp(380, 0, -38), grpB: grp(0, 160, 0),
      cam: '', hero: hero, ghost: 'opacity:0',
      edge: 'box-shadow:inset 0 0 220px rgba(0,0,0,' + (0.5 * (1 - away)).toFixed(2) + ')', flash: 'opacity:0', skipStyle: st === 'drop' || st === 'climb' ? '' : none,
      kinds: [['FRUIT', this.tokens, 1], ['STYLE', 729, 0], ['WEAPON', 741, 0], ['BLOODLINE', 735, 0]].map(function (k5) { return { name: k5[0], count: String(k5[1]), style: k5[2] ? 'background:linear-gradient(180deg,#FFE27A,#FFB428);color:#2A1406;border:2.5px solid #2A1406;box-shadow:0 4px 0 #7A4A08' : 'background:rgba(10,14,30,.8);color:#7F8FB0;border:1.5px solid rgba(160,185,230,.25)' }; }),
      slBox: sOn ? 'background:rgba(8,30,16,.9);border-color:#7BF0A4;box-shadow:0 0 ' + (14 + 30 * sPop).toFixed(0) + 'px rgba(123,240,164,.6);transform:scale(' + (1 + 0.08 * sPop).toFixed(3) + ')' : 'background:rgba(10,14,30,.85);border-color:rgba(160,185,230,.3)',
      slFill: 'width:' + (sOn ? Math.min(100, sLeft / 1800 * 100) : 0).toFixed(1) + '%;background:linear-gradient(90deg,rgba(123,240,164,.10),rgba(123,240,164,.34))', slLabelStyle: 'color:' + (sOn ? '#7BF0A4' : '#8FA0C2'),
      slLabel: sOn && sLeft < 60 ? 'ENDING SOON' : 'SERVER LUCK', slVal: sOn ? 'x2  ' + sm + ':' + (ss < 10 ? '0' : '') + ss : 'OFF',
      slValStyle: 'color:' + (!sOn ? '#5A6A8C' : sLeft < 60 ? '#FF9A6A' : '#FFFFFF') + (sOn && sLeft < 60 ? ';opacity:' + (0.65 + 0.35 * Math.sin(t * 10)).toFixed(2) : ''),
      slOdds: (sOn ? 'SECRET: ' : 'x2 = SECRET ') + odds(this.rates(true)[6]), slOddsStyle: 'color:' + (sOn ? '#B8FFCF' : '#8FA0C2'),      // what the luck is worth, in the one number the player cares about
      plate: 'opacity:' + (plateOn ? nk : 0).toFixed(2), pillText: showing ? R[showing.r][0] + '  ·  ' + odds(st !== 'idle' && this.resP ? this.resP : rates[showing.r]) : '', pillStyle: 'background:' + col + ';box-shadow:0 0 16px ' + col,
      nameText: nm, nameStyle: 'font-size:' + (nm.length > 18 ? 30 : nm.length > 13 ? 38 : 46) + 'px;transform:scale(' + (1 + 0.5 * slam * slam).toFixed(3) + ');text-shadow:0 0 ' + (20 + 30 * slam).toFixed(0) + 'px ' + rgba(col, 0.8), tagLine: '',
      showNew: st === 'show' && this.isNew && es > lead, newStyle: 'opacity:' + clamp((es - lead - 0.3) / 0.15).toFixed(2) + ';transform:rotate(8deg) scale(' + (1 + 0.6 * Math.max(0, 1 - (es - lead - 0.3) / 0.25)).toFixed(2) + ')',
      shout: shOn ? 'background:linear-gradient(90deg,#0A0E1E,' + rgba(col, 0.30) + ',#0A0E1E),#0A0E1E;color:' + col + ';border:1.5px solid ' + rgba(col, 0.8) + ';box-shadow:0 0 24px ' + rgba(col, 0.5) + ';opacity:' + Math.min(clamp(shS / 0.3), clamp((6 - shS) / 0.5)).toFixed(2) + ';transform:translateY(' + ((1 - ease(shS / 0.3)) * -30).toFixed(0) + 'px);z-index:5' : none,
      shoutText: res ? 'SERVER  ·  YOU ROLLED ' + res.name.toUpperCase() + '  ·  ' + odds(this.resP || rates[res.r]) : '',
      rdStyle: rdOn ? 'color:' + rdCol + ';transform:scale(' + (1 + 0.7 * stepP * stepP).toFixed(3) + ');text-shadow:0 0 ' + (16 + 30 * stepP).toFixed(0) + 'px ' + rdCol : none, rdWord: R[rdL][0], rdOdds: odds(rates[rdL]),
      rdNote: inUse && this.L > cur0 ? 'RARER THAN YOUR ' + inUse.name.toUpperCase() : this.n > 1 && left <= 1 ? 'LAST ONE STANDING' : '',
      popStyle: st === 'pop' ? 'color:' + col + ';opacity:' + Math.min(1, es / 0.12, Math.max(0, (this.popDur() - es) / 0.2)).toFixed(2) : none, popName: res ? res.name.toUpperCase() : '',
      popNote: this.n > 1 ? 'best of ' + this.n + ': nothing beat your ' + (inUse ? inUse.name : 'fruit') : 'weaker than your ' + (inUse ? inUse.name : 'fruit') + ': let go',
      caseTitle: choosing ? 'TAP A SLOT TO PUT IT THERE' : 'YOUR FRUITS', foundText: held + ' / 42', foundNote: 'This board has 7 of the 42 made, one of each rarity.',
      lockStyle: this.pass2 ? none : '', buyStyle: this.pass2 ? none : '',
      panel: 'border-color:' + rgba(pc, 0.55) + ';box-shadow:0 0 ' + (st === 'show' ? 26 : 12) + 'px ' + rgba(pc, 0.25),
      tpStyle: !this.odds ? 'background:' + pc + ';color:#0A0C1C;border:0' : 'background:transparent;color:#A9BBDB;border:1.5px solid rgba(160,185,230,.35)', toStyle: this.odds ? 'background:#FFC440;color:#0A0C1C;border:0' : 'background:transparent;color:#A9BBDB;border:1.5px solid rgba(160,185,230,.35)',
      showPower: !this.odds && !!pIt, showOdds: this.odds || !pIt, movesTitle: 'THE MOVES IT GIVES YOU',
      hasPassive: !!(pIt && pIt.passive) && !this.odds, passive: pIt && pIt.passive ? pIt.passive : '', passiveStyle: pIt ? 'top:' + (176 + pIt.moves.length * 54) + 'px;border-color:' + pc + ';color:' + pc + ';opacity:' + (st === 'show' ? clamp((es - tEnd) / 0.25) : 1).toFixed(2) : none,
      oldDmg: isMine ? '' : this.fmt(myHit) + ' ▸', oldStyle: isMine ? none : '', newDmg: this.fmt(isMine ? myHit : shown), newDmgStyle: 'color:' + (isMine ? '#FFE7A0' : up ? '#7BF0A4' : '#FF8A8A'),
      delta: isMine ? 'IN USE' : (pctUp >= 0 ? '+' : '') + pctUp + '%', deltaStyle: isMine ? 'background:rgba(255,196,64,.18);color:#FFC440' : 'background:' + (up ? '#7BF0A4' : 'rgba(255,138,138,.25)') + ';color:' + (up ? '#0B2A16' : '#FFB0B0') + ';opacity:' + (dk >= 1 ? 1 : 0),
      verdict: !pIt || isMine ? '' : !inUse ? '' : up ? 'HITS HARDER THAN YOUR ' + inUse.name.toUpperCase() : 'YOUR ' + inUse.name.toUpperCase() + ' HITS HARDER',
      ratesTitle: 'EVERY ROLL  ·  YOUR LUCK x' + this.luck() + (sOn ? '  ·  SERVER x2' : ''), oddsNote: sOn ? 'Server luck is on: double the chance of a Legendary, a Mythical and a Secret.' : 'Server luck doubles the chance of a Legendary, a Mythical and a Secret.',
      showRoll: idleish && this.tokens >= 1, showOffer: idleish && this.tokens < 1, buy5: this.onBuy[0], buy25: this.onBuy[1],
      offerLine: pl + ' MORE ROLLS AND A ' + names[near] + ' IS CERTAIN' + (sOn ? '  ·  x2 LUCK IS RUNNING' : ''), offerLineStyle: 'color:' + pcol,
      auto: this.onAuto, autoText: this.auto ? 'STOP' : 'AUTO', autoSub: this.auto ? this.autoN + ' ROLLED' : 'KEEPS ROLLING', autoStyle: this.auto ? red : plain,
      rollStyle: sOn ? 'box-shadow:0 7px 0 #7A4A08,0 0 26px rgba(123,240,164,.75),0 14px 30px rgba(0,0,0,.5)' : '', rollText: this.tokens < 1 ? '5 ROLLS  ·  29 R$' : nRoll > 1 ? 'ROLL ' + nRoll : 'ROLL', rollSub: this.tokens < 1 ? (caps[near] - cn[near]) + ' ROLLS FROM A CERTAIN ' + names[near] : this.tokens.toLocaleString('en-US') + (this.tokens === 1 ? ' FRUIT ROLL' : ' FRUIT ROLLS') + (nRoll > 1 ? '  ·  KEEPS THE BEST' : ''),
      n1Style: nSt(1), n3Style: nSt(3), n5Style: nSt(5), n10Style: nSt(10), speedText: 'SHOW: ' + ['FULL', 'QUICK', 'INSTANT'][this.speedMode], weakText: 'LET WEAK ONES GO: ' + ['OFF', 'COMMON', 'UP TO UNCOMMON', 'UP TO RARE'][this.weakMax + 1],
      showSwap: st === 'idle' && this.sel > 0 && !!selItem, dropSelText: armedK === 'd' + this.sel ? 'TAP AGAIN: IT IS GONE' : 'LET IT GO', dropSelStyle: armedK === 'd' + this.sel ? red : plain,
      showChoice: st === 'show' && choosing,
      useText: armedK === 'p0' ? 'TAP AGAIN' : 'USE IT', useSub: armedK === 'p0' ? 'your ' + inUse.name + ' will be lost' : inUse ? 'replaces your ' + inUse.name : 'your first fruit', useStyle: armedK === 'p0' ? red : this.better ? gold : plain,
      st1Text: s1.text, st1Sub: s1.sub, st1Style: s1.style, st2Text: s2b.text, st2Sub: s2b.sub, st2Style: s2b.style,
      goText: armedK === 'go' ? 'TAP AGAIN' : 'LET IT GO', goSub: armedK === 'go' ? 'it will be gone' : 'you can take it back', goStyle: armedK === 'go' ? red : plain,
      pityStyle: '', pityLine: pHot ? 'ONLY ' + pl + ' MORE: A ' + names[near] + ' IS CERTAIN' : names[near] + ' CERTAIN IN ' + pl + ' ROLLS',
      pityTextStyle: 'color:' + (pHot ? '#FFB06A;opacity:' + (0.7 + 0.3 * Math.sin(t * 9)).toFixed(2) : '#C9D6EC'),
      pityFill: 'width:' + (cn[near] / caps[near] * 100).toFixed(1) + '%;background:' + pcol + ';box-shadow:0 0 ' + (6 + 16 * ppop).toFixed(0) + 'px ' + pcol + ';transform:scaleY(' + (1 + 1.2 * ppop).toFixed(2) + ')',
      showUndo: !!uAlive && !this.auto, undoText: uAlive ? (this.undoS.kind === 'replace' ? undoIt.name + ' was replaced.' : undoIt.name + ' was let go.') : '',
      showTip: (!!this.tip && !uAlive) || !!this.glErr, tipText: this.glErr ? String(this.glErr).slice(0, 200) : this.tip ? this.tip.text : ''
    }, cs);
  }
}
