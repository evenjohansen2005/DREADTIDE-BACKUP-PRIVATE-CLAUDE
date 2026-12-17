/* P11 NUMBERS MODEL: view.js. The live fight preview: draws an NM.Fight stepper on the swarm deck with the real captain (PEOPLE avatar)
   and real swarm enemies (m1-enemies recipes), every number the model makes shown as it happens.
   World 256 x 144 art px (the dojo's), shown on the 1280 x 720 canvas #lab at 5x. Text (numbers, words, plates) is drawn at display size.
   P11V = { start(scen, cfg, seed), frame(dtMs), ff(seconds), fight, render() } */
(function () {
  'use strict';
  var E = window.DJ, W = 256, H = 144, K = 5, GY = 126, HX = 78, COL = E.COL;
  var wc, X, D, disp;
  var V = { fight: null, scen: null, fx: [], pops: [], words: [], shake: 0, tint: null, foes: {}, loopT: 0, t: 0 };
  /* which swarm enemy plays which tier (m1 families: Tarbacks, Brinebound, Tick Court, Gillfolk; elites in violet light) */
  var LOOK = { fodder: ['m1_powder', 'm1_tin', 'm1_hermit', 'm1_netter'], regular: ['m1_brawler', 'm1_kelp', 'm1_grunt', 'm1_flounder', 'm1_gunner', 'm1_eel'], elite: ['m1_quarter', 'm1_captain', 'm1_chief', 'm1_regulator'] };
  var MATES = ['brakka', 'brakka', 'brakka'];
  var PLAIN = { fodder: 'urchin', regular: 'recruit', elite: 'bruiser' };
  function hOf(f) { if (f.tier === 'boss') return E.bossH('brasswick'); var l = LOOK[f.tier], id = l[(f.id * 7 + V.fight.wave) % l.length]; try { var h = E.foeH(id); if (h) return h; } catch (e) {} return E.foeH(PLAIN[f.tier]); }
  var R = Math.round, clamp = E.clamp;
  function font(px) { return px + "px 'Jersey 25', monospace"; }
  function textO(str, x, y, px, col, align, ink) { D.font = font(px); D.textAlign = align || 'center'; D.textBaseline = 'middle'; var o = Math.max(2, R(px / 12)); D.fillStyle = ink || COL.ink; for (var dx = -o; dx <= o; dx += o) for (var dy = -o; dy <= o + o; dy += o) D.fillText(str, x + dx, y + dy); D.fillStyle = col; D.fillText(str, x, y); }
  function fmt(n) { n = Math.round(n); return n >= 10000 ? (n / 1000).toFixed(n >= 100000 ? 0 : 1) + 'K' : String(n); }

  /* ---------------------------------------------------------------- deck (the dojo's own background, drawn the same way, golden-hour palette) */
  var BG = null;
  function deck() {
    if (BG) return BG; var p = E.PAL.deck, WW = W, b, i, o = GY - 150; BG = document.createElement('canvas'); BG.width = W; BG.height = H; b = BG.getContext('2d');
    b.fillStyle = p.sky; b.fillRect(0, 0, WW, H); b.fillStyle = p.sky2; b.fillRect(0, 60 + o, WW, 40); b.fillStyle = p.sky3; b.fillRect(0, 88 + o, WW, 22);
    b.fillStyle = p.sea; b.fillRect(0, 110 + o, WW, 20); b.fillStyle = p.seaL; for (i = 0; i < 30; i++) b.fillRect((i * 37) % WW, 114 + o + (i * 5) % 14, 6 + (i % 3) * 3, 1);
    b.fillStyle = p.rail; b.fillRect(0, 124 + o, WW, 6); b.fillStyle = p.post; for (i = 0; i < WW; i += 22) b.fillRect(i, 116 + o, 3, 10); b.fillStyle = p.railL; b.fillRect(0, 116 + o, WW, 2);
    b.fillStyle = p.under; b.fillRect(0, 130 + o, WW, 12);
    b.fillStyle = p.deck; b.fillRect(0, 142 + o, WW, 80); b.fillStyle = p.deckL; b.fillRect(0, 142 + o, WW, 2); b.fillStyle = p.deckD; for (i = 0; i < 8; i++) b.fillRect(0, 148 + o + i * 7, WW, 1); for (i = 0; i < 50; i++) b.fillRect((i * 53) % WW, 148 + o + (i % 8) * 7, 1, 7);
    b.fillStyle = p.star; for (i = 0; i < 18; i++) b.fillRect((i * 71 + 13) % WW, 6 + (i * 17) % 40, 1, 1);
    return BG;
  }

  /* ---------------------------------------------------------------- start / step */
  V.start = function (scen, cfg, seed) {
    V.scen = scen; V.cfg = cfg; V.seed = seed || 1; V.fx = []; V.pops = []; V.words = []; V.foes = {}; V.shake = 0; V.tint = null; V.t = 0; V.endT = 0; V.heroFx = null; V.ghost = 1; V.hurtAt = -9; V.mates = []; V_last = []; V.last = V_last; V.heroDodge = 0; V.swT = 0;
    var from = Math.max(cfg.wave.start || 1, scen.show || 1), to = Math.min((cfg.wave.start || 1) + cfg.wave.waves - 1, from + 1);
    V.fight = new NM.Fight(cfg, V.seed, { from: from, to: Math.max(from, to) });
    V.fight.foeGhost = {};
  };
  V.frame = function (dtMs) {
    var F = V.fight; if (!F) return; var dt = Math.min(0.05, dtMs / 1000);
    V.t += dt;
    if (F.phase === 'done' || F.phase === 'dead') { V.endT += dt; if (V.endT > 3.2) { V.start(V.scen, V.cfg, V.seed + 1); return; } }
    else { var n = Math.max(1, Math.ceil(dt / 0.02)); for (var i = 0; i < n; i++) F.step(dt / n); }
    F.drain().forEach(onEv); syncFoes(dt);
    V.shake = Math.max(0, V.shake - dt * 30);
  };
  V.ff = function (sec, stopAt) {   // fast-forward (deterministic) to sec, or to the first event matching stopAt + its add; for stills
    var F = V.fight, hit = null, tt = 0; while (tt < sec) { V.frame(1000 / 60); tt += 1 / 60; if (stopAt && !hit) { var m = V.last.filter(function (e) { return match(e, stopAt); })[0]; if (m) { hit = m; sec = Math.min(sec, tt + (stopAt.add || 0)); } } }
    return hit;
  };
  function match(e, b) { if (e.e !== b.e) return false; if (b.v !== undefined && e.v !== b.v) return false; if (b.big && !e.big) return false; if (b.how && e.how !== b.how) return false; return true; }

  /* ---------------------------------------------------------------- events -> pop-ups, words, effects */
  function foePos(id) { var f = V.foes[id]; return f ? { x: f.tier === 'boss' ? f.x - 14 : f.x, y: GY - (f.tier === 'boss' ? 66 : 50) } : { x: 160, y: 80 }; }
  function pop(x, y, str, px, col, o) { o = o || {}; var dx = 0; V.pops.forEach(function (p) { if (V.t - p.t < 0.25 && Math.abs(p.x - x) < 14 && Math.abs(p.y - y) < 10) dx += 7; }); V.pops.push({ t: V.t, x: x + (o.dx || 0) + (o.left ? -dx : dx) * 0.6, y: y - dx * 0.8, str: str, px: px, col: col, life: o.life || 0.75, snap: o.snap, ink: o.ink }); }
  function word(str, col, o) { o = o || {}; V.words.push({ t: V.t, str: str, col: col, x: o.x || 128, y: o.y || 36, px: o.px || 64, life: o.life || 0.9 }); }
  function fx(type, f, life) { f.type = type; f.t = V.t; f.life = life || f.life || 300; f.g0 = 0; V.fx.push(f); }
  var V_last = [];
  function onEv(e) {
    V_last.push(e); if (V_last.length > 40) V_last.shift(); V.last = V_last;
    var F = V.fight, p = e.id ? foePos(e.id) : null, vf = e.id && V.foes[e.id];
    switch (e.e) {
      case 'hit': if (vf) { vf.hitT = V.t; } pop(p.x, p.y, fmt(e.v), 34, '#FFF4D8'); fx('star', { x: p.x - 4, y: p.y + 18, L: 6, col: COL.pale }, 110); break;
      case 'crit': if (vf) vf.hitT = V.t; pop(p.x, p.y - 4, fmt(e.v) + '!', 44, COL.gold, { snap: 1 }); fx('star', { x: p.x - 4, y: p.y + 18, L: 10, col: COL.gold }, 140); V.shake = Math.max(V.shake, 1.5); break;
      case 'card': if (typeof e.v === 'string') { V.heroFx = { t: V.t, name: e.v }; word(e.v, COL.fire, { y: 112, px: 40, life: 0.7, x: HX }); break; }
        if (vf) vf.hitT = V.t; pop(p.x, p.y - 8, fmt(e.v), 52, COL.orange, { snap: 1 }); fx('ring', { x: p.x - 4, y: p.y + 18, r0: 4, r1: 22, th: 3, col: COL.fire, col2: COL.gold }, 260); fx('parts', { x: p.x - 4, y: p.y + 18, n: 10, seed: e.id * 13 + R(V.t * 10), spd: [90, 200], ang: [-2.6, -0.4], grav: 500, life: 380, cols: [COL.fire, COL.gold, COL.pale], streak: 0.03, size: 1 }, 380); V.shake = Math.max(V.shake, 3); break;
      case 'finish': if (typeof e.v === 'number') break; if (vf) vf.hitT = V.t; pop(p.x, p.y - 14, fmt(e.dmg), 76, COL.gold, { snap: 1, life: 1.1 }); word('FINISH!', COL.gold, { y: 40, px: 84, life: 0.9 }); V.tint = { t: V.t, col: 'rgba(255,200,60,0.22)', life: 0.18 }; fx('star', { x: p.x - 4, y: p.y + 18, L: 22, col: COL.gold }, 220); fx('ring', { x: p.x - 4, y: p.y + 18, r0: 6, r1: 46, th: 4, col: COL.gold, col2: COL.pale }, 380); V.shake = 5; break;
      case 'thorns': pop(p.x, p.y + 6, fmt(e.v), 28, '#7CE06A'); if (vf) vf.hitT = V.t; break;
      case 'kill': case 'boss_dead': if (vf) { vf.deadT = V.t; vf.vx = 150 + (e.id % 3) * 40; vf.vy = -190 - (e.id % 2) * 60; } fx('parts', { x: p.x - 4, y: p.y + 18, n: 12, seed: e.id * 31, spd: [80, 220], ang: [-2.8, -0.3], grav: 520, life: 420, cols: [COL.gold, COL.pale, COL.orange], streak: 0.03, size: 1 }, 420); if (e.e === 'boss_dead') { word('BOSS DOWN', COL.gold, { px: 90, life: 1.4 }); V.shake = 6; } break;
      case 'seg': word('SEGMENT ' + e.v + ' LEFT', '#FF8A8A', { y: 120, px: 40, life: 0.8 }); V.shake = 3; break;
      case 'break': if (vf) vf.breakT = V.t; pop(p.x, p.y - 20, 'BREAK!', 54, '#9FE8FF', { life: 1 }); fx('ring', { x: p.x - 4, y: p.y + 10, r0: 4, r1: 30, th: 3, col: COL.cyanL, col2: COL.cyan }, 320); V.shake = 3; break;
      case 'window': if (vf) vf.winT = V.t; break;
      case 'missed': pop(p.x, p.y - 22, 'MISSED', 34, '#A0A0B8', { life: 0.9 }); break;
      case 'windup': if (vf) { vf.wuT = V.t; vf.wuDur = e.dur; vf.wuBig = e.v === 'big'; } break;
      case 'hurt': V.hurtAt = V.t; var hy = GY - 66; pop(HX - 18, hy, '-' + fmt(e.v), e.big ? 60 : 40, '#FF4A3A', { left: 1, snap: e.big, ink: '#2A0408' });
        if (e.how === 'BLOCK') pop(HX - 4, hy - 12, 'BLOCK', 34, '#C8D0E0', { left: 1 }); else if (e.how === 'SHIELD') pop(HX - 4, hy - 12, 'SHIELD', 34, '#6FC8FF', { left: 1 });
        if (e.how === 'ARMOUR' && e.raw > e.v) pop(HX + 6, hy + 10, '-' + (e.raw - e.v), 24, '#A0A0B0');
        fx('star', { x: HX + 4, y: GY - 30, L: e.big ? 14 : 7, col: '#FF6A4A' }, 130); V.shake = Math.max(V.shake, e.big ? 7 : 2); if (e.big) V.tint = { t: V.t, col: 'rgba(200,20,20,0.20)', life: 0.22 }; if (vf) vf.atkT = V.t; break;
      case 'crewhurt': var mx = mateX(e.mate); pop(mx, GY - 60, '-' + fmt(e.v), 32, '#FF8A6A'); V.mates[e.mate] = { hurt: V.t }; if (vf) vf.atkT = V.t; break;
      case 'proc':
        if (e.v === 'DODGE') { V.heroDodge = V.t; pop(HX - 6, GY - 72, 'DODGE', 46, '#9FE8FF', { left: 1 }); if (vf) vf.atkT = V.t; }
        else if (e.v === 'PARRY') { pop(HX, GY - 72, 'PARRY!', 50, COL.gold, { left: 1 }); fx('star', { x: HX + 14, y: GY - 34, L: 12, col: COL.gold }, 160); if (vf) vf.atkT = V.t; }
        else if (e.v === 'SAVED') { pop(HX - 10, GY - 72, 'SAVED!', 46, '#FFB03C', { left: 1 }); V.saveT = V.t; if (vf) vf.atkT = V.t; }
        else if (e.v === 'LIFESTEAL') pop(HX - 4, GY - 60, '+' + e.v2, 30, '#7CE06A', { left: 1 });
        else if (e.v === 'SHIELD') pop(HX, GY - 80, 'SHIELD +' + e.v2, 30, '#6FC8FF', { left: 1 });
        else if (e.v === 'THORNS') { if (vf) fx('star', { x: vf.x - 4, y: GY - 34, L: 6, col: '#7CE06A' }, 120); }
        else if (e.v === 'ENRAGE') { word('ENRAGED', '#FF3A2A', { px: 72, life: 1.2 }); V.tint = { t: V.t, col: 'rgba(200,0,0,0.25)', life: 0.5 }; }
        else if (e.v === 'MATE DOWN') { word('MATE DOWN', '#FF8A6A', { px: 48, y: 50, life: 1 }); }
        break;
      case 'second': word('SECOND WIND', '#7CE06A', { px: 70, life: 1.3 }); V.tint = { t: V.t, col: 'rgba(120,255,120,0.18)', life: 0.35 }; V.swT = V.t; break;
      case 'down': word('DOWN', '#FF4A3A', { px: 90, life: 2.5 }); break;
      case 'wave': word('WAVE ' + e.v, COL.gold, { px: 70, life: 0.9 }); break;
      case 'boss_in': word('BOSS', '#FF3A2A', { px: 96, life: 1.1 }); break;
      case 'clear': word(e.hp + '% HP LEFT', '#FFF4D8', { px: 54, y: 52, life: 1.2 }); break;
      case 'done': word('CLEARED', COL.gold, { px: 80, life: 2.5 }); break;
    }
  }
  function mateX(i) { return [52, 30, 10][i] || 10; }

  /* ---------------------------------------------------------------- render */
  function syncFoes(dt) {
    var F = V.fight, eng = 0, wait = 0, front = V.cfg.wave.front;
    F.foes.forEach(function (f, i) {
      var v = V.foes[f.id]; if (!v) { v = V.foes[f.id] = { id: f.id, tier: f.tier, x: 280 + i * 14, ghost: 1 }; }
      v.f = f; v.tier = f.tier;
      if (f.hp > 0) {
        var tx; if (f.tier === 'boss') tx = 196; else if (f.eng) { tx = 128 + eng * 26; eng++; } else if (f.st === 'wait') { tx = 128 + Math.max(front, eng) * 26 + 4 + wait * 14; wait++; } else tx = 300;
        if (f.st === 'walk' && f.tier !== 'boss') tx = Math.min(300, 128 + front * 26 + 4 + wait * 14 + f.stT * 120);
        v.tx = tx; var sp = f.st === 'walk' ? 160 : 110; v.x += clamp(tx - v.x, -sp * dt, sp * dt);
      }
      var fr = f.hp / f.max; if (v.ghost > fr) v.ghost = Math.max(fr, v.ghost - (V.t - (v.hitT || 0) > 0.35 ? 0.7 * dt : 0)); else v.ghost = fr;
    });
    var hp = F.hero.hp / F.hero.max; if (V.ghost > hp) V.ghost = Math.max(hp, V.ghost - (V.t - V.hurtAt > 0.4 ? 0.35 * dt : 0)); else V.ghost = hp;
  }
  function anim(h, name, age, step) { var n = 1; try { n = window.PEOPLE.len(h, name) || 1; } catch (e) {} return { anim: name, tick: Math.min(n - 1, Math.floor(age / (step || 0.08))) }; }
  function loopA(h, name, step) { var n = 1; try { n = window.PEOPLE.len(h, name) || 1; } catch (e) {} return { anim: name, tick: Math.floor(V.t / (step || 0.1)) % n }; }

  function drawFoe(v) {
    var f = v.f, h = hOf(f), age, a, x = v.x, y = GY, rot = 0;
    if (f.hp <= 0) { if (!v.deadT) return; var s = V.t - v.deadT; if (s > 1.1) return; x += v.vx * s; y += v.vy * s + 0.5 * 900 * s * s; rot = 8 * s; a = { anim: 'tumble', tick: Math.floor(s / 0.08) }; if (y > H + 70) return; }
    else if (f.st === 'walk') a = loopA(h, 'walkin', 0.1);
    else if (f.stun > 0) a = loopA(h, 'stagger', 0.12);
    else if (f.st === 'wu' || f.st === 'big') a = loopA(h, 'windup', 0.12);
    else if (v.atkT && V.t - v.atkT < 0.25) a = anim(h, 'attack', V.t - v.atkT, 0.06);
    else if (v.hitT && V.t - v.hitT < 0.16) { a = { anim: 'hit', tick: 1 }; x += 2; }
    else a = loopA(h, 'idle', 0.12);
    if (f.tier === 'elite' && f.hp > 0) { X.fillStyle = 'rgba(122,63,208,0.45)'; X.fillRect(R(x) - 16, GY - 1, 30, 3); X.fillStyle = 'rgba(201,160,255,0.35)'; X.fillRect(R(x) - 12, GY - 2, 22, 1); }
    if (f.hp > 0) { X.fillStyle = 'rgba(10,6,20,0.35)'; X.fillRect(R(x) - (f.tier === 'boss' ? 26 : 10), GY, f.tier === 'boss' ? 50 : 18, 2); }
    E.fig(X, h, { anim: a.anim, tick: a.tick, x: x, y: y, flip: true, rot: rot || undefined });
  }
  function drawHero() {
    var F = V.fight, Hh = F.hero, h = E.hero, a, x = HX;
    if (F.phase === 'dead') a = anim(h, 'defeated', V.endT, 0.1);
    else if (F.phase === 'done') a = loopA(h, 'victory', 0.12);
    else if (V.heroDodge && V.t - V.heroDodge < 0.3) { var u = (V.t - V.heroDodge) / 0.3; x -= R(10 * Math.sin(u * Math.PI)); a = { anim: 'dash', tick: 1 }; E.fig(X, h, { anim: 'dash', tick: 1, x: x + 8, mode: 'ghost:' + COL.cyanL + ':0.5' }); }
    else if (V.swT && V.t - V.swT < 0.6) a = anim(h, 'getup', V.t - V.swT, 0.08);
    else if (Hh.act === 'hurt') { a = { anim: 'hit', tick: 1 + (V.t - V.hurtAt > 0.1 ? 1 : 0) }; x -= 2; }
    else if (Hh.act === 'cast') a = anim(h, 'cast', 0.5 - Hh.actT, 0.07);
    else if (Hh.act === 'attack') a = anim(h, 'attack', 0.3 - Hh.actT, 0.05);
    else a = loopA(h, 'idle', 0.1);
    X.fillStyle = 'rgba(10,6,20,0.35)'; X.fillRect(x - 10, GY, 20, 2);
    E.fig(X, h, { anim: a.anim, tick: a.tick, x: x, trail: E.TRAIL });
    if (Hh.shield > 0) { X.fillStyle = 'rgba(111,200,255,0.35)'; E.ring(X, x, GY - 28, 24, 1, 1.25, 1); }
  }
  function drawMates() {
    var F = V.fight; F.crew.forEach(function (m) {
      var h = E.mateH(MATES[m.i]), x = mateX(m.i), mt = V.mates[m.i] || {}, a;
      if (m.hp <= 0) a = { anim: 'defeated', tick: 6 }; else if (mt.hurt && V.t - mt.hurt < 0.2) a = { anim: 'hit', tick: 1 }; else a = loopA(h, 'idle', 0.11);
      X.fillStyle = 'rgba(10,6,20,0.35)'; X.fillRect(x - 9, GY, 18, 2);
      E.fig(X, h, { anim: a.anim, tick: a.tick, x: x, trail: E.MATE_TRAIL });
    });
  }
  /* bars, at display scale (crisp, whole pixels) */
  function bar(x, y, w, h, fr, ghost, col, o) {
    o = o || {}; x = R(x); y = R(y);
    D.fillStyle = COL.ink; D.fillRect(x - 3, y - 3, w + 6, h + 6); D.fillStyle = '#3A1A24'; D.fillRect(x, y, w, h);
    if (ghost > fr) { D.fillStyle = '#FFF0C0'; D.fillRect(x, y, R(w * ghost), h); }
    D.fillStyle = col; D.fillRect(x, y, R(w * fr), h); D.fillStyle = 'rgba(255,255,255,0.28)'; D.fillRect(x, y, R(w * fr), Math.max(2, R(h / 4)));
    if (o.segs > 1) { D.fillStyle = COL.ink; for (var i = 1; i < o.segs; i++) D.fillRect(x + R(w * i / o.segs) - 2, y - 3, 4, h + 6); }
    if (o.fin) { var on = Math.floor(V.t * 8) % 2; D.strokeStyle = on ? COL.gold : '#FFF4D8'; D.lineWidth = 4; D.strokeRect(x - 5, y - 5, w + 10, h + 10); }
  }
  function drawBars() {
    var F = V.fight, cfg = V.cfg;
    Object.keys(V.foes).forEach(function (k) {
      var v = V.foes[k], f = v.f; if (!f || f.hp <= 0 || f.tier === 'boss' || v.x > 262) return;
      var w = { fodder: 60, regular: 90, elite: 130 }[f.tier], bx = v.x * K - w / 2 - 10, by = (GY - 66) * K - (f.tier === 'elite' ? 10 : 0);
      var fr = f.hp / f.max, fin = f.win > 0;
      bar(bx, by, w, f.tier === 'fodder' ? 10 : 14, fr, v.ghost, fin ? COL.gold : '#E8402C', { fin: fin });
      if (f.tier === 'elite') { var gf = f.gmax ? f.guard / f.gmax : 0; D.fillStyle = COL.ink; D.fillRect(R(bx) - 3, R(by) - 15, w + 6, 12); D.fillStyle = f.stun > 0 ? '#FF8A2C' : '#9FB8D8'; D.fillRect(R(bx), R(by) - 12, R(w * (f.stun > 0 ? f.stun / cfg.foe.elite.breakT : gf)), 6); }
      if (f.tier !== 'fodder' && w >= 90) textO(fmt(f.hp), bx + w / 2, by + 30, 26, '#FFE0D8');
      if (fin) textO('FINISH', bx + w / 2, by - (f.tier === 'elite' ? 36 : 22), 34, COL.gold);
      if (f.st === 'wu') { var u = clamp((V.t - (v.wuT || V.t)) / (v.wuDur || 0.5), 0, 1); textO('!', v.x * K - 10, by - 44, 44 + R(u * 16), u > 0.7 ? '#FF3A2A' : '#FFB03C'); }
    });
    var waiting = F.foes.filter(function (f) { return f.hp > 0 && V.foes[f.id] && V.foes[f.id].x > 262; }).length;
    if (waiting) textO('+' + waiting, 1236, 520, 48, '#FFB0A0');
    /* boss: segmented top bar with name, finish zone, big-blow telegraph on the deck */
    var B = F.foes.filter(function (f) { return f.tier === 'boss'; })[0];
    if (B && B.hp > 0) {
      var v = V.foes[B.id], bw = 640, bx = 320, by = 112, sm = B.max / B.segs, si = Math.ceil(B.hp / sm - 1e-9), fin = B.win > 0;
      textO('BRASSWICK', 640, 88, 34, '#FF8A7A'); textO(si + '/' + B.segs, bx + bw + 46, by + 12, 34, '#FFD0C8');
      bar(bx, by, bw, 24, B.hp / B.max, v ? v.ghost : 1, fin ? COL.gold : '#E8402C', { segs: B.segs, fin: fin });
      var z0 = bx + R(bw * (si - 1) / B.segs), zw = R(bw / B.segs * V.cfg.finish.at); D.fillStyle = 'rgba(255,210,60,0.55)'; for (var q = 0; q < zw; q += 8) D.fillRect(z0 + q, by + 18, 4, 6);
      textO(fmt(B.hp), 640, by + 12, 26, '#FFF4D8');
      if (fin) textO('FINISH!', 640, by + 56, 50, COL.gold);
      if (B.st === 'big') { var u = clamp((V.t - v.wuT) / (v.wuDur || 1.5), 0, 1), x0 = (HX - 26) * K, x1 = (HX + 26) * K, yy = (GY - 3) * K; D.fillStyle = 'rgba(232,40,30,' + (0.25 + 0.45 * u).toFixed(2) + ')'; D.fillRect(x0, yy, R((x1 - x0) * u), 34); D.strokeStyle = '#FF3A2A'; D.lineWidth = 4; D.strokeRect(x0, yy, x1 - x0, 34); textO('!', (HX) * K, (GY - 84) * K, 90 + R(u * 30), '#FF3A2A'); textO(fmt(B.big * B.enr), (HX + 34) * K, (GY - 82) * K, 40, '#FF8A7A'); }
      if (B.enr > 1) textO('ENRAGED', 640, 160, 34, '#FF3A2A');
    }
    /* captain: bar over his head + the big plate bottom-left */
    var Hh = F.hero, hf = Hh.hp / Hh.max;
    bar(HX * K - 70, (GY - 70) * K, 140, 14, hf, V.ghost, hf < 0.3 ? '#FF5A3A' : '#5FD46A');
    if (Hh.shield > 0) { D.fillStyle = '#6FC8FF'; D.fillRect(HX * K - 70, (GY - 70) * K - 8, R(140 * Math.min(1, Hh.shield / Hh.max)), 6); }
    var px = 28, py = 650, pw = 380;
    D.fillStyle = 'rgba(6,4,14,0.75)'; D.fillRect(px - 10, py - 14, pw + 20, 62);
    bar(px, py, pw, 30, hf, V.ghost, hf < 0.3 ? '#FF5A3A' : '#5FD46A');
    if (hf < 0.3 && F.phase === 'fight' && Math.floor(V.t * 3) % 2) { D.strokeStyle = '#FF3A2A'; D.lineWidth = 4; D.strokeRect(px - 8, py - 12, pw + 16, 58); }
    textO(fmt(Hh.hp) + ' / ' + fmt(Hh.max), px + pw / 2, py + 15, 30, '#FFFFFF');
    F.crew.forEach(function (m, i) { var mx = mateX(m.i) * K; bar(mx - 40, (GY - 66) * K, 80, 10, m.hp / m.max, m.hp / m.max, '#FFB03C'); });
    /* card charges: four pips bottom-centre (the AUTO hand), gold when ready */
    Hh.cards.forEach(function (c, i) {
      var cx = 470 + i * 96, cy = 640, fr = c.ch / c.cd, rd = fr >= 1;
      D.fillStyle = COL.ink; D.fillRect(cx - 4, cy - 4, 84, 64); D.fillStyle = '#131C40'; D.fillRect(cx, cy, 76, 56);
      D.fillStyle = rd ? (c.finishOnly ? COL.gold : '#FFB03C') : '#2E4A8A'; D.fillRect(cx, cy + 56 - R(56 * fr), 76, R(56 * fr));
      textO(c.name, cx + 38, cy + 28, c.name.length > 5 ? 22 : 26, rd ? '#3A1A02' : '#DCE6FF', 'center', rd ? '#FFF0A8' : COL.ink);
    });
  }
  function drawText() {
    V.pops = V.pops.filter(function (p) { return V.t - p.t < p.life; });
    V.pops.forEach(function (p) { var a = V.t - p.t, u = a / p.life, s = p.snap && a < 0.08 ? 1.35 : 1, y = p.y * K - 30 * E.eo(u * 1.6) * 2; if (u > 0.8 && Math.floor(a * 20) % 2) return; textO(p.str, p.x * K, y, R(p.px * s), p.col, 'center', p.ink); });
    V.words = V.words.filter(function (w) { return V.t - w.t < w.life; });
    V.words.forEach(function (w) { var a = V.t - w.t, s = a < 0.1 ? 1.3 - a * 3 : 1; textO(w.str, w.x * K, w.y * K, R(w.px * s), w.col); });
  }
  function drawHud() {
    var F = V.fight, sc = V.scen, ag = V.agg;
    D.fillStyle = 'rgba(6,4,14,0.72)'; D.fillRect(450, 8, 380, 52); textO((F.isBoss ? 'BOSS . WAVE ' : 'WAVE ') + Math.max(F.wave, 1), 640, 34, 44, F.isBoss ? '#FF8A7A' : COL.gold);
    D.fillStyle = 'rgba(6,4,14,0.72)'; D.fillRect(8, 8, 420, 52); textO(sc.name, 18, 34, sc.name.length > 22 ? 30 : 36, '#FFF4D8', 'left');
    if (ag) { var vc = VC[ag.verdict.word] || '#FFF'; D.fillStyle = 'rgba(6,4,14,0.72)'; D.fillRect(852, 8, 420, 52); textO(ag.verdict.word, 868, 34, 44, vc, 'left'); textO('DEATHS ' + ag.deaths + '/100', 1260, 34, 36, ag.deaths ? '#FF8A7A' : '#B8F07C', 'right'); }
    textO('x1 LIVE . same stepper as the 100-run model', 1262, 700, 22, 'rgba(220,230,255,0.75)', 'right');
  }
  var VC = { CALM: '#7CE06A', TENSE: '#FFB03C', BRUTAL: '#FF6A3A', BORING: '#A0A8C0', SLOW: '#A0A8C0', CRUEL: '#FF2E63' };
  V.VC = VC;
  V.render = function () {
    if (!V.fight) return;
    var ox = V.shake ? R((Math.floor(V.t * 30) % 2 ? 1 : -1) * V.shake * 0.5) : 0;
    X.setTransform(1, 0, 0, 1, 0, 0); X.drawImage(deck(), 0, 0); X.setTransform(1, 0, 0, 1, ox, 0);
    drawMates();
    var vs = Object.keys(V.foes).map(function (k) { return V.foes[k]; }).sort(function (a, b) { return b.x - a.x; });
    vs.forEach(drawFoe); drawHero();
    V.fx = V.fx.filter(function (f) { return (V.t - f.t) * 1000 < f.life; });
    V.fx.forEach(function (f) { var a = (V.t - f.t) * 1000; try { E.FXT[f.type](X, f, a, a / f.life, a); } catch (e) {} });
    D.setTransform(1, 0, 0, 1, 0, 0); D.imageSmoothingEnabled = false; D.drawImage(wc, 0, 0, W * K, H * K);
    if (V.tint && V.t - V.tint.t < V.tint.life) { D.fillStyle = V.tint.col; D.fillRect(0, 0, 1280, 720); }
    drawBars(); drawText(); drawHud();
  };
  V.init = function () { disp = document.getElementById('lab'); D = disp.getContext('2d'); D.imageSmoothingEnabled = false; wc = document.createElement('canvas'); wc.width = W; wc.height = H; X = wc.getContext('2d'); X.imageSmoothingEnabled = false; };
  window.P11V = V;
})();
