/* THE LEVER (brief 317-F2, 2026-12-17): TRAINING bought with doubloons, right in the fight. Loaded by shellbridge.js (index.html belongs to 317-F1).
   What it does:
   1. PLAYER.training = { dmg, crew, coins } (levels), saved with the shell (PLAYER.changed('training') + SHELL.save()). DATA-CONTRACT.md section 5.
   2. window.TRAIN.mul(kind) for the fight (slice.js, brief 317-F1): 'dmg' = the captain's damage, 'crew' = the crew's max HP, 'coins' = the doubloons the fight pays. 1 at level 0.
   3. THE TRAIN BUTTON on the fight's HUD (left, under the goal sign): quiet (dark plate) when nothing is affordable, GOLD and bobbing when a row is; a thin bar fills toward
      the cheapest row. One tap opens a small panel INSIDE the fight (the fight keeps running behind it; a tap anywhere outside closes it): three rows, level, the effect in plain
      words, the cost, BUY. A buy pops on the captain (DAMAGE), the crew (CREW) or the coin counter (COINS).
   4. ON DEFEAT: a TRAIN box beside the defeat panel's HOP BACK IN, with the plain line "YOU LOST BY 29%" / "DAMAGE +8% FOR 330". A tap on it also pauses the auto hop
      (defeat.js pauses on any pointerdown inside its root).
   THE NUMBERS ARE MINE (my version, not decided by him): the KNOB table below; how they were chosen is in NOTES-lever.md.
   Test hooks: TRAIN.state(), TRAIN.buy(k), TRAIN.open(b), TRAIN.cost(k), TRAIN.level(k), TRAIN.log. */
(function () {
  'use strict';
  /* ------------------------------------------------------------ THE KNOBS (mine) */
  var KN = {
    rows: [
      { k: 'dmg', name: 'DAMAGE', word: 'DAMAGE', base: 280, grow: 1.18, per: 0.25, icon: 'sword' },     /* [318-B] each level +25% of the captain's AND the crew's damage (additive: L3 = +75%); was +8% captain only (not felt) */
      { k: 'crew', name: 'CREW', word: 'CREW HP', base: 300, grow: 1.20, per: 0.15, icon: 'heart' },     /* each level +15% of the crew's max HP */
      { k: 'coins', name: 'COINS', word: 'DOUBLOONS', base: 340, grow: 1.25, per: 0.06, icon: 'coin' }   /* each level +6% of every doubloon the fight pays */
    ],
    round: 5,            /* costs are rounded to 5 */
    maxLv: 99,
    popMs: 1200,         /* the buy pop */
    powHits: 3,          /* [318-B] after a DAMAGE buy the next 3 captain blows flash gold (SLICE.powerUp) */
    defeatAt: 3400       /* the defeat box arrives with HOP BACK IN (defeat.js T.end) */
  };
  var ROW = {}; KN.rows.forEach(function (r) { ROW[r.k] = r; });

  var SL = window.SLICE, P = window.PLAYER, inGame = !!(P && window.SHELL && SHELL.el);
  var LOCAL = { dmg: 0, crew: 0, coins: 0 };
  function T() { if (!inGame) return LOCAL; var t = P.training; if (!t || typeof t !== 'object') t = P.training = { dmg: 0, crew: 0, coins: 0 };
    KN.rows.forEach(function (r) { var v = Math.floor(+t[r.k]); t[r.k] = isFinite(v) && v > 0 ? Math.min(KN.maxLv, v) : 0; }); return t; }
  function level(k) { return ROW[k] ? (T()[k] | 0) : 0; }
  function mul(k) { var r = ROW[k]; return r ? 1 + r.per * level(k) : 1; }
  function cost(k, L) { var r = ROW[k]; if (!r) return Infinity; if (L === undefined) L = level(k); return Math.round(r.base * Math.pow(r.grow, L) / KN.round) * KN.round; }
  function wallet() { try { if (inGame) return Math.floor(+P.beli || 0); return SL && SL.state ? (SL.state().coins | 0) : 0; } catch (e) { return 0; } }
  function pay(n) { if (inGame) { P.beli = Math.max(0, (+P.beli || 0) - n); try { P.changed('beli'); } catch (e) { } } else if (SL && SL.addCoins) SL.addCoins(-n); }
  function cheapest() { var best = null; KN.rows.forEach(function (r) { var c = cost(r.k); if (level(r.k) < KN.maxLv && (!best || c < best.c)) best = { k: r.k, c: c }; }); return best; }
  function pct(x) { return Math.round(x * 100); }
  function fmt(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  var LOG = [], LIS = [];
  function emit(n, d) { LOG.push([n, d, Math.round(performance.now())]); if (LOG.length > 200) LOG.shift(); LIS.forEach(function (f) { try { f(n, d); } catch (e) { } }); }

  /* the contract with slice.js (317-F1): replaces the stub shellbridge.js put up */
  window.TRAIN = { mul: mul, level: level, cost: function (k) { return cost(k); }, knobs: KN, log: LOG, on: function (f) { LIS.push(f); },
    buy: function (k) { return buy(k, 'test'); }, open: function (b) { open(b); return isOpen; },
    state: function () { var t = T(), c = cheapest(); return { inGame: inGame, levels: { dmg: t.dmg, crew: t.crew, coins: t.coins }, mul: { dmg: mul('dmg'), crew: mul('crew'), coins: mul('coins') },
      cost: { dmg: cost('dmg'), crew: cost('crew'), coins: cost('coins') }, wallet: wallet(), lit: !!(c && wallet() >= c.c), open: isOpen, where: where, defeatShown: !!(dbox && dbox.classList.contains('on')), defeatLine: dbox ? dline.textContent + ' | ' + dline2.textContent : '' }; } };

  var hud = document.getElementById('hud'), stage = document.getElementById('stage');
  if (!hud || !stage) return;

  /* ------------------------------------------------------------ pixel icons (the HUD's own recipe: a map, an outline of the ink colour, drawn at a whole scale) */
  var INK = '#0A0503';
  var ICONS = {
    sword: { pal: { a: '#F4F8FF', b: '#9FB2E0', c: '#FFC440', d: '#A8733E' }, map: [
      '........aa', '.......aab', '......aab.', '.....aab..', '....aab...', '.c.aab....', '.ccab.....', '..cc......', '.dccc.....', 'dd..c.....'] },
    heart: { pal: { a: '#FF9AB4', b: '#FF3C6E', c: '#B81A44', w: '#FFFFFF' }, map: [
      '.bb..bb.', 'bwab.bab', 'babbbbbb', 'bbbbbbbc', '.bbbbbc.', '..bbbc..', '...bc...'] },
    coin: { pal: { a: '#FFF0A8', b: '#FFC440', c: '#E07A10' }, map: [
      '..aaaa..', '.abbbba.', 'abbccbbc', 'abcbbcbc', 'abcbbcbc', 'abbccbbc', '.bbbbbc.', '..cccc..'] },
    arm: { pal: { a: '#FFF0A8', b: '#FFC440', c: '#E07A10', d: '#A8500A' }, map: [   /* TRAIN: a gold arrow up */
      '....ab....', '...abbc...', '..abbbbc..', '.abbbbbbc.', 'abbbbbbbbc', 'dddabbcddd', '...abbc...', '...abbc...', '...abbc...', '...dddd...'] }
  };
  function icon(name, k) { var I = ICONS[name], h = I.map.length, w = I.map[0].length, c = document.createElement('canvas'); c.width = (w + 2) * k; c.height = (h + 2) * k;
    var x = c.getContext('2d'); function at(X, Y) { return Y < 0 || Y >= h || X < 0 || X >= w ? '.' : I.map[Y][X]; }
    for (var Y = -1; Y <= h; Y++) for (var X = -1; X <= w; X++) { var ch = at(X, Y); if (ch !== '.') x.fillStyle = I.pal[ch];
      else if (at(X - 1, Y) !== '.' || at(X + 1, Y) !== '.' || at(X, Y - 1) !== '.' || at(X, Y + 1) !== '.') x.fillStyle = INK; else continue; x.fillRect((X + 1) * k, (Y + 1) * k, k, k); }
    return c; }

  /* ------------------------------------------------------------ the DOM */
  function mk(tag, cls, par, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; if (par) par.appendChild(e); return e; }
  function again(e, cls) { e.classList.remove(cls); void e.offsetWidth; e.classList.add(cls); }
  function vars(e) { try { var cs = getComputedStyle(hud); ['--h-plate', '--h-cast', '--h-off', '--h-buy', '--h-sign', '--h-org'].forEach(function (v) { var s = cs.getPropertyValue(v); if (s) e.style.setProperty(v, s.trim()); }); } catch (er) { } }

  var btn = mk('div', 'h-pl h-btn h-sh tr-btn', hud); btn.setAttribute('data-k', 'train'); btn.appendChild(icon('arm', 3)); var bw = mk('div', 'tr-bw', btn); mk('b', '', bw, 'TRAIN'); var bcost = mk('i', '', bw, ''); var bbar = mk('u', '', btn); var bfill = mk('s', '', bbar);
  var panel = mk('div', 'h-pl tr-panel'); var ph = mk('div', 'tr-ph', panel); mk('b', '', ph, 'TRAINING'); var pwal = mk('i', '', ph, '');
  var rowsEl = {};
  KN.rows.forEach(function (r) { var e = mk('div', 'tr-row', panel); e.setAttribute('data-k', r.k); var ic = mk('div', 'tr-ic', e); ic.appendChild(icon(r.icon, 3));
    var mid = mk('div', 'tr-mid', e), top = mk('div', 'tr-top', mid); mk('b', '', top, r.name); var lv = mk('em', '', top, ''); var eff = mk('div', 'tr-eff', mid, ''); var now = mk('div', 'tr-now', mid, '');
    var buyB = mk('div', 'h-pl h-btn tr-buy', e); var bc = mk('div', 'tr-bc', buyB); bc.appendChild(icon('coin', 2)); var bn = mk('span', '', bc, ''); mk('b', '', buyB, 'BUY');
    buyB.addEventListener('pointerdown', function (ev) { ev.stopPropagation(); ev.preventDefault(); buy(r.k, 'tap'); });
    rowsEl[r.k] = { e: e, lv: lv, eff: eff, now: now, buy: buyB, cost: bn }; });
  /* the defeat box: lives inside defeat.js's root (so a tap there also pauses its auto hop) */
  var dbox = mk('div', 'tr-dbox'), dline = mk('div', 'tr-dl', dbox, ''), dline2 = mk('div', 'tr-dl2', dbox, ''), dbtn = mk('div', 'h-pl h-btn h-sh tr-dbtn', dbox); dbtn.appendChild(icon('arm', 3)); mk('b', '', dbtn, 'TRAIN');
  var pops = mk('div', 'tr-pops', hud);
  vars(btn); vars(panel); vars(dbox);
  hud.appendChild(panel);

  var isOpen = false, where = 'hud';
  function open(b) { b = !!b; if (b === isOpen) return; isOpen = b; panel.classList.toggle('on', b); btn.classList.toggle('open', b); if (b) { again(panel, 'in'); refresh(); } emit(b ? 'open' : 'close', where); }
  function place(w) { if (w === where && panel.parentNode) return; where = w; var root = w === 'defeat' ? document.querySelector('.d-root') : hud; if (!root) { root = hud; where = 'hud'; } root.appendChild(panel); panel.classList.toggle('dft', where === 'defeat'); }
  btn.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); place('hud'); open(!isOpen); });
  dbtn.addEventListener('pointerdown', function (e) { e.preventDefault(); place('defeat'); open(!isOpen); });   /* no stopPropagation: defeat.js pauses its count on this pointerdown */
  document.addEventListener('pointerdown', function (e) { if (!isOpen) return; var t = e.target; if (panel.contains(t) || btn.contains(t) || dbtn.contains(t)) return; open(false); }, true);
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && isOpen) open(false); });

  /* ------------------------------------------------------------ the buy and its pop */
  var SPOT = { dmg: { x: 396, y: 360, col: '#FFD23C' }, crew: { x: 250, y: 340, col: '#7CFFB0' }, coins: { x: 1170, y: 112, col: '#FFE27A' } };   /* the captain, the crew, the coin counter (stage px) */
  function popAt(k, txt, sub) { var s = SPOT[k], extra = []; if (k === 'coins' && window.HUD && HUD.target) { try { var tg = HUD.target('coins'); s = { x: tg.x, y: tg.y + 56, col: s.col }; } catch (e) { } }
    /* [318-C] DAMAGE pops over the captain's head, CREW over each standing mate (the big one over the first, a small +HP over the others), wherever the gap preset put them */
    if ((k === 'dmg' || k === 'crew') && SL && SL.spots) { try { var sp = SL.spots(); if (k === 'dmg') s = { x: sp.hero.x, y: sp.hero.y - 150, col: s.col };
      else { var ms = sp.crew.filter(function (m) { return !m.down; }); if (!ms.length) ms = sp.crew; if (ms.length) { s = { x: ms[0].x, y: ms[0].y - 150, col: s.col }; extra = ms.slice(1); } } } catch (e) { } }
    extra.forEach(function (m) { var q = mk('div', 'tr-pop tr-pop-s', pops); q.style.left = Math.round(m.x) + 'px'; q.style.top = Math.round(m.y - 130) + 'px'; q.style.setProperty('--c', s.col); mk('b', '', q, '+HP'); mk('u', '', q); setTimeout(function () { if (q.parentNode) q.parentNode.removeChild(q); }, KN.popMs + 100); });
    var p = mk('div', 'tr-pop', pops); p.style.left = Math.round(Math.max(190, Math.min(1090, s.x))) + 'px';   /* [318-C] kept inside the window */ p.style.top = Math.round(s.y) + 'px'; p.style.setProperty('--c', s.col); mk('b', '', p, txt); if (sub) mk('i', '', p, sub); mk('u', '', p);
    setTimeout(function () { if (p.parentNode) p.parentNode.removeChild(p); }, KN.popMs + 100); }
  function buy(k, how) { var r = ROW[k]; if (!r) return false; var c = cost(k); if (level(k) >= KN.maxLv || wallet() < c) { if (rowsEl[k]) again(rowsEl[k].buy, 'no'); emit('nobuy', { k: k, cost: c, wallet: wallet() }); return false; }
    pay(c); var t = T(); t[k] = level(k) + 1; if (inGame) { try { P.changed('training'); } catch (e) { } try { if (SHELL.save) SHELL.save(); } catch (e) { } }
    popAt(k, '+' + pct(r.per) + '% ' + r.word, 'LV ' + t[k]); if (k === 'dmg' && SL && SL.powerUp) { try { SL.powerUp(KN.powHits); } catch (e) { } }   /* [318-B] */ if (rowsEl[k]) again(rowsEl[k].e, 'got'); emit('buy', { k: k, lv: t[k], cost: c, how: how, mul: mul(k) }); refresh(); if (where === 'defeat') defeatText(); return true; }

  /* ------------------------------------------------------------ refresh (4x a second, and on every wallet change) */
  var lastLit = null;
  function refresh() { var w = wallet(), c = cheapest(), lit = !!(c && w >= c.c);
    btn.classList.toggle('lit', lit); if (lit !== lastLit) { if (lit) { again(btn, 'flash'); emit('lit', { wallet: w, cost: c.c, k: c.k }); } lastLit = lit; }
    bcost.textContent = c ? fmt(c.c) : 'MAX'; bfill.style.width = c ? Math.round(Math.min(1, w / c.c) * 100) + '%' : '100%';
    if (!isOpen) return; pwal.textContent = fmt(w);
    KN.rows.forEach(function (r) { var o = rowsEl[r.k], L = level(r.k), cc = cost(r.k), ok = w >= cc && L < KN.maxLv;
      o.lv.textContent = 'LV ' + L; o.eff.textContent = '+' + pct(r.per) + '% ' + r.word; o.now.textContent = L ? 'NOW +' + pct(r.per * L) + '%' : 'NOT TRAINED YET';
      o.cost.textContent = fmt(cc); o.buy.classList.toggle('ok', ok); o.e.classList.toggle('ok', ok); }); }
  setInterval(refresh, 250); if (inGame && P.on) P.on(function (w) { if (w === 'beli' || w === 'training') refresh(); }); refresh();

  /* ------------------------------------------------------------ the fight's moments */
  var dTimer = 0, dInfo = null;
  function defeatText() { if (!dInfo) return; var r = ROW.dmg; dline.textContent = dInfo.boss ? 'YOU LOST BY ' + dInfo.pct + '%' : 'YOU FELL AT WAVE ' + dInfo.wave;
    var c = cost('dmg'), w = wallet(); dline2.textContent = 'DAMAGE +' + pct(r.per) + '% FOR ' + fmt(c); dbox.classList.toggle('lit', w >= c || !!(cheapest() && w >= cheapest().c)); dbox.classList.toggle('short', w < c); }
  if (SL && SL.on) {
    SL.on('defeat', function (s) { var st = {}; try { st = SL.state() || {}; } catch (e) { } var b = st.boss && st.boss.max ? st.boss : null;
      dInfo = { boss: !!b, pct: b ? Math.max(1, Math.round(b.hp / b.max * 100)) : 0, wave: (s && s.wave) || st.wave || 1 }; open(false);
      clearTimeout(dTimer); dTimer = setTimeout(function () { var root = document.querySelector('.d-root'); if (!root) return; root.appendChild(dbox); defeatText(); dbox.classList.add('on'); again(dbox, 'in'); emit('defeat_box', dInfo); }, KN.defeatAt); });
    SL.on('hopback', function () { clearTimeout(dTimer); dbox.classList.remove('on'); if (where === 'defeat') { open(false); place('hud'); } dInfo = null; });
  }
  /* the chest reveal takes the HUD away: close the panel */
  if (window.MutationObserver) new MutationObserver(function () { if (hud.classList.contains('c2-out') && isOpen && where === 'hud') open(false); }).observe(hud, { attributes: true, attributeFilter: ['class'] });
})();
