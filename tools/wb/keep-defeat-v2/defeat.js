/* THE DEFEAT SCREEN v2 (brief 080, lane I). DOM only. The fight (slice.js) emits `defeat {..run summary..}` at the killing blow and restarts on SLICE.hopBackIn().
   A SEQUENCE timed from the killing blow (real ms, performance.now), every step a pure function of the time t so a skip just jumps t to the end:
     0-700    dark red vignette closes in from the edges (alpha to 0.45); the frame's buttons dim. (The fight canvas greys itself to 35% in slice.js render.)
     700      the title slams in (scale 1.7 -> 1.0 in 180 ms, 6 px shake) on a dark band at the top third
     900      DOWNED BY plate (who, and with what; left out when the log does not know who)
     1100     six rows, 220 ms apart, each counting up over 300 ms with a pop; a beaten best gets a gold BEST stamp AFTER its count (old best struck through beside it)
     2650     the NEAR-MISS line (boss HP left / waves from the boss / waves past the best) with its picture
     2950     THIS RUN vs BEST bars (wave reached), this run filling over 400 ms
     3400     HOP BACK IN pulses; AUTO: a ring drains over 5 s with "HOPPING BACK IN 5"; MANUAL: it waits
   A click or key after 600 ms jumps to the finished panel. On hop: the panel slides down and fades (250 ms), colour and vignette return over 300 ms.
   Test hooks: window.DEFEAT (state(), click(), rect(), rects(), skip(), times()). Phases kept for run2.js: 'seq' | 'count' | 'wait' | 'paused' | 'out'. */
(function () {
  'use strict';
  var SL = window.SLICE; if (!SL) return;
  var stage = document.getElementById('stage') || document.body, fight = document.getElementById('fight'), hud = document.getElementById('hud');
  function mk(tag, cls, parent, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; if (parent) parent.appendChild(e); return e; }
  function fmtN(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function fmtT(s) { s = Math.floor(s); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  function cl(u) { return Math.max(0, Math.min(1, u)); }
  function eo(u) { u = cl(u); return 1 - Math.pow(1 - u, 3); }
  function eio(u) { u = cl(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; }
  function backOut(u) { u = cl(u); var c = 1.7; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); }

  var T = { vig: 700, title: 700, titleMs: 180, by: 900, rows: 1100, rowGap: 220, rowMs: 300, stampMs: 120, near: 2650, cmp: 2950, cmpMs: 400, end: 3400, skipAfter: 600, autoMs: 5000 };
  var SKULL = '<svg viewBox="0 0 16 16" width="22" height="22" shape-rendering="crispEdges"><path fill="#E8DCC0" d="M4 2h8v1h1v1h1v6h-1v1h-1v3H4v-3H3v-1H2V4h1V3h1z"/><path fill="#05070F" d="M4 6h3v3H4zM9 6h3v3H9zM7 10h2v1H7zM5 12h1v2H5zM7 12h1v2H7zM9 12h1v2H9z"/></svg>';

  var root = mk('div', 'd-root', stage), vig = mk('div', 'd-vig', root);
  mk('div', 'd-hint', stage, 'L = TEST DEFEAT');
  var wrap = mk('div', 'd-wrap', root), band = mk('div', 'd-band', wrap), title = mk('div', 'd-title', band, 'DEFEATED');
  var by = mk('div', 'd-by', wrap); mk('span', 'd-lab', by, 'DOWNED BY'); var byImg = mk('img', 'd-face', by), byName = mk('b', '', by), byKind = mk('i', '', by);
  var P = mk('div', 'd-panel', wrap), tal = mk('div', 'd-tally', P);
  var ROWS = [['wave', 'WAVE REACHED'], ['enemies', 'ENEMIES DEFEATED'], ['bosses', 'BOSSES DEFEATED'], ['big', 'BIGGEST HIT'], ['dealt', 'TOTAL DAMAGE'], ['time', 'TIME SURVIVED']], R = {};
  ROWS.forEach(function (r) { var row = mk('div', 'd-row', tal); mk('span', 'd-rl', row, r[1]); var x = mk('em', 'd-rx', row, ''); var old = mk('s', 'd-old', row, ''); var v = mk('b', 'd-rv', row, ''); var st = mk('span', 'd-stamp', row, ''); R[r[0]] = { row: row, v: v, x: x, old: old, st: st }; });
  var best = R.wave.old;   // kept name: the struck-through old best beside the new number (.d-best for run2.js)
  best.classList.add('d-best');
  var near = mk('div', 'd-near', P), nearT = mk('div', 'd-neart', near, ''), nearV = mk('div', 'd-nearv', near);
  var cmp = mk('div', 'd-cmp', P), CB = ['THIS RUN', 'BEST'].map(function (n) { var l = mk('div', 'd-cl', cmp); var lab = mk('span', 'd-clab', l, n), bar = mk('div', 'd-cbar', l), fill = mk('div', 'd-cfill', bar), val = mk('span', 'd-cval', l, ''); return { l: l, lab: lab, fill: fill, val: val }; });
  var foot = mk('div', 'd-foot', wrap);
  var crew = mk('div', 'd-crew', foot), CR = [0, 1].map(function () { var c = mk('div', 'd-mate', crew); return { el: c, img: mk('img', 'd-face', c), name: mk('b', '', c), fact: mk('span', '', c), down: mk('i', 'd-down', c) }; });
  var btn = mk('div', 'd-btn', foot), btnT = mk('span', '', btn, 'HOP BACK IN'), cnt = mk('div', 'd-count', foot, '');
  var loot = mk('div', 'd-loot', foot), lootC = mk('div', '', loot, ''), lootL = mk('div', '', loot, '');

  var D = null;      // the open defeat: { s, t0, auto, boss, move, phase, skipped, ... }
  var lastMove = null, lastHeavy = -1e9;
  SL.on('boss_move', function (d) { lastMove = { mv: d.move, at: performance.now() }; });
  SL.on('heavy', function () { lastHeavy = performance.now(); });
  function now() { return performance.now(); }

  SL.on('defeat', function (s) {
    var st = {}; try { st = SL.state() || {}; } catch (e) { st = {}; }
    var b = st.boss && st.boss.max ? { name: st.boss.name || 'THE BOSS', pct: cl(st.boss.hp / st.boss.max), segs: st.boss.segs || 3 } : null;
    D = { s: s, t0: now(), auto: !!st.auto, boss: b, sea: st.sea || 1, phase: 'seq', jump: 0, times: {}, done: {} };
    if (b && lastMove && now() - lastMove.at < 4000) D.move = String(lastMove.mv || '').toUpperCase();
    D.heavy = !b && now() - lastHeavy < 1500;
    wrap.style.opacity = ''; wrap.style.transform = ''; btn.style.setProperty('--ring', '0'); cnt.textContent = ''; fill(s); root.className = 'd-root armed'; stage.classList.add('d-on'); if (fight) { fight.style.transition = 'none'; fight.style.filter = ''; }
  });

  function nearOf(s) {   // the most important line: how close it was
    var w = s.wave, pos = ((w - 1) % 5) + 1, toBoss = 5 - pos;
    if (D.boss) { var p = Math.round(D.boss.pct * 100); return { kind: 'boss', text: D.boss.name.replace(/^THE HARBOUR /, 'THE ') + ' HAD ' + (p < 1 ? 'UNDER 1' : p) + '% LEFT' }; }
    if (s.newBest && s.prevBest > 0) { var k = w - s.prevBest; return { kind: 'pips', text: k + ' WAVE' + (k === 1 ? '' : 'S') + ' PAST YOUR BEST', pos: pos }; }
    if (toBoss <= 0) return { kind: 'pips', text: 'THE BOSS WAS NEXT', pos: pos };
    return { kind: 'pips', text: toBoss + ' WAVE' + (toBoss === 1 ? '' : 'S') + ' FROM THE BOSS', pos: pos };
  }
  function fill(s) {
    // DOWNED BY: left out when the fight does not know who
    var known = s.by && s.by.name && s.by.name !== 'THE SEA';
    by.style.display = known ? '' : 'none';
    if (known) { byImg.src = s.by.face || ''; byImg.style.display = s.by.face ? '' : 'none'; byName.textContent = String(s.by.name).replace(/^C\d+_/, '').replace(/_/g, ' ');   // c2_shield -> SHIELD (ids, not names, until the fight gives names)
     
      byKind.textContent = D.move ? 'WITH HIS ' + D.move : D.heavy ? 'WITH A HEAVY BLOW' : s.by.kind ? 'WITH A ' + s.by.kind : ''; }
    ROWS.forEach(function (r) { var o = R[r[0]]; o.row.className = 'd-row'; o.v.textContent = ''; o.v.style.transform = ''; o.st.textContent = ''; o.st.className = 'd-stamp'; o.old.textContent = ''; o.x.textContent = ''; });
    R.big.x.textContent = s.bigBy || '';
    if (s.newBest && s.prevBest > 0) { R.wave.old.textContent = String(s.prevBest); }
    D.bestRow = s.newBest && s.prevBest > 0 ? 'wave' : null;
    var n = nearOf(s); D.near = n; nearT.textContent = n.text; nearV.innerHTML = ''; nearV.className = 'd-nearv ' + n.kind;
    if (n.kind === 'boss') { var bar = mk('div', 'd-bbar', nearV); D.bfill = mk('div', 'd-bfill', bar); for (var i = 1; i < D.boss.segs; i++) { var tk = mk('i', 'd-btick', bar); tk.style.left = (100 * i / D.boss.segs) + '%'; } D.bpct = mk('span', 'd-bpct', nearV, ''); }
    else { D.pips = []; for (var k = 1; k <= 5; k++) { var p = mk('div', 'd-pip', nearV); if (k === 5) p.innerHTML = SKULL; p.classList.add(k < n.pos ? 'done' : k === n.pos ? 'here' : 'miss'); if (k === 5) p.classList.add('skull'); D.pips.push(p); } }
    var top = Math.max(s.wave, s.prevBest || 0, 5); D.cmpTop = top;
    CB[0].val.textContent = 'WAVE ' + s.wave; CB[0].l.classList.toggle('nb', !!s.newBest);
    CB[1].fill.style.width = (100 * (s.prevBest || 0) / top) + '%'; CB[1].val.textContent = s.prevBest ? 'WAVE ' + s.prevBest : 'NONE YET';
    CB[1].lab.textContent = s.newBest && s.prevBest ? 'OLD BEST' : 'BEST';
    (s.crew || []).forEach(function (c, i) { var o = CR[i]; if (!o) return; o.img.src = c.face || ''; o.img.style.display = c.face ? '' : 'none'; o.name.textContent = c.name; o.fact.textContent = c.fact; o.down.textContent = c.downs ? 'DOWN ' + c.downs + 'x' : ''; });
    lootC.textContent = 'COINS +' + fmtN(s.coins || 0); lootL.textContent = 'CAPTAIN LV ' + s.lv + (s.lv > s.lv0 ? '  LEVEL UP' : '');
  }
  var VAL = { wave: function (s, u) { return fmtN(s.wave * u); }, enemies: function (s, u) { return fmtN(s.enemies * u); }, bosses: function (s, u) { return fmtN(s.bosses * u); }, big: function (s, u) { return fmtN(s.big * u); }, dealt: function (s, u) { return fmtN(s.dealt * u); }, time: function (s, u) { return fmtT(s.time * u); } };
  function mark(k, t) { if (D.times[k] === undefined) D.times[k] = Math.round(t); }

  function draw(t) {   // the whole screen at sequence time t (ms from the blow)
    var s = D.s;
    // 0-700: vignette closes in; alpha to 0.45
    var v = eio(t / T.vig); vig.style.opacity = (0.45 * v).toFixed(3); vig.style.setProperty('--vin', (78 - 40 * v).toFixed(1) + '%');
    // 700: title slam
    if (t >= T.title) { mark('title', t); var a = t - T.title, u = eo(a / T.titleMs), sc = 1.7 - 0.7 * u, sh = a > T.titleMs && a < T.titleMs + 220 ? 6 * (1 - (a - T.titleMs) / 220) * Math.sin((a - T.titleMs) / 220 * Math.PI * 5) : 0;
      band.style.opacity = eo(a / 120).toFixed(3); band.style.transform = 'scaleY(' + (0.3 + 0.7 * eo(a / 140)).toFixed(3) + ')';
      title.style.opacity = cl(a / 60).toFixed(3); title.style.transform = 'translate(' + sh.toFixed(2) + 'px,' + (sh * 0.5).toFixed(2) + 'px) scale(' + sc.toFixed(3) + ')'; }
    else { band.style.opacity = '0'; title.style.opacity = '0'; }
    // 900: downed by
    if (t >= T.by) { mark('by', t); var ab = t - T.by; by.style.opacity = eo(ab / 200).toFixed(3); by.style.transform = 'translateX(-50%) translateY(' + (12 * (1 - eo(ab / 220))).toFixed(2) + 'px)'; } else by.style.opacity = '0';
    // the panel plate itself arrives with the first row
    if (t >= T.rows - 150) { var ap = t - (T.rows - 150); P.style.opacity = eo(ap / 200).toFixed(3); P.style.transform = 'translateY(' + (16 * (1 - eo(ap / 250))).toFixed(2) + 'px)'; } else P.style.opacity = '0';
    // 1100 on: rows one at a time, counting up
    ROWS.forEach(function (r, k) { var o = R[r[0]], r0 = T.rows + k * T.rowGap, a2 = t - r0;
      if (a2 < 0) { o.row.style.opacity = '0'; return; } if (k === 0 || a2 < 20) mark('row' + k, t);
      o.row.style.opacity = eo(a2 / 120).toFixed(3); o.row.style.transform = 'translateX(' + (-14 * (1 - eo(a2 / 160))).toFixed(2) + 'px)';
      var u2 = eo(a2 / T.rowMs); o.v.textContent = VAL[r[0]](s, u2);
      var pa = a2 - T.rowMs; o.v.style.transform = pa >= 0 && pa < 140 ? 'scale(' + (1 + 0.25 * Math.sin(Math.PI * pa / 140)).toFixed(3) + ')' : '';
      if (D.bestRow === r[0] && pa >= 0) { mark('stamp', t); o.st.textContent = 'BEST'; o.st.className = 'd-stamp on'; var ss = 1.4 - 0.4 * eo(pa / T.stampMs); o.st.style.transform = 'rotate(-6deg) scale(' + ss.toFixed(3) + ')'; o.st.style.opacity = cl(pa / 40).toFixed(3); o.row.classList.toggle('beat', true); }
      if (D.bestRow === r[0]) o.old.style.opacity = pa >= 0 ? eo(pa / 160).toFixed(3) : '0'; });
    // near miss
    if (t >= T.near) { mark('near', t); var an = t - T.near; near.style.opacity = eo(an / 180).toFixed(3); nearT.style.transform = 'scale(' + (1.25 - 0.25 * backOut(an / 260)).toFixed(3) + ')';
      if (D.boss) { var dr = eio((an - 150) / 600), pc = 1 - (1 - D.boss.pct) * dr; D.bfill.style.width = (100 * pc).toFixed(2) + '%'; D.bpct.textContent = Math.round(100 * pc) + '%'; }
      else D.pips.forEach(function (p, i) { var ai = an - 80 - i * 70; p.style.opacity = eo(ai / 120).toFixed(3); p.style.transform = 'scale(' + (ai < 0 ? 0.6 : 1 + 0.25 * Math.sin(Math.PI * cl(ai / 160))).toFixed(3) + ')'; }); }
    else near.style.opacity = '0';
    // this run vs best
    if (t >= T.cmp) { mark('cmp', t); var ac = t - T.cmp; cmp.style.opacity = eo(ac / 150).toFixed(3); CB[0].fill.style.width = (100 * s.wave / D.cmpTop * eio(ac / T.cmpMs)).toFixed(2) + '%'; } else cmp.style.opacity = '0';
    // end: the foot (crew, loot, the button)
    if (t >= T.end - 200) { var af = t - (T.end - 200); foot.style.opacity = eo(af / 200).toFixed(3); } else foot.style.opacity = '0';
    if (t >= T.end) { mark('end', t); var ae = t - T.end; btn.style.setProperty('--pulse', (1 + 0.02 - 0.02 * Math.cos(2 * Math.PI * ae / 900)).toFixed(4)); }
    else btn.style.setProperty('--pulse', '1');
  }

  function tick() {
    requestAnimationFrame(tick); if (!D) return;
    var real = now() - D.t0, t = D.hold !== undefined ? D.hold : real + D.jump;
    if (D.phase === 'out') { var ao = now() - D.outT; var uo = eo(ao / 250); wrap.style.opacity = (1 - uo).toFixed(3); wrap.style.transform = 'translateY(' + (60 * uo).toFixed(2) + 'px)'; vig.style.opacity = (0.45 * (1 - eo(ao / 300))).toFixed(3);
      if (ao >= 300) { root.className = 'd-root'; wrap.style.opacity = ''; wrap.style.transform = ''; stage.classList.remove('d-on'); D = null; } return; }
    draw(Math.min(t, T.end + 1e6));
    if (D.hold !== undefined) return;   // test hold: the picture at a fixed sequence time
    if (D.phase === 'seq' && t >= T.end) { D.phase = D.auto ? 'count' : 'wait'; D.ct = now(); root.classList.add('done'); if (D.auto) root.classList.add('counting'); }
    if (D.phase === 'count') { var left = T.autoMs - (now() - D.ct); cnt.textContent = 'HOPPING BACK IN ' + Math.max(1, Math.ceil(left / 1000)); btn.style.setProperty('--ring', String(cl(1 - left / T.autoMs))); if (left <= 0) go(); }
    else if (D.phase === 'wait') cnt.textContent = '';
  }
  requestAnimationFrame(tick);

  function skip() { if (!D || D.phase !== 'seq') return false; var t = now() - D.t0 + D.jump; if (t < T.skipAfter) return false; D.jump += Math.max(0, T.end + 500 - t); D.skipped = true; return true; }   // +500 so the last stamp/fill has finished too
  function go() {
    if (!D || D.phase === 'out') return; D.phase = 'out'; D.outT = now(); root.classList.add('out'); root.classList.remove('counting');
    if (fight) { fight.style.transition = 'none'; fight.style.filter = 'saturate(35%)'; void fight.offsetWidth; fight.style.transition = 'filter .3s ease-out'; fight.style.filter = 'saturate(100%)'; setTimeout(function () { if (fight && !D) { fight.style.transition = ''; fight.style.filter = ''; } }, 360); }   // the canvas is in full colour the moment the fight restarts; this eases it back
    SL.hopBackIn();
  }
  function onBtn(e) { e.stopPropagation(); if (!D) return; if (D.phase === 'seq') { skip(); return; } if (D.phase !== 'out') go(); }
  btn.addEventListener('pointerdown', onBtn);
  root.addEventListener('pointerdown', function () { if (!D) return; if (D.phase === 'seq') skip(); else if (D.phase === 'count') { D.phase = 'paused'; root.classList.remove('counting'); root.classList.add('paused'); cnt.textContent = 'PAUSED: CLICK HOP BACK IN'; btn.style.setProperty('--ring', '0'); } });
  addEventListener('keydown', function (e) { if (!D) return; if (D.phase === 'seq') skip(); else if ((D.phase === 'wait' || D.phase === 'paused' || D.phase === 'count') && (e.key === 'Enter' || e.key === ' ')) go(); });

  function rectOf(e) { var b = e.getBoundingClientRect(), sr = stage.getBoundingClientRect(), k = sr.width / 1280 || 1; return { x: Math.round((b.left - sr.left) / k), y: Math.round((b.top - sr.top) / k), w: Math.round(b.width / k), h: Math.round(b.height / k) }; }
  window.DEFEAT = {
    state: function () { return D ? { phase: D.phase, t: Math.round(now() - D.t0 + D.jump), shown: D.phase !== 'seq' || now() - D.t0 + D.jump >= T.title, rows: ROWS.map(function (r) { return R[r[0]].v.textContent; }), count: cnt.textContent, near: nearT.textContent, by: by.style.display === 'none' ? '' : byName.textContent + ' ' + byKind.textContent, auto: D.auto, s: D.s } : null; },
    click: function (where) { if (where === 'panel') root.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); else btn.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); },
    skip: skip, hold: function (t) { if (D) { if (t === undefined || t === null) delete D.hold; else D.hold = t; } return !!D; }, times: function () { return D ? JSON.parse(JSON.stringify(D.times)) : null; }, T: T,
    rect: function () { var r = btn.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; },
    rects: function () { var o = { title: rectOf(title), band: rectOf(band), btn: rectOf(btn), count: rectOf(cnt), near: rectOf(nearT), nearv: rectOf(nearV), cmp: rectOf(cmp), loot: rectOf(loot), panel: rectOf(P) };
      if (by.style.display !== 'none') o.by = rectOf(by);
      CR.forEach(function (c, i) { o['mate' + i] = rectOf(c.el); }); ROWS.forEach(function (r) { var q = R[r[0]]; o['row_' + r[0]] = rectOf(q.row); o['val_' + r[0]] = rectOf(q.v); if (q.st.textContent) o['stamp_' + r[0]] = rectOf(q.st); if (q.old.textContent) o['old_' + r[0]] = rectOf(q.old); });
      return o; }
  };
})();
