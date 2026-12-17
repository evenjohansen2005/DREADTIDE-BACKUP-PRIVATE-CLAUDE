/* CREWSIG (brief 118, experiment E8): each crew mate gets ONE signature moment in the real fight. A plug-in on window.EXT (contract: NOTES.md, brief 080).
   ?crew=a  JOBS ON A TRIGGER: SORREL tosses a spinning vial that arcs to the captain when he drops under 60% (+120-170 green, 10 s cooldown; her +55 / 8 s tick is off);
            WREN fires WITH every card: she aims during the clip, and when it ends she puts one shot into every enemy it hit (her shot joins that enemy's number: one gold number that counts up).
   ?crew=b  ONE BIG MOMENT EACH, once per wave per mate: SORREL steps in front of the captain under 50% and serves a meal (a big heal + a 300 ms reaction face);
            WREN takes the last enemy of a wave with a long shot (aim, a 150 ms freeze, the kill is hers, a number in her colour). Today's pot-shots and the +55 tick stay.
   Both: the mate steps FORWARD for the beat and goes back, her name plate pops only while she acts, a signature holds the action token (never two big moves at once),
   never while the Warden is about to move, never from a mate who is down. Without ?crew= this file defines nothing: the default page is unchanged.
   Reused: the vial shape and the medic rule (parts/p12-crew/kit.js + items.js roleMedic), the name plate and the pot/steam (swarm/m5-crew/m5kit.js plate, m5_jobs.js sorrel_toss), copied and adapted. */
(function () {
  'use strict';
  var mm = /[?&]crew=(a|b)(&|$)/.exec(location.search); if (!mm) return;
  var MODE = mm[1];
  var K = {   // every number in one place
    tokMs: 1500, gapBig: 1500, afterCard: 300, bossLead: 700,                  // a signature holds the token 1.5 s; it starts >= 1.5 s after the last big move began and >= 0.3 s after a card ended
    colW: '#7FD8FF', colS: '#7CFFB0', gold: '#FFD23C', ink: '#0A1226',
    aBelow: 0.6, aCd: 10000, aHeal: [120, 170],                  // A: Sorrel's vial
    aVolley: [60, 80], aStag: 90,                                // A: Wren's shot per enemy the card hit, 90 ms apart
    bBelow: 0.5, bHeal: [150, 190],                              // B: Sorrel's meal
    fwdS: 24, fwdF: 40                                           // A's vial: Sorrel steps 14 art px off the rail (the vial does the travelling); every other beat: 40 art px in front of the captain's home
  };
  var A = null, HN = null, sig = null, vol = null, lastBig = -1e9, cardEnd = -1e9, inClip = false, aLast = -1e9, used = { sorrel: '', wren: '' }, holdKind = null;
  var REC = { sigs: [], cards: [], aborts: 0 };
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function eo(u) { u = clamp(u, 0, 1); return 1 - (1 - u) * (1 - u) * (1 - u); }
  function eio(u) { u = clamp(u, 0, 1); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; }
  function eback(u) { u = clamp(u, 0, 1); var c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function mate(id) { var r = null; A.S.crew.forEach(function (c) { if (c.id === id) r = c; }); return r; }
  function up(id) { var c = mate(id); return c && !c.down && !c.guard && !(A.S.mate && A.S.mate.c === c) ? c : null; }
  function waveKey() { return A.S.sea + '/' + A.S.wave; }
  function lv() { return 1 + A.KN.lvDmg * (A.S.lv - 1); }

  /* ---- when may a signature start: a settled stage, a free token, no Warden about to move */
  function wardenCalm() { var S = A.S, b = S.boss; if (!b || !b.foe || b.foe.dead) return true; var f = b.foe;
    if (b.breakOpen || f.st !== 'idle') return false; var W = window.WARDEN, mq = W && W.move ? W.move(S.g) : null, mv = mq && mq.name; if (mv && mv !== 'wait' && mv !== 'idle') return false;
    return !b.next || b.next.at - S.g >= K.bossLead; }   // only early in his countdown; his countdown is frozen while she acts (tick), so the beat never overlaps his held tell
  function settled() { var S = A.S;
    return S.started && (S.phase === 'fight' || S.phase === 'boss') && !S.clip && !S.band && !S.held && A.tokFree() && !S.hero.act && !S.guard && !S.mate && !S.shots.length && wardenCalm()
      && S.g - lastBig >= K.gapBig && S.g - cardEnd >= K.afterCard; }

  function begin(id, kind, o) { var S = A.S, c = mate(id); c.aim = null;
    sig = { id: id, kind: kind, t0: S.g, c: c, dur: o.dur, fx: o.fx, tg: o.tg || null, done: {}, plate: o.plate !== false };
    A.takeTok('crewsig', 'crew ' + id + ' ' + kind); if (kind !== 'volley') lastBig = S.g;
    REC.sigs.push({ t: Math.round(S.g) / 1000, id: id, kind: kind, sea: S.sea, wave: S.wave, boss: !!S.boss, hp: Math.round(S.hero.hp / S.hero.max * 100) / 100 });
    A.log('crewsig', id + ' ' + kind); A.emit('crewsig', { id: id, kind: kind });
    if (holdKind && holdKind.k === kind) { sig.holdAt = holdKind.ms; holdKind = null; } }
  function end() { if (!sig) return; var S = A.S; if (S.tok && S.tok.who === 'crewsig') A.relTok('crewsig'); sig = null; }
  function abort() { if (sig || vol) REC.aborts++; end(); vol = null; }

  function tryStart() { var S = A.S, h = S.hero, c;
    if (!settled()) return;
    if (MODE === 'a') {
      if ((c = up('sorrel')) && h.hp < h.max * K.aBelow && S.g - aLast >= K.aCd) { aLast = S.g; begin('sorrel', 'vial', { dur: 1300, fx: c.x + K.fwdS }); return; }
    } else {
      if ((c = up('sorrel')) && h.hp < h.max * K.bBelow && used.sorrel !== waveKey()) { used.sorrel = waveKey(); begin('sorrel', 'meal', { dur: 1350, fx: A.HX() + K.fwdF }); return; }
      var al = A.alive();
      if ((c = up('wren')) && S.phase === 'fight' && S.waveLive && al.length === 1 && al[0].tier !== 'boss' && /^(idle|back)$/.test(al[0].st) && A.atSlot(al[0]) && !al[0].arr && used.wren !== waveKey()) {
        used.wren = waveKey(); begin('wren', 'shot', { dur: 1250, fx: A.HX() + K.fwdF, tg: al[0] }); return; }
    }
  }

  /* ---- A: Wren's card shot. 'card' marks the clip's targets; she steps up and aims during it; when it ends she fires (the beat belongs to the card) */
  function onCard() { var S = A.S; if (MODE !== 'a' || vol || !S.clip || !up('wren')) return;
    var tg = S.clip.list.map(function (it) { return it.f; }).filter(function (f) { return f && !f.dead; }); if (!tg.length) return;
    vol = { t0: S.g, tg: tg.slice(0, 3), c: mate('wren') }; REC.cards.push(Math.round(S.g) / 1000); }
  function volleyStart() { var S = A.S, v = vol; vol = null; if (!v || !up('wren') || S.phase === 'defeat') return;
    var tg = v.tg.filter(function (f) { return !f.dead && f.st !== 'leave'; }); if (!tg.length) return;
    begin('wren', 'volley', { dur: 100 + K.aStag * tg.length + 420, fx: A.HX() + K.fwdF, plate: true }); sig.tg = tg; }

  function heal(amount, c, big) { var S = A.S, h = S.hero; h.healFrom = h.hp; h.hp = Math.min(h.max, h.hp + amount); h.healTo = h.hp; h.gh = Math.max(h.gh, h.hp); h.healT = S.g;
    HN = { v: Math.round(h.hp - h.healFrom) || Math.round(amount), born: S.g, big: !!big }; h.hnum = null; c.healT = S.g; S.cnt.heal++;
    A.emit('heal', { amount: h.hp - h.healFrom, from: c.id, to: 'captain', sig: true }); var x = A.HX();
    A.fx({ type: 'ring', x: x, y: 126, r0: 4, r1: big ? 40 : 28, th: 3, sq: 0.3, col: K.colS, life: 420 });
    A.fx({ type: 'parts', x: x + 2, y: 126 - 40, n: big ? 14 : 10, seed: (S.g | 0) % 89 + 3, spd: [60, 160], ang: [-2.8, -0.3], grav: 220, life: 520, cols: [K.colS, '#C8FFD8', '#3AA85A'], streak: 0.02, size: 1 }); }

  /* ---- the beat, step by step (game time) */
  function tick(dt) { var S = A.S;
    if (MODE === 'a') S.hero.healNext = Math.max(S.hero.healNext, 1000);   // A: the vial is Sorrel's heal; the +55 / 8 s tick is off
    if (inClip && !S.clip) { inClip = false; cardEnd = S.g; if (vol && !sig) volleyStart(); }
    if (!sig) { tryStart(); return; }
    if (sig.holdAt !== undefined && S.g - sig.t0 >= sig.holdAt) { delete sig.holdAt; S.held = true; }   // strips only (CREWSIG.holdAt)
    var g = sig, a = S.g - g.t0, c = g.c, bn = S.boss && S.boss.next; if (bn) { bn.at += dt; bn.t0 += dt; }   // the Warden's countdown waits for her
    if (c.down) { end(); return; }
    if (g.kind === 'vial' && !g.done.hit && a >= 830) { g.done.hit = true; heal(Math.round(rnd(K.aHeal[0], K.aHeal[1])), c, false); }
    if (g.kind === 'meal' && !g.done.hit && a >= 520) { g.done.hit = true; heal(Math.round(rnd(K.bHeal[0], K.bHeal[1])), c, true); }
    if (g.kind === 'shot' && !g.done.fire && a >= 650) { g.done.fire = true; var f0 = g.tg;   // the shot leaves: muzzle, the beam, and the world freezes 150 ms BEFORE it lands (no white hit frame is held)
      if (f0 && !f0.dead) { var p0 = A.tgtPos(f0); g.shotAt = { x1: p0.x, y1: p0.y }; A.fx({ type: 'star', x: g.fx + 22, y: c.y - 36, L: 12, col: '#FFF4D8', life: 140 }); A.fx({ type: 'puff', x: g.fx + 22, y: c.y - 36, r: 5, col: A.COL.smokeL, life: 260 }); }
      S.stop = Math.max(S.stop, 150); return; }
    if (g.kind === 'shot' && g.done.fire && !g.done.hit) { g.done.hit = true; var f = g.tg;
      if (f && !f.dead) { var p = A.tgtPos(f); f.blocked = true; A.dmgFoe(f, f.hp + 1, { crew: true, by: 'wren', col: K.colW, big: true, crit: true });
        A.fx({ type: 'ring', x: p.x, y: p.y, r0: 4, r1: 26, th: 3, sq: 1, col: K.colW, life: 300 }); A.shake(4, 200); } }
    if (g.kind === 'volley') { g.tg.forEach(function (f, i) { var at = 100 + i * K.aStag; if (!g.done['m' + i] && a >= at) { g.done['m' + i] = true; var pm = mx(g, a); A.fx({ type: 'star', x: pm.x + 22, y: c.y - 34, L: 8, col: '#FFF4A0', life: 90 }); }
        if (g.done[i] || a < at + 70) return; g.done[i] = true;
        if (f.dead || f.st === 'leave') return; var p = A.tgtPos(f); if (f.num && A.S.nums.indexOf(f.num) >= 0 && !f.num.gold) f.num.last = S.g; A.dmgFoe(f, Math.round(rnd(K.aVolley[0], K.aVolley[1]) * lv()), { crew: true, by: 'wren', col: K.gold });
        A.fx({ type: 'star', x: p.x, y: p.y, L: 7, col: K.colW, life: 110 }); }); }
    if (a >= g.dur) { if (!g.released) { g.released = true; g.c.shot = S.g - 9999; }
      if (a >= (g.kind === 'volley' ? g.dur : K.tokMs)) end(); }
  }

  /* ---- drawing */
  function mx(g, a) { var c = g.c, home = c.x, out = g.kind === 'volley' ? 0 : 250, back = 300, D = g.dur;   // where she stands: out to the spot, hold, back home
    if (a < out) return { x: home + (g.fx - home) * eio(a / out), run: true, flip: false };
    if (a > D - back) { var u = clamp((a - (D - back)) / back, 0, 1); return { x: g.fx + (home - g.fx) * eio(u), run: u < 1, flip: true }; }
    return { x: g.fx, run: false, flip: false }; }
  function vial(V, x, y, a) { var sp = Math.floor(a / 60) & 3;   // 7 x 11 art px (the p12 vial, bigger), turned every 60 ms
    A.atArt(x, y, function (X) { X.fillStyle = K.ink;
      if (sp === 0 || sp === 2) { X.fillRect(-4, -6, 8, 12); X.fillRect(-2, -8, 4, 3); X.fillStyle = '#3AA85A'; X.fillRect(-3, -2, 6, 7); X.fillStyle = '#5AE07A'; X.fillRect(-3, -2, 3, 6); X.fillStyle = '#C8D8E0'; X.fillRect(-3, -5, 6, 3); X.fillStyle = '#B07A40'; X.fillRect(-1, -7, 2, 2); X.fillStyle = '#E8FFE0'; X.fillRect(-2, -1, 1, 2); if (sp === 2) { X.fillStyle = '#E8FFE0'; X.fillRect(1, 2, 1, 2); } }
      else { X.fillRect(-6, -4, 12, 8); X.fillRect(5, -2, 3, 4); X.fillStyle = '#3AA85A'; X.fillRect(-5, -3, 7, 6); X.fillStyle = '#5AE07A'; X.fillRect(-5, -3, 6, 3); X.fillStyle = '#C8D8E0'; X.fillRect(2, -3, 3, 6); X.fillStyle = '#B07A40'; X.fillRect(5, -1, 2, 2); X.fillStyle = '#E8FFE0'; X.fillRect(-4, -2, 2, 1); } }); }
  function bowl(V, x, y, a) {   // the meal: a wooden bowl, a fish on top, three steam puffs (m5 sorrel_toss pot, as a bowl)
    A.atArt(x, y, function (X) { X.fillStyle = K.ink; X.fillRect(-9, -3, 18, 7); X.fillRect(-7, 4, 14, 2); X.fillStyle = '#8A5A30'; X.fillRect(-8, -2, 16, 5); X.fillRect(-6, 3, 12, 2); X.fillStyle = '#C88A50'; X.fillRect(-8, -2, 16, 1); X.fillStyle = '#5A3A1C'; X.fillRect(-6, 3, 12, 1);
      X.fillStyle = K.ink; X.fillRect(-6, -7, 12, 5); X.fillRect(5, -8, 3, 7); X.fillStyle = '#FF8A2C'; X.fillRect(-5, -6, 10, 3); X.fillStyle = '#E8B050'; X.fillRect(-5, -6, 10, 1); X.fillStyle = '#FF8A2C'; X.fillRect(6, -7, 1, 5); X.fillStyle = K.ink; X.fillRect(-3, -5, 1, 1);
      for (var i = 0; i < 3; i++) { var q = ((a + i * 200) % 600) / 600; X.fillStyle = i & 1 ? '#D8D0E0' : '#F4ECF8'; X.fillRect(-4 + i * 4 + Math.round(Math.sin((a + i * 200) / 110)), -10 - Math.round(q * 14), 2, 2); } }); }
  function drawSig(V) { var S = A.S, g = sig;
    if (!g) { if (vol && S.clip && MODE === 'a') { var c0 = vol.c; if (c0.down) return; var a0 = S.g - vol.t0, fx0 = A.HX() + K.fwdF, x0 = c0.x + (fx0 - c0.x) * eio(a0 / 250);   // A: Wren steps up and aims while the card plays
        A.shadow(x0, 16, c0.y); A.sfig(A.E.mateH('wren'), { anim: a0 < 250 ? 'run' : 'attack', tick: a0 < 250 ? Math.floor(a0 / 60) % 8 : 1, x: x0, y: c0.y });
        if (a0 >= 250) vol.tg.forEach(function (f) { if (f.dead) return; var p = A.tgtPos(f); dots(x0 + 22, c0.y - 34, p.x, p.y, 0.35 + 0.4 * clamp((a0 - 250) / 400, 0, 1)); }); } return; }
    var a = S.g - g.t0, c = g.c, h = A.E.mateH(c.id), p = mx(g, a);
    if (a >= g.dur) return;
    var x = p.x, an = 'idle', tk = Math.floor(S.g / 110) % 8, flip = p.flip, y = c.y;
    if (p.run) { an = 'run'; tk = Math.floor(a / 60) % 8; }
    else if (g.kind === 'vial') { if (a < 560) { an = 'throw'; tk = clamp(Math.floor((a - 250) / 40), 0, 7); } }
    else if (g.kind === 'meal') { flip = true; an = a < 900 ? 'palm' : 'victory'; tk = a < 900 ? 2 : clamp(Math.floor((a - 900) / 60), 0, 5); }
    else if (g.kind === 'shot') { an = 'attack'; tk = a < 650 ? 1 : clamp(2 + Math.floor((a - 650) / 50), 2, 9); if (a >= 650 && a < 750) x -= 3; }
    else if (g.kind === 'volley') { an = 'attack'; tk = clamp(1 + Math.floor((a - 80) / 45), 1, 9); }
    A.shadow(x, 16, y); A.sfig(h, { anim: an, tick: tk, x: x, y: y, flip: flip });
    if (g.kind === 'vial' && a >= 330 && a < 830) { var u = (a - 330) / 500, x0v = g.fx + 8, y0v = c.y - 44, x1 = A.HX() + 2, y1 = 126 - 44, vx = x0v + (x1 - x0v) * u, vy = y0v + (y1 - y0v) * u - Math.sin(u * Math.PI) * 56;
      for (var k = 3; k >= 1; k--) { var uk = Math.max(0, u - k * 0.07), tx = x0v + (x1 - x0v) * uk, ty = y0v + (y1 - y0v) * uk - Math.sin(uk * Math.PI) * 56; A.atArt(tx, ty, function (X) { X.fillStyle = k === 1 ? '#8AF0AA' : '#3AA85A'; X.fillRect(-1, -1, 2, 2); }); }
      vial(V, vx, vy, a); }
    if (g.kind === 'meal' && a >= 250 && a < 1050) { var bx = x - 20, by = c.y - 30 - (a < 520 ? Math.round(4 * eo((a - 250) / 270)) : 4); bowl(V, bx, by, a); }
    if (g.kind === 'shot' && g.tg) { var tp = A.tgtPos(g.tg), mxx = x + 22, myy = y - 36;
      if (a >= 250 && a < 650) { dots(mxx, myy, tp.x, tp.y, 0.4 + 0.6 * clamp((a - 250) / 350, 0, 1)); if (a >= 500) A.atArt(mxx, myy - 6, function (X) { A.E.FXT.star(X, { x: 0, y: 0, L: 7, col: '#FFF4D8', life: 140 }, Math.floor(a - 500) % 140); }); }
      if (a >= 650 && a < 770 && g.shotAt) beam(mxx, myy, g.shotAt.x1, g.shotAt.y1, 1 - (a - 650) / 120); }
    if (g.kind === 'volley') g.tg.forEach(function (f, i) { var at = 100 + i * K.aStag, b = a - at; if (b < 0 || b >= 120) return; var tp2 = A.tgtPos(f), u2 = clamp(b / 70, 0, 1);
      var hx = x + 22 + (tp2.x - x - 22) * u2, hy = y - 34 + (tp2.y - y + 34) * u2, tx0 = x + 22 + (tp2.x - x - 22) * Math.max(0, u2 - 0.35), ty0 = y - 34 + (tp2.y - y + 34) * Math.max(0, u2 - 0.35); beam(tx0, ty0, hx, hy, 1 - Math.max(0, b - 70) / 50); });
  }
  function dots(x0, y0, x1, y1, al) { var n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 7)), V = A.V0; for (var i = 1; i < n; i++) { var u = i / n; if ((i + Math.floor(A.S.g / 70)) % 2) continue;
      A.atArt(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, function (X) { X.globalAlpha = al; X.fillStyle = K.colW; X.fillRect(-1, -1, 2, 2); X.globalAlpha = 1; }); } }
  function beam(x0, y0, x1, y1, al) { var n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 1.5)); for (var i = 0; i <= n; i++) { var u = i / n;   // a filled shot: 3 art px (6 px) thick, a white core
      A.atArt(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, function (X) { X.globalAlpha = clamp(al, 0, 1); X.fillStyle = K.colW; X.fillRect(-1, -2, 2, 3); X.fillStyle = '#F4FCFF'; X.fillRect(-1, -1, 2, 1); X.globalAlpha = 1; }); } }
  /* the name plate (m5's: navy, gold rim, her colour stripe) and B's reaction face */
  function plate(V, name, col, x, y, a, dur) { var pop = a < 60 ? 0.6 + 0.4 * a / 60 : 1, fs = Math.round(34 * pop / 2) * 2;
    V.setTransform(1, 0, 0, 1, 0, 0); V.font = fs + "px 'Jersey 25', monospace"; V.textBaseline = 'middle'; V.textAlign = 'center';
    var w = Math.round((V.measureText(name).width + 22) / 2) * 2, h = fs + 10; x = Math.round(clamp(x, w / 2 + 8, 1272 - w / 2) / 2) * 2; y = Math.round(Math.max(h / 2 + 100, y) / 2) * 2 - (a > dur - 120 ? Math.round((a - dur + 120) * 0.2 / 2) * 2 : 0);
    V.fillStyle = '#140C1C'; V.fillRect(x - w / 2 - 6, y - h / 2 - 6, w + 12, h + 12); V.fillStyle = '#FFC440'; V.fillRect(x - w / 2 - 4, y - h / 2 - 4, w + 8, h + 8); V.fillStyle = '#131C40'; V.fillRect(x - w / 2, y - h / 2, w, h);
    V.fillStyle = col; V.fillRect(x - w / 2, y - h / 2, 6, h); V.fillStyle = '#140C1C'; V.fillText(name, x + 4, y + 2); V.fillStyle = '#FFF4D8'; V.fillText(name, x + 2, y);
    V.fillStyle = '#FFC440'; V.fillRect(x - 6, y + h / 2 + 4, 12, 4); V.fillRect(x - 2, y + h / 2 + 8, 4, 4); }
  function face(V, c, x, y, a) {   // 300 ms: a cut-in panel, her face at 4 px per art px on a plain field
    var img = A.E.spr(A.E.mateH(c.id), 'idle', 0, false, undefined, ''), s = a < 60 ? eback(a / 60) : 1, W = 136, H = 136, X0 = Math.round(x - W / 2), Y0 = Math.round(y - H / 2);
    V.setTransform(1, 0, 0, 1, 0, 0); V.save(); V.translate(X0 + W / 2, Y0 + H / 2); V.scale(s, s); V.translate(-W / 2, -H / 2);
    V.fillStyle = '#140C1C'; V.fillRect(-6, -6, W + 12, H + 12); V.fillStyle = '#FFC440'; V.fillRect(-4, -4, W + 8, H + 8); V.fillStyle = '#1E4A34'; V.fillRect(0, 0, W, H); V.fillStyle = '#2A6A48'; V.fillRect(0, 0, W, 40);
    V.beginPath(); V.rect(0, 0, W, H); V.clip(); V.imageSmoothingEnabled = false; V.drawImage(img, 100 - 17, 130 - 52, 34, 34, 0, 0, 136, 136); V.restore(); }
  function world(V) { A.V0 = V; drawSig(V); }
  function top(V) { var S = A.S, g = sig;
    if (HN) { var ha = S.g - HN.born; if (ha > 1000) HN = null; else { var hs = ha < 60 ? 0.6 + 0.7 * eo(ha / 60) : ha < 160 ? 1.3 - 0.3 * eo((ha - 60) / 100) : 1; V.globalAlpha = clamp((1000 - ha) / 150, 0, 1);
      A.txt('+' + HN.v, A.sx(A.HX()), A.sy(126 - 62) - 40 * eo(ha / 800), (HN.big ? 56 : 46) * hs, K.colS); V.globalAlpha = 1; } }   // her heal, big, in her green
    if (!g && vol && S.clip && MODE === 'a') { var c0 = vol.c, a0 = S.g - vol.t0; if (!c0.down) plate(V, 'WREN', K.colW, A.sx(c0.x + (A.HX() + K.fwdF - c0.x) * eio(a0 / 250)), A.sy(c0.y - 58) - 46, a0, 99999); return; }
    if (!g) return; var a = S.g - g.t0; if (a >= g.dur) return; var p = mx(g, a), c = g.c;
    if (g.plate) plate(V, c.id.toUpperCase(), c.id === 'wren' ? K.colW : K.colS, A.sx(p.x), A.sy(c.y - 58) - 46, g.kind === 'volley' ? 1000 : a, g.dur);
    if (g.kind === 'meal' && a >= 520 && a < 820) face(V, c, A.sx(p.x) + 150, A.sy(c.y - 58) - 100, a - 520); }
  function owns(m) { var S = A.S; if (sig && sig.id === m.id && S.g - sig.t0 < sig.dur) return true; return !!(vol && S.clip && m.id === 'wren' && MODE === 'a' && !m.down); }

  var X = window.EXT = window.EXT || {};
  X.crewsig = {
    init: function (api) { A = api; A.on('card', function () { onCard(); inClip = true; lastBig = A.S.g; }); A.on('defeat', abort); A.on('runstart', abort); A.on('wave', function () { if (vol && !A.S.clip) vol = null; }); },
    tick: tick, world: world, top: top, owns: owns
  };
  window.CREWSIG = { mode: MODE, knobs: K, rec: function () { return JSON.parse(JSON.stringify(REC)); }, active: function () { return sig ? { id: sig.id, kind: sig.kind, age: A ? Math.round(A.S.g - sig.t0) : 0, dur: sig.dur } : (vol && A && A.S.clip ? { id: 'wren', kind: 'aim' } : null); },
    holdAt: function (kind, ms) { holdKind = { k: kind, ms: ms || 0 }; }, setHp: function (fr) { if (A) A.S.hero.hp = Math.round(A.S.hero.max * fr); } };   // strips only
})();
