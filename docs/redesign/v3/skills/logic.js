class Component extends DCLogic {
  setup() {
    if (this.ready) return;
    this.ready = true;
    this.A = __ASSETS__;
    // the moves of the build this player has EQUIPPED (never the stash): one fruit, one style, one weapon, plus what is always yours. Read from the game's catalog by build.py:
    // [name, source type, item, the item's rarity, role tag, damage %, cooldown, the game's short text, effects [[type, turns, value]], condition [what, bonus %] or null]
    this.M = this.A.moves;
    // the game's rules this page reads (docs/game/05-skills.md). lowTurns: how many of the ten rehearsed turns count as "the enemy is under 40% HP"
    this.K = { slots: 6, open: 5, synergy: [[4, 20], [3, 10]], turns: 10, burn: 35, bleed: 30, exposed: 20, weak: 18, lowTurns: 3, punch: 100, turnMs: 820, holdMs: 3400, stopMs: 430 };
    this.ROLE = { BASIC: ['JAB', '#B9C7E0', 0], PRESSURE: ['OPENER', '#FF9A3C', 1], BURST: ['HEAVY', '#FF4D5E', 2], FINISHER: ['FINISHER', '#FF4D5E', 2], UTILITY: ['GUARD', '#4DB8FF', 3] };
    this.RAR = { Common: '#B8C2D6', Uncommon: '#7BF0A4', Rare: '#5AB4FF', Epic: '#AF5AFF', Legendary: '#FFC440', Mythical: '#FF5A5A', Secret: '#FFFFFF', '': '#D9B8FF' };
    this.ASK = { targetExposed: 'Exposed', targetBurning: 'Burn', targetBleeding: 'Bleed', targetWeakened: 'Weakened', targetBroken: 'Break' };
    // a status: how it reads on the dummy, its colour, what a move waits for, what the move that causes it does (long, short), its picture
    this.ST = { Exposed: ['GUARD OPEN', '#FF9A3C', 'a cracked guard', 'cracks the guard', 'cracks it', 'crack'], Burn: ['BURNING', '#FF7A2A', 'a burning enemy', 'sets them alight', 'lights that fire', 'flame'], Bleed: ['BLEEDING', '#FF4D5E', 'an open wound', 'opens a wound', 'opens one', 'drop'],
      Weakened: ['WEAKENED', '#9AA8C8', 'a tired arm', 'tires their arm', 'tires it', 'down'], Break: ['ARMOUR BROKEN', '#D9B8FF', 'broken armour', 'breaks their armour', 'breaks it', 'crack'] };
    // the pictures on the tokens: drawn here as vector shapes, one per thing a move does
    var P = { flame: '<path d="M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-6 1-10z"/>', drop: '<path d="M12 2c4 6 7 9 7 13a7 7 0 0 1-14 0c0-4 3-7 7-13z"/>', shield: '<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z"/>',
      crack: '<path fill-rule="evenodd" d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5zM13.5 5l-4 6.5 3 1-2.5 6.5 5-8-3-1 2.5-5z"/>', down: '<path d="M12 22l-8-9h5V2h6v11h5z"/>',
      burst: '<path d="M12 1l2.2 6.3 5.9-3-3 5.9L23 12l-5.9 1.8 3 5.9-5.9-3L12 23l-2.2-6.3-5.9 3 3-5.9L1 12l5.9-1.8-3-5.9 5.9 3z"/>', sword: '<path d="M21 2l1 1-1 4-9.5 9.5 1.5 1.5-1.5 1.5-2-2L6 21l-3 0 0-3 3.500-3.500-2-2L6 11l1.500 1.500L17 3z"/>',
      cross: '<path d="M3 2l3 0 6 6 6-6 3 0 0 3-6 6 4 4 1.500-1.500 1.500 1.500-2 2 2 2-2 2-2-2-2 2-1.500-1.500L14 17l-2-2-2 2 1.500 1.500L10 20l-2-2-2 2-2-2 2-2-2-2L5.500 12.500 7 14l4-4-6-6-2 0z"/>', eye: '<path fill-rule="evenodd" d="M12 5c5 0 9 4 11 7-2 3-6 7-11 7S3 15 1 12c2-3 6-7 11-7zm0 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm0 2.200a1.800 1.800 0 1 1 0 3.600 1.800 1.800 0 0 1 0-3.600z"/>', lock: '<path fill-rule="evenodd" d="M7 10V7a5 5 0 0 1 10 0v3h1.500v11h-13V10zm2.500 0h5V7a2.500 2.500 0 0 0-5 0z"/>', plus: '<path d="M10 3h4v7h7v4h-7v7h-4v-7H3v-4h7z"/>' };
    this.ICON = {}; for (var key in P) this.ICON[key] = "background-image:url('data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="white">' + P[key] + '</svg>') + "')";
    this.SOCK = [[512, 492], [566, 566], [690, 590], [814, 566], [868, 492], [690, 408]];      // the five places on the seal, left to right, and the locked sixth at the back
    this.DUMMY = [1005, 250]; this.SEAL = [690, 500];
    // the four shelves you choose from: [source type, what it is, its picture]
    var M = this.M, by = {}, nav = 'background-image:url(' + this.A.icons + ');background-size:336px 168px;background-position:', self = this;
    M.forEach(function (m, i) { by[m[0]] = i; });
    var item = function (t) { for (var i = 0; i < M.length; i++) if (M[i][1] === t) return M[i]; return null; };
    this.SRC = [['Fruit', 'YOUR FRUIT', 'background-image:url(' + this.A.fruit + ');background-size:56px 56px'], ['Style', 'YOUR STYLE', nav + '-112px -56px'], ['Weapon', 'YOUR WEAPON', nav + '-56px 0'], ['Own', 'ALWAYS YOURS', nav + '-168px -56px']]
      .map(function (s) { var it = item(s[0]); return { type: s[0], kind: s[1], icon: s[2], name: it ? it[2] : 'Punch and Haki', rar: it ? it[3] : '', moves: [] }; });
    M.forEach(function (m, i) { var t = m[1] === 'Basic' || m[1] === 'Haki' ? 'Own' : m[1]; self.SRC.forEach(function (s, n) { if (s.type === t) { m.src = n; m.pos = s.moves.length; s.moves.push(i); } }); });
    this.load = [by['Punch'], by['Twin Slash'], by['Flame Fist'], by['Lion Draw'], by['Armament Guard'], -1];      // what a new player ends up with: a heavy hit with nothing to open the guard for it
    this.sel = -1; this.held = -1; this.focus = -1; this.popAt = {}; this.numList = []; this.fxs = []; this.gp = []; this.bestSeen = 0; this.lastDelta = 0; this.stopUntil = -1;
    this.clock = 0; this.lastReal = 0; this.stage = 'idle'; this.MUSIC = 0.34; this.musicBackAt = -1; this.cues = []; this.shake = 0; this.seed = 3131; this.emit = 0; this.hitAt = -9999; this.hitCol = [1, 0.8, 0.4];
    this.bestLoad = this.findBest(); this.rehearse(false);
    this.tabs = ['HOME', 'FIGHT', 'JOBS', 'REROLLS', 'TRAIN', 'MORE'].map(function (label, n) { return { label: label, isHome: n === 0, isFight: n === 1, isJobs: n === 2, isRolls: n === 3, isTrain: n === 4, isMore: n === 5, text: 'font-family:Michroma,sans-serif;font-size:9.5px;letter-spacing:2px;color:' + (n === 5 ? '#FFC440' : '#A8B8D2') }; });
    this.onMove = M.map(function (m, i) { return function (e) { self.grab(e); self.tapMove(i); }; });
    this.onSock = [0, 1, 2, 3, 4, 5].map(function (k) { return function (e) { self.grab(e); self.tapSock(k); }; });
    this.onScroll = function (e) { self.grab(e); self.scrollDo(); };
    this.onAgain = function (e) { self.grab(e); self.rehearse(true); self.lastDelta = 0; self.snd('ui_tap', 0.4); };
    this.onBest = function (e) { self.grab(e); self.useBest(); };
  }
  rand() { this.seed = (this.seed * 16807) % 2147483647; return this.seed / 2147483647; }
  grab(e) {
    if (e) this.auInit();
    if (this.cv && this.cv.isConnected) return;
    var root = e && e.target && e.target.getRootNode ? e.target.getRootNode() : null, cv = null;
    if (root && root.querySelector) cv = root.querySelector('#gx');
    if (!cv && typeof document !== 'undefined') cv = document.getElementById('gx') || document.querySelector('#gx');
    if (!cv || !cv.getContext) return;
    this.cv = cv; this.glOk = this.glInit(cv);
    if (cv.addEventListener && !cv.__safe) { cv.__safe = 1; var me = this; cv.addEventListener('webglcontextlost', function (ev) { ev.preventDefault(); me.glOk = false; cv.style.visibility = 'hidden'; }); cv.addEventListener('webglcontextrestored', function () { try { me.glOk = me.glInit(cv); } catch (x) { me.glOk = false; } cv.style.visibility = me.glOk ? '' : 'hidden'; }); }
    if (!this.glOk && cv.style) cv.style.visibility = 'hidden';
  }
  /*__ENGINE__*/
  /*__AUDIO__*/
  has(m, type) { for (var i = 0; i < m[8].length; i++) if (m[8][i][0] === type) return m[8][i][1] || 1; return 0; }
  rgb(hex) { return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)]; }
  tone(hex, k) { var c = this.rgb(hex), f = function (v) { return Math.round(k >= 0 ? v + (255 - v) * k : v * (1 + k)); }; return 'rgb(' + f(c[0]) + ',' + f(c[1]) + ',' + f(c[2]) + ')'; }
  synergy(load) { var n = {}, M = this.M, best = '', bn = 0; load.forEach(function (i) { if (i >= 0 && M[i][1] !== 'Basic' && M[i][1] !== 'Haki') n[M[i][1]] = (n[M[i][1]] || 0) + 1; }); for (var s in n) if (n[s] > bn) { bn = n[s]; best = s; } for (var j = 0; j < this.K.synergy.length; j++) if (bn >= this.K.synergy[j][0]) return [best, this.K.synergy[j][1], bn]; return [best, 0, bn]; }
  // ten turns against the dummy, played the simple way: each turn the ready move worth the most. This is the board's rehearsal, not the game's fight code
  play(load) {
    var M = this.M, K = this.K, cd = {}, st = { Exposed: 0, Burn: 0, Bleed: 0, Weakened: 0, Break: 0 }, total = 0, ev = [], syn = this.synergy(load)[1], self = this, copy = function (o) { var r = {}; for (var k in o) if (o[k] > 0) r[k] = o[k]; return r; };
    var value = function (m, low) { var ex = st.Exposed > 0 || self.has(m, 'Exposed') > 0, c = m[9], met = '', dot = 0;
      if (c) { var ask = self.ASK[c[0]]; if (ask ? (st[ask] > 0 || self.has(m, ask) > 0) : c[0] === 'targetBelow40' && low) met = ask || 'LOW'; }
      var bt = self.has(m, 'Burn'), bl = self.has(m, 'Bleed'); if (bt) dot += Math.max(0, Math.min(bt, K.turns) - st.Burn) * K.burn; if (bl) dot += Math.max(0, Math.min(bl, K.turns) - st.Bleed) * K.bleed;
      return [m[5] * (1 + (met ? c[1] / 100 : 0)) * (ex ? 1 + K.exposed / 100 : 1) * (1 + syn / 100), dot, met, ex && m[5] > 0]; };
    for (var t = 0; t < K.turns; t++) {
      var best = -1, bv = 0, br = null, low = t >= K.turns - K.lowTurns, e = { i: -1, k: -1, dmg: 0, met: '', pct: 0, ex: false, ticks: [] };
      for (var k = 0; k < load.length; k++) { var i = load[k]; if (i < 0 || (cd[i] || 0) > 0) continue; var v = value(M[i], low); if (v[0] + v[1] > bv) { bv = v[0] + v[1]; br = v; best = i; e.k = k; } }
      if (best < 0) { e.k = -1; e.dmg = Math.round(K.punch * (st.Exposed > 0 ? 1 + K.exposed / 100 : 1)); e.ex = st.Exposed > 0; }      // nothing ready: a bare punch
      else { var m = M[best]; e.i = best; for (var q = 0; q < m[8].length; q++) { var f = m[8][q]; if (st[f[0]] !== undefined) st[f[0]] = Math.max(st[f[0]], f[1]); } e.dmg = Math.round(br[0]); e.met = br[2]; e.pct = br[2] ? m[9][1] : 0; e.ex = br[3]; cd[best] = m[6] + 1; }
      total += e.dmg; e.show = copy(st);
      if (st.Burn > 0) { e.ticks.push(['Burn', K.burn]); total += K.burn; } if (st.Bleed > 0) { e.ticks.push(['Bleed', K.bleed]); total += K.bleed; }
      for (var s in st) if (st[s] > 0) st[s]--; for (var c2 in cd) if (cd[c2] > 0) cd[c2]--;
      e.after = copy(st); e.cd = copy(cd); e.sum = total; ev.push(e);
    }
    return { total: total, ev: ev };
  }
  findBest() { var n = this.M.length, k = this.K.open, best = null, bt = -1, self = this, cur = []; var rec = function (from) { if (cur.length === k) { var r = self.play(cur).total; if (r > bt) { bt = r; best = cur.slice(); } return; } for (var i = from; i < n; i++) { cur.push(i); rec(i + 1); cur.pop(); } }; rec(0); var R = this.ROLE, M = this.M; best.sort(function (a, b) { return R[M[a][4]][2] - R[M[b][4]][2] || M[a][5] - M[b][5]; }); return { load: best, total: bt }; }
  combos(load) { var M = this.M, out = [], self = this; load.forEach(function (a, ka) { if (a < 0) return; load.forEach(function (b, kb) { if (b < 0 || a === b || !M[b][9]) return; var ask = self.ASK[M[b][9][0]]; if (ask && self.has(M[a], ask)) out.push([a, b, ask, M[b][9][1], ka, kb]); }); }); return out; }
  suggest(load) { var M = this.M, self = this; for (var q = 0; q < load.length; q++) { var b = load[q]; if (b < 0 || !M[b][9]) continue; var ask = this.ASK[M[b][9][0]]; if (!ask) continue; if (load.some(function (a) { return a >= 0 && self.has(M[a], ask); })) continue; for (var i = 0; i < M.length; i++) if (load.indexOf(i) < 0 && this.has(M[i], ask) && M[i][5] > 0) return [i, b, ask, M[b][9][1]]; } return null; }
  rehearse(loud) { var p = this.play(this.load); this.lastDelta = loud && this.rh ? p.total - this.rh.total : 0; this.rh = { ev: p.ev, total: p.total, at: this.clock + (loud ? 350 : 900), fired: {}, loud: !!loud, ended: false }; this.numList = []; this.stopUntil = -1; }
  place(i, k) { var was = this.load.indexOf(i); if (was >= 0) this.load[was] = this.load[k]; this.load[k] = i; this.sel = k; this.held = -1; this.focus = i; this.popAt['k' + k] = this.clock; this.snd('stash', 0.5); this.snd('ding', 0.35, 1.1, 0.1); this.rehearse(true); }
  pull(k) { if (this.load[k] < 0) return; this.load[k] = -1; this.sel = -1; this.focus = -1; this.snd('letgo', 0.45); this.rehearse(true); }
  tapMove(i) {
    var k = this.load.indexOf(i), j; this.focus = i;
    if (k >= 0) { this.sel = k; this.held = -1; this.snd('ui_tap', 0.4); return; }
    if (this.sel >= 0 && this.sel < this.K.open && this.load[this.sel] < 0) { this.place(i, this.sel); return; }
    for (j = 0; j < this.K.open; j++) if (this.load[j] < 0) { this.place(i, j); return; }
    this.held = i; this.sel = -1; this.snd('ui_tap', 0.4, 1.2);
  }
  tapSock(k) {
    if (k >= this.K.open) { this.focus = -2; this.sel = -1; this.held = -1; this.snd('ui_tap', 0.45, 0.6); return; }
    if (this.held >= 0) { this.place(this.held, k); return; }
    if (this.load[k] < 0) { this.sel = k; this.focus = -3; this.snd('ui_tap', 0.4); return; }
    this.sel = k; this.focus = this.load[k]; this.snd('ui_tap', 0.4);
  }
  scrollDo() { var f = this.focus, a = this.advice(); if (f >= 0) { var k = this.load.indexOf(f); if (k >= 0) this.pull(k); else if (this.held === f) { this.held = -1; this.focus = -1; this.snd('ui_tap', 0.4, 0.8); } else { this.sel = -1; this.tapMove(f); } } else if (f === -1 && a[2] >= 0) { this.sel = -1; this.held = -1; this.tapMove(a[2]); } }
  useBest() { if (this.rh.total >= this.bestLoad.total) { this.snd('ui_tap', 0.4, 0.7); return; } this.load = this.bestLoad.load.concat([-1]).slice(0, this.K.slots); for (var k = 0; k < this.K.open; k++) this.popAt['k' + k] = this.clock + k * 70; this.sel = -1; this.held = -1; this.focus = -1; this.snd('unlock', 0.5); this.rehearse(true); }
  pic(m) { var map = { Burn: 'flame', Bleed: 'drop', Exposed: 'crack', Break: 'crack', Weakened: 'down', Guarded: 'shield', DodgeUp: 'eye', Focused: 'eye' }; for (var i = 0; i < m[8].length; i++) if (map[m[8][i][0]]) return map[m[8][i][0]]; return m[4] === 'FINISHER' ? 'cross' : m[4] === 'BURST' ? 'sword' : m[4] === 'UTILITY' ? 'shield' : m[4] === 'PRESSURE' ? 'crack' : 'burst'; }
  face(m) { return m[5] ? m[5] + '%' : m[8].length ? (m[8][0][0] === 'Guarded' ? 'GUARD' : m[8][0][0] === 'DodgeUp' ? 'DODGE' : m[8][0][0].toUpperCase()) : '-'; }
  // a move as a token: a ring in the colour of the item it comes from, a cut gem in the colour of what it is for, a picture of what it does, its damage on a plate
  tok(m, turn) {
    var col = this.ROLE[m[4]][1], rc = this.RAR[m[3]], L = this.tone(rc, 0.62), D = this.tone(rc, -0.55);
    return { ring: 'background:conic-gradient(from ' + Math.round(turn) + 'deg,' + L + ',' + rc + ',' + D + ',' + rc + ',' + L + ',' + rc + ',' + D + ',' + rc + ',' + L + ');box-shadow:0 4px 10px rgba(0,0,0,.65),0 0 12px ' + rc + '88',
      gem: 'background:conic-gradient(from 20deg,rgba(255,255,255,.26) 0 12%,rgba(0,0,0,0) 12% 25%,rgba(0,0,0,.2) 25% 38%,rgba(0,0,0,0) 38% 50%,rgba(255,255,255,.18) 50% 62%,rgba(0,0,0,0) 62% 75%,rgba(0,0,0,.24) 75% 88%,rgba(0,0,0,0) 88%),radial-gradient(circle at 34% 24%,' + this.tone(col, 0.7) + ',' + col + ' 46%,' + this.tone(col, -0.62) + ' 100%);box-shadow:inset 0 -5px 9px rgba(0,0,0,.45),inset 0 2px 3px rgba(255,255,255,.55)',
      icon: this.ICON[this.pic(m)], plate: 'border:1.5px solid ' + col + (m[5] ? '' : ';font-size:8.5px;letter-spacing:.6px'), num: this.face(m) };
  }
  // one move, in words. Built from the move's own data, so it reads right for any move the game has or gets
  words(m) {
    var L = [], K = this.K, n = function (t) { return t + (t === 1 ? ' turn' : ' turns'); };
    m[8].forEach(function (f) { var t = f[1];
      L.push(f[0] === 'Exposed' ? 'Cracks their guard: every hit lands ' + K.exposed + '% harder for ' + n(t) + '.' : f[0] === 'Burn' ? 'Sets them alight: ' + K.burn + '% a turn for ' + n(t) + '.' : f[0] === 'Bleed' ? 'Opens a wound that takes ' + K.bleed + '% a turn for ' + n(t) + '.'
        : f[0] === 'Weakened' ? 'Tires their arm: they hit ' + K.weak + '% softer for ' + n(t) + '.' : f[0] === 'Guarded' ? 'You brace. Blows land softer for ' + n(t) + '.' : f[0] === 'DodgeUp' ? 'You read the next move: dodge +' + f[2] + ' for ' + n(t) + '.' : f[0] === 'Focused' ? 'Eyes sharp: +15 crit for ' + n(t) + '.'
        : f[0] === '_SelfDamage' ? 'It bites back: ' + Math.round(f[2] * 100) + '% of your own HP.' : f[0] + ' for ' + n(t) + '.'); });
    if (m[9]) { var ask = this.ASK[m[9][0]]; L.push(ask ? 'On ' + this.ST[ask][2] + ' it hits ' + m[9][1] + '% harder.' : m[9][0] === 'targetBelow40' ? 'A finisher: ' + m[9][1] + '% harder once they are under 40% HP.' : m[9][0] === 'selfBelow40' ? 'Cornered, under 40% HP, you hit ' + m[9][1] + '% harder.' : '+' + m[9][1] + '% when the moment is right.'); }
    return L.length ? L.join(' ') : m[5] ? 'No tricks. It is always ready.' : 'It does what it says.';
  }
  // the one change worth making, said plainly: [the words, the button, the move the button adds]
  advice() {
    var M = this.M, sg = this.suggest(this.load), co = this.combos(this.load), guard = this.load.some(function (i) { return i >= 0 && M[i][4] === 'UTILITY'; });
    if (this.held >= 0) return ['Your seal is full. Tap the move that ' + M[this.held][0] + ' should replace.', '', -1];
    if (sg) return [M[sg[1]][0] + ' hits ' + sg[3] + '% harder on ' + this.ST[sg[2]][2] + ', and nothing on your seal ' + this.ST[sg[2]][4] + '. ' + M[sg[0]][0] + ' does.', 'ADD ' + M[sg[0]][0].toUpperCase(), sg[0]];
    if (co.length) return [M[co[0][0]][0] + ' ' + this.ST[co[0][2]][3] + ', and ' + M[co[0][1]][0] + ' goes through it for ' + co[0][3] + '% more. ' + (guard ? 'That is the whole art.' : 'Good. But nothing here protects you, and bosses hit back.'), '', -1];
    if (!guard) return ['All blade, no shield. Nothing on your seal protects you, and bosses hit back.', '', -1];
    return ['Change one move and watch the dummy tell you if it was wise.', '', -1];
  }
  hit(n) {   // turn n lands on the dummy
    var e = this.rh.ev[n], m = e.i >= 0 ? this.M[e.i] : null, col = m ? this.ROLE[m[4]][1] : '#B9C7E0', D = this.DUMMY, big = e.met || e.dmg >= 400, c8 = this.rgb(col), rgb = [c8[0] / 255, c8[1] / 255, c8[2] / 255], q, a, v;
    if (e.dmg > 0) { this.numList.push({ x: D[0] - (n % 2 ? 20 : 150), y: D[1] - 76 - (n % 2 ? 0 : 14), text: e.dmg + '%', size: big ? 48 : 32, col: e.met ? '#FFE7A0' : '#FFFFFF', at: this.clock, life: 1050 }); this.shake = big ? 12 : 5; this.hitAt = this.clock; this.hitCol = rgb;
      for (q = 0; q < (big ? 40 : 16); q++) { a = this.rand() * 6.283; v = 120 + this.rand() * (big ? 460 : 260); this.gp.push({ x: D[0], y: D[1], vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, g: 500, s: 4 + this.rand() * 6, c: rgb, a: 1, l: 0, m: 0.4 + this.rand() * 0.5 }); }
      this.fxs.push({ x: D[0], y: D[1], s: big ? 440 : 260, kind: 1, col: rgb, at: this.clock, life: 520 }, { x: D[0], y: D[1], s: big ? 520 : 240, kind: 3, col: [1, 0.95, 0.8], at: this.clock, life: big ? 420 : 260, rot: 0.6 + this.rand() }); }
    if (e.met) { this.stopUntil = this.clock + this.K.stopMs; this.numList.push({ x: D[0] - 190, y: D[1] - 150, text: 'COMBO  +' + e.pct + '%', size: 30, col: '#FFC440', at: this.clock + 60, life: 1100 }); }
    else if (e.ex && e.dmg > 0) this.numList.push({ x: D[0] - 140, y: D[1] - 122, text: '+' + this.K.exposed + '%  GUARD OPEN', size: 16, col: '#FF9A3C', at: this.clock + 90, life: 700 });
    if (this.numList.length > 9) this.numList.splice(0, this.numList.length - 9);
    if (e.k >= 0) this.popAt['k' + e.k] = this.clock - 110;
    if (this.rh.loud) { this.snd(m && m[4] !== 'BASIC' ? (e.dmg >= 300 ? 'hit' : m[8].length && m[8][0][0] === 'Burn' ? 'ignite' : 'cut') : 'cut', big ? 0.5 : 0.3, 1 + (this.rand() - 0.5) * 0.12); if (e.met) { this.snd('slam', 0.45); this.snd('ding', 0.4, 1.3, 0.05); } }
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
    var c = this.clock, K = this.K, rh = this.rh, T = K.turnMs, i, D = this.DUMMY;
    if (c < this.stopUntil) rh.at += dtm * 0.85;      // a combo landed: the rehearsal holds its breath
    var tau = c - rh.at;
    this.shake *= Math.pow(0.02, dt);
    if (tau >= 0) {
      var n = Math.min(K.turns - 1, Math.floor(tau / T));
      for (var q = 0; q <= n; q++) { var ph = (tau - q * T) / T, e = rh.ev[q];
        if (ph >= 0.30 && !rh.fired['h' + q]) { rh.fired['h' + q] = 1; this.hit(q); }
        if (ph >= 0.66 && !rh.fired['t' + q]) { rh.fired['t' + q] = 1; for (var j = 0; j < e.ticks.length; j++) this.numList.push({ x: D[0] + 46 + j * 50, y: D[1] + 30, text: String(e.ticks[j][1]), size: 20, col: this.ST[e.ticks[j][0]][1], at: c + j * 80, life: 900 }); } }
      if (tau >= K.turns * T + 250 && !rh.ended) { rh.ended = true; this.endAt = c; if (rh.total > this.bestSeen) this.bestSeen = rh.total; if (rh.loud) { this.snd('power', 0.4); if (this.lastDelta > 0) this.snd('glory', 0.45, 1, 0.15); } }
      if (tau >= K.turns * T + K.holdMs) { this.rehearse(false); this.lastDelta = 0; }
    }
    // the stream that rises out of the seal, and what the dummy is suffering
    this.emit += dt * 26; while (this.emit >= 1) { this.emit -= 1; this.gp.push({ x: this.SEAL[0] + (this.rand() - 0.5) * 46, y: this.SEAL[1] - 20 - this.rand() * 30, vx: 14 + this.rand() * 34, vy: -(70 + this.rand() * 110), g: -30, s: 2 + this.rand() * 3.5, c: [0.75, 0.5, 1], a: 1, l: 0, m: 1.6 + this.rand() * 1.6 }); }
    var st = this.statusNow();
    if (st.Burn) for (i = 0; i < 2; i++) this.gp.push({ x: D[0] + (this.rand() - 0.5) * 70, y: D[1] + 150 - this.rand() * 200, vx: (this.rand() - 0.5) * 20, vy: -(60 + this.rand() * 110), g: -40, s: 4 + this.rand() * 6, c: [1, 0.45 + this.rand() * 0.3, 0.1], a: 1, l: 0, m: 0.5 + this.rand() * 0.5 });
    if (st.Bleed && this.rand() < 0.4) this.gp.push({ x: D[0] + (this.rand() - 0.5) * 50, y: D[1] + this.rand() * 60, vx: (this.rand() - 0.5) * 16, vy: 20, g: 520, s: 3.5 + this.rand() * 3, c: [1, 0.2, 0.25], a: 1, l: 0, m: 0.7 });
    var out = []; for (i = 0; i < this.gp.length; i++) { var p = this.gp[i]; p.l += dt; if (p.l >= p.m) continue; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; out.push(p); } this.gp = out;
    this.fxs = this.fxs.filter(function (x) { return c - x.at < x.life; });
    this.numList = this.numList.filter(function (m) { return c - m.at < m.life; });
    if (this.musicBackAt >= 0 && c >= this.musicBackAt) { this.musicBackAt = -1; this.loop('music', this.MUSIC, 1, 3); }
    if (this.au) this.auMeter();
    if (this.glOk) { try { this.glFrame(this.state3d()); } catch (x) { this.glErr = String(x); this.glOk = false; } }
    this.setState({ t: c });
  }
  turnNow() { var tau = this.clock - this.rh.at, T = this.K.turnMs; if (tau < 0) return [-1, 0]; var n = Math.floor(tau / T); return n >= this.K.turns ? [this.K.turns, 1] : [n, (tau - n * T) / T]; }
  statusNow() { var tn = this.turnNow(), n = tn[0], ev = this.rh.ev; if (n < 0) return {}; if (n >= this.K.turns) return ev[this.K.turns - 1].after; return tn[1] >= 0.30 ? ev[n].show : n > 0 ? ev[n - 1].after : {}; }
  state3d() {
    var c = this.clock, t = c / 1000, cl = function (x) { return Math.max(0, Math.min(1, x)); }, tn = this.turnNow(), n = tn[0], ph = tn[1], D = this.DUMMY, hk = cl(1 - (c - this.hitAt) / 420), st = this.statusNow(), stop = c < this.stopUntil ? 1 : 0, i;
    var S = { dim: 1 - 0.25 * stop, px: [1 / 768, 1 / 384], crew: [], fx: [], zoom: 1 + 0.012 * hk + 0.05 * stop, focus: D, shake: [(Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake], flash: 0.10 * hk * hk + 0.12 * stop, flashCol: stop ? [1, 0.8, 0.35] : this.hitCol, vig: 0.3 + 0.25 * stop, shock: [D[0], D[1], hk > 0 ? (1 - hk) * 0.32 : 9, hk > 0 ? hk * 0.9 : 0], bloom: 0.5 + 0.25 * hk + 0.3 * stop };
    S.fx.push({ x: this.SEAL[0], y: this.SEAL[1] - 20, s: 230, kind: 0, col: [0.7, 0.4, 1], a: 0.26 + 0.06 * Math.sin(t * 2.3) });
    for (i = 0; i < this.K.open; i++) if (this.load[i] >= 0) { var rc = this.rgb(this.ROLE[this.M[this.load[i]][4]][1]); S.fx.push({ x: this.SOCK[i][0], y: this.SOCK[i][1] + 26, s: 120, kind: 0, col: [rc[0] / 255, rc[1] / 255, rc[2] / 255], a: 0.30 }); }      // each token lights the stone under it
    if (st.Exposed) S.fx.push({ x: D[0], y: D[1] + 30, s: 250, kind: 1, col: [1, 0.6, 0.2], a: 0.55 + 0.2 * Math.sin(t * 7), k: 0.62 + 0.03 * Math.sin(t * 7) });
    if (st.Burn) S.fx.push({ x: D[0], y: D[1] + 80, s: 300, kind: 0, col: [1, 0.45, 0.1], a: 0.4 + 0.1 * Math.sin(t * 11) });
    if (n >= 0 && n < this.K.turns && ph < 0.30) { var e = this.rh.ev[n], from = e.k >= 0 ? this.SOCK[e.k] : [this.SEAL[0], this.SEAL[1] - 40], m = e.i >= 0 ? this.M[e.i] : null, c8 = this.rgb(m ? this.ROLE[m[4]][1] : '#B9C7E0'), k = ph / 0.30, kk = k * k, rgb = [c8[0] / 255, c8[1] / 255, c8[2] / 255];
      if (!m || m[5] > 0) { var x = from[0] + (D[0] - from[0]) * kk, y = from[1] + (D[1] - from[1]) * kk - 150 * Math.sin(k * 3.1416) * (1 - k * 0.4); S.fx.push({ x: x, y: y, s: 130, kind: 0, col: rgb, a: 1 }, { x: x, y: y, s: 70, kind: 3, col: [1, 1, 1], a: 0.9, rot: t * 9 });
        for (i = 0; i < 3; i++) this.gp.push({ x: x + (Math.random() - 0.5) * 12, y: y + (Math.random() - 0.5) * 12, vx: (Math.random() - 0.5) * 40, vy: (Math.random() - 0.5) * 40, g: 0, s: 5 + Math.random() * 6, c: rgb, a: 1, l: 0, m: 0.3 }); }
      else S.fx.push({ x: from[0], y: from[1], s: 280 * k, kind: 1, col: rgb, a: 1 - k, k: 0.8 }); }
    for (i = 0; i < this.fxs.length; i++) { var f = this.fxs[i], fk = (c - f.at) / f.life; if (fk < 0) continue; S.fx.push({ x: f.x, y: f.y, s: f.s, kind: f.kind, col: f.col, a: (1 - fk) * 0.85, k: fk * 0.95, rot: f.rot || fk }); }
    return S;
  }
  renderVals() {
    this.setup();
    var self = this, c = this.clock, t = c / 1000, M = this.M, K = this.K, R = this.ROLE, none = 'display:none', cl = function (x) { return Math.max(0, Math.min(1, x)); };
    var tn = this.turnNow(), n = tn[0], ph = tn[1], rh = this.rh, st = this.statusNow(), co = this.combos(this.load), syn = this.synergy(this.load), adv = this.advice(), sg = adv[2], f = this.focus, fm = f >= 0 ? M[f] : null;
    var cdBefore = n > 0 && n <= K.turns ? rh.ev[Math.min(n, K.turns) - 1].cd : {}, firing = n >= 0 && n < K.turns ? rh.ev[n] : null;
    var gold = ';outline:3px solid #FFC440;outline-offset:2px;border-radius:50%', dash = function (s) { return ';outline:2.5px dashed rgba(255,196,64,' + (0.55 + 0.4 * Math.sin(t * 6 + s)).toFixed(2) + ');outline-offset:2px;border-radius:50%'; };
    var socks = this.SOCK.map(function (p, k) { var i = self.load[k], locked = k >= K.open, sel = self.sel === k, aim = self.held >= 0 && !locked, pp = self.popAt['k' + k], pk = pp ? cl(1 - Math.abs(c - pp - 110) / 260) : 0, fire = firing && firing.k === k && ph < 0.34 ? 1 - ph / 0.34 : 0, base = 'left:' + (p[0] - 38) + 'px;top:' + (p[1] - 35) + 'px;transform:scale(' + (1 + 0.22 * pk + 0.18 * fire).toFixed(3) + ') translateY(' + (-12 * fire).toFixed(1) + 'px);';
      if (locked || i < 0) { var hot = !locked && (sel || aim); return { tap: self.onSock[k], style: base, ring: 'background:rgba(12,10,28,.62);border:2.5px dashed ' + (hot ? '#FFC440' : locked ? 'rgba(217,184,255,.6)' : 'rgba(255,255,255,.55)') + ';box-sizing:border-box' + (hot ? ';box-shadow:0 0 ' + (16 + 7 * Math.sin(t * 5)).toFixed(0) + 'px rgba(255,190,50,.85)' : ''), gem: none, icon: self.ICON[locked ? 'lock' : 'plus'] + ';opacity:' + (locked ? '.8' : '.7') + ';top:18px', plate: none, num: '', name: locked ? 'LOCKED' : 'EMPTY', nameStyle: 'color:' + (locked ? '#D9B8FF' : '#C9D6EC') + (k === 0 || k === 4 || k === 5 ? ';top:-15px' : ';top:74px'), cd: '', cdStyle: none }; }
      var m = M[i], left = cdBefore[i] || 0, wait = left > 0 && !fire, tk = self.tok(m, t * (fire ? 420 : 24) + k * 60);
      return { tap: self.onSock[k], style: base + (wait ? 'filter:brightness(.6) saturate(.55);' : ''), ring: tk.ring + (sel ? gold : aim ? dash(k) : ''), gem: tk.gem, icon: tk.icon, plate: tk.plate, num: tk.num, name: m[0].toUpperCase(), nameStyle: 'color:#fff' + (k === 0 || k === 4 ? ';top:-15px' : ''), cd: wait ? String(left) : '', cdStyle: wait ? 'background:#0A0E1E;color:#fff;border:1.5px solid rgba(255,255,255,.7)' : none }; });
    var rows = this.SRC.map(function (s, k) { var col = self.RAR[s.rar], on = fm && fm.src === k;
      return { style: 'top:' + (92 + k * 104) + 'px;background:linear-gradient(90deg,' + col + (on ? '30' : '18') + ',rgba(255,255,255,.02));border:1px solid ' + col + (on ? '88' : '33'), halo: 'background:radial-gradient(circle,' + col + '77,rgba(0,0,0,0) 70%)', icon: s.icon + ';filter:drop-shadow(0 4px 6px rgba(0,0,0,.6));transform:translateY(' + (2.5 * Math.sin(t * 1.4 + k * 1.7)).toFixed(1) + 'px)', kind: s.kind, name: s.name.toUpperCase() + '   ·   ' + s.moves.length + (s.moves.length === 1 ? ' MOVE' : ' MOVES'), nameStyle: 'color:' + col }; });
    var ars = M.map(function (m, i) { var k = self.load.indexOf(i), hint = sg === i, held = self.held === i, foc = self.focus === i, tk = self.tok(m, i * 47);
      return { tap: self.onMove[i], style: 'left:' + (112 + m.pos * 84) + 'px;top:' + (92 + m.src * 104 + 24) + 'px', ring: tk.ring + (held || foc ? gold : hint ? dash(0) : '') + (k >= 0 ? ';opacity:.45' : ''), gem: tk.gem + (k >= 0 ? ';opacity:.4' : ''), icon: tk.icon + (k >= 0 ? ';opacity:.45' : ''), plate: tk.plate + (k >= 0 ? ';opacity:.55' : ''), num: tk.num, name: m[0], nameStyle: 'color:' + (k >= 0 ? '#8FA0C2' : '#fff') + ';white-space:nowrap;overflow:visible;transform-origin:50% 0;transform:scaleX(' + Math.min(1, 80 / (m[0].length * 6.4)).toFixed(3) + ')',      // one line always: a long name is narrowed to fit under its orb instead of wrapping onto the row's edge
        tag: k >= 0 ? 'IN USE' : hint ? 'ADD' : '', tagStyle: k >= 0 ? 'background:#0B2A10;color:#7BF0A4;border:1px solid rgba(123,240,164,.7)' : hint ? 'background:#FFC440;color:#2A1406;border:1px solid #2A1406' : none }; });
    var line = function (a, b, col, w, alpha) { var dx = b[0] - a[0], dy = b[1] - a[1]; return { style: 'left:' + a[0] + 'px;top:' + a[1] + 'px;width:' + Math.sqrt(dx * dx + dy * dy).toFixed(1) + 'px;height:' + w + 'px;transform:rotate(' + (Math.atan2(dy, dx) * 57.2958).toFixed(2) + 'deg);background:' + col + ';box-shadow:0 0 12px ' + col + ';opacity:' + alpha.toFixed(2) }; };
    var links = co.map(function (x) { return line(self.SOCK[x[4]], self.SOCK[x[5]], '#FFC440', 4, 0.6 + 0.3 * Math.sin(t * 5)); });
    if (syn[1]) { var ks = []; this.load.forEach(function (i, k) { if (i >= 0 && M[i][1] === syn[0]) ks.push(k); }); var colS = this.RAR[M[this.load[ks[0]]][3]]; for (var q = 0; q < ks.length; q++) links.push(line(this.SOCK[ks[q]], this.SOCK[ks[(q + 1) % ks.length]], colS, 2, 0.55)); }
    var stats = Object.keys(st).map(function (key, j) { var d = self.ST[key]; return { t: d[0], n: st[key] + (st[key] === 1 ? ' turn' : ' turns'), icon: self.ICON[d[5]], style: 'left:1090px;top:' + (150 + j * 34) + 'px;background:rgba(10,8,20,.92);color:' + d[1] + ';border:1.5px solid ' + d[1] + ';box-shadow:0 0 12px ' + d[1] + '77' }; });
    if (syn[1]) stats.push({ t: syn[2] + ' MOVES FROM ONE ITEM', n: '+' + syn[1] + '%', icon: this.ICON.burst, style: 'left:486px;top:646px;background:rgba(10,8,20,.92);color:#D9B8FF;border:1.5px solid rgba(217,184,255,.7);display:none' });
    var done = n >= K.turns, sum = n < 0 ? 0 : done ? rh.total : (n > 0 ? rh.ev[n - 1].sum : 0) + (ph >= 0.30 ? rh.ev[n].dmg : 0) + (ph >= 0.66 ? rh.ev[n].sum - (n > 0 ? rh.ev[n - 1].sum : 0) - rh.ev[n].dmg : 0), ek = done ? cl(1 - (c - (this.endAt || 0)) / 500) : 0, on = fm ? this.load.indexOf(f) >= 0 : false;
    var btn = fm ? (on ? 'TAKE IT OFF' : this.held === f ? 'NEVER MIND' : 'ADD TO THE SEAL') : f === -1 ? adv[1] : '';
    return {
      tabs: this.tabs, socks: socks, rows: rows, ars: ars, links: links, stats: stats, bgStyle: 'background-image:url(' + this.A.dojo + ')',
      ringA: 'transform:rotate(' + (t * 14 % 360).toFixed(1) + 'deg);opacity:' + (0.75 + 0.2 * Math.sin(t * 2)).toFixed(2), ringB: 'transform:rotate(' + (-t * 22 % 360).toFixed(1) + 'deg)',
      pips: rh.ev.map(function (e, i) { var played = n > i || (n === i && ph >= 0.30), col = e.i >= 0 ? R[M[e.i][4]][1] : '#B9C7E0'; return { style: 'left:' + (i * 37.5) + 'px;' + (played ? 'background:' + col + ';box-shadow:0 0 8px ' + col : n === i ? 'background:rgba(255,255,255,.35);border:1.5px solid #fff' : 'background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.25)') + (e.met && played ? ';outline:2px solid #FFC440;outline-offset:1px' : '') }; }),
      nums: this.numList.map(function (m) { var kk = (c - m.at) / m.life; if (kk < 0) return { text: '', style: none }; var pp = cl(kk / 0.08); return { text: m.text, style: 'left:' + m.x.toFixed(0) + 'px;top:' + (m.y - 46 * kk).toFixed(1) + 'px;font-size:' + m.size + 'px;color:' + m.col + ';opacity:' + cl((1 - kk) / 0.3).toFixed(2) + ';transform:scale(' + (0.5 + 0.5 * pp + 0.4 * Math.max(0, 1 - kk / 0.12)).toFixed(2) + ')' }; }),
      turnText: n < 0 ? 'THE REHEARSAL  ·  TEN TURNS' : done ? 'TEN TURNS, ALL TOLD' : 'TURN ' + (n + 1) + ' OF ' + K.turns + (firing && firing.i >= 0 ? '  ·  ' + M[firing.i][0].toUpperCase() : firing ? '  ·  A BARE PUNCH' : ''), totalText: Math.round(sum).toLocaleString('en-US') + '%', totalStyle: 'color:' + (done ? '#FFE7A0' : '#fff') + ';transform:scale(' + (1 + 0.22 * ek).toFixed(3) + ')',
      bestText: done ? (this.lastDelta > 0 ? '+' + this.lastDelta.toLocaleString('en-US') + ' BETTER THAN BEFORE' : this.lastDelta < 0 ? Math.abs(this.lastDelta).toLocaleString('en-US') + ' WORSE THAN BEFORE' : this.bestSeen > rh.total ? 'YOUR BEST: ' + this.bestSeen.toLocaleString('en-US') + '%' : 'OF YOUR DAMAGE, IN TEN TURNS') : this.bestSeen ? 'YOUR BEST: ' + this.bestSeen.toLocaleString('en-US') + '%' : 'OF YOUR DAMAGE', bestStyle: 'color:' + (done && this.lastDelta > 0 ? '#7BF0A4' : done && this.lastDelta < 0 ? '#FF9A8A' : '#D9B8FF'),
      dName: f === -2 ? 'A SIXTH MOVE' : f === -3 ? 'AN EMPTY PLACE' : fm ? fm[0].toUpperCase() : 'THE OLD MASTER', dRole: fm ? R[fm[4]][0] : '', dRoleStyle: fm ? 'background:' + R[fm[4]][1] : none,
      dMeta: fm ? (fm[5] ? fm[5] + '% of your damage' : 'no blow') + '  ·  ' + (fm[6] ? 'ready every ' + (fm[6] + 1) + ' turns' : 'always ready') : f === -2 ? 'locked' : f === -3 ? 'on your seal' : 'on your five moves',
      dLine: f === -2 ? 'Locked. Skill Scroll III opens it. So does an Archaeologist in your crew.' : f === -3 ? 'Tap any move on the shelves above and it lands here.' : fm && this.held === f ? 'Your seal is full. Tap the move on the seal that ' + fm[0] + ' should replace.' : fm ? this.words(fm) : adv[0], dLineStyle: 'right:' + (btn ? 150 : 14) + 'px',
      dTap: this.onScroll, dBtn: btn, dBtnStyle: btn ? (fm && (on || this.held === f) ? 'background:linear-gradient(180deg,#F1E3C4,#CDB489);box-shadow:0 4px 0 #7A5A28' : '') : none,
      againTap: this.onAgain, bestTap: this.onBest, pickText: rh.total >= this.bestLoad.total ? 'AT ITS BEST' : 'PICK FOR ME', pickStyle: rh.total >= this.bestLoad.total ? 'background:rgba(123,240,164,.14);color:#7BF0A4;border:1.5px solid rgba(123,240,164,.6)' : 'background:linear-gradient(180deg,#FFE27A,#FFB428 55%,#D98A10);color:#2A1406;border:2px solid #2A1406;box-shadow:0 4px 0 #7A4A08'
    };
  }
}
