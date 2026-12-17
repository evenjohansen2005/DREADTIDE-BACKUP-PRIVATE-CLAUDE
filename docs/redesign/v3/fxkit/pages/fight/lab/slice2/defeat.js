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
  var P = mk('div', 'd-panel', wrap), scv = mk('canvas', 'd-scene', P), tal = mk('div', 'd-tally', P); scv.width = 680; scv.height = 220;   // lane J: the painted scene above the rows
  var ROWS = [['wave', 'WAVE REACHED'], ['enemies', 'ENEMIES DEFEATED'], ['bosses', 'BOSSES DEFEATED'], ['big', 'BIGGEST HIT'], ['dealt', 'TOTAL DAMAGE'], ['time', 'TIME SURVIVED']], R = {};
  ROWS.forEach(function (r) { var row = mk('div', 'd-row', tal); mk('span', 'd-rl', row, r[1]); var x = mk('em', 'd-rx', row, ''); var old = mk('s', 'd-old', row, ''); var v = mk('b', 'd-rv', row, ''); var st = mk('span', 'd-stamp', row, ''); R[r[0]] = { row: row, v: v, x: x, old: old, st: st }; });
  var burst = mk('canvas', 'd-burst', R.wave.row); burst.width = 132; burst.height = 76;   // the laurel/star burst behind the BEST stamp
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
    try { sceneSetup(s, st); } catch (e) { SCN = null; }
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
    // the panel plate arrives with the title, carrying the painted scene (lane J)
    if (t >= T.title) { var ap = t - T.title; P.style.opacity = eo(ap / 200).toFixed(3); P.style.transform = 'translateY(' + (16 * (1 - eo(ap / 250))).toFixed(2) + 'px)'; } else P.style.opacity = '0';
    try { sceneDraw(t); } catch (e) { if (!sceneErr) { sceneErr = String(e); console.warn('defeat scene', e); } }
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

  /* ------------------------------------------------------------ THE PAINTED SCENE (brief 080, lane J): a 680x220 diorama at the top of the panel.
     The real sprites at 2.2x (DJ engine frames, feet at 100,130 of their 200x150 canvas), the Warden rig scaled to 200 px tall.
     Right: who downed you, in a victory pose. Left: the captain on one knee, his cutlass stuck in the deck, his living crew behind him.
     Between them a broken mast with a torn flag. Behind: the fight's own sky at the killing blow, darkened. God-rays (4, alpha <= 0.25) on the captain,
     gold once a best is beaten. Embers or rain by boss stage. A vignette, a rope border with corner knots (navy #0f1a3a, gold #ffc83a).
     Everything is a pure function of the sequence time t, so held frames are exact. */
  var SCN = null, sceneErr = '', sg = scv.getContext('2d'), SW = 680, SH = 220, FEET = 200, K22 = 2.2;
  function rnd(i, k) { var x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); }
  function sceneSetup(s, st) {
    var E = window.DJ, W = window.WARDEN, sky = document.createElement('canvas'); sky.width = SW; sky.height = SH; var g = sky.getContext('2d');
    // the sky as it was at the killing blow (the fight canvas still holds the last full-colour frame), blurred and darkened
    try { if (fight && fight.width) { g.filter = 'blur(1.5px) brightness(46%) saturate(75%)'; g.drawImage(fight, 290, 0, 700, 232, -8, -8, SW + 16, SH + 16); g.filter = 'none'; } } catch (e) { g.filter = 'none'; }
    var gr = g.createLinearGradient(0, 0, 0, SH); gr.addColorStop(0, 'rgba(15,26,58,0.55)'); gr.addColorStop(0.6, 'rgba(15,26,58,0.25)'); gr.addColorStop(1, 'rgba(8,6,16,0.6)'); g.fillStyle = gr; g.fillRect(0, 0, SW, SH);
    var sc = { sky: sky, vic: null, crew: [], stage: 0, best: !!(s.newBest && s.prevBest > 0), E: E };
    if (st.boss && st.boss.max) sc.stage = Math.min(3, (st.boss.seg | 0) + 1);
    (st.crew || []).forEach(function (c) { if (!c.down && E && E.mateH) sc.crew.push(E.mateH(c.id)); });
    var nm = s.by && s.by.name ? String(s.by.name) : '';
    if (/WARDEN/.test(nm) && W && W.ready) {   // measure the rig once: scale him to 200 px tall
      var o = document.createElement('canvas'); o.width = 640; o.height = 480; var og = o.getContext('2d'); W.draw(og, 380, 440, 1e9, { layer: 'body' });
      var d = og.getImageData(0, 0, 640, 480).data, top = 480; for (var y = 0; y < 480 && top === 480; y++) for (var x = 0; x < 640; x++) if (d[(y * 640 + x) * 4 + 3] > 40) { top = y; break; }
      sc.vic = { kind: 'boss', off: o, og: og, k: Math.min(1, 200 / Math.max(60, 440 - top)) };
    } else if (nm && nm !== 'THE SEA' && E && E.foeH) {
      var foes = []; try { foes = SL.test.foes(); } catch (e) { foes = []; }
      var f = null; foes.forEach(function (q) { if (!f && q.tier !== 'boss' && String(q.id).replace(/^m1_/, '').toUpperCase() === nm) f = q; });
      if (f) { try { sc.vic = { kind: 'foe', h: E.foeH(f.id) }; } catch (e) { sc.vic = null; } }
    }
    SCN = sc; sceneErr = '';
  }
  function fig(h, anim, tick, flip, x, feetY, sx, sy, nw, filt) {
    var img = SCN.E.spr(h, anim, tick, flip, undefined, '', nw); sg.save(); sg.imageSmoothingEnabled = false; if (filt) sg.filter = filt;
    sg.translate(x, feetY); sg.scale(K22 * sx, K22 * sy); sg.drawImage(img, -100, -130); sg.restore();
  }
  function shadowAt(x, w) { sg.fillStyle = 'rgba(5,7,15,0.55)'; sg.beginPath(); sg.ellipse(x, FEET + 1, w, 4, 0, 0, Math.PI * 2); sg.fill(); }
  function sceneRays(t, gold) {   // four soft shafts from above, falling on the captain
    var cx = 204, fade = eo((t - 800) / 900); if (fade <= 0) return;
    sg.save(); sg.filter = 'blur(5px)'; sg.globalCompositeOperation = 'lighter';
    for (var i = 0; i < 4; i++) {
      var sw = Math.sin(t / 2300 + i * 1.7) * 6, top = cx + 70 + i * 16 + sw, bot = cx - 46 + i * 30 + sw * 0.4, wt = 5 + i % 2 * 4, wb = 22 + (i % 2) * 14;
      var a = (0.13 + 0.05 * (i % 2) + 0.03 * Math.sin(t / 900 + i * 2.1)) * fade, c0 = gold > 0 ? mixC([255, 233, 176], [255, 200, 58], gold) : [255, 233, 176];
      var gr = sg.createLinearGradient(0, -10, 0, FEET + 8); gr.addColorStop(0, 'rgba(' + c0 + ',0)'); gr.addColorStop(0.25, 'rgba(' + c0 + ',' + Math.min(0.25, a).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(' + c0 + ',' + Math.min(0.25, a * 0.6).toFixed(3) + ')');
      sg.fillStyle = gr; sg.beginPath(); sg.moveTo(top - wt, -10); sg.lineTo(top + wt, -10); sg.lineTo(bot + wb, FEET + 8); sg.lineTo(bot - wb, FEET + 8); sg.closePath(); sg.fill();
    }
    var c1 = gold > 0 ? mixC([255, 233, 176], [255, 200, 58], gold) : [255, 233, 176], pool = sg.createRadialGradient(cx, FEET + 2, 2, cx, FEET + 2, 70);   // the light pool on the deck
    pool.addColorStop(0, 'rgba(' + c1 + ',' + (0.2 * fade).toFixed(3) + ')'); pool.addColorStop(1, 'rgba(' + c1 + ',0)'); sg.fillStyle = pool; sg.fillRect(cx - 80, FEET - 20, 160, 30);
    sg.restore();
  }
  function mixC(a, b, u) { return [0, 1, 2].map(function (k) { return Math.round(a[k] + (b[k] - a[k]) * u); }).join(','); }
  var SKF = ['0111110', '1111111', '1001001', '1111111', '0110110', '0101010'];   // the flag's skull, 7x6
  function sceneMast(t) {   // a broken mast with a torn flag, swaying slowly
    var mx = 372, top = 44; sg.fillStyle = '#0f1a3a'; sg.fillRect(mx - 6, top, 12, FEET - top);
    sg.fillStyle = '#4a2e1a'; sg.fillRect(mx - 4, top + 2, 8, FEET - top - 2); sg.fillStyle = '#6b4428'; sg.fillRect(mx - 4, top + 2, 2, FEET - top - 2);
    sg.fillStyle = '#0f1a3a'; [[-6, -10], [-2, -4], [1, -14], [4, -6]].forEach(function (p) { sg.fillRect(mx + p[0], top + p[1], 3, -p[1] + 2); });   // the jagged break
    sg.fillStyle = '#4a2e1a'; sg.fillRect(mx - 4, top - 6, 3, 8); sg.fillRect(mx + 1, top - 12, 3, 14);
    sg.save(); sg.translate(mx, 96); sg.rotate(-0.42); sg.fillStyle = '#0f1a3a'; sg.fillRect(-46, -4, 60, 8); sg.fillStyle = '#5a3a22'; sg.fillRect(-44, -2, 56, 4); sg.restore();   // the snapped yard, hanging
    sg.fillStyle = '#0f1a3a'; sg.fillRect(mx - 7, 168, 14, 4);   // a rope band
    var fx = mx + 6, fy = 56, cols = 34;
    for (var i = 0; i < cols; i++) {
      var u = i / cols, off = Math.sin(t / 820 - i * 0.22) * 6 * u + Math.sin(t / 1900 + i * 0.1) * 2 * u, len = 42 - Math.round(rnd(i, 3) * 10 * u * u) - (i > 24 ? (i - 24) * 1.4 : 0);
      var hole = rnd(i, 7) > 0.82 && u > 0.35 ? 6 + Math.round(rnd(i, 9) * 20) : -1, x = fx + i * 2 + Math.sin(t / 1300 + i * 0.3) * 0.6 * u, y = fy + off + rnd(i, 5) * 3 * u;
      sg.fillStyle = '#1a1420'; sg.fillRect(x, y, 2, len); sg.fillStyle = '#2c1e2c'; sg.fillRect(x, y + 1, 2, Math.max(0, len - 2));
      if (hole > 0) { sg.fillStyle = 'rgba(8,6,16,0.9)'; sg.fillRect(x, y + hole, 2, 4); }
      var sk = i - 12; if (sk >= 0 && sk < 7) SKF.forEach(function (row, r) { if (row[sk] === '1') { sg.fillStyle = '#a89c88'; sg.fillRect(x, y + 12 + r * 2, 2, 2); } });
    }
  }
  function sceneDeck() {
    sg.fillStyle = '#0f1a3a'; sg.fillRect(0, FEET - 2, SW, SH - FEET + 2); sg.fillStyle = '#3a2516'; sg.fillRect(0, FEET, SW, SH - FEET);
    sg.fillStyle = '#5a3a22'; sg.fillRect(0, FEET, SW, 2); sg.fillStyle = '#2a1a10'; for (var y = FEET + 7; y < SH; y += 7) sg.fillRect(0, y, SW, 1);
    for (var x = 30; x < SW; x += 96) sg.fillRect(x + ((x / 96) % 2) * 40, FEET + 2, 1, 5);
  }
  function sceneCutlass(x) {   // the captain's cutlass, driven into the deck beside him
    sg.save(); sg.translate(x, FEET + 3); sg.rotate(0.22); sg.imageSmoothingEnabled = false;
    sg.fillStyle = '#0f1a3a'; sg.fillRect(-3, -50, 7, 50); sg.fillStyle = '#c8d0dc'; sg.fillRect(-1, -48, 3, 46); sg.fillStyle = '#eef2f8'; sg.fillRect(-1, -48, 1, 46);
    sg.fillStyle = '#0f1a3a'; sg.fillRect(-9, -56, 19, 7); sg.fillStyle = '#d9a441'; sg.fillRect(-8, -55, 17, 4); sg.fillStyle = '#8a5a1c'; sg.fillRect(-8, -52, 17, 1);
    sg.fillStyle = '#0f1a3a'; sg.fillRect(-3, -70, 7, 15); sg.fillStyle = '#6a4426'; sg.fillRect(-1, -68, 3, 12); sg.fillStyle = '#d9a441'; sg.fillRect(-2, -73, 5, 4);
    sg.restore(); sg.fillStyle = '#140c10'; sg.fillRect(x - 4, FEET + 1, 9, 2);
  }
  function sceneWeather(t, stage) {   // embers fall; rain from the boss's storm (stage 2-3)
    var nE = stage === 0 ? 12 : stage === 1 ? 26 : stage === 2 ? 10 : 16, nR = stage === 2 ? 60 : stage === 3 ? 110 : 0, i;
    for (i = 0; i < nE; i++) { var vy = 0.010 + 0.012 * rnd(i, 1), y = ((rnd(i, 2) * 260 + t * vy) % 250) - 20, x = ((rnd(i, 3) * 720 + Math.sin(t / 1100 + i) * 14 - t * 0.004) % 720 + 720) % 720 - 20;
      var a = (0.35 + 0.35 * rnd(i, 4)) * (0.6 + 0.4 * Math.sin(t / 240 + i * 3)) * Math.min(1, (FEET - y) / 40); if (a <= 0) continue;
      sg.fillStyle = 'rgba(255,' + (120 + Math.round(60 * rnd(i, 5))) + ',50,' + a.toFixed(3) + ')'; var sz = rnd(i, 6) > 0.7 ? 2 : 1.5; sg.fillRect(x, y, sz, sz); }
    if (nR) { var sl = stage === 3 ? 0.45 : 0.25; sg.strokeStyle = 'rgba(170,195,235,' + (stage === 3 ? 0.3 : 0.24) + ')'; sg.lineWidth = 1; sg.beginPath();
      for (i = 0; i < nR; i++) { var ry = ((rnd(i, 8) * 240 + t * (0.42 + 0.1 * rnd(i, 9))) % 240) - 20, rx = ((rnd(i, 10) * 760 - ry * sl - t * 0.05 * sl) % 760 + 760) % 760 - 40; sg.moveTo(rx, ry); sg.lineTo(rx - 6 * sl, ry + 8); }
      sg.stroke(); }
  }
  function sceneFrame() {   // vignette, rope border, corner knots
    var v = sg.createRadialGradient(SW * 0.45, SH * 0.55, 120, SW * 0.5, SH * 0.5, 400); v.addColorStop(0, 'rgba(5,7,15,0)'); v.addColorStop(0.55, 'rgba(5,7,15,0.35)'); v.addColorStop(1, 'rgba(5,7,15,0.9)'); sg.fillStyle = v; sg.fillRect(0, 0, SW, SH);
    sg.fillStyle = '#0f1a3a'; sg.fillRect(0, 0, SW, 12); sg.fillRect(0, SH - 12, SW, 12); sg.fillRect(0, 0, 12, SH); sg.fillRect(SW - 12, 0, 12, SH);
    function ropeH(y) { sg.fillStyle = '#5a3a12'; sg.fillRect(12, y, SW - 24, 6); for (var x = 12; x < SW - 12; x += 6) { sg.fillStyle = '#c8962a'; sg.fillRect(x, y + 1, 3, 2); sg.fillRect(x + 2, y + 3, 3, 2); sg.fillStyle = '#ffc83a'; sg.fillRect(x, y + 1, 1, 1); } }
    function ropeV(x) { sg.fillStyle = '#5a3a12'; sg.fillRect(x, 12, 6, SH - 24); for (var y = 12; y < SH - 12; y += 6) { sg.fillStyle = '#c8962a'; sg.fillRect(x + 1, y, 2, 3); sg.fillRect(x + 3, y + 2, 2, 3); sg.fillStyle = '#ffc83a'; sg.fillRect(x + 1, y, 1, 1); } }
    ropeH(4); ropeH(SH - 10); ropeV(4); ropeV(SW - 10);
    [[7, 7], [SW - 7, 7], [7, SH - 7], [SW - 7, SH - 7]].forEach(function (p) {   // a knot: a navy-edged ring of rope with a gold core
      var x = p[0], y = p[1]; sg.fillStyle = '#0f1a3a'; sg.fillRect(x - 9, y - 7, 18, 14); sg.fillRect(x - 7, y - 9, 14, 18);
      sg.fillStyle = '#8a5a1c'; sg.fillRect(x - 7, y - 5, 14, 10); sg.fillRect(x - 5, y - 7, 10, 14);
      sg.fillStyle = '#c8962a'; sg.fillRect(x - 5, y - 3, 10, 6); sg.fillRect(x - 3, y - 5, 6, 10); sg.fillStyle = '#ffc83a'; sg.fillRect(x - 3, y - 3, 4, 2); sg.fillRect(x - 1, y + 1, 3, 2);
      sg.fillStyle = '#5a3a12'; sg.fillRect(x - 1, y - 1, 2, 2); });
  }
  function sceneDraw(t) {
    sg.setTransform(1, 0, 0, 1, 0, 0); sg.globalAlpha = 1; sg.filter = 'none'; sg.globalCompositeOperation = 'source-over';
    var a = eo((t - T.title) / 450); scv.style.opacity = a.toFixed(3); if (!SCN || a <= 0) { sg.clearRect(0, 0, SW, SH); return; }
    var sc = SCN, gold = sc.best ? eo((t - (T.rows + T.rowMs)) / 400) : 0, push = 1 + 0.06 * (1 - eo((t - T.title) / 1400));
    sg.fillStyle = '#05070F'; sg.fillRect(0, 0, SW, SH);
    sg.save(); sg.translate(SW / 2, SH * 0.6); sg.scale(push, push); sg.translate(-SW / 2, -SH * 0.6);   // a slow camera settle
    sg.drawImage(sc.sky, 0, 0);
    sceneRays(t, gold); sceneMast(t); sceneDeck();
    // the victor (right), breathing 2 px
    var br = Math.sin(t / 1250 * Math.PI);
    if (sc.vic && sc.vic.kind === 'boss') { var W = window.WARDEN; sc.vic.og.clearRect(0, 0, 640, 480); ['under', 'body', 'over'].forEach(function (L) { W.draw(sc.vic.og, 380, 440, 1e9 + t, { layer: L }); });
      var k = sc.vic.k; shadowAt(548, 70); sg.save(); sg.imageSmoothingEnabled = true; sg.filter = 'brightness(88%)'; sg.translate(548, FEET); sg.scale(k, k * (1 + 0.006 * br)); sg.drawImage(sc.vic.off, -380, -440); sg.restore(); }
    else if (sc.vic) { shadowAt(548, 26); fig(sc.vic.h, 'victory', 3, true, 548, FEET, 1, 1 + 0.016 * br, false, 'brightness(90%)'); }
    // the crew behind the captain, holding him up; the captain on one knee, shoulders heaving 1 px
    var hv = Math.sin(t / 700 * Math.PI);
    if (sc.crew[1]) { shadowAt(100, 18); fig(sc.crew[1], 'getup', 4, false, 100, FEET, 1, 1, true, 'brightness(78%)'); }
    if (sc.crew[0]) { shadowAt(148, 18); fig(sc.crew[0], 'getup', 3, false, 148, FEET, 1, 1, true, 'brightness(86%)'); }
    shadowAt(206, 24); if (sc.E && sc.E.hero) fig(sc.E.hero, 'getup', 0, false, 206, FEET, 1, 1 + 0.011 * hv, true, '');
    sceneCutlass(256);
    sceneWeather(t, sc.stage);
    sg.restore();
    sceneFrame();
    // the burst behind the BEST stamp
    if (sc.best) { var pa = t - (T.rows + T.rowMs); if (pa >= 0) { var u = pa < 160 ? 1.3 * eo(pa / 160) : 1.3 - 0.3 * eo((pa - 160) / 140); burst.style.opacity = cl(pa / 60).toFixed(3); burst.style.left = (R.wave.st.offsetLeft + R.wave.st.offsetWidth / 2 - 66).toFixed(1) + 'px'; burst.style.transform = 'scale(' + u.toFixed(3) + ') rotate(' + (pa * 0.006).toFixed(2) + 'deg)'; } else burst.style.opacity = '0'; }
    else burst.style.opacity = '0';
  }
  (function paintBurst() {   // drawn once: 12 gold rays and a laurel of pixel leaves
    var g = burst.getContext('2d'), cx = 66, cy = 38, i; g.imageSmoothingEnabled = false;
    for (i = 0; i < 12; i++) { var an = i / 12 * Math.PI * 2, L = i % 2 ? 26 : 36; g.save(); g.translate(cx, cy); g.rotate(an); g.fillStyle = i % 2 ? 'rgba(255,200,58,0.55)' : 'rgba(255,226,122,0.75)'; g.beginPath(); g.moveTo(0, -3); g.lineTo(L, 0); g.lineTo(0, 3); g.closePath(); g.fill(); g.restore(); }
    [-1, 1].forEach(function (s) { for (i = 0; i < 7; i++) { var an = Math.PI / 2 + s * (0.5 + i * 0.32), x = cx + Math.cos(an) * 46 * s * s, y = cy + Math.sin(an) * 30;
      x = cx - s * Math.abs(Math.cos(an)) * 50; g.fillStyle = '#0f1a3a'; g.fillRect(Math.round(x) - 3, Math.round(y) - 2, 7, 5); g.fillStyle = i % 2 ? '#8ab83c' : '#b8d84c'; g.fillRect(Math.round(x) - 2, Math.round(y) - 1, 5, 3); g.fillStyle = '#ffc83a'; g.fillRect(Math.round(x) - 2, Math.round(y) - 1, 2, 1); } });
    [[18, 8], [112, 10], [24, 66], [108, 64]].forEach(function (p) { g.fillStyle = '#fff0a0'; g.fillRect(p[0] - 1, p[1] - 3, 2, 6); g.fillRect(p[0] - 3, p[1] - 1, 6, 2); });
  })();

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
    state: function () { return D ? { phase: D.phase, t: Math.round(now() - D.t0 + D.jump), shown: D.phase !== 'seq' || now() - D.t0 + D.jump >= T.title, rows: ROWS.map(function (r) { return R[r[0]].v.textContent; }), count: cnt.textContent, near: nearT.textContent, by: by.style.display === 'none' ? '' : byName.textContent + ' ' + byKind.textContent, auto: D.auto, s: D.s, scene: SCN ? { victor: SCN.vic ? SCN.vic.kind : '', crew: SCN.crew.length, stage: SCN.stage, best: SCN.best, err: sceneErr } : null } : null; },
    click: function (where) { if (where === 'panel') root.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); else btn.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); },
    skip: skip, hold: function (t) { if (D) { if (t === undefined || t === null) delete D.hold; else D.hold = t; } return !!D; }, times: function () { return D ? JSON.parse(JSON.stringify(D.times)) : null; }, T: T,
    rect: function () { var r = btn.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; },
    rects: function () { var o = { scene: rectOf(scv), title: rectOf(title), band: rectOf(band), btn: rectOf(btn), count: rectOf(cnt), near: rectOf(nearT), nearv: rectOf(nearV), cmp: rectOf(cmp), loot: rectOf(loot), panel: rectOf(P) };
      if (by.style.display !== 'none') o.by = rectOf(by);
      CR.forEach(function (c, i) { o['mate' + i] = rectOf(c.el); }); ROWS.forEach(function (r) { var q = R[r[0]]; o['row_' + r[0]] = rectOf(q.row); o['val_' + r[0]] = rectOf(q.v); if (q.st.textContent) o['stamp_' + r[0]] = rectOf(q.st); if (q.old.textContent) o['old_' + r[0]] = rectOf(q.old); });
      return o; }
  };
})();
