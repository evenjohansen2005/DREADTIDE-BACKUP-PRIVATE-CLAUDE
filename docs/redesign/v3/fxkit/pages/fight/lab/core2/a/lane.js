/* CORE2 variant A "LANE" (brief 061 + 062 addendum). The whole screen is the fight: captain + three crew in line on the left, up to four
   swarm enemies (m1 recipes) on the right, an m2 boss (OLD BEACON) every 5th wave, an m6 reward (SKY TEAR) after it, then a new skill lands on a card.
   Card skills are the swarm clips themselves (s1 / s2), played by the dojo engine into a hidden canvas and pasted into this wider world:
   - the engine's own background is cleared in the clip's 'bg' hook, so our wide deck shows through (no box around the clip);
   - our crew, the other enemies and the boss are drawn again inside the clip's 'back' layer so layering stays right;
   - the clip's foe is re-dressed as our front enemy; a clip on a healthy foe plays with its death removed (HIT), on a low foe it plays the kill (FINISHER).
   Nothing outside this folder is edited. Knobs: KN. Robots: window.CORE2. */
(function () {
  'use strict';
  var E = window.DJ, P = window.PEOPLE, COL = E.COL, GY = E.GY, HX = E.HX, R = Math.round;
  var KN = {
    sizes: [0.17, 0.22, 0.27],              // hero height as a share of the screen height
    heroPx: 58,                              // measured hero sprite height in art px (idle, hair to boots)
    feetAt: 0.70,                            // feet line as a share of the screen height
    viewCx: 122,                             // world x at the centre of the screen
    heroMax: 10000, regenWave: 0.15, secondWind: 0.15,
    capDmg: 3000, capEvery: 820, crewDmg: 1250, crewEvery: [1300, 1900],
    hp: { fodder: 4200, ordinary: 11000, elite: 27000 }, waveGrow: 0.11, seaGrow: 1.5,
    foeAtk: [2600, 3800], foeWind: 450, foeDmg: [280, 440],
    charge: [6, 8, 11, 18],                  // seconds of fight time to fill each card (charging pauses while a clip plays)
    startFill: [0.585, 0.2, 0.1, 0],
    autoWait: 1500,                          // AUTO fires a full card after this
    cardDmg: [0.8, 0.75, 1.0, 1.5],          // x ordinary HP
    aoe: 0.45,                               // the other enemies take this share of a card's damage
    finishAt: 0.35,                          // FINISH shows under this share of HP
    bossHp: 9, bossEvery: [6500, 8000], bossBeam: 0.26,
    waveGap: 550, waves: [3, 3, 4, 4], slots: [140, 190, 240, 290],
    crewX: [44, -4, -52], crewY: [GY - 4, GY + 2, GY - 4], crewIds: ['quill', 'oro', 'tide']
  };
  var SK = {
    keel: { name: 'KEEL BREAKER', w: 'KEEL', hit: 's1/keelS', fin: 's1/keelF', still: 1, rar: 'legendary' },
    smoke: { name: 'SMOKE FAN', w: 'SMOKE', hit: 's2/smokefan_s', fin: 's2/smokefan_f', still: 7, rar: 'legendary' },
    moon: { name: 'MOONWELL', w: 'MOON', hit: 's1/moonwellS', fin: 's1/moonwellF', still: 2, rar: 'mythical' },
    sky: { name: 'SKYFIRE SALUTE', w: 'SKYFIRE', hit: 's2/skyfire_s', fin: 's2/skyfire_f', still: 8, rar: 'mythical', finOnly: true },   /* its short form hides the foe after the hit: finisher only */
    lantern: { name: 'LANTERN SNUFF', w: 'SNUFF', hit: 's1/lanternS', fin: 's1/lanternF', still: 0, rar: 'legendary' },
    keg: { name: 'KEG KICK', w: 'KEG', hit: 's2/kegkick_s', fin: 's2/kegkick_f', still: 9, rar: 'legendary' }
  };
  var NEWSKILLS = [[0, 'lantern'], [1, 'keg']];   // after boss n: card slot -> skill
  var RCOL = { common: '#8E9CBC', rare: '#3E8BFF', epic: '#A64DFF', legendary: '#FF9A1F', mythical: '#FF2E63' };
  var ROSTER = { fodder: ['m1_powder', 'm1_hermit', 'm1_tin'], ordinary: ['m1_brawler', 'm1_kelp', 'm1_grunt', 'm1_angler', 'm1_eel', 'm1_swinger', 'm1_dancer'], elite: ['m1_quarter', 'm1_chief'] };

  /* ------------------------------------------------------------ canvases */
  var view = document.getElementById('view'), V = view.getContext('2d');
  var labC = document.getElementById('lab'), LD = labC.getContext('2d');
  var WX0 = -300, WY0 = -150, WW = 860, WH = 400;            // the world canvas covers x -300..560, y -150..250 (art px)
  var wcv = mk(WW, WH), W = wcv.getContext('2d');
  var eng = mk(256, 144), EG = eng.getContext('2d');           // the engine's frame, copied in its 'top' hook
  var bossC = mk(320, 180), BG = bossC.getContext('2d');
  var ic = mk(10, 10), IC = ic.getContext('2d');               // integer upscale of the view before the smooth fit
  var stills = new Image(); stills.src = '../../../../lab/swarmbest/stills.png';
  function mk(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').imageSmoothingEnabled = false; return c; }
  var DW = 1280, DH = 720;

  /* ------------------------------------------------------------ state */
  var S, LOG = [], T0 = 0;
  function fresh() {
    return { t: 0, speed: 1, auto: true, size: 0, sizesUsed: {}, sea: 1, wave: 1, waveInSea: 1, gw: 1, phase: 'fight', coins: 0, coinShown: 0, coinBump: 0,
      hero: { hp: KN.heroMax, max: KN.heroMax, act: null, next: 0, flinch: -1e9, windT: -1e9, x: HX, swHint: 0 },
      crew: [], foes: [], dying: [], proj: [], parts: [], dcoins: [], texts: [], words: [], cards: [], clip: null, queue: [], boss: null, bossN: 0, newCard: null,
      seaFade: null, pal: 'deck', palOld: null, shakes: [], nextWaveAt: -1, kills: 0, cardsFired: 0, cardsBySlot: [0, 0, 0, 0], finishers: 0, taps: 0, deadTaps: 0, lastTap: null, rewardDone: 0 };
  }
  function L(e, v) { LOG.push({ t: +(S.t / 1000).toFixed(2), e: e, v: v }); }

  /* ------------------------------------------------------------ handles + sprite warm-up */
  var FH = {}, CH = {}, HERO;
  function foeH(id) { return FH[id] || (FH[id] = P.enemy(id)); }
  function lenOf(h, a) { return Math.max(1, P.len(h, a)); }

  /* ------------------------------------------------------------ camera */
  function cam() {
    var vh = KN.heroPx / KN.sizes[S.size], vw = vh * DW / DH, top = GY - KN.feetAt * vh, left = KN.viewCx - vw / 2;
    return { vh: vh, vw: vw, left: left, top: top, k: DH / vh };
  }
  function toD(x, y, C) { return { x: (x - C.left) * C.k, y: (y - C.top) * C.k }; }

  /* ------------------------------------------------------------ the deck (bands copied from the engine's bgCanvas, made wide) */
  function bands(c, name, alpha) {
    var p = E.PAL[name] || E.PAL.deck, i, x0 = WX0, w = WW;
    c.save(); c.globalAlpha = alpha === undefined ? 1 : alpha; c.translate(-WX0, -WY0);
    c.fillStyle = p.sky; c.fillRect(x0, WY0, w, 36 - WY0); c.fillStyle = p.sky2; c.fillRect(x0, 36, w, 40); c.fillStyle = p.sky3; c.fillRect(x0, 64, w, 22);
    c.fillStyle = p.sea; c.fillRect(x0, 86, w, 20); c.fillStyle = p.seaL; for (i = 0; i < 70; i++) c.fillRect(x0 + (i * 37) % w, 90 + (i * 5) % 14, 6 + (i % 3) * 3, 1);
    c.fillStyle = p.rail; c.fillRect(x0, 100, w, 6); c.fillStyle = p.post; for (i = -308; i < 560; i += 22) c.fillRect(i, 92, 3, 10); c.fillStyle = p.railL; c.fillRect(x0, 92, w, 2);
    c.fillStyle = p.under; c.fillRect(x0, 106, w, 12);
    c.fillStyle = p.deck; c.fillRect(x0, 118, w, WY0 + WH - 118); c.fillStyle = p.deckL; c.fillRect(x0, 118, w, 2); c.fillStyle = p.deckD;
    for (i = 0; i < 20; i++) c.fillRect(x0, 124 + i * 7 + Math.floor(i * i * 0.6), w, 1);
    for (i = 0; i < 160; i++) c.fillRect(x0 + (i * 53) % w, 124 + (i % 18) * 7 + Math.floor((i % 18) * (i % 18) * 0.6), 1, 7 + (i % 18));
    c.fillStyle = p.star; for (i = 0; i < 70; i++) c.fillRect(x0 + (i * 71 + 13) % w, WY0 + 4 + (i * 37) % 180, 1, 1);
    c.restore();
  }
  var BGC = {};
  function bgOf(name, outside) { var key = name + (outside ? '|o' : '') + (S.boss ? '|b' : ''); if (!BGC[key]) { var c = mk(WW, WH), g = c.getContext('2d'); bands(g, name); dress(g, name, outside); BGC[key] = c; } return BGC[key]; }
  var K1 = window.S1;
  function dress(c, name, outsideClip) {
    var k = K1.dcols(name), x;
    c.save(); c.translate(-WX0, -WY0);
    if (outsideClip) { c.beginPath(); c.rect(WX0, WY0, WW, WH); c.rect(0, 0, 256, 144); c.clip('evenodd'); }
    c.fillStyle = k.isle; for (x = 146; x < 560; x++) { var hh = R(5 + 4 * Math.sin((x - 146) * 0.045) + 2 * Math.sin(x * 0.17)); if (hh > 0) c.fillRect(x, 86 - hh, 1, hh); }
    c.fillStyle = k.isleL; for (x = 150; x < 560; x += 7) c.fillRect(x, 86 - R(3 + 3 * Math.sin((x - 146) * 0.045)), 2, 1);
    if (!(S.boss)) K1.moonDisc(c, 210, 24, 11, k, 0, false);
    c.fillStyle = k.mast; c.fillRect(15, WY0, 6, 118 - WY0); c.fillStyle = k.mastL; c.fillRect(16, WY0, 1, 118 - WY0);
    c.fillStyle = k.mast; c.fillRect(0, 11, 52, 3); c.fillRect(-4, -60, 46, 3); c.fillStyle = k.mastL; c.fillRect(0, 11, 52, 1); c.fillRect(-4, -60, 46, 1);
    for (x = 0; x < 48; x++) { var top = 14, bot = R(60 + 4 * Math.sin(x / 48 * Math.PI)), col = x > 40 ? k.sailD : (x % 12 === 6 ? k.seam : k.sail); c.fillStyle = col; c.fillRect(x, top, 1, bot - top); c.fillStyle = k.sailL; c.fillRect(x, top, 1, 2); c.fillStyle = k.sailD; c.fillRect(x, bot - 3, 1, 3); }
    for (x = -2; x < 40; x++) { var t2 = -57, b2 = R(-10 + 3 * Math.sin(x / 42 * Math.PI)), col2 = x > 33 ? k.sailD : (x % 12 === 6 ? k.seam : k.sail); c.fillStyle = col2; c.fillRect(x, t2, 1, b2 - t2); c.fillStyle = k.sailD; c.fillRect(x, b2 - 3, 1, 3); }
    K1.lanterns({}, c, S.t, S.t); [-46, 300, 362].forEach(function (lx) { c.fillStyle = COL.ink; c.fillRect(lx, 90, 1, 4); c.fillRect(lx - 3, 93, 7, 8); c.fillStyle = COL.fire; c.fillRect(lx - 2, 94, 5, 6); c.fillStyle = COL.pale; c.fillRect(lx - 1, 95, 3, 3); });
    c.restore();
  }

  /* ------------------------------------------------------------ the boss (m2 OLD BEACON, drawn by its own lane code into a 320 x 180 canvas) */
  var BOSS_DX = -54, BOSS_DY = -29;   // m2 world -> ours
  function bossT() { var b = S.boss; if (!b) return 0; var a = S.t - b.p0;
    if (b.phase === 'enter') return Math.min(2350, a);
    if (b.phase === 'idle') return 2400 + (a % 1000);
    if (b.phase === 'tell') return 3500 + a;
    if (b.phase === 'die') return 5000 + a;
    return 2400; }
  function drawBossCanvas() { BG.setTransform(1, 0, 0, 1, 0, 0); BG.clearRect(0, 0, 320, 180); var b = S.boss; if (!b) return; var B = b.B, t = bossT();
    if (b.phase === 'die' && S.t - b.p0 > 3000) { var sink = (S.t - b.p0 - 3000) / 900; BG.translate(0, R(sink * sink * 160)); }
    try { if (B.bg && t < 2600) B.bg(BG, t, {}); if (B.back) B.back(BG, t, {}); if (B.deck) B.deck(BG, t, {}); if (B.front) B.front(BG, t, {}); if (b.phase === 'die' && t > 5450) B.fx(BG, t, {}); } catch (e) { errs.push('boss ' + e.message); }
  }
  function bossLamp() { var b = S.boss, t = bossT(); var ty = t < 1000 ? 200 : t < 2200 ? -2 + (200 + 2) * Math.pow(1 - (t - 1000) / 1200, 3) : (t >= 5000 ? Math.min(40, -2 + 42 * Math.min(1, (t - 5000) / 450)) : -2);
    return { x: 188 + 74 + BOSS_DX, y: R(ty) + 35 + BOSS_DY }; }

  /* ------------------------------------------------------------ figures (drawn in the world AND inside a playing clip's 'back' layer) */
  function fig(c, h, o) { E.fig(c, h, o); }
  function shadow(c, x, y, w) { c.fillStyle = 'rgba(6,4,14,0.45)'; c.fillRect(R(x - w / 2), R(y), R(w), 2); c.fillRect(R(x - w / 2 + 2), R(y) + 2, R(w - 4), 1); }
  function drawFigures(c, inClip) {
    var clip = S.clip, i;
    if (S.boss) c.drawImage(bossC, BOSS_DX, BOSS_DY);
    var list = [];
    S.crew.forEach(function (m) { list.push({ y: m.y, f: function () { drawCrew(c, m); } }); });
    S.foes.forEach(function (f) { if (clip && clip.target === f) return; list.push({ y: f.y, f: function () { drawFoe(c, f); } }); });
    if (!clip) list.push({ y: GY, f: function () { drawHero(c); } });
    list.sort(function (a, b) { return a.y - b.y; }).forEach(function (q) { q.f(); });
    if (!inClip) S.dying.forEach(function (d) { drawDying(c, d); });
  }
  function drawCrew(c, m) { var a = S.t - m.a0, an = 'idle', tick = Math.floor(S.t / 110 + m.i * 3) % 8, x = m.x;
    if (m.act && a < m.act.dur) { an = m.act.anim; tick = Math.min(lenOf(m.h, an) - 1, 1 + Math.floor(a / m.act.dur * (lenOf(m.h, an) - 1))); }
    if (S.t - m.cheer < 1400) { an = 'victory'; tick = Math.floor((S.t - m.cheer) / 120) % lenOf(m.h, 'victory'); }
    shadow(c, x, m.y, 22); fig(c, m.h, { anim: an, tick: tick, x: x, y: m.y, trail: '#FFB03C' }); }
  function drawHero(c) { var h = S.hero, a = h.act ? S.t - h.act.t0 : 0, p = { anim: 'idle', tick: Math.floor(S.t / 100) % 8, x: HX, y: GY, trail: E.TRAIL };
    if (h.act && h.act.kind === 'swing') { var A = h.act; if (a < 110) { p.anim = 'dash'; p.tick = 1; p.x = HX + 22 * (a / 110); } else if (a < 400) { var sw = E.swing(a, 110, { x: HX + 22, lunge: 6 }); p = sw; } else { p.anim = 'land'; p.tick = 1; p.x = HX + 22 * (1 - Math.min(1, (a - 400) / 140)); } }
    else if (h.act && h.act.kind === 'wave') { var sw2 = E.swing2(a, 0, { kind: 'a', x: HX, lunge: 4 }); p = sw2; }
    if (S.t - h.flinch < 320) { p.anim = 'hit'; p.tick = 2; p.x = HX - 3; p.mode = S.t - h.flinch < 70 ? 'tint:#FF6A5A:0.55' : ''; }
    if (S.t - h.windT < 900) { p.outline = (Math.floor((S.t - h.windT) / 80) & 1) ? '#9CFF7A' : null; }
    shadow(c, p.x, GY, 26); fig(c, HERO, p); }
  function foeAnim(f) { var a = S.t - f.s0, an = 'idle', tick = Math.floor(S.t / 110 + f.seed) % 8, x = f.x, mode = '';
    if (f.state === 'enter') { an = 'walkin'; tick = Math.floor(a / 60) & 3; }
    else if (f.state === 'wind') { an = 'windup'; tick = Math.min(lenOf(f.h, 'windup') - 1, Math.floor(a / KN.foeWind * lenOf(f.h, 'windup'))); x += 2; }
    else if (f.state === 'strike') { an = 'attack'; tick = Math.min(lenOf(f.h, 'attack') - 1, 3 + Math.floor(a / 50)); x -= f.slot === 0 ? Math.min(14, a / 6) : 2; }
    if (S.t - f.hitT < 170) { an = 'hit'; tick = 2; x += 2; if (S.t - f.hitT < 45) mode = 'tint:#FFE8C8:0.3'; }
    return { anim: an, tick: tick, x: x, y: f.y, flip: true, mode: mode }; }
  function drawFoe(c, f) { var p = foeAnim(f);
    if (f.kind === 'elite') { c.fillStyle = 'rgba(150,70,230,0.35)'; c.fillRect(R(p.x - 18), f.y - 1, 36, 4); c.fillStyle = 'rgba(190,120,255,0.5)'; for (var i = 0; i < 3; i++) { var my = R(f.y - 10 - ((S.t / 12 + i * 23) % 50)); c.fillRect(R(p.x - 12 + i * 11), my, 1, 2); } }
    shadow(c, p.x, f.y, 24); fig(c, f.h, p); }
  function drawDying(c, d) { var s = (S.t - d.t0) / 1000; if (s < 0) return; var x = d.x + d.vx * s, y = d.y + d.vy * s + 0.5 * 560 * s * s, vy = d.vy + 560 * s;
    var clipY = null; if (vy > 0 && y > 60) { var vis = R(222 - y); if (vis <= 0) return; clipY = [0, Math.min(150, vis)]; }
    for (var i = 1; i <= 2; i++) { var s2 = s - i * 0.045; if (s2 < 0) continue; fig(c, d.h, { anim: 'hurt_air', tick: 2, x: d.x + d.vx * s2, y: d.y + d.vy * s2 + 280 * s2 * s2, flip: true, mode: 'ghost:#3A2A5A:' + (i === 1 ? 0.5 : 0.25), clipY: clipY }); }
    fig(c, d.h, { anim: 'hurt_air', tick: s < 0.06 ? 1 : 2, x: x, y: y, flip: true, clipY: clipY });
    c.fillStyle = COL.pale; if (s < 0.5) for (var j = 0; j < 3; j++) c.fillRect(R(x - 18 - j * 5), R(y - 24 - j * 8), 8 - j * 2, 1); }

  /* ------------------------------------------------------------ the engine: wrap a clip once so it paints into our world */
  var CUR = null;   // { kind: 's1'|'s2'|'m6' } of the clip being rendered
  function wrap(c) { if (c._core2) return c; c._core2 = true; c._p0 = c.paint; c._dim0 = c.dim; c.dim = null; c._cam0 = c.cam; c.cam = null; c.count = null;
    c.paint = function (X, g, t, layer, ox, oy) {
      if (layer === 'bg') { X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.clearRect(0, 0, 256, 144); X.restore();
        if (c._p0) { X.save(); if (c.clipName === 's2') { X.beginPath(); X.rect(72, -60, 400, 400); X.clip(); } if (c.clipName === 'm6') { X.beginPath(); X.rect(72, -60, 400, 400); X.clip(); } c._p0(X, g, t, layer, ox, oy); X.restore(); }
        var dm = c._dim0 ? c._dim0(g, t) : 0; if (dm > 0) { X.save(); X.globalCompositeOperation = 'source-atop'; X.fillStyle = 'rgba(6,4,14,' + dm.toFixed(2) + ')'; X.fillRect(-20, -20, 300, 200); X.restore(); }
        return; }
      if (layer === 'back') { if (c._p0) c._p0(X, g, t, layer, ox, oy); drawFigures(X, true); return; }
      if (layer === 'top') { if (c._p0) c._p0(X, g, t, layer, ox, oy); EG.clearRect(0, 0, 256, 144); EG.drawImage(X.canvas, 0, 0); X.clearRect(0, 0, 256, 144); LD.clearRect(0, 0, 1280, 720); return; }
      if (c._p0) c._p0(X, g, t, layer, ox, oy); };
    return c; }
  function getClip(key) { var sp = key.split('/'); return wrap(E.get(sp[0], sp[1])); }
  function renderClip() { var k = S.clip; E.S.shake = 0; E.S.list = []; E.S.prev = null; E.S.clip = k.c; E.S.t = k.t; E.S.paused = true; try { E.draw(); } catch (e) { errs.push('clip ' + k.key + ': ' + e.message); } E.S.clip = null; }
  function clipFlash(k) { var c = k.c, out = null; c.flashes.forEach(function (fl) { var ra = k.t - c.realOf(fl.g0); if (ra >= 0 && ra < fl.dur && (fl.kind === 'invert' || fl.kind === 'neg')) out = fl; }); return out; }
  function clipShake(k) { var c = k.c, ox = 0, oy = 0; c.shakes.forEach(function (s) { var ra = k.t - c.realOf(s.g); if (ra < 0 || ra >= s.dur) return; var fall = 1 - ra / s.dur, idx = Math.floor(ra / 33); ox += s.amp * fall * fall * (idx & 1 ? -1 : 1); if (s.dir === 'xy') oy += s.amp * 0.6 * fall * fall * ((idx >> 1) & 1 ? 1 : -1); }); return { x: ox, y: oy }; }

  /* ------------------------------------------------------------ the fight */
  function mult() { return (1 + KN.waveGrow * (S.gw - 1)) * Math.pow(KN.seaGrow, S.sea - 1); }
  function pmult() { return mult(); }
  function spawnFoe(kind, id, slot, delay, hpFrac) { var mx = Math.round(KN.hp[kind] * mult()); var f = { id: id, h: foeH(id), kind: kind, max: mx, hp: Math.round(mx * (hpFrac || 1)), slot: slot, x: edgeX() + slot * 24, y: GY, state: 'enter', s0: S.t + (delay || 0), enterFrom: edgeX() + slot * 24, hitT: -1e9, seed: (Math.random() * 8) | 0, next: S.t + (delay || 0) + 1600 + Math.random() * 1400, dead: false };
    S.foes.push(f); return f; }
  function edgeX() { var C = cam(); return Math.max(300, C.left + C.vw + 24); }
  function startWave() { var n = KN.waves[Math.min(KN.waves.length - 1, S.waveInSea - 1)], ids = [];
    S.foes = []; for (var i = 0; i < n; i++) { var kind = i === 0 && S.waveInSea >= 3 ? 'elite' : (i % 3 === 2 ? 'fodder' : 'ordinary'); var pool = ROSTER[kind]; spawnFoe(kind, pool[(S.gw * 3 + i) % pool.length], i, i * 260); }
    L('wave', S.wave); L('boss_in', 5 - S.waveInSea); }
  function startBoss() { var B = M2.get('beacon'); S.foes = []; S.boss = { B: B, phase: 'enter', p0: S.t, max: Math.round(KN.hp.ordinary * mult() * KN.bossHp), hp: 0, next: S.t + 2350 + 3500, hitT: -1e9 }; S.boss.hp = S.boss.max;
    L('wave', S.wave); L('boss_in', 0); word('OLD BEACON', '#FF6A5A', 900, 1500); addShake(3, 600); }
  function word(s, col, delay, life, big) { S.words.push({ s: s, col: col, t0: S.t + (delay || 0), life: life || 1000, big: big || 1 }); }
  function addShake(amp, dur) { S.shakes.push({ t0: S.t, amp: amp, dur: dur || 300 }); }
  function txt(x, y, s, col, size, life) { var n = 0; S.texts.forEach(function (q) { if (Math.abs(q.x - x) < 22 && S.t - q.t0 < 450) n++; }); y -= n * 9; S.texts.push({ x: x, y: y, s: String(s), col: col || '#FFF2C0', size: size || 34, t0: S.t, life: life || 700 }); }
  function sparks(x, y, n, cols) { for (var i = 0; i < n; i++) { var a = -Math.PI / 2 + (Math.random() - 0.5) * 2.6, v = 60 + Math.random() * 120; S.parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t0: S.t, life: 260 + Math.random() * 160, col: cols[i % cols.length] }); } }
  function front() { var f = S.foes.filter(function (q) { return !q.dead && q.slot === 0 && q.state !== 'enter'; })[0]; return f || null; }
  function liveFoes() { return S.foes.filter(function (q) { return !q.dead; }); }
  function damageFoe(f, d, o) { o = o || {}; if (f.dead) return; f.hp -= d; f.hitT = S.t; if (!o.silent) { txt(f.x - 4, f.y - 38, d, o.col || '#FFF2C0', o.size || 34); sparks(f.x - 6, f.y - 30, 5, ['#FFD23C', '#FF8A2C', '#FFF4D8']); }
    L('hit', d); if (f.hp <= 0) killFoe(f, o); }
  function killFoe(f, o) { o = o || {}; f.dead = true; f.hp = 0; S.kills++; L('kill', f.id);
    if (!o.noBody) S.dying.push({ h: f.h, x: f.x, y: f.y, vx: 70 + Math.random() * 60, vy: -190 - Math.random() * 40, t0: S.t, splash: false });
    coinBurst(f.x, f.y - 26, (f.kind === 'elite' ? 10 : f.kind === 'fodder' ? 3 : 5) * (o.fin ? 3 : 1), o.fin);
    S.foes = S.foes.filter(function (q) { return q !== f; }); compact(); }
  function compact() { var l = liveFoes().sort(function (a, b) { return a.slot - b.slot; }); l.forEach(function (f, i) { if (f.slot !== i) { f.slot = i; f.moveFrom = f.x; f.moveT = S.t; } }); }
  function coinBurst(x, y, n, big) { for (var i = 0; i < n; i++) S.dcoins.push({ wx: x, wy: y, vx: (Math.random() - 0.5) * (big ? 160 : 90), vy: -90 - Math.random() * (big ? 120 : 60), t0: S.t + i * 25, v: big ? 3 : 1, phase: 0 }); }
  function heroHurt(d) { var h = S.hero; h.hp -= d; h.flinch = S.t; txt(HX - 6, GY - 64, '-' + d, '#FF5A4A', 32); L('hurt', d);
    if (h.hp <= h.max * KN.secondWind) { h.hp = h.max; h.windT = S.t; word('SECOND WIND', '#9CFF7A', 0, 1100); L('special', 'second_wind'); sparks(HX, GY - 30, 14, ['#9CFF7A', '#FFFFFF', '#5AE05A']); } }

  function heroTick() { var h = S.hero; if (S.clip) return; if (h.act && S.t - h.act.t0 > h.act.dur) h.act = null;
    if (h.act && h.act.kind === 'swing' && !h.act.done && S.t - h.act.t0 >= 160) { h.act.done = true; var f = h.act.f; if (f && !f.dead) { var d = Math.round(KN.capDmg * pmult() * (0.85 + Math.random() * 0.3)), crit = Math.random() < 0.12; if (crit) d *= 2; damageFoe(f, d, { size: crit ? 50 : 36, col: crit ? '#FFD23C' : '#FFF2C0' }); } }
    if (h.act && h.act.kind === 'wave' && !h.act.done && S.t - h.act.t0 >= 120) { h.act.done = true; var lp = bossLamp(); S.proj.push({ kind: 'wave', x0: HX + 10, y0: GY - 26, x1: lp.x - 30 + Math.random() * 16, y1: GY - 40 - Math.random() * 30, t0: S.t, dur: 380, dmg: Math.round(KN.capDmg * pmult() * (0.85 + Math.random() * 0.3)), boss: true }); }
    if (h.act || S.t < h.next) return;
    if (S.boss && S.boss.phase !== 'enter' && S.boss.phase !== 'die') { h.act = { kind: 'wave', t0: S.t, dur: 380 }; h.next = S.t + KN.capEvery; return; }
    var f = front(); if (f && Math.abs(f.x - KN.slots[0]) < 4) { h.act = { kind: 'swing', t0: S.t, dur: 560, f: f }; h.next = S.t + KN.capEvery; } }
  function crewTick() { if (S.clip) return; S.crew.forEach(function (m) { if (m.act && S.t - m.a0 > m.act.dur) m.act = null; if (S.t < m.next) return;
    var tgt = null, ls = liveFoes().filter(function (f) { return f.state !== 'enter'; }); if (S.boss && S.boss.phase !== 'enter' && S.boss.phase !== 'die') tgt = 'boss'; else if (ls.length) tgt = ls[(Math.random() * ls.length) | 0];
    if (!tgt) return; m.a0 = S.t; m.act = { anim: m.kind === 'quill' ? 'attack' : 'cast', dur: 320 }; m.next = S.t + KN.crewEvery[0] + Math.random() * (KN.crewEvery[1] - KN.crewEvery[0]);
    var tx, ty; if (tgt === 'boss') { var lp = bossLamp(); tx = lp.x - 6 + (Math.random() - 0.5) * 20; ty = lp.y + 10; } else { tx = tgt.x - 6; ty = tgt.y - 30; }
    S.proj.push({ kind: m.kind, x0: m.x + 10, y0: m.y - 32, x1: tx, y1: ty, t0: S.t + 120, dur: m.kind === 'oro' ? 520 : 300, dmg: Math.round(KN.crewDmg * pmult() * (0.85 + Math.random() * 0.3)), f: tgt === 'boss' ? null : tgt, boss: tgt === 'boss' }); }); }
  function foeTick() { if (S.clip) return; S.foes.forEach(function (f) { if (f.dead) return; var a = S.t - f.s0, tx = KN.slots[f.slot];
    if (f.state === 'enter') { if (a < 0) { f.x = f.enterFrom; return; } var u = Math.min(1, a / (450 + (f.enterFrom - tx) * 1.3)); f.x = f.enterFrom + (tx - f.enterFrom) * (1 - Math.pow(1 - u, 2)); if (u >= 1) { f.state = 'idle'; f.s0 = S.t; } return; }
    if (f.moveT !== undefined && S.t - f.moveT < 400) { f.x = f.moveFrom + (tx - f.moveFrom) * ((S.t - f.moveT) / 400); } else f.x = tx;
    if (f.state === 'idle' && S.t >= f.next) { f.state = 'wind'; f.s0 = S.t; }
    else if (f.state === 'wind' && a >= KN.foeWind) { f.state = 'strike'; f.s0 = S.t; f.struck = false; if (f.slot > 0) S.proj.push({ kind: 'foe', x0: f.x - 10, y0: f.y - 34, x1: HX + 4, y1: GY - 30, t0: S.t, dur: 420, dmg: dmgFoe(f) }); }
    else if (f.state === 'strike') { if (f.slot === 0 && !f.struck && a > 80) { f.struck = true; heroHurt(dmgFoe(f)); addShake(1.5, 160); } if (a > 260) { f.state = 'idle'; f.s0 = S.t; f.next = S.t + KN.foeAtk[0] + Math.random() * (KN.foeAtk[1] - KN.foeAtk[0]); } } }); }
  function dmgFoe(f) { return Math.round((KN.foeDmg[0] + Math.random() * (KN.foeDmg[1] - KN.foeDmg[0])) * (f.kind === 'elite' ? 1.6 : f.kind === 'fodder' ? 0.6 : 1) * (1 + 0.04 * (S.gw - 1))); }
  function projTick() { S.proj = S.proj.filter(function (p) { var a = S.t - p.t0; if (a < p.dur) return true;
    if (p.kind === 'foe') { heroHurt(p.dmg); return false; }
    if (p.boss) { if (S.boss && S.boss.phase !== 'die') bossDamage(p.dmg, p.x1, p.y1); return false; }
    if (p.f && !p.f.dead) damageFoe(p.f, p.dmg, { size: 28, col: '#C8F4FF' }); return false; }); }
  function bossDamage(d, x, y, silent) { var b = S.boss; if (!b || b.phase === 'die' || b.phase === 'enter') return; b.hp -= d; b.hitT = S.t; if (!silent) txt(x + (Math.random() - 0.5) * 40, y - 10 - Math.random() * 30, d, '#FFF2C0', 34); sparks(x, y, 5, ['#FFF0C0', '#FFD23C']); L('hit', d);
    if (b.hp <= 0) { b.hp = 0; b.phase = 'die'; b.p0 = S.t; addShake(4, 500); word('BREAK!', '#FFE070', 1700, 1300, 1.3); L('boss_dead', 'OLD BEACON'); S.kills++; L('kill', 'boss');
      setTimeout0(1700, function () { coinBurst(bossLamp().x, GY - 40, 24, true); }); } }
  var timers = []; function setTimeout0(ms, fn) { timers.push({ at: S.t + ms, fn: fn }); }
  function bossTick() { var b = S.boss; if (!b) return; var a = S.t - b.p0;
    if (b.phase === 'enter' && a >= 2350) { b.phase = 'idle'; b.p0 = S.t; }
    else if (b.phase === 'idle' && S.t >= b.next && !S.clip) { b.phase = 'tell'; b.p0 = S.t; b.beamDone = false; }
    else if (b.phase === 'tell') { if (!b.beamDone && a >= 1050 + 60) { b.beamDone = true; heroHurt(Math.round(KN.heroMax * KN.bossBeam)); addShake(4, 420); sparks(HX, GY - 28, 16, ['#FFE89A', '#FF8A3A', '#FFFFFF']); }
      if (a >= 1480) { b.phase = 'idle'; b.p0 = S.t; b.next = S.t + KN.bossEvery[0] + Math.random() * (KN.bossEvery[1] - KN.bossEvery[0]); } }
    else if (b.phase === 'die' && a >= 3900) { S.boss = null; S.bossN++; startReward(); } }
  function drawBossFx(c) { var b = S.boss; if (!b || b.phase !== 'tell') return; var a = S.t - b.p0, t = 3500 + a, lp = bossLamp(); c.save(); c.translate(-WX0, -WY0);
    if (a >= 150 && a < 1050) { var p = Math.min(1, (a - 150) / 650), p2 = 1 - Math.pow(1 - p, 2), tx = lp.x + (HX - lp.x) * p2, ty = lp.y + (GY - 30 - lp.y) * p2; M2.telegraphLine(c, t, lp.x - 10, lp.y, tx, ty); if (a >= 800) M2.zone(c, t, HX - 22, HX + 22, GY - 6, GY + 10, Math.min(1, (a - 800) / 250)); }
    if (a >= 1050 && a < 1480) { var f = (a - 1050) / 430, w = f < 0.2 ? 2 + 7 * f / 0.2 : 9 - 8 * (f - 0.2) / 0.8, x0 = HX - 6, y0 = GY - 26, x1 = lp.x - 10, y1 = lp.y;
      for (var x = x0; x < x1; x++) { var q = (x - x0) / (x1 - x0), yc = y0 + (y1 - y0) * q, ww = w * (0.5 + q * 0.5); c.fillStyle = '#FF8A3A'; c.fillRect(x, R(yc - ww - 1), 1, R(ww * 2 + 2)); c.fillStyle = '#FFE89A'; c.fillRect(x, R(yc - ww * 0.6), 1, Math.max(1, R(ww * 1.2))); c.fillStyle = '#FFFFFF'; c.fillRect(x, R(yc - ww * 0.25), 1, Math.max(1, R(ww * 0.5))); } }
    c.restore(); }

  /* ------------------------------------------------------------ cards */
  function setupCards() { S.cards = ['keel', 'smoke', 'moon', 'sky'].map(function (id, i) { return { slot: i, sk: id, fill: KN.startFill[i], fullAt: -1, press: -1e9, shake: -1e9, newT: -1e9 }; }); }
  function cardTick(dt) { S.cards.forEach(function (cd, i) { if (cd.fill < 1) { if (!S.clip && S.phase === 'fight') { cd.fill = Math.min(1, cd.fill + dt / 1000 / KN.charge[i]); if (cd.fill >= 1) cd.fullAt = S.t; } } });
    if (S.clip || S.phase !== 'fight') return;
    if (S.queue.length) { var qi = S.queue[0]; if (canFire(qi)) { S.queue.shift(); fire(qi, 'tap'); return; } }
    if (S.auto) { var best = null; S.cards.forEach(function (cd, i) { if (cd.fill >= 1 && S.t - cd.fullAt >= KN.autoWait && S.queue.indexOf(i) < 0 && canFire(i) && (!best || cd.fullAt < best.fullAt)) best = cd; }); if (best) fire(best.slot, 'auto'); } }
  function canFire(i) { if (S.clip || (S.hero.act && !S.hero.act.done)) return false; if (S.boss) return S.boss.phase === 'idle'; var f = front(); if (!(f && Math.abs(f.x - KN.slots[0]) < 4 && f.state !== 'strike')) return false;
    if (i !== undefined && SK[S.cards[i].sk].finOnly && f.hp > KN.hp.ordinary * mult() * KN.cardDmg[i] * 0.95) return false; return true; }
  function fire(i, how, force) { var cd = S.cards[i], sk = SK[cd.sk], target = S.boss ? null : front(), dmg = Math.round(KN.hp.ordinary * mult() * KN.cardDmg[i] * (0.95 + Math.random() * 0.1));
    var fin = force ? force === 'fin' && !!target : !!(target && target.hp - dmg <= 0), key = fin ? sk.fin : sk.hit, c = getClip(key), f = c.foes[0];
    var k = { key: key, c: c, t: 0, dur: c.realDur(), target: target, fin: fin, dmg: dmg, slot: i, sk: sk, f: f, applied: false, killT: c.kills.length ? c.realOf(c.kills[0]) : c.realDur() * 0.4, save: { h: f && f.h, death: f && f.death, nums: c.nums.map(function (n) { return [n.v, n.to]; }) } };
    if (f) { if (target) f.h = target.h; else f.visible = function () { return false; }; if (!fin && f.death) f.death = null; }
    function wOf(n) { return Math.max(+n.v || 0, +n.to || 0); } var sum = 0; c.nums.forEach(function (n) { sum = Math.max(sum, wOf(n)); }); var tot = fin ? Math.max(dmg, target.hp) : dmg; if (force === 'hit' && target) target.hp = dmg * 3; if (S.boss) tot = dmg;
    c.nums.forEach(function (n) { var v = sum ? Math.max(1, Math.round(wOf(n) / sum * tot)) : tot; n.v = String(v); if (n.to !== undefined) n.to = v; });
    S.clip = k; cd.fill = 0; cd.press = S.t; S.cardsFired++; S.cardsBySlot[i]++; S.hero.act = null; L('card', sk.name + (fin ? ' FINISHER' : ''));
    if (fin) { S.finishers++; L('special', 'finisher'); } }
  function endClip() { var k = S.clip, f = k.f; if (f) { f.h = k.save.h; f.death = k.save.death; delete f.visible; } k.c.nums.forEach(function (n, i) { n.v = k.save.nums[i][0]; if (k.save.nums[i][1] !== undefined) n.to = k.save.nums[i][1]; if ('_l' in n) { n.life = n._l; delete n._l; } });
    S.clip = null; S.hero.next = S.t + 200; if (k.reward) { rewardDone(); return; } }
  function clipTick(dt) { var k = S.clip; if (!k) return; k.t += dt;
    if (!k.applied && k.t >= k.killT) { k.applied = true;
      if (k.reward) { /* nothing */ }
      else if (S.boss) { bossDamage(k.dmg, bossLamp().x, bossLamp().y + 12, true); }
      else { var tg = k.target; liveFoes().forEach(function (o) { if (o !== tg) damageFoe(o, Math.round(k.dmg * KN.aoe), { size: 40, col: RCOL[k.sk.rar] }); });
        if (tg && !tg.dead) { if (k.fin) { coinBurst(KN.slots[0], GY - 40, 0); tg.hitT = S.t; L('hit', k.dmg); killFoe(tg, { noBody: true, fin: true }); word('FINISH!', '#FFD23C', 0, 900, 1.2); } else { tg.hp -= k.dmg; tg.hitT = S.t; L('hit', k.dmg); if (tg.hp <= 0) killFoe(tg, { fin: true }); } } } }
    if (k.t >= k.dur) endClip(); }

  /* ------------------------------------------------------------ reward + new skill + next sea */
  function startReward() { S.phase = 'reward'; var c = getClip('m6/sky_tear'), f = c.foes[0];
    S.clip = { key: 'm6/sky_tear', c: c, t: 0, dur: c.realDur(), reward: true, f: f, killT: 1e9, applied: true, save: { h: f && f.h, death: f && f.death, nums: c.nums.map(function (n) { return [n.v, n.to]; }) }, sk: { rar: 'mythical' } };
    if (f) f.visible = function () { return false; }; c.nums.forEach(function (n) { n._l = n.life; n.life = 1e-6; });
    S.crew.forEach(function (m) { m.cheer = S.t + 2600; }); L('reward', 'SKY TEAR'); }
  function rewardDone() { var ns = NEWSKILLS[(S.bossN - 1) % NEWSKILLS.length], cd = S.cards[ns[0]]; S.phase = 'newskill';
    S.newCard = { slot: ns[0], sk: ns[1], t0: S.t }; L('special', 'new_skill:' + SK[ns[1]].name);
    setTimeout0(1100, function () { cd.sk = ns[1]; cd.fill = 1; cd.fullAt = S.t; cd.newT = S.t; });
    setTimeout0(1700, function () { S.newCard = null; S.sea++; S.waveInSea = 1; S.wave++; S.gw++; S.palOld = S.pal; S.pal = S.sea % 2 === 0 ? 'ember' : 'deck'; S.seaFade = S.t; L('special', 'sea_' + S.sea); word('SEA ' + S.sea, '#FFD23C', 0, 1400, 1.4); S.phase = 'fight'; S.hero.hp = S.hero.max; startWave(); }); }

  function fightTick() { if (S.phase !== 'fight') return; if (S.boss) return;
    if (!liveFoes().length && S.nextWaveAt < 0) { S.nextWaveAt = S.t + KN.waveGap; S.hero.hp = Math.min(S.hero.max, S.hero.hp + S.hero.max * KN.regenWave); }
    if (S.nextWaveAt >= 0 && S.t >= S.nextWaveAt && !S.clip) { S.nextWaveAt = -1; S.wave++; S.waveInSea++; S.gw++; if (S.waveInSea >= 5) startBoss(); else startWave(); } }

  /* ------------------------------------------------------------ the opening: mid-swing, a body already flying */
  function opening() { S.crew = KN.crewIds.map(function (id, i) { return { id: id, kind: id, i: i, h: CH[id], x: KN.crewX[i], y: KN.crewY[i], next: 400 + i * 450, a0: -1e9, act: null, cheer: -99999 }; });
    setupCards(); L('wave', 1); L('boss_in', 4);
    var dead = { h: foeH('m1_brawler'), x: KN.slots[0] + 6, y: GY, vx: 95, vy: -150, t0: -260 }; S.dying.push(dead); S.kills++; L('kill', 'm1_brawler'); coinBurst(KN.slots[0], GY - 30, 4);
    var a = spawnFoe('ordinary', 'm1_kelp', 0, 0, 0.45), b = spawnFoe('ordinary', 'm1_grunt', 1, 0, 1.45), c = spawnFoe('fodder', 'm1_powder', 2, 0, 0.7);
    [a, b, c].forEach(function (f) { f.state = 'idle'; f.s0 = 0; f.x = KN.slots[f.slot]; }); a.x = KN.slots[1] - 4; a.slot = 0; a.moveFrom = KN.slots[1]; a.moveT = -100; a.next = 2600; b.next = 3300; c.next = 2000;
    S.hero.act = { kind: 'swing', t0: -150, dur: 560, f: null, done: true }; S.hero.next = 650;
    S.proj.push({ kind: 'quill', x0: KN.crewX[0] + 10, y0: KN.crewY[0] - 32, x1: KN.slots[1] - 6, y1: GY - 30, t0: -120, dur: 300, dmg: 130, f: b }); S.crew[0].a0 = -200; S.crew[0].act = { anim: 'attack', dur: 320 }; }

  /* ------------------------------------------------------------ main loop */
  var errs = [], last = 0, frames = 0, fpsW = [], ready = false;
  function tick(dt) { S.t += dt; timers = timers.filter(function (q) { if (S.t >= q.at) { q.fn(); return false; } return true; });
    if (S.clip) clipTick(dt);
    heroTick(); crewTick(); foeTick(); projTick(); bossTick(); cardTick(dt); fightTick();
    S.dying = S.dying.filter(function (d) { var s = (S.t - d.t0) / 1000, y = d.y + d.vy * s + 280 * s * s; if (!d.splash && d.vy + 560 * s > 0 && y > 100) { d.splash = true; S.parts.push({ splash: 1, x: d.x + d.vx * s, y: 92, t0: S.t, life: 420 }); } return s < 1.6; });
    S.parts = S.parts.filter(function (p) { return S.t - p.t0 < p.life; }); S.texts = S.texts.filter(function (q) { return S.t - q.t0 < q.life; }); S.words = S.words.filter(function (w) { return S.t - w.t0 < w.life; });
    S.shakes = S.shakes.filter(function (s) { return S.t - s.t0 < s.dur; });
    coinTick(); }
  function coinTick() { S.dcoins = S.dcoins.filter(function (c) { var a = S.t - c.t0; if (a < 0) return true; if (a < 450) return true; if (a >= 1050) { S.coins += c.v; S.coinBump = S.t; return false; } return true; }); }
  function frame(now) { var dt = last ? Math.min(120, now - last) : 16; last = now; frames++;
    if (!paused) { var st = dt * S.speed; while (st > 0) { var d = Math.min(25, st); tick(d); st -= d; } }
    try { render(); } catch (e) { errs.push('render ' + e.message); }
    fpsW.push(dt); if (fpsW.length > 120) fpsW.shift();
    requestAnimationFrame(frame); }
  var paused = false;

  /* ------------------------------------------------------------ render */
  function render() { var C = cam(); S.sizesUsed[S.size] = 1;
    var k = S.clip, inv = k ? clipFlash(k) : null;
    if (k) renderClip();
    W.setTransform(1, 0, 0, 1, 0, 0); W.clearRect(0, 0, WW, WH);
    var palNow = S.pal; if (k && k.c.bg) { var bn = k.c.bg(k.c.warp(k.t), k.t); if (bn && bn !== 'deck') palNow = bn; }
    if (inv) { W.fillStyle = inv.col || (inv.kind === 'neg' ? COL.blk : COL.pale); W.fillRect(0, 0, WW, WH); }
    else {
      if (S.seaFade !== null && S.t - S.seaFade < 1200 && !k) { W.drawImage(bgOf(S.palOld, false), 0, 0); W.globalAlpha = (S.t - S.seaFade) / 1200; W.drawImage(bgOf(palNow, false), 0, 0); W.globalAlpha = 1; } else W.drawImage(bgOf(palNow, !!(k && k.c.clipName === 's1')), 0, 0);
      var dm = k && k.c._dim0 ? k.c._dim0(k.c.warp(k.t), k.t) : 0; if (dm > 0) { W.fillStyle = 'rgba(6,4,14,' + dm.toFixed(2) + ')'; W.fillRect(0, 0, WW, WH); }
      drawBossCanvas();
      W.save(); W.translate(-WX0, -WY0); drawFigures(W, false); W.restore();
      drawBossFx(W);
      W.save(); W.translate(-WX0, -WY0); drawProj(W); drawParts(W); W.restore();
    }
    if (k) { var px1 = EG.getImageData(1, 1, 1, 1).data, px2 = EG.getImageData(254, 2, 1, 1).data;   /* a full-frame overlay in the clip (the dark of LANTERN SNUFF): spread it over the whole world */
      if (px1[3] > 0 && px2[3] > 0 && Math.abs(px1[0] - px2[0]) + Math.abs(px1[1] - px2[1]) + Math.abs(px1[2] - px2[2]) < 12) { W.save(); W.beginPath(); W.rect(0, 0, WW, WH); W.rect(-WX0, -WY0, 256, 144); W.clip('evenodd'); W.fillStyle = 'rgba(' + px1[0] + ',' + px1[1] + ',' + px1[2] + ',' + (px1[3] / 255).toFixed(3) + ')'; W.fillRect(0, 0, WW, WH); W.restore(); }
      W.drawImage(eng, -WX0, -WY0); }
    // shake (ours + the clip's) in art px
    var sx = 0, sy = 0; S.shakes.forEach(function (s) { var a = S.t - s.t0, fall = 1 - a / s.dur, idx = Math.floor(a / 33); sx += s.amp * fall * fall * (idx & 1 ? -1 : 1); sy += s.amp * 0.5 * fall * fall * ((idx >> 1) & 1 ? 1 : -1); });
    if (k) { var cs = clipShake(k); sx += cs.x; sy += cs.y; }
    // integer upscale of the view, then a smooth fit to the display
    var ki = Math.ceil(C.k), vw = Math.ceil(C.vw) + 2, vh = Math.ceil(C.vh) + 2; if (ic.width !== vw * ki || ic.height !== vh * ki) { ic.width = vw * ki; ic.height = vh * ki; IC.imageSmoothingEnabled = false; }
    var l = Math.floor(C.left - sx), tp = Math.floor(C.top - sy); IC.imageSmoothingEnabled = false; IC.drawImage(wcv, l - WX0, tp - WY0, vw, vh, 0, 0, vw * ki, vh * ki);
    V.setTransform(1, 0, 0, 1, 0, 0); V.imageSmoothingEnabled = true; V.imageSmoothingQuality = 'low';
    var fx = (l - (C.left - sx)) * C.k, fy = (tp - (C.top - sy)) * C.k; V.drawImage(ic, fx, fy, vw * C.k, vh * C.k);
    if (k) { V.imageSmoothingEnabled = true; var dh = DH, dw = dh * 1280 / 720; var cst = k.c.stopAt(k.t), dy = cst && cst.st.kind === 'cutin' ? 0 : 84; V.drawImage(labC, (DW - dw) / 2, dy, dw, dh); }
    hudWorld(C); hud(C); }
  function drawProj(c) { S.proj.forEach(function (p) { var a = S.t - p.t0; if (a < 0) return; var u = Math.min(1, a / p.dur), x = p.x0 + (p.x1 - p.x0) * u, y = p.y0 + (p.y1 - p.y0) * u;
    if (p.kind === 'oro' || p.kind === 'foe') y -= Math.sin(u * Math.PI) * (p.kind === 'oro' ? 30 : 22);
    if (p.kind === 'quill') { c.fillStyle = '#E8F0FF'; c.fillRect(R(x) - 4, R(y), 7, 1); c.fillStyle = '#8A9AB8'; c.fillRect(R(x) - 9, R(y), 4, 1); }
    else if (p.kind === 'oro') { c.fillStyle = COL.ink; c.fillRect(R(x) - 2, R(y) - 2, 5, 5); c.fillStyle = '#3A3448'; c.fillRect(R(x) - 1, R(y) - 1, 3, 3); c.fillStyle = (Math.floor(a / 60) & 1) ? '#FFD23C' : '#FF8A2C'; c.fillRect(R(x) + 1, R(y) - 4, 2, 2); }
    else if (p.kind === 'tide') { c.fillStyle = '#5FD4FF'; c.fillRect(R(x) - 3, R(y) - 1, 6, 3); c.fillStyle = '#C8F4FF'; c.fillRect(R(x) - 1, R(y), 3, 1); c.fillStyle = '#2A6FB0'; c.fillRect(R(x) - 8, R(y), 4, 1); }
    else if (p.kind === 'foe') { c.fillStyle = COL.ink; c.fillRect(R(x) - 2, R(y) - 2, 5, 5); c.fillStyle = '#7A4A2C'; c.fillRect(R(x) - 1, R(y) - 1, 3, 3); }
    else if (p.kind === 'wave') { c.fillStyle = '#C8F4FF'; for (var i = 0; i < 9; i++) c.fillRect(R(x) - Math.abs(i - 4), R(y) - 12 + i * 3, 2, 3); c.fillStyle = '#5FD4FF'; for (var j = 0; j < 9; j++) c.fillRect(R(x) - Math.abs(j - 4) - 3, R(y) - 12 + j * 3, 2, 3); } }); }
  function drawParts(c) { S.parts.forEach(function (p) { var a = (S.t - p.t0) / 1000;
    if (p.splash) { var u = a * 1000 / p.life; c.fillStyle = '#C8F4FF'; for (var i = 0; i < 7; i++) { var hx = R(p.x - 9 + i * 3), hh = R(Math.sin(u * Math.PI) * (6 + (i % 3) * 4)); c.fillRect(hx, R(p.y - hh), 2, hh); } c.fillStyle = '#FFFFFF'; c.fillRect(R(p.x - 10), R(p.y), 21, 1); return; }
    c.fillStyle = p.col; c.fillRect(R(p.x + p.vx * a), R(p.y + p.vy * a + 300 * a * a), 1, 1); }); }

  /* ------------------------------------------------------------ text helpers on the display */
  function T(s, x, y, size, col, o) { o = o || {}; V.save(); V.font = size + "px 'Jersey 25', monospace"; V.textAlign = o.align || 'center'; V.textBaseline = 'middle'; V.lineJoin = 'round';
    V.lineWidth = Math.max(4, size / 5); V.strokeStyle = o.stroke || '#140C1C'; V.strokeText(s, x, y); V.fillStyle = col; V.fillText(s, x, y); V.restore(); }
  function rr(x, y, w, h, r) { V.beginPath(); V.moveTo(x + r, y); V.lineTo(x + w - r, y); V.lineTo(x + w, y + r); V.lineTo(x + w, y + h - r); V.lineTo(x + w - r, y + h); V.lineTo(x + r, y + h); V.lineTo(x, y + h - r); V.lineTo(x, y + r); V.closePath(); }
  function bar(x, y, w, h, u, col, back) { V.fillStyle = '#140C1C'; V.fillRect(x - 2, y - 2, w + 4, h + 4); V.fillStyle = back || '#3A1622'; V.fillRect(x, y, w, h); V.fillStyle = col; V.fillRect(x, y, Math.max(0, Math.round(w * Math.max(0, Math.min(1, u)))), h); V.fillStyle = 'rgba(255,255,255,0.25)'; V.fillRect(x, y, Math.max(0, Math.round(w * Math.max(0, Math.min(1, u)))), Math.max(1, h / 3 | 0)); }

  /* world-anchored: HP bars, FINISH, damage numbers, coins in flight, big words */
  function hudWorld(C) { var k = S.clip;
    if (!k || !k.reward) {
      if (!k) { var hp = toD(HX, GY - 62, C); bar(hp.x - 34, hp.y - 4, 68, 8, S.hero.hp / S.hero.max, S.hero.hp / S.hero.max > 0.35 ? '#5AE05A' : '#FF5A4A'); }
      S.foes.forEach(function (f) { if (f.dead || (k && k.target === f) || f.state === 'enter' && S.t - f.s0 < 300) return; var q = toD(f.x - 4, f.y - 60, C), u = f.hp / f.max, low = u <= KN.finishAt, fl = low && (Math.floor(S.t / 160) & 1);
        bar(q.x - 28, q.y - 3, 56, 7, u, fl ? '#FFFFFF' : (f.kind === 'elite' ? '#B070FF' : '#E8402C'));
        if (low) T('FINISH', q.x, q.y - 22, 26, fl ? '#FFD23C' : '#FF8A2C'); });
    }
    S.texts.forEach(function (q) { var a = S.t - q.t0, u = a / q.life, p = toD(q.x, q.y - Math.min(a, 300) / 30, C), sc = a < 90 ? 1 + 0.4 * Math.sin(a / 90 * Math.PI) : 1; V.globalAlpha = u > 0.8 ? (1 - u) / 0.2 : 1; T(q.s, p.x, p.y, Math.round(q.size * sc), q.col); V.globalAlpha = 1; });
    var cc = coinTarget(); S.dcoins.forEach(function (c) { var a = S.t - c.t0; if (a < 0) return; var x, y;
      if (a < 450) { var s = a / 1000, wy = c.wy + c.vy * s + 400 * s * s; if (wy > GY - 2) wy = GY - 2; var p = toD(c.wx + c.vx * s, wy, C); x = p.x; y = p.y; c.lx = x; c.ly = y; }
      else { var u = Math.min(1, (a - 450) / 600), e = u * u; x = c.lx + (cc.x - c.lx) * e; y = c.ly + (cc.y - c.ly) * e - Math.sin(u * Math.PI) * 60; }
      coin(x, y, c.v > 1 ? 13 : 10, a); });
    S.words.forEach(function (w) { var a = S.t - w.t0; if (a < 0) return; var sc = a < 140 ? 0.6 + 0.4 * Math.sin(a / 140 * Math.PI / 2) * 1.15 : 1; V.globalAlpha = a > w.life - 200 ? (w.life - a) / 200 : 1; T(w.s, DW / 2, DH * 0.2, Math.round(84 * w.big * sc), w.col); V.globalAlpha = 1; });
    if (S.newCard) newCardFly(C); }
  function coin(x, y, r, a) { var wq = Math.abs(Math.cos(a / 90)) * r; V.fillStyle = '#140C1C'; V.fillRect(x - wq - 2, y - r - 2, wq * 2 + 4, r * 2 + 4); V.fillStyle = '#C98A1C'; V.fillRect(x - wq, y - r, wq * 2, r * 2); V.fillStyle = '#FFD23C'; V.fillRect(x - wq, y - r, Math.max(1, wq * 2 - 3), r * 2 - 3); V.fillStyle = '#FFF4D8'; V.fillRect(x - wq + 2, y - r + 2, Math.max(1, wq * 0.4), 3); }
  function coinTarget() { return { x: DW - 196, y: 42 }; }
  function newCardFly(C) { var n = S.newCard, a = S.t - n.t0, sk = SK[n.sk], cr = cardRect(n.slot), hp = toD(HX, GY - 40, C), u = Math.min(1, a / 1100), e = 1 - Math.pow(1 - u, 3);
    var x = hp.x + (cr.x + cr.w / 2 - hp.x) * e, y = hp.y + (cr.y + cr.h / 2 - hp.y) * e - Math.sin(u * Math.PI) * 120, s = 1.6 - 0.6 * e;
    V.save(); V.translate(x, y); V.scale(s, s); for (var r = 0; r < 12; r++) { var an = r / 12 * Math.PI * 2 + a / 300; V.fillStyle = 'rgba(255,46,99,0.35)'; V.beginPath(); V.moveTo(0, 0); V.lineTo(Math.cos(an) * 140, Math.sin(an) * 140); V.lineTo(Math.cos(an + 0.18) * 140, Math.sin(an + 0.18) * 140); V.fill(); }
    V.fillStyle = '#FF2E63'; V.fillRect(-cr.w / 2 - 5, -cr.h / 2 - 5, cr.w + 10, cr.h + 10); drawStill(sk.still, -cr.w / 2 + 4, -cr.h / 2 + 4, cr.w - 8, cr.h - 30); T(sk.w, 0, cr.h / 2 - 14, 28, '#FFFFFF'); V.restore();
    if (a < 1100) T('NEW', x, y - 110, 52, '#FF2E63', { stroke: '#FFFFFF' }); }

  /* ------------------------------------------------------------ HUD: plate, coins, AUTO / 2x / SIZE, four cards, the big HP bar */
  var BTN = {};
  function cardRect(i) { var w = 158, h = 124, gap = 14, tw = 4 * w + 3 * gap, x0 = DW / 2 - tw / 2; return { x: x0 + i * (w + gap), y: DH - h - 10, w: w, h: h }; }
  function drawStill(i, x, y, w, h) { if (!stills.complete || !stills.naturalWidth) { V.fillStyle = '#26306A'; V.fillRect(x, y, w, h); return; } var sx = (i % 12) * 192, sy = Math.floor(i / 12) * 108; V.imageSmoothingEnabled = true; V.drawImage(stills, sx + 16, sy + 4, 160, 100, x, y, w, h); }
  function hud(C) {
    // plate
    var pw = 500, px = DW / 2 - pw / 2, py = 10; BTN.plate = { x: px, y: py, w: pw, h: 62 };
    var wig = S.t - (S.plateTap || -1e9) < 300 ? Math.sin((S.t - S.plateTap) / 30) * 4 : 0;
    V.save(); V.translate(wig, 0); rr(px, py, pw, 62, 8); V.fillStyle = '#140C1C'; V.fill(); rr(px + 3, py + 3, pw - 6, 56, 6); V.fillStyle = '#1E2448'; V.fill(); V.strokeStyle = '#C98A1C'; V.lineWidth = 3; V.stroke();
    var bossNow = !!S.boss, bin = 5 - S.waveInSea;
    T('SEA ' + S.sea, px + 70, py + 32, 36, '#FFFFFF'); T('WAVE ' + S.waveInSea, px + 200, py + 32, 36, '#FFFFFF');
    if (S.phase !== 'fight') T('BOSS DOWN', px + 360, py + 32, 36, '#9CFF7A'); else if (bossNow) T('BOSS!', px + 360, py + 32, 40, (Math.floor(S.t / 200) & 1) ? '#FF5A4A' : '#FFD0C0'); else T('BOSS IN ' + Math.max(1, bin), px + 350, py + 32, 36, bin <= 1 ? '#FF7A5A' : '#FFD23C');
    var B = M2.get('beacon'); if (B && B._pt) { V.imageSmoothingEnabled = false; V.fillStyle = '#140C1C'; V.fillRect(px + pw - 62, py + 8, 48, 48); V.drawImage(B._pt, px + pw - 60, py + 10, 44, 44); }
    V.restore();
    if (S.boss) { var b = S.boss, bw = 560, bx = DW / 2 - bw / 2, by = py + 72; bar(bx, by, bw, 22, b.hp / b.max, '#E8402C', '#3A0A14'); T('OLD BEACON', DW / 2, by + 11, 26, '#FFE8D0'); }
    // AUTO / 2x / SIZE (left of the plate)
    var bx2 = px - 12, by2 = py + 6;
    BTN.speed = { x: bx2 - 76, y: by2, w: 76, h: 50 }; BTN.auto = { x: bx2 - 76 - 10 - 132, y: by2, w: 132, h: 50 }; BTN.size = { x: 14, y: by2, w: 96, h: 50 };
    button(BTN.auto, S.auto ? 'AUTO' : 'MANUAL', S.auto ? '#2E9A4A' : '#D87A1C'); button(BTN.speed, S.speed + 'x', '#2A5AA0'); button(BTN.size, 'SIZE ' + (S.size + 1), '#4A3A70');
    // coins
    var cx = DW - 230, cy = 14; BTN.coins = { x: cx, y: cy, w: 216, h: 56 }; rr(cx, cy, 216, 56, 8); V.fillStyle = '#140C1C'; V.fill(); rr(cx + 3, cy + 3, 210, 50, 6); V.fillStyle = '#1E2448'; V.fill(); V.strokeStyle = '#C98A1C'; V.lineWidth = 3; V.stroke();
    var bump = S.t - S.coinBump < 160 ? 1.25 : 1; coin(cx + 34, cy + 28, 16 * bump, 0); T(fmt(S.coins), cx + 120, cy + 29, Math.round(40 * bump), '#FFD23C');
    // the captain's big HP bar over the cards
    var c0 = cardRect(0), hx0 = Math.max(16, c0.x - 300), hw = c0.x - 24 - hx0, hy = c0.y + c0.h / 2 - 4; T('HP', hx0 + 24, hy - 26, 34, '#9CFF7A'); bar(hx0, hy, hw, 24, S.hero.hp / S.hero.max, S.hero.hp / S.hero.max > 0.35 ? '#5AE05A' : '#FF5A4A', '#1A2A1A'); T(Math.max(0, Math.round(S.hero.hp)) + '', hx0 + hw / 2, hy + 12, 26, '#FFFFFF');
    // cards
    var anyHand = false;
    S.cards.forEach(function (cd, i) { var r = cardRect(i), sk = SK[cd.sk], full = cd.fill >= 1, pr = S.t - cd.press < 140 ? 4 : 0, sh = S.t - cd.shake < 260 ? Math.sin((S.t - cd.shake) / 25) * 5 : 0, queued = S.queue.indexOf(i) >= 0;
      V.save(); V.translate(r.x + sh, r.y + pr);
      if (full) { var gl = 0.5 + 0.5 * Math.sin(S.t / 140); V.fillStyle = 'rgba(255,210,60,' + (0.35 + 0.35 * gl) + ')'; V.fillRect(-7, -7, r.w + 14, r.h + 14); }
      V.fillStyle = '#140C1C'; V.fillRect(-3, -3, r.w + 6, r.h + 6); V.fillStyle = full ? '#FFD23C' : '#8A6A3A'; V.fillRect(0, 0, r.w, r.h); V.fillStyle = '#1A2050'; V.fillRect(4, 4, r.w - 8, r.h - 8);
      drawStill(sk.still, 6, 6, r.w - 12, r.h - 40);
      if (!full) { var vh = Math.round((r.h - 40) * (1 - cd.fill)); V.fillStyle = 'rgba(10,14,40,0.55)'; V.fillRect(6, 6, r.w - 12, vh); V.fillStyle = '#5FD4FF'; V.fillRect(6, 6 + vh - 2, r.w - 12, 3); }
      V.fillStyle = RCOL[sk.rar]; V.fillRect(6, r.h - 34, r.w - 12, 4);
      T(sk.w, r.w / 2, r.h - 16, 30, full ? '#FFF4D8' : '#C8D0E8');
      bar(6, r.h - 6 - 2, r.w - 12, 4, cd.fill, full ? '#FFD23C' : '#5FD4FF', '#0A0E28');
      if (S.t - cd.newT < 1800) { V.fillStyle = 'rgba(255,46,99,' + (0.6 * (1 - (S.t - cd.newT) / 1800)) + ')'; V.fillRect(0, 0, r.w, r.h); T('NEW', r.w / 2, 22, 34, '#FFFFFF', { stroke: '#FF2E63' }); }
      var wantTap = full && (!S.auto || S.t - cd.fullAt < KN.autoWait) && S.phase === 'fight' && !(S.boss && S.boss.phase !== 'idle');
      if (wantTap || queued) { T(queued ? 'GO' : 'TAP', r.w / 2, (r.h - 40) / 2 + 6, 54, '#FFFFFF', { stroke: '#C0301C' }); if (!anyHand && (S.cardsFired < 2 || !S.auto)) { anyHand = true; hand(r.w / 2 + 34, r.h - 46 + Math.sin(S.t / 120) * 8); } }
      V.restore(); }); }
  function hand(x, y) { V.save(); V.translate(x, y); V.fillStyle = '#140C1C'; V.fillRect(-3, -3, 30, 40); V.fillStyle = '#FFE0C0'; V.fillRect(0, 10, 24, 24); V.fillRect(6, -2, 8, 14); V.fillStyle = '#E0B090'; V.fillRect(0, 26, 24, 8); V.restore(); }
  function button(b, s, col) { var on = S.t - (b.t || -1e9) < 140 ? 3 : 0; rr(b.x, b.y + on, b.w, b.h, 6); V.fillStyle = '#140C1C'; V.fill(); rr(b.x + 3, b.y + 3 + on, b.w - 6, b.h - 6, 4); V.fillStyle = col; V.fill(); T(s, b.x + b.w / 2, b.y + b.h / 2 + on, 30, '#FFFFFF'); }
  function fmt(n) { return String(Math.floor(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

  /* ------------------------------------------------------------ input: every tap answers (rule 31) */
  function inR(p, r) { return r && p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h; }
  function tapAt(x, y) { var p = { x: x, y: y }, C = cam(); S.taps++; var res = 'world';
    for (var i = 0; i < 4; i++) { var r = cardRect(i); if (inR(p, { x: r.x - 6, y: r.y - 6, w: r.w + 12, h: r.h + 12 })) { tapCard(i); res = 'card' + i; S.lastTap = [x, y, res]; return res; } }
    if (inR(p, BTN.auto)) { setAuto(!S.auto); BTN.auto.t = S.t; res = 'auto'; }
    else if (inR(p, BTN.speed)) { S.speed = S.speed === 1 ? 2 : 1; BTN.speed.t = S.t; res = 'speed'; }
    else if (inR(p, BTN.size)) { S.size = (S.size + 1) % 3; BTN.size.t = S.t; res = 'size'; }
    else if (inR(p, BTN.coins)) { S.coinBump = S.t; res = 'coins'; }
    else if (inR(p, BTN.plate)) { S.plateTap = S.t; res = 'plate'; }
    else { var wx = x / C.k + C.left, wy = y / C.k + C.top, best = null, bd = 30; liveFoes().forEach(function (f) { var d = Math.abs(f.x - wx) + Math.abs(f.y - 28 - wy) * 0.6; if (d < bd) { bd = d; best = f; } });
      if (best && !S.clip) { damageFoe(best, Math.round(KN.crewDmg * 0.6 * pmult()), { size: 30, col: '#FFFFFF' }); res = 'foe'; }
      else if (S.boss && Math.abs(wx - bossLamp().x) < 50 && !S.clip) { bossDamage(Math.round(KN.crewDmg * 0.6 * pmult()), wx, wy); res = 'boss'; }
      else { S.parts.push({ x: wx, y: wy, vx: 0, vy: 0, t0: S.t, life: 200, col: '#FFFFFF' }); sparks(wx, wy, 6, ['#FFFFFF', '#FFD23C']); res = 'spark'; } }
    S.lastTap = [x, y, res]; return res; }
  function tapCard(i) { var cd = S.cards[i]; if (cd.fill >= 1) { if (canFire(i) && S.phase === 'fight') fire(i, 'tap'); else if (S.queue.indexOf(i) < 0) { S.queue.push(i); cd.press = S.t; } } else { cd.shake = S.t; } }
  function setAuto(v) { S.auto = !!v; }
  function pointer(e) { var r = view.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * DW, y = (e.clientY - r.top) / r.height * DH; tapAt(x, y); }
  view.addEventListener('pointerdown', pointer);
  window.addEventListener('keydown', function (e) { if (e.key === '1' || e.key === '2' || e.key === '3') S.size = +e.key - 1; if (e.key === 'a') setAuto(!S.auto); });
  function fit() { var w = window.innerWidth, h = window.innerHeight; DW = Math.round(720 * w / h); DH = 720; view.width = DW; view.height = DH; view.style.width = w + 'px'; view.style.height = h + 'px'; }
  window.addEventListener('resize', fit);

  /* ------------------------------------------------------------ boot */
  function warm(done) { var jobs = [], ids = [];
    Object.keys(ROSTER).forEach(function (k) { ROSTER[k].forEach(function (id) { ids.push(id); }); }); ids.push('m1_brawler');
    ids.forEach(function (id) { var h = foeH(id); ['idle', 'walkin', 'windup', 'attack', 'hit', 'hurt_air'].forEach(function (an) { for (var i = 0; i < lenOf(h, an); i++) jobs.push([h, an, i, true]); }); });
    KN.crewIds.forEach(function (id) { var h = CH[id]; ['idle', 'attack', 'cast', 'victory'].forEach(function (an) { for (var i = 0; i < lenOf(h, an); i++) jobs.push([h, an, i, false, '#FFB03C']); }); });
    var i = 0; (function step() { var t0 = performance.now(); while (i < jobs.length && performance.now() - t0 < 40) { var j = jobs[i++]; E.spr(j[0], j[1], j[2], j[3], j[4] || (j[3] ? '' : E.TRAIL), '', false); } if (i < jobs.length) setTimeout(step, 0); else done(); })(); }
  fit(); S = fresh(); try { V.drawImage(bgOf('deck', false), -(KN.viewCx - 340 - WX0) * 2, -(GY - 238 - WY0) * 2, WW * 2, WH * 2); } catch (e) { }
  P.ready(function () { try { M1CAST.install(); } catch (e) { errs.push('m1 ' + e.message); }
    M2.boot(function () { E.boot(function () { window.CORE2.engineMs = Math.round(performance.now()); }); HERO = E.hero; (function () { KN.crewIds.forEach(function (id) { CH[id] = P.crewmate(id); });
      ['s1/keelS', 's1/keelF', 's2/smokefan_s', 's2/smokefan_f', 's1/moonwellS', 's1/moonwellF', 's2/skyfire_s', 's2/skyfire_f', 's1/lanternS', 's1/lanternF', 's2/kegkick_s', 's2/kegkick_f', 'm6/sky_tear'].forEach(function (k) { try { getClip(k); } catch (e) { errs.push('clip ' + k + ' ' + e.message); } });
      })(); S = fresh(); LOG = []; opening(); ready = true; window.CORE2.ready = true; window.CORE2.readyMs = Math.round(performance.now()); requestAnimationFrame(frame);
      (document.fonts ? document.fonts.load("40px 'Jersey 25'") : Promise.resolve()).then(function () { warm(function () { window.CORE2.warmMs = Math.round(performance.now()); }); }); }); });

  /* ------------------------------------------------------------ robots */
  window.CORE2 = { ready: false,
    state: function () { return { t: +(S.t / 1000).toFixed(2), sea: S.sea, wave: S.wave, waveInSea: S.waveInSea, phase: S.phase, coins: S.coins, hp: Math.round(S.hero.hp), auto: S.auto, speed: S.speed, size: S.size + 1, sizesUsed: Object.keys(S.sizesUsed).map(function (k) { return +k + 1; }),
      foes: liveFoes().map(function (f) { return { id: f.id, hp: f.hp, max: f.max, x: f.x, slot: f.slot, state: f.state }; }), boss: S.boss ? { hp: S.boss.hp, max: S.boss.max, phase: S.boss.phase } : null,
      cards: S.cards.map(function (c) { return { sk: c.sk, fill: +c.fill.toFixed(2) }; }), clip: S.clip ? { key: S.clip.key, t: Math.round(S.clip.t), dur: Math.round(S.clip.dur), fin: S.clip.fin } : null,
      kills: S.kills, cardsFired: S.cardsFired, cardsBySlot: S.cardsBySlot.slice(), finishers: S.finishers, bossesDead: S.bossN, taps: S.taps, lastTap: S.lastTap, errors: errs.slice(), peopleErrors: P.errors.slice(), m2Errors: (M2.errors || []).slice(),
      fps: fpsW.length ? Math.round(1000 / (fpsW.reduce(function (a, b) { return a + b; }, 0) / fpsW.length)) : 0, cam: cam() }; },
    tap: function (i) { if (i === undefined) return null; tapCard(i); return S.cards[i].fill; }, tapAt: function (x, y) { return tapAt(x, y); },
    auto: function (v) { setAuto(v); return S.auto; }, speed: function (n) { S.speed = n || 1; return S.speed; }, size: function (n) { S.size = Math.max(0, Math.min(2, (n || 1) - 1)); return S.size + 1; },
    log: function () { return LOG.slice(); }, pause: function (v) { paused = v !== false; }, advance: function (ms) { var st = ms; while (st > 0) { var d = Math.min(25, st); tick(d); st -= d; } render(); },
    fire: function (i, force, sk) { if (sk) S.cards[i].sk = sk; if (!canFire()) return false; fire(i, 'robot', force); return true; },
    kn: KN, rect: function (n) { if (n === 'cards') return [0, 1, 2, 3].map(cardRect); return BTN[n]; }, dims: function () { return { DW: DW, DH: DH }; } };
})();
