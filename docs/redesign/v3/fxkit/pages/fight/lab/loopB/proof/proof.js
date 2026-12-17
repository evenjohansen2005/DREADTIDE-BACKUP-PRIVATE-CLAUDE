/* LOOP B proof: "does a self-firing skill rotation make an idle minute worth watching, and does the loadout change the minute?"
   Rules: ../core.js (the same file the node simulation runs). This file only draws and forwards three kinds of tap.
   Hooks: PROOF.state(), PROOF.preset(name), PROOF.speed(x), PROOF.until(kind, maxSec), PROOF.run(sec), PROOF.tapSlot(i), PROOF.guard(), PROOF.ult(), PROOF.boss(). */
(function () {
  'use strict';
  var C = window.CORE_B, K = C.KNOB, SK = C.SKILLS, $ = function (id) { return document.getElementById(id); };
  var q = new URLSearchParams(location.search);
  var COL = { S: '#3FD6C6', W: '#C9A6FF', flame: '#FF7A2F', ice: '#6FD0FF', mate: '#FF8FB1', gold: '#FFD23F', cream: '#F3E9D2', ink: '#0A0E1C', red: '#FF4D5E' };
  var SRCNAME = { S: 'STYLE', F: 'FRUIT', W: 'WEAPON' };
  var STCOL = { Exposed: '#FFD23F', Burn: '#FF7A2F', Bleed: '#FF4D5E', Slow: '#6FD0FF' };
  function colOf(s) { return s.src === 'F' ? (s.from.indexOf('Ice') >= 0 ? COL.ice : COL.flame) : COL[s.src]; }
  function fmt(n) { n = Math.round(n); return n >= 1e6 ? (n / 1e6).toFixed(2) + 'M' : n >= 1e4 ? (n / 1e3).toFixed(1) + 'K' : String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  var art = $('art'), ax = art.getContext('2d'), hud = $('hud'), hx = hud.getContext('2d'); ax.imageSmoothingEnabled = false;
  var st = { preset: q.get('lo') || 'chain', lo: null, speed: +(q.get('speed') || 1), g: null, vt: 0, acc: 0, freeze: 0, hands: true, paused: false, seed: +(q.get('seed') || 7) };
  st.lo = clone(C.LOADOUTS[st.preset] || C.LOADOUTS.chain);
  var V = {}, P = null, HERO = null, FIG = {}, cache = {};
  function resetView() { V = { hero: { anim: 'idle', t0: 0, dash: 0, dashT: -9 }, foe: null, dying: [], mate: null, fx: [], fl: [], banner: null, big: null, dim: 0, tele: null, shake: 0, scroll: V.scroll || 0, ribbon: V.ribbon || [], log: V.log || [], grade: null, card: null, chainShow: null, conFire: {}, slotFlash: {} }; }

  /* ---------- sprites: people.js figures, cached; pure white is kept ONLY in an enemy's wind-up (white means "now") ---------- */
  function sprite(h, anim, tick, flip, keepWhite, tint) {
    var big = h.kind === 'boss', w = big ? 300 : 120, hh = big ? 240 : 100, key = h.kind + h.id + anim + tick + (flip ? 'f' : '') + (keepWhite ? 'w' : '');
    if (cache[key]) return cache[key];
    var c = document.createElement('canvas'); c.width = w; c.height = hh; var g = c.getContext('2d'); P.draw(g, h, w / 2, hh - 6, { anim: anim, tick: tick, flip: flip });
    if (!keepWhite) { var im = g.getImageData(0, 0, w, hh), d = im.data, t = tint || [255, 226, 150]; for (var i = 0; i < d.length; i += 4) if (d[i + 3] > 200 && d[i] > 246 && d[i + 1] > 246 && d[i + 2] > 246) { d[i] = t[0]; d[i + 1] = t[1]; d[i + 2] = t[2]; } g.putImageData(im, 0, 0); }
    cache[key] = c; return c;
  }
  function fig(h, anim, tick, x, y, o) {
    o = o || {}; var len = P.len(h, anim); tick = anim === 'idle' ? tick % len : Math.min(len - 1, Math.max(0, tick));
    var c = sprite(h, anim, tick, o.flip, o.white, o.tint), sc = o.scale || 1;
    if (o.alpha != null) ax.globalAlpha = o.alpha;
    if (sc === 1) ax.drawImage(c, Math.round(x - c.width / 2), Math.round(y - c.height + 6)); else ax.drawImage(c, Math.round(x - c.width * sc / 2), Math.round(y - (c.height - 6) * sc), Math.round(c.width * sc), Math.round(c.height * sc));
    ax.globalAlpha = 1;
  }

  /* ---------- the game ---------- */
  function newGame(keep) {
    var old = st.g, g = C.create({ seed: st.seed++, loadout: st.lo, island: old && keep ? old.island : 1, atkLvl: old && keep ? old.atkLvl : 0, lifeLvl: old && keep ? old.lifeLvl : 0, autoBoss: true });
    if (old && keep) { g.beli = old.beli; g.kills = old.kills; g.onIsland = old.onIsland; g.bossNeed = old.bossNeed; }
    st.g = g; resetView(); buildBar();
  }
  function say(text, x, y, col, size, dur, vy) { V.fl.push({ text: text, x: x, y: y, col: col || COL.cream, size: size || 26, t0: st.vt, dur: dur || 0.9, vy: vy == null ? -46 : vy }); }
  function mark(col, big, label) { V.ribbon.push({ t: st.g.t / 10 + (V.tBase || 0), col: col, big: big, label: label }); if (V.ribbon.length > 400) V.ribbon.shift(); }
  function logEv(kind, n) { V.log.push({ t: st.vt, kind: kind, n: n || 1 }); if (V.log.length > 2000) V.log.shift(); }
  function last60(kind) { var s = 0, from = st.vt - 60; for (var i = V.log.length - 1; i >= 0 && V.log[i].t >= from; i--) if (V.log[i].kind === kind) s += V.log[i].n; return s; }
  var GY = 126, FX = 96 * 4, FY = 260, EX = 212 * 4, EY = 260;       /* where texts go, screen px */
  var hooks = [];
  function handle(e) {
    var g = st.g, s, col;
    for (var i = hooks.length - 1; i >= 0; i--) if (hooks[i](e)) hooks.splice(i, 1);
    switch (e.k) {
      case 'spawn': V.foe = { h: e.kind === 'boss' ? FIG.boss : P.enemy(e.foe), kind: e.kind, anim: 'idle', t0: st.vt, in0: st.vt, name: e.kind === 'boss' ? 'BRASSWICK THE TOLLMASTER' : (P.enemies.filter(function (x) { return x.id === e.foe; })[0] || {}).name || e.foe, st: {} };
        if (e.kind === 'elite') { V.big = { text: 'ELITE!', sub: 'HE WINDS UP: GUARD WHEN HE GLOWS WHITE', col: COL.red, t0: st.vt, dur: 1.3 }; mark(COL.red, true, 'ELITE'); }
        if (e.kind === 'boss') { V.big = { text: 'BOSS!', sub: 'BREAK HIS ARMOUR. LINKS CRACK IT TWICE AS FAST', col: COL.red, t0: st.vt, dur: 2 }; mark(COL.red, true, 'BOSS'); V.shake = 0.5; }
        break;
      case 'basic': V.hero.anim = 'attack'; V.hero.t0 = st.vt - 0.45; hitFoe(0.12); V.fx.push({ k: 'spark', x: 200, y: 108, col: '#F3E9D2', t0: st.vt, dur: 0.15 }); say(fmt(e.dmg), EX - 10 + Math.random() * 50, EY - 40, '#C9D2EA', 22, 0.6); break;
      case 'cast': s = SK[e.id]; col = colOf(s);
        V.banner = { text: e.name, col: col, t0: st.vt, dur: 1.0, src: SRCNAME[s.src] };
        if (s.src === 'F') { V.hero.anim = 'cast'; V.hero.t0 = st.vt; V.fx.push({ k: s.from.indexOf('Ice') >= 0 ? 'ice' : 'fire', t0: st.vt, dur: 0.55, col: col, big: s.pct >= 300 }); }
        else { V.hero.anim = 'attack'; V.hero.t0 = st.vt - 0.3; V.hero.dashT = st.vt; V.fx.push({ k: s.src === 'W' ? 'cross' : 'slash', t0: st.vt + 0.08, dur: 0.32, col: col, big: e.link }); }
        if (e.dmg > 0) { hitFoe(0.25); say((e.crit ? 'CRIT ' : '') + fmt(e.dmg), EX + 70, EY - 60, e.link ? COL.gold : col, e.link ? 54 : e.crit ? 46 : 36, 1.0); }
        V.slotFlash[e.slot] = st.vt; mark(col, false);
        if (e.charge > 0.15 && e.dmg > 0) say('CHARGED +' + Math.round(e.charge * 100) + '%', EX + 40, EY - 86, COL.cream, 24, 0.9);
        if (e.link) { V.chainShow = { n: e.chain, t0: st.vt, why: e.link === 'low' ? 'WEAK ENEMY' : e.link.toUpperCase(), name: e.name, bonus: e.bonus }; if (g.links[e.slot] >= 0) V.conFire[e.slot] = st.vt; st.freeze = 0.07; V.shake = Math.max(V.shake, 0.12 + 0.05 * e.chain); logEv('link'); mark(COL.gold, e.chain >= 2, e.chain >= 2 ? 'x' + e.chain : ''); }
        else if (e.lucky) say('LUCKY HIT', EX - 40, EY - 140, COL.cream, 22, 0.8);
        break;
      case 'status': if (V.foe) { V.foe.st[e.st] = { until: st.vt + e.sec, t0: st.vt }; } break;
      case 'statusEnd': if (V.foe) delete V.foe.st[e.st]; break;
      case 'ult': col = COL[st.lo.fruit]; V.big = { text: e.name, sub: 'YOUR FRUIT, CHARGED BY 5 LINKS', col: col, t0: st.vt, dur: 1.5, band: true }; V.hero.anim = 'cast'; V.hero.t0 = st.vt; V.fx.push({ k: 'ult', t0: st.vt + 0.25, dur: 1.0, col: col }); V.shake = 0.7; st.freeze = 0.12; hitFoe(0.6); say(fmt(e.dmg), EX - 50, EY - 110, col, 72, 1.4); logEv('ult'); mark(col, true, 'BIG MOVE'); break;
      case 'mate': V.mate = { h: FIG[e.id], t0: st.vt, name: e.name, move: e.move }; if (e.dmg) say(fmt(e.dmg), EX - 20, EY - 60, COL.mate, 34, 0.9); if (e.heal && !e.dmg) say('+' + Math.round(e.heal * 100) + '% LIFE', FX - 60, FY - 60, '#7CFF9B', 34, 1.1); V.fx.push({ k: 'shot', t0: st.vt + 0.35, dur: 0.25, col: COL.mate }); mark(COL.mate, true, e.name); logEv('mate'); break;
      case 'carry': V.fx.push({ k: 'wave', t0: st.vt - 0.25, dur: 0.5, col: COL.gold }); if (e.dead) { V.big = { text: 'ONE-SHOT!', sub: 'THE COMBO CARRIED INTO THE NEXT ONE', col: COL.gold, t0: st.vt, dur: 1.0 }; mark(COL.gold, true, '1-SHOT'); V.shake = 0.3; } else say('CARRIED ' + fmt(e.dmg), EX - 60, EY - 60, COL.gold, 30, 0.9); break;
      case 'kill': if (V.foe) { V.dying.push({ h: V.foe.h, t0: st.vt, kind: V.foe.kind }); V.foe = null; } V.scrollTo = (V.scrollTo || 0) + 46; say('+' + fmt(e.pay) + ' BELI', EX - 70, 430, COL.gold, e.kind === 'mob' ? 30 : 44, 1.2, -30); logEv('kill'); logEv('beli', e.pay);
        if (e.drop) { var dn = { shard: 'SKILL SHARD', chest: 'CHEST!', goldposter: 'GOLDEN POSTER!!', weapon: 'NUMBERED WEAPON!!', scroll: 'NEW SKILL SCROLL!!!' }[e.drop]; say(dn, EX - 90, 392, e.drop === 'shard' ? '#9FE8FF' : COL.gold, e.drop === 'shard' ? 26 : 44, 1.6, -18); if (e.drop !== 'shard') { V.big = { text: dn, sub: e.drop === 'chest' ? '1 IN 45' : e.drop === 'goldposter' ? '1 IN 300' : e.drop === 'weapon' ? 'STORMCLEAVER  #' + e.serial + ' IN THE WORLD  (1 IN 400)' : '1 IN 1,200', col: COL.gold, t0: st.vt, dur: 1.6 }; mark('#fff', true, e.drop.toUpperCase()); } }
        V.tele = null; V.dim = 0; break;
      case 'tele': V.tele = { t0: st.vt, dur: e.dur }; if (V.foe) { V.foe.anim = 'attack'; V.foe.t0 = st.vt; V.foe.tele = true; } break;
      case 'guard': V.grade = { text: e.grade + '!', t0: st.vt, col: e.grade === 'PERFECT' ? COL.gold : COL.cream }; break;
      case 'strike': V.tele = null; if (V.foe) { V.foe.tele = false; V.foe.anim = 'attack'; V.foe.t0 = st.vt - 0.4; }
        if (e.grade === 'OK') { say('AUTO GUARD: HALF BLOCKED', FX - 150, 300, '#C9D2EA', 26, 1.1, -30); say('-' + fmt(e.took), FX - 20, 340, COL.red, 34, 0.9); V.hero.anim = 'hit'; V.hero.t0 = st.vt; V.shake = 0.25; }
        else { say(e.grade + ' GUARD!', FX - 130, 290, e.grade === 'PERFECT' ? COL.gold : COL.cream, e.grade === 'PERFECT' ? 56 : 40, 1.2); V.fx.push({ k: 'clang', t0: st.vt, dur: 0.3 }); st.freeze = 0.1; if (e.counter) { say('COUNTER ' + fmt(e.counter), EX - 60, EY - 100, COL.gold, 44, 1.1); V.fx.push({ k: 'slash', t0: st.vt + 0.1, dur: 0.3, col: COL.gold, big: true }); hitFoe(0.3); } if (e.took > 0) say('-' + fmt(e.took), FX - 20, 350, COL.red, 28, 0.9); }
        mark('#fff', e.grade !== 'OK', e.grade === 'OK' ? '' : e.grade); logEv('guard'); break;
      case 'blow': if (V.foe && !V.foe.tele) { V.foe.anim = 'attack'; V.foe.t0 = st.vt - 0.45; } V.hero.hurtT = st.vt; break;
      case 'break': V.big = { text: 'BREAK!', sub: 'HIS ARMOUR IS DOWN: EVERYTHING HITS HARDER', col: COL.gold, t0: st.vt, dur: 1.4 }; V.shake = 0.6; st.freeze = 0.12; mark(COL.gold, true, 'BREAK'); if (V.foe) { V.foe.anim = 'hit'; V.foe.t0 = st.vt; V.foe.broken = true; V.foe.tele = false; } V.tele = null; break;
      case 'breakEnd': if (V.foe) V.foe.broken = false; break;
      case 'lose': V.card = { t0: st.vt, dur: 3, title: 'YOU RETREAT', l1: (e.kind === 'boss' ? 'THE BOSS' : 'THE ELITE') + ' HAD ' + Math.round(e.left * 100) + '% LIFE LEFT. NOTHING IS LOST.', l2: 'ONE STEP: ' + (e.need ? 'ABOUT +' + Math.ceil(Math.log(e.need) / Math.log(K.upMul)) + ' UPGRADE LEVELS. HE RETURNS BY HIMSELF WHEN YOU ARE READY.' : 'KEEP FARMING.') }; V.foe = null; V.hero.anim = 'defeated'; V.hero.t0 = st.vt; V.tele = null; break;
      case 'bossWin': V.card = { t0: st.vt, dur: 2.4, title: 'ISLAND ' + e.island + ' CLEARED', l1: 'THE BOSS IS DOWN. NEXT ISLAND: STRONGER CREWS, FATTER BOUNTIES.', l2: '' }; V.hero.anim = 'victory'; V.hero.t0 = st.vt; break;
      case 'tap': if (e.what === 'miss' || e.what === 'rest') say('NOT YET', 1130, 560, '#9FB0DA', 22, 0.5); break;
    }
  }
  function hitFoe(d) { if (V.foe && !V.foe.tele && !V.foe.broken) { V.foe.anim = 'hit'; V.foe.t0 = st.vt; } }
  function stepOnce() {
    var g = st.g; if (!st.hands) { /* nothing: taps arrive from the DOM */ }
    g.step(); st.vt += 0; var ev = g.ev.splice(0, g.ev.length); for (var i = 0; i < ev.length; i++) handle(ev[i]);
    /* the proof buys upgrades by itself (the cheaper of attack and life), so that islands keep moving: the page is about the fight, not the shop */
    for (;;) { var ca = 300 * Math.pow(1.11, g.atkLvl), cl = 300 * Math.pow(1.11, g.lifeLvl) * 0.8, a = ca <= cl * 1.5, c = a ? ca : cl; st.spent = st.spent || 0; if (g.beli - st.spent >= c) { st.spent += c; if (a) g.atkLvl++; else g.lifeLvl++; } else break; }
  }

  /* ---------- drawing: the scene (320 x 180 art px, shown at 4x) ---------- */
  function px(x, y, w, h, c) { ax.fillStyle = c; ax.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  function scene() {
    var t = st.vt, g = st.g, i, sx = 0, sy = 0;
    if (V.scrollTo > V.scroll) V.scroll = Math.min(V.scrollTo, V.scroll + 1.6);
    if (V.shake > 0) { sx = Math.round((Math.random() - 0.5) * 8 * V.shake); sy = Math.round((Math.random() - 0.5) * 6 * V.shake); }
    ax.setTransform(1, 0, 0, 1, sx, sy);
    var isl = (g.island - 1) % 3, sky = [['#2A4C8A', '#3F6DB0', '#F2B36B', '#F7D58B'], ['#1B1F3F', '#3A2F66', '#B8547A', '#F09A6A'], ['#102A33', '#1E5560', '#63B8A8', '#C9E8C2']][isl];
    px(-4, -4, 328, 60, sky[0]); px(-4, 44, 328, 26, sky[1]); px(-4, 66, 328, 16, sky[2]); px(-4, 80, 328, 10, sky[3]);
    for (i = 0; i < 6; i++) { var cx = ((i * 71 - V.scroll * 0.15) % 380 + 380) % 380 - 40; px(cx, 20 + (i % 3) * 13, 34, 5, 'rgba(255,255,255,.16)'); px(cx + 8, 16 + (i % 3) * 13, 18, 4, 'rgba(255,255,255,.16)'); }
    px(238, 58, 18, 18, '#FFF1C2'); /* sun */
    for (i = 0; i < 5; i++) { var ix = ((i * 97 - V.scroll * 0.3) % 420 + 420) % 420 - 60; px(ix, 78, 46, 12, '#22345E'); px(ix + 8, 72, 22, 6, '#22345E'); px(ix + 14, 66, 5, 6, '#22345E'); }
    px(-4, 90, 328, 40, '#1C5C8F'); for (i = 0; i < 14; i++) { var wx = ((i * 37 - V.scroll * 0.6 + Math.sin(t + i) * 3) % 360 + 360) % 360 - 20; px(wx, 94 + (i * 7) % 30, 12, 1, '#6FB6E0'); }
    /* far ship */
    var shx = ((120 - V.scroll * 0.45) % 500 + 500) % 500 - 80; px(shx, 100, 40, 7, '#3B2A22'); px(shx + 18, 78, 2, 22, '#3B2A22'); px(shx + 6, 82, 12, 14, '#E9DFC6'); px(shx + 21, 80, 14, 16, '#E9DFC6');
    /* quay */
    px(-4, GY, 328, 60, '#5B3F2B'); px(-4, GY, 328, 3, '#8A6242'); for (i = 0; i < 12; i++) { var qx = ((i * 32 - V.scroll) % 352 + 352) % 352 - 16; px(qx, GY + 3, 1, 52, '#3D2A1D'); px(qx + 12, GY + 12, 8, 1, '#3D2A1D'); }
    for (i = 0; i < 4; i++) { var bx = ((i * 110 - V.scroll) % 440 + 440) % 440 - 40; px(bx, GY - 20, 6, 22, '#3D2A1D'); px(bx - 1, GY - 22, 8, 3, '#8A6242'); }
    /* the dim of a wind-up: white becomes the only bright thing */
    if (V.tele) V.dim = Math.min(0.55, V.dim + 0.08); else V.dim = Math.max(0, V.dim - 0.08);
    if (V.big && V.big.band) px(-4, -4, 328, 190, 'rgba(5,7,15,' + (0.5 * fade(V.big)) + ')');
    if (V.dim > 0) px(-4, -4, 328, 190, 'rgba(5,7,15,' + V.dim + ')');
    /* shadows */
    px(84, GY, 26, 2, 'rgba(0,0,0,.35)');
    /* mate: drops in behind the hero, acts, leaves */
    if (V.mate) { var mt = t - V.mate.t0; if (mt > 1.5) V.mate = null; else { var my = mt < 0.18 ? GY - (0.18 - mt) * 500 : mt > 1.25 ? GY - (mt - 1.25) * 500 : GY; fig(V.mate.h, mt < 0.2 ? 'idle' : 'attack', Math.floor((mt - 0.2) * 10), 58, my, { tint: [255, 200, 215] }); } }
    /* hero */
    var H = V.hero, ht = Math.floor((t - H.t0) * 10), dash = 0; if (H.anim !== 'idle' && H.anim !== 'defeated' && H.anim !== 'victory' && ht >= P.len(HERO, H.anim)) { H.anim = 'idle'; H.t0 = t; ht = 0; }
    if (H.anim === 'idle') ht = Math.floor(t * 10);
    var dd = t - H.dashT; if (dd >= 0 && dd < 0.45) dash = dd < 0.1 ? dd * 300 : dd < 0.3 ? 30 : 30 - (dd - 0.3) * 200;
    var hop = (!V.foe && !V.card && V.scrollTo > V.scroll) ? Math.abs(Math.sin(t * 14)) * 2 : 0;
    fig(HERO, H.anim, ht, 96 + dash, GY - hop, { tint: [180, 240, 232] });
    /* dying enemies fly off */
    for (i = V.dying.length - 1; i >= 0; i--) { var d = V.dying[i], dt = t - d.t0; if (dt > 0.7) { V.dying.splice(i, 1); continue; } fig(d.h, 'defeated', Math.floor(dt * 10) + 2, (d.kind === 'boss' ? 236 : 212) + dt * 150, (d.kind === 'boss' ? GY + 10 : GY) - Math.sin(dt * 4.4) * 26, { flip: true, scale: d.kind === 'boss' ? 0.5 : 1, alpha: 1 - dt / 0.8 }); }
    /* enemy */
    var F = V.foe; if (F) {
      var ft = Math.floor((t - F.t0) * 10), slide = Math.max(0, 1 - (t - F.in0) / 0.45), fxp = (F.kind === 'boss' ? 236 : 212) + slide * 130, fy = F.kind === 'boss' ? GY + 10 : GY, white = false;
      if (F.tele && V.tele) { ft = Math.min(3, Math.floor((t - V.tele.t0) / V.tele.dur * 4)); white = true; }
      else if (F.broken) { F.anim = 'hit'; ft = 1 + (Math.floor(t * 6) % 2); }
      else if (F.anim !== 'idle' && ft >= P.len(F.h, F.anim)) { F.anim = 'idle'; F.t0 = t; ft = 0; }
      if (F.anim === 'idle') ft = Math.floor(t * 10);
      px(fxp - 14, fy, 28, 2, 'rgba(0,0,0,.35)');
      var sc = F.kind === 'boss' ? 0.5 : F.kind === 'elite' ? 1.25 : 1;
      if (white) { /* white outline: four offset copies of a white silhouette */ var c = sprite(F.h, 'attack', ft, true, true), w2 = Math.round(c.width * sc), h2 = Math.round(c.height * sc), ox = Math.round(fxp - w2 / 2), oy = Math.round(fy - (c.height - 6) * sc), sil = silhouette(c, F.h.kind + F.h.id + ft); [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (o) { ax.drawImage(sil, ox + o[0], oy + o[1], w2, h2); }); }
      fig(F.h, white ? 'attack' : F.anim, ft, fxp, fy, { flip: true, white: white, scale: sc, tint: [255, 214, 150] });
      /* status marks on the body */
      if (F.st.Burn) for (i = 0; i < 5; i++) { var fl = (t * 9 + i * 1.7) % 1; px(fxp - 12 + i * 6, fy - 4 - fl * 16, 3, 3, i % 2 ? '#FFD23F' : '#FF7A2F'); }
      if (F.st.Bleed) for (i = 0; i < 3; i++) { var bl = (t * 3 + i * 0.4) % 1; px(fxp - 6 + i * 6, fy - 30 + bl * 26, 2, 3, '#FF4D5E'); }
      if (F.st.Slow) { px(fxp - 16, fy - 2, 32, 3, '#BDEBFF'); px(fxp - 10, fy - 5, 6, 3, '#BDEBFF'); px(fxp + 4, fy - 6, 5, 4, '#BDEBFF'); }
      if (F.st.Exposed) { var ey = fy - (F.kind === 'boss' ? 104 : F.kind === 'elite' ? 78 : 64), bob = Math.round(Math.sin(t * 8) * 1.5); px(fxp - 5, ey + bob, 10, 2, '#FFD23F'); px(fxp - 3, ey + 2 + bob, 6, 2, '#FFD23F'); px(fxp - 1, ey + 4 + bob, 2, 2, '#FFD23F'); }
    }
    /* effects */
    for (i = V.fx.length - 1; i >= 0; i--) { var f = V.fx[i], k = (t - f.t0) / f.dur; if (k < 0) continue; if (k >= 1) { V.fx.splice(i, 1); continue; } drawFx(f, k); }
    ax.setTransform(1, 0, 0, 1, 0, 0);
    V.shake = Math.max(0, V.shake - 0.03);
  }
  var sils = {};
  function silhouette(c, key) { if (sils[key]) return sils[key]; var s = document.createElement('canvas'); s.width = c.width; s.height = c.height; var g = s.getContext('2d'); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, s.width, s.height); sils[key] = s; return s; }
  function drawFx(f, k) {
    var i, x, y; ax.translate(0, GY - 138);
    if (f.k === 'spark') { px(f.x - 3 + k * 6, f.y - 1, 6, 2, f.col); px(f.x - 1 + k * 6, f.y - 3, 2, 6, f.col); }
    else if (f.k === 'slash') { var n = f.big ? 3 : 2; for (var j = 0; j < n; j++) for (i = 0; i < 16; i++) { var a = -1.1 + (i / 16) * 2.2, r = 26 + j * 7 + k * 10; if (i / 16 > k * 1.6) break; px(196 + Math.cos(a) * r * 0.55 - 8, 112 + Math.sin(a) * r, 3, 3, j === 0 && f.big ? '#FFF3B0' : f.col); } }
    else if (f.k === 'cross') { for (i = 0; i < 22; i++) { if (i / 22 > k * 1.8) break; px(190 + i * 2, 88 + i * 2, 3, 3, f.col); px(234 - i * 2, 88 + i * 2, 3, 3, f.big ? '#FFF3B0' : f.col); } }
    else if (f.k === 'fire' || f.k === 'ice') { var hot = f.k === 'fire' ? ['#FFD23F', '#FF7A2F', '#C9302C'] : ['#E8FBFF', '#6FD0FF', '#2F7BD6'];
      if (k < 0.45) { x = 112 + (k / 0.45) * 92; y = 112 - Math.sin(k / 0.45 * 3.14) * 10; for (i = 0; i < 7; i++) px(x - i * 5, y + Math.sin(i + st.vt * 30) * 2, 6 - i * 0.6 + (f.big ? 3 : 0), 6 - i * 0.6 + (f.big ? 3 : 0), hot[Math.min(2, i >> 1)]); }
      else { var kk = (k - 0.45) / 0.55, R = (f.big ? 34 : 22) * (0.5 + kk); for (i = 0; i < 18; i++) { var an = i / 18 * 6.283; px(212 + Math.cos(an) * R * 0.8, 112 + Math.sin(an) * R - kk * 10, 5 * (1 - kk) + 2, 5 * (1 - kk) + 2, hot[i % 3]); } if (f.k === 'fire') px(204, 138 - 44 * (1 - kk), 16, 44 * (1 - kk), hot[1]); else for (i = 0; i < 4; i++) px(198 + i * 8, 138 - (18 + i % 2 * 12) * (1 - kk), 4, (18 + i % 2 * 12) * (1 - kk), hot[i % 2]); } }
    else if (f.k === 'ult') { var cc = f.col === COL.ice ? ['#E8FBFF', '#6FD0FF', '#2F7BD6'] : ['#FFF3B0', '#FF7A2F', '#C9302C']; var wv = 30 + 26 * Math.sin(k * 3.14); px(212 - wv / 2, -4, wv, 146, cc[2]); px(212 - wv / 3, -4, wv / 1.5, 146, cc[1]); px(212 - wv / 6, -4, wv / 3, 146, cc[0]); for (i = 0; i < 24; i++) { var u = (k * 2 + i * 0.37) % 1; px(160 + ((i * 53) % 110), 138 - u * 120, 4, 4, cc[i % 3]); } }
    else if (f.k === 'shot') { px(70 + k * 140, 104 - k * 2, 14, 2, f.col); px(84 + k * 140, 103 - k * 2, 3, 4, '#FFF3B0'); }
    else if (f.k === 'wave') { x = 214 + k * 110; for (i = 0; i < 12; i++) { var aw = -1 + i / 6; px(x + Math.cos(aw) * 14, 112 + Math.sin(aw) * 30, 4, 4, i % 2 ? '#FFF3B0' : f.col); } }
    else if (f.k === 'clang') { for (i = 0; i < 10; i++) { var ac = i / 10 * 6.283, rc = 6 + k * 26; px(128 + Math.cos(ac) * rc, 108 + Math.sin(ac) * rc, 3, 3, '#fff'); } }
    ax.translate(0, 138 - GY);
  }
  function fade(o) { var k = (st.vt - o.t0) / o.dur; return k < 0 || k > 1 ? 0 : k < 0.12 ? k / 0.12 : k > 0.75 ? (1 - k) / 0.25 : 1; }

  /* ---------- drawing: the HUD (1280 x 720) ---------- */
  function text(s, x, y, size, col, align, stroke) { hx.font = size + 'px J25, monospace'; hx.textAlign = align || 'left'; hx.textBaseline = 'top'; if (stroke !== false) { hx.fillStyle = '#05070F'; hx.fillText(s, x + 3, y + 3); } hx.fillStyle = col; hx.fillText(s, x, y); }
  function bar(x, y, w, h, frac, col, back) { hx.fillStyle = '#05070F'; hx.fillRect(x - 4, y - 4, w + 8, h + 8); hx.fillStyle = back || '#2A1620'; hx.fillRect(x, y, w, h); hx.fillStyle = col; hx.fillRect(x, y, Math.max(0, Math.round(w * Math.max(0, Math.min(1, frac)))), h); }
  function drawHud() {
    var g = st.g, t = st.vt, e = g.en, i;
    hx.clearRect(0, 0, 1280, 720);
    /* you */
    text('YOU', 24, 8, 26, COL.cream); text(fmt(Math.max(0, g.life)) + ' / ' + fmt(g.maxLife()), 424, 10, 24, COL.cream, 'right');
    bar(24, 40, 400, 22, g.life / g.maxLife(), '#4CE08A');
    text('ATTACK LV ' + g.atkLvl + '   LIFE LV ' + g.lifeLvl, 24, 70, 20, '#9FB0DA'); text('TWIN GULL BLADES  #312', 466, 70, 20, COL.gold, 'right');
    /* enemy */
    if (e) {
      var nm = V.foe ? V.foe.name.toUpperCase() : '', kc = e.kind === 'mob' ? COL.cream : COL.red;
      text((e.kind === 'elite' ? 'ELITE  ' : e.kind === 'boss' ? 'BOSS  ' : '') + nm, 1256, 8, 26, kc, 'right');
      bar(856, 40, 400, 22, e.hp / e.max, '#FF4D5E');
      if (e.kind === 'boss') { bar(856, 72, 400, 12, e.brokenFor > 0 ? e.brokenFor / K.breakFor : e.armor / e.armorMax, e.brokenFor > 0 ? COL.gold : '#9FB0DA', '#1B2440'); text(e.brokenFor > 0 ? 'ARMOUR BROKEN!' : 'ARMOUR', 856, 90, 20, e.brokenFor > 0 ? COL.gold : '#9FB0DA'); }
      var cx = 1256, cy = e.kind === 'boss' ? 92 : 72; for (var sn in e.st) if (e.st[sn] > 0) { var lab = sn.toUpperCase() + ' ' + Math.ceil(e.st[sn]) + 's'; hx.font = '22px J25'; var w = hx.measureText(lab).width + 14; hx.fillStyle = '#05070F'; hx.fillRect(cx - w - 3, cy - 3, w + 6, 30); hx.fillStyle = STCOL[sn] || '#fff'; hx.fillRect(cx - w, cy, w, 24); text(lab, cx - w + 7, cy + 1, 22, '#0A0E1C', 'left', false); cx -= w + 10; }
    }
    /* stage plate */
    var boss = e && e.kind === 'boss', plate = boss ? 'ISLAND ' + g.island + ' · BOSS FIGHT' : 'ISLAND ' + g.island + ' · ' + Math.min(g.onIsland, 10) + ' / 10';
    hx.fillStyle = '#05070F'; hx.fillRect(476, 6, 328, 76); hx.fillStyle = '#1B2440'; hx.fillRect(480, 10, 320, 68);
    text(plate, 640, 12, 28, COL.cream, 'center');
    for (i = 0; i < 10; i++) { hx.fillStyle = i < g.onIsland ? COL.gold : '#3C4A72'; hx.fillRect(500 + i * 26, 48, 18, 10); } hx.fillStyle = boss ? COL.red : g.onIsland >= 10 ? COL.red : '#3C4A72'; hx.fillRect(764, 44, 20, 18);
    text(boss ? '' : g.bossNeed > g.power() ? 'BOSS RETURNS WHEN YOU ARE STRONGER' : g.onIsland >= 10 ? 'BOSS NEXT' : 'BOSS IN ' + (10 - g.onIsland), 640, 60, 18, '#9FB0DA', 'center', false);
    text(fmt(g.beli) + ' BELI', 640, 86, 30, COL.gold, 'center');
    /* the last minute in numbers: this is what a loadout changes */
    var bx = 24, by = 196; hx.fillStyle = 'rgba(5,7,15,.6)'; hx.fillRect(bx - 6, by - 6, 250, 128);
    text('YOUR LAST 60 s', bx, by, 22, '#9FB0DA');
    text(last60('kill') + ' KILLS', bx, by + 24, 26, COL.cream); text(last60('link') + ' LINKS', bx, by + 48, 26, COL.gold); text(last60('ult') + ' BIG MOVES', bx, by + 72, 26, COL[st.lo.fruit]); text(fmt(last60('beli')) + ' BELI', bx, by + 96, 26, COL.gold);
    /* the minute ribbon: every skill is a tick in its colour, gold = a LINK, tall = something special */
    var rx = 150, ry = 522, rw = 980, nowT = g.t / 10 + (V.tBase || 0), lastLab = 1e9; hx.fillStyle = 'rgba(5,7,15,.5)'; hx.fillRect(rx - 6, ry - 2, rw + 12, 30); text('60 s AGO', rx - 14, ry + 2, 18, '#C9B79A', 'right'); text('NOW', rx + rw + 14, ry + 2, 18, '#C9B79A');
    for (i = V.ribbon.length - 1; i >= 0; i--) { var m = V.ribbon[i], age = nowT - m.t; if (age > 60) break; var mx = rx + rw - age / 60 * rw; hx.fillStyle = m.col; hx.fillRect(Math.round(mx) - 2, m.big ? ry : ry + 12, 5, m.big ? 26 : 14); if (m.big && m.label && lastLab - mx > 64) { hx.font = '17px J25'; hx.textAlign = 'center'; hx.fillStyle = '#05070F'; hx.fillText(m.label, mx + 2, ry - 17); hx.fillStyle = m.col; hx.fillText(m.label, mx, ry - 19); lastLab = mx; } }
    /* skill name over the hero */
    if (V.banner && fade(V.banner) > 0) { hx.globalAlpha = fade(V.banner); text(V.banner.text, FX - 30, 232, 38, V.banner.col, 'center'); hx.globalAlpha = 1; }
    if (V.mate) { text(V.mate.name + ': ' + V.mate.move, 232, FY + 36, 28, COL.mate, 'center'); }
    /* chain */
    if (V.chainShow && t - V.chainShow.t0 < 1.6) { var cs = V.chainShow, kq = Math.min(1, (t - cs.t0) / 0.12), sz = Math.round((cs.n >= 2 ? 84 : 60) * (1.4 - 0.4 * kq)); hx.globalAlpha = t - cs.t0 > 1.3 ? (1.6 - (t - cs.t0)) / 0.3 : 1; text(cs.n >= 2 ? 'CHAIN x' + cs.n + '!' : 'LINK!', 720, 150, sz, COL.gold, 'center'); text(cs.why + '  →  ' + cs.name + '  HITS x2' + (cs.n >= 2 ? '  +' + (cs.n - 1) * 25 + '%' : ''), 720, 150 + sz, 26, COL.cream, 'center'); hx.globalAlpha = 1; }
    /* big callouts */
    if (V.big && fade(V.big) > 0) { hx.globalAlpha = fade(V.big); if (V.big.band) { hx.fillStyle = V.big.col; hx.fillRect(0, 286, 1280, 6); hx.fillRect(0, 400, 1280, 6); } text(V.big.text, 640, 296, V.big.band ? 92 : 80, V.big.col, 'center'); text(V.big.sub, 640, V.big.band ? 372 : 372, 26, COL.cream, 'center'); hx.globalAlpha = 1; }
    if (V.tele) { var left = 1 - (t - V.tele.t0) / V.tele.dur; text('HE GLOWS WHITE: TAP GUARD!', 640, 456, 36, '#fff', 'center'); }
    if (V.grade && t - V.grade.t0 < 0.5 && V.tele) text(V.grade.text, 1150, 520, 34, V.grade.col, 'center');
    /* floaters */
    for (i = V.fl.length - 1; i >= 0; i--) { var f = V.fl[i], k = (t - f.t0) / f.dur; if (k >= 1) { V.fl.splice(i, 1); continue; } hx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1; var pop = k < 0.1 ? 1.3 - 3 * k : 1; text(f.text, f.x, f.y + f.vy * k, Math.round(f.size * pop), f.col, 'left'); hx.globalAlpha = 1; }
    /* cards */
    if (V.card) { var c = V.card; if (t - c.t0 > c.dur) { V.card = null; V.hero.anim = 'idle'; } else { hx.fillStyle = 'rgba(5,7,15,.82)'; hx.fillRect(190, 250, 900, 170); hx.fillStyle = COL.cream; hx.fillRect(190, 250, 900, 4); hx.fillRect(190, 416, 900, 4); text(c.title, 640, 262, 64, COL.gold, 'center'); text(c.l1, 640, 334, 26, COL.cream, 'center'); text(c.l2, 640, 366, 26, COL.cream, 'center'); } }
  }

  /* ---------- the rotation bar (DOM: it is the part you may touch) ---------- */
  var els = {};
  function slotHtml(s, extra) { var c = colOf(s); return '<div class="src" style="background:' + c + '">' + SRCNAME[s.src] + (s.src === 'W' ? ' #312' : '') + ' · ' + s.cd * C.TURN + 's</div><div class="nm">' + s.name + '</div><div class="fx">' + fxText(s) + '</div>' + (extra || ''); }
  function fxText(s) { var a = []; if (s.gives) a.push('GIVES <span style="color:' + (STCOL[Object.keys(s.gives).filter(function (k) { return k !== 'Burn' || !s.gives.Exposed; })[0]] || '#fff') + '">' + Object.keys(s.gives).join('+').toUpperCase() + '</span>'); if (s.likes) a.push('LIKES <span style="color:#FFD23F">' + s.likes.map(function (l) { return l === 'low' ? 'WEAK ENEMY' : l.toUpperCase(); }).join('/') + '</span>'); if (!a.length) a.push(s.pct + '% HIT'); return a.join('<br>'); }
  function buildBar() {
    var g = st.g, b = $('bar'), h = '', m = C.MATES[st.lo.mate];
    h += '<div class="slot" id="mate"><div class="src" style="background:' + COL.mate + '">MATE · ' + (m ? m.cd : 0) + 's</div><div class="nm">' + (m ? m.name : 'NO MATE') + '</div><div class="fx">' + (m ? (m.gives ? 'GIVES <span style="color:#FFD23F">' + Object.keys(m.gives).join('+').toUpperCase() + '</span>' : m.heal ? 'HEALS YOU' : 'CRACKS ARMOUR') : '') + '</div><div class="cool"></div><div class="sec"></div></div><div class="con"></div>';
    st.lo.slots.forEach(function (id, i) { var lk = g.links[i]; if (i > 0) h += '<div class="con' + (lk >= 0 ? ' on' : '') + '" id="con' + i + '">' + (lk >= 0 ? 'LINK<b></b><b></b>' : '·') + '</div>'; h += '<div class="slot" id="s' + i + '" data-i="' + i + '">' + slotHtml(SK[id], '<div class="cool"></div><div class="sec"></div><div class="chg"></div><div class="lock">SAVED</div>') + '</div>'; });
    var u = C.ULTS[st.lo.fruit];
    h += '<div class="slot" id="ult"><div class="src" style="background:' + COL[st.lo.fruit] + '">FRUIT · BIG MOVE</div><div class="nm">' + u.name + '</div><div class="gauge"><i></i></div><div class="fx" id="ultfx">5 LINKS CHARGE IT</div><div class="lock">SAVED</div></div>';
    h += '<div class="slot" id="guard"><div class="big">GUARD</div><div class="sm" id="gsm">AUTO: HALF</div><div class="ring"></div></div>';
    b.innerHTML = h;
    els = { slots: st.lo.slots.map(function (_, i) { return $('s' + i); }), cons: st.lo.slots.map(function (_, i) { return $('con' + i); }), mate: $('mate'), ult: $('ult'), guard: $('guard') };
    els.slots.forEach(function (el, i) { el.onpointerdown = function (ev) { ev.preventDefault(); if (editing) { pickSlot(i); return; } st.g.tapSlot(i); }; });
    els.ult.onpointerdown = function (ev) { ev.preventDefault(); if (!editing) st.g.tapUlt(); };
    els.guard.onpointerdown = function (ev) { ev.preventDefault(); if (!editing) st.g.tapGuard(); };
    els.mate.onpointerdown = function () { if (editing) { var ids = ['pim', 'oro', 'hale', 'none']; st.lo.mate = ids[(ids.indexOf(st.lo.mate) + 1) % ids.length]; applyLoadout('custom'); buildEdit(); } };
    var nl = g.links.filter(function (x) { return x >= 0; }).length;
    $('rule').innerHTML = nl ? 'YOUR SKILLS FIRE BY THEMSELVES, LEFT TO RIGHT. A SKILL THAT LANDS ON WHAT IT <b>LIKES</b> IS A <b>LINK: x2</b>. TAP A SKILL TO SAVE IT.' : '<span style="color:#FF8A95">NOTHING IS LINKED. PUT THE SKILL THAT <b>GIVES</b> TO THE LEFT OF THE SKILL THAT <b>LIKES</b> IT (EDIT…).</span>';
    document.querySelectorAll('#presets button').forEach(function (bt) { bt.className = bt.dataset.lo === st.preset ? 'on' : ''; });
  }
  function drawBar() {
    var g = st.g, t = st.vt;
    g.slots.forEach(function (sl, i) {
      var el = els.slots[i]; if (!el) return; var full = sl.s.cd * C.TURN, cool = el.children[3], sec = el.children[4], chg = el.children[5], ready = sl.cd <= 0;
      cool.style.height = Math.round(96 * Math.max(0, sl.cd / full)) + 'px'; sec.textContent = ready ? '' : Math.ceil(sl.cd);
      chg.style.width = Math.round(sl.charge * 100) + '%';
      var waiting = ready && !sl.save && sl.s.likes && g.links[i] > -2;
      el.className = 'slot' + (ready ? ' ready' : '') + (sl.save ? ' saved' : '') + (t - (V.slotFlash[i] || -9) < 0.35 ? ' flash' : '') + (editing && sel === i ? ' sel' : '');
      el.children[2].innerHTML = waiting ? '<span style="color:#FFD23F">WAITS: ' + (g.links[i] >= 0 ? SK[st.lo.slots[g.links[i]]].name : 'WEAK ENEMY') + '</span><br>CHARGING +' + Math.round(sl.charge * 100) + '%' : sl.save ? 'CHARGING +' + Math.round(sl.charge * 100) + '%<br>TAP TO LET GO' : fxText(sl.s);
      if (els.cons[i]) els.cons[i].className = 'con' + (g.links[i] >= 0 ? ' on' : '') + (t - (V.conFire[i] || -9) < 0.5 ? ' fire' : '');
    });
    if (g.mate) { els.mate.children[3].style.height = Math.round(96 * g.mate.cd / g.mate.m.cd) + 'px'; els.mate.children[4].textContent = g.mate.cd > 0 ? Math.ceil(g.mate.cd) : ''; } else { els.mate.children[3].style.height = '96px'; }
    els.ult.querySelector('i').style.width = Math.round(100 * g.ult.gauge / K.ultNeed) + '%'; els.ult.className = 'slot' + (g.ult.gauge >= K.ultNeed ? ' ready' : '') + (g.ult.save ? ' saved' : '');
    $('ultfx').textContent = g.ult.gauge >= K.ultNeed ? 'READY!' : g.ult.gauge + ' / ' + K.ultNeed + ' LINKS';
    var tele = g.en && g.en.tele; els.guard.className = 'slot' + (tele && !tele.grade ? ' white' : ''); els.guard.querySelector('.ring').style.width = tele ? Math.round(100 * tele.left / tele.dur) + '%' : '0';
    $('gsm').textContent = tele ? (tele.grade ? tele.grade + '!' : 'LATE = PERFECT') : 'AUTO BLOCKS HALF';
  }

  /* ---------- the loadout: presets and a small editor (in the real game this is the screen before the fight) ---------- */
  var editing = false, sel = 0;
  function applyLoadout(name) { st.preset = name; var fr = st.lo.slots.map(function (id) { return SK[id]; }).filter(function (s) { return s.src === 'F'; })[0]; if (fr) st.lo.fruit = fr.from.indexOf('Ice') >= 0 ? 'ice' : 'flame'; newGame(true); }
  function pickSlot(i) { sel = i; buildEdit(); }
  function buildEdit() {
    var ed = $('edit'), h = '<h2>YOUR ROTATION</h2>PICK A SLOT BELOW (BLUE), THEN A SKILL. <span style="color:#FFD23F">ORDER IS THE PROGRAM:</span> A SKILL WAITS ONLY FOR A SKILL TO ITS LEFT. TAP THE MATE TO CHANGE HIM. (ONE FRUIT IN THE REAL GAME; BOTH ARE HERE TO TRY.)<div class="bench">';
    Object.keys(SK).forEach(function (id) { h += '<div class="slot' + (st.lo.slots.indexOf(id) >= 0 ? ' used' : '') + '" data-id="' + id + '">' + slotHtml(SK[id]) + '</div>'; });
    h += '</div><button id="bLeft">◀ MOVE SLOT LEFT</button> <button id="bRight">MOVE SLOT RIGHT ▶</button> <button id="bDone" style="float:right;background:#FFD23F;color:#0A0E1C">DONE: FIGHT</button>';
    ed.innerHTML = h;
    ed.querySelectorAll('.bench .slot').forEach(function (el) { el.onclick = function () { var id = el.dataset.id, at = st.lo.slots.indexOf(id); if (at >= 0) { st.lo.slots[at] = st.lo.slots[sel]; } st.lo.slots[sel] = id; applyLoadout('custom'); buildEdit(); }; });
    $('bLeft').onclick = function () { if (sel > 0) { var a = st.lo.slots; a.splice(sel - 1, 0, a.splice(sel, 1)[0]); sel--; applyLoadout('custom'); buildEdit(); } };
    $('bRight').onclick = function () { if (sel < 3) { var a = st.lo.slots; a.splice(sel + 1, 0, a.splice(sel, 1)[0]); sel++; applyLoadout('custom'); buildEdit(); } };
    $('bDone').onclick = function () { toggleEdit(false); };
  }
  function toggleEdit(on) { editing = on; st.paused = on; $('edit').style.display = on ? 'block' : 'none'; if (on) buildEdit(); }
  function buildLab() {
    var p = $('presets'), h = ''; Object.keys(C.LOADOUTS).forEach(function (k) { h += '<button data-lo="' + k + '">' + C.LOADOUTS[k].label + '</button> '; }); p.innerHTML = h;
    p.querySelectorAll('button').forEach(function (b) { b.onclick = function () { st.lo = clone(C.LOADOUTS[b.dataset.lo]); applyLoadout(b.dataset.lo); }; });
    document.querySelectorAll('#lab button[data-sp]').forEach(function (b) { b.onclick = function () { st.speed = +b.dataset.sp; document.querySelectorAll('#lab button[data-sp]').forEach(function (x) { x.className = x === b ? 'on' : ''; }); }; });
    $('bEdit').onclick = function () { toggleEdit(!editing); };
    $('bBoss').onclick = function () { st.g.challenge(); st.g.onIsland = Math.max(st.g.onIsland, 9); };
    $('bHands').style.display = 'none';
  }
  addEventListener('keydown', function (e) { if (e.code === 'Space') { e.preventDefault(); st.g.tapGuard(); } if (e.key >= '1' && e.key <= '4') st.g.tapSlot(+e.key - 1); if (e.key === '5' || e.key === 'q') st.g.tapUlt(); });

  /* ---------- the clock ---------- */
  var lastReal = 0;
  function frame(now) {
    var dt = Math.min(0.1, (now - lastReal) / 1000 || 0); lastReal = now;
    if (!st.paused) { if (st.freeze > 0) st.freeze -= dt; else { st.acc += dt * st.speed; st.vt += dt * st.speed; var n = 0; while (st.acc >= 0.1 && n++ < 8) { st.acc -= 0.1; stepOnce(); } } }
    scene(); drawHud(); drawBar(); requestAnimationFrame(frame);
  }
  function run(sec) { for (var i = 0; i < sec * 10; i++) { st.vt += 0.1; stepOnce(); } scene(); drawHud(); drawBar(); }
  function until(kind, maxSec, pred) { var hit = null; hooks.push(function (e) { if ((!kind || e.k === kind) && (!pred || pred(e))) { hit = e; return true; } return false; }); for (var i = 0; i < (maxSec || 60) * 10 && !hit; i++) { st.vt += 0.1; stepOnce(); } if (!hit) hooks.length = 0; return hit; }

  window.PROOF = { st: st, view: function () { return V; }, state: function () { var g = st.g; return { t: g.t / 10, kills: g.stat.kills, links: g.stat.links, ults: g.stat.ults, beli: g.beli, island: g.island, taps: g.taps, chainMax: g.stat.chainMax, guards: g.stat.guards, en: g.en && { kind: g.en.kind, hp: g.en.hp, tele: !!g.en.tele }, last60: { kills: last60('kill'), links: last60('link'), ults: last60('ult'), beli: last60('beli') }, errors: P.errors.slice() }; },
    preset: function (n) { st.lo = clone(C.LOADOUTS[n]); applyLoadout(n); }, speed: function (x) { st.speed = x; }, run: run, until: until, pause: function (b) { st.paused = b; }, tapSlot: function (i) { st.g.tapSlot(i); }, guard: function () { st.g.tapGuard(); }, ult: function () { st.g.tapUlt(); }, boss: function () { $('bBoss').onclick(); }, edit: toggleEdit, ready: false };

  PEOPLE.ready(function (PP) {
    P = PP; var gear = Object.assign({}, window.PLAYER.gear, { weapon: 'twin', hat: null }); HERO = P.avatar(window.PLAYER.look, gear);
    FIG = { pim: P.crewmate('pim'), oro: P.crewmate('oro'), hale: P.crewmate('hale'), boss: P.boss('brasswick') };
    buildLab(); newGame(false);
    var go = function () { window.PROOF.ready = true; requestAnimationFrame(function (n) { lastReal = n; frame(n); }); /* warm the boss in the background */ var ai = 0, an = ['idle', 'attack', 'hit', 'defeated']; (function warm() { if (ai >= an.length * 12) return; var a = an[Math.floor(ai / 12)], tk = ai % 12; if (tk < P.len(FIG.boss, a)) sprite(FIG.boss, a, tk, true, false, [255, 214, 150]); ai++; setTimeout(warm, 60); })(); };
    if (document.fonts && document.fonts.load) document.fonts.load('28px J25').then(go, go); else go();
  });
})();
