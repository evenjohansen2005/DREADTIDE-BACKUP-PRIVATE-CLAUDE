/* CHEST2 (brief 246, 2026-12-17): OUR chest reveal (lab/reveal4v2, the Fable reveal v2) inside the real fight page. Loaded ONLY with ?chest=2 (index.html), before slice.js.
   THE FLOW
   1. THE KILL AND THE BREATH: the fight's own boss death and victory play; this file only lets the stage plate announce (BOSS DEFEATED -> SEA n CLEARED). 2.3 s.
   2. REWARD: the reveal's world takes the canvas 1:1 (the fight's own living backdrop, the same captain and crew on the same spots, the HUD stays on top):
      the chest (rolled honestly by model.js with the run's real stage) arrives on the deck, the plate says REWARD! and then its name, the FIGHT tab becomes CLAIM
      (a tap on CLAIM or on the chest; it opens by itself after 5 s).
   3. THE REVEAL: on CLAIM the HUD leaves and reveal4v2's climb plays (LUCK from the stage bonus, the rarity steps, the set pieces, THE TEMPER, the end card).
   4. THE RETURN: EQUIP NOW / KEEP -> the world eases back to the fight's own picture, the HUD comes back (the WEAPON card first), the end card shrinks INTO the WEAPON slot,
      the WEAPON card shows NEW and the captain holds the reward weapon (slice.js setWeapon), then the fight goes on (api.resume: the sail to the next sea).
   Hooks slice.js calls (each in try): init(api), boss({delay, x, kind}) -> {x, coinAt}, busy(), frame(V, realMs).
   TEST HOOKS: ?c2type=0..5 &c2rarity=0..6 &c2grade=0..6 &c2stage=N &c2var=none|shiny|gilded|abyssal &c2seed=N &c2auto=ms ; window.CHEST2.force({type, rarity, grade, stage, variantKind, seed}). */
(function () {
  'use strict';
  if (!/[?&]chest=2(&|$)/.test(location.search)) return;
  var RV = window.REVEAL, ST = window.STAGE4, M = window.MODEL4, U = window.UI4, F = window.FX4, C4 = window.CHEST4;
  if (!RV || !ST || !M || !U || !F || !C4) { try { console.error('chest2: the reveal files are missing'); } catch (e) { /* no console */ } return; }
  var Q = new URLSearchParams(location.search), R = Math.round, D2R = Math.PI / 180;
  function qn(k) { return Q.has(k) && Q.get(k) !== '' && isFinite(+Q.get(k)) ? +Q.get(k) : undefined; }
  var KB = { breath: 2200, coinAt: 350, defeated: 500, cleared: 1450, auto: qn('c2auto') === undefined ? 5000 : qn('c2auto'), powBase: 48, powK: 0.5, firstMs: 650, firstSlow: 0.2,
    /* brief 312-A (DECISIONS 'ECONOMY CALLS' 7): the same weapon again = +1 STAR (max 5), each star +starPow of its base POWER; any other WEAKER weapon = SCRAP (scrap[rarity]),
       temper SCRAP = a sure grade B (the armory's temper). KNOBS, mine: nothing in DECISIONS gives the numbers. */
    starPow: 0.10, maxStars: 5, scrap: [1, 2, 3, 5, 8, 13, 21], temper: 10 };
  /* brief 266: a reward weapon's POWER is the captain's damage: his own blows x (POWER / 48) ^ 0.5 (48 = a COMMON at grade F; the starting cutlass is x1). One knob (powK), tuned by the lead. */
  function mulOf(pw) { return Math.max(1, Math.pow(Math.max(1, pw) / KB.powBase, KB.powK)); }
  var firstHit = null;
  var FORCE = { type: qn('c2type'), rarity: qn('c2rarity'), grade: qn('c2grade'), stage: qn('c2stage'), variantKind: Q.get('c2var') || undefined, seed: qn('c2seed') };
  var api = null, ready = false, active = false, pend = null, cur = null, phase = 'idle', ERR = [], LOG = [], held = null, kept = [], TIMES = [], el = {}, hud = null, view = null, nRolls = 0;
  function lg(k, v) { LOG.push([k, v]); if (LOG.length > 400) LOG.shift(); try { if (api) api.log(k, v); } catch (e) { /* the log is optional */ } }
  function err(e) { ERR.push(String(e && e.stack || e)); try { console.error('chest2:', e); } catch (e2) { /* no console */ } }

  /* ------------------------------------------------ the fight's living backdrop as the reveal's four layers (this frame) */
  var FB = F.canvas(1280, 720), FBX = FB.getContext('2d'), LIVE = null;
  function mkLive() { var BD = api.layers(); function c() { var x = F.canvas(640, 360); x.getContext('2d').imageSmoothingEnabled = false; return x; }
    LIVE = { all: c(), ship: c(), us: c(), deck: c(), bob: 0, mask: { ship: BD.ship, us: BD.us, deck: BD.deck } }; }
  function cutLayer(c, mask, dy) { var g = c.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, 640, 360); g.drawImage(mask, 0, dy); g.globalCompositeOperation = 'source-in'; g.drawImage(LIVE.all, 0, 0); g.globalCompositeOperation = 'source-over'; }
  function liveUpdate() { if (!LIVE) mkLive(); FBX.setTransform(1, 0, 0, 1, 0, 0); FBX.imageSmoothingEnabled = false; var bob = api.backdrop(FBX) / 2, g = LIVE.all.getContext('2d');
    g.drawImage(FB, 0, 0, 1280, 720, 0, 0, 640, 360); LIVE.bob = bob; cutLayer(LIVE.ship, LIVE.mask.ship, bob); cutLayer(LIVE.us, LIVE.mask.us, 0); cutLayer(LIVE.deck, LIVE.mask.deck, 0); }
  ST.live = function () { return LIVE; };

  /* ------------------------------------------------ the honest roll (model.js = tools/luck-scale.py's tables); the stage bonus is the run's real best wave */
  function roll(kind) { var stage = FORCE.stage !== undefined ? FORCE.stage : Math.max(0, api.best() | 0), seed = FORCE.seed !== undefined ? FORCE.seed + nRolls : ((Date.now() % 2000000000) ^ (Math.random() * 0x7fffffff)) >>> 0; nRolls++;
    var o = { stage: stage, seed: seed, event: 'none' }; if (FORCE.type !== undefined) o.type = FORCE.type; if (FORCE.rarity !== undefined) o.rarity = FORCE.rarity; if (FORCE.grade !== undefined) o.grade = FORCE.grade; if (FORCE.variantKind !== undefined) o.variantKind = FORCE.variantKind;
    /* brief 281 P3: DAILY's LUCK days (DATA-CONTRACT PLAYER.luckBoost {x, chests}): the next N chests climb with x times the luck. model.js's luck is 1 + stage/100, so the
       boost goes in as the stage that gives (1 + stage/100) * x; one chest is counted down per roll. Only in the game shell. */
    try { var LB = window.SHELL && SHELL.el && window.PLAYER && PLAYER.luckBoost; if (LB && LB.chests > 0 && LB.x > 1 && FORCE.stage === undefined) { o.stage = Math.round(((1 + stage / 100) * LB.x - 1) * 100); LB.chests--; PLAYER.changed('luckBoost'); } } catch (e) { err(e); }
    /* PACE-292 section C: the first-session script, from a NEW GAME only (PLAYER.hook exists only there). Every chest of this fight is a BOSS chest today, so the first one is
       the DEEP-SEA; the DIAMOND 'first chest' branch waits for a chest that is not a boss's. scripted = the type was not rolled, so the card's 1 in N starts at 1. */
    try { var HK = window.SHELL && SHELL.el && window.PLAYER && PLAYER.hook; if (HK && FORCE.type === undefined) { var bossChest = kind !== 'kill';
        if (bossChest && !HK.boss) { o.type = 4; o.scripted = true; } else if (!bossChest && !HK.chest) { o.type = 2; o.scripted = true; }
        if (bossChest) { HK.boss = (HK.boss || 0) + 1; if (HK.bossMs === undefined) HK.bossMs = Math.round(api.g()); } else { HK.chest = (HK.chest || 0) + 1; if (HK.chestMs === undefined) HK.chestMs = Math.round(api.g()); } PLAYER.changed('hook'); } } catch (e) { err(e); }
    var p = M.plan(o); p.seed = seed; return p; }

  /* ------------------------------------------------ the reward weapon in the captain's hand (the same sprite the reveal showed, turned about its grip; wpn.js's rules) */
  function adiff(a, b) { return ((a - b + 540) % 360) - 180; }
  function swingAng(sw, rig, aim) { var E = window.DJ, t = sw.t, D = sw.D, C = D + sw.hitAt, Ee = D + sw.SL, W0 = 300, aimU = W0 + ((aim - W0 + 360) % 360);
    if (t < D) return rig + adiff(W0, rig) * E.eo(t / D);
    if (t < C) { var u = (t - D) / (C - D); return W0 + (aimU - W0) * u * u * (3 - 2 * u); }
    if (t < Ee) return aimU + 40 * E.ei((t - C) / (Ee - C));
    var u2 = Math.min(1, (t - Ee) / sw.ret); return aimU + 40 + adiff(rig, aimU + 40) * E.eo(u2); }
  var ADAPT = {};
  function adapter(plan) { var id = plan.weapon, d = ST.wdef(id), M4 = window.M4, E = window.DJ; if (!d || !M4) return null; if (ADAPT[id]) { ADAPT[id].power = plan.power; ADAPT[id].grade = plan.grade; return ADAPT[id]; }
    var rc = M.RAR[plan.rarity], words = plan.name.replace(/^THE\s+/, '').split(/\s+/);
    var WP = { id: 'c2_' + id, c2: id, name: plan.name, word: words[words.length - 1], rarity: id, col: rc.c, clipS: 's1/keelS', clipF: undefined, fx: 142, pic: '', img: null, ready: true, power: plan.power, grade: plan.grade, stat: { n: 0, miss: 0 } }, hist = [];
    WP.held = function (V, o) { var gr = M4.grip(o.anim, o.tick, !!o.flip); if (!gr) { WP.stat.miss++; return null; }
      var a = o.sx || 1, b = o.sy || 1, K = o.K, hx, hy, ang = o.flip ? (360 - gr.ang) % 360 : gr.ang;
      if (o.rot) { var lx = gr.dx * a, ly = (gr.dy + 28) * b, c = Math.cos(o.rot), s = Math.sin(o.rot); hx = o.X0 + K * (lx * c - ly * s); hy = o.Y0 + K * (-28 + lx * s + ly * c); ang += o.rot / D2R; }
      else { hx = o.X0 + K * a * gr.dx; hy = o.Y0 + K * b * gr.dy; }
      var back = (o.flip ? -gr.dx : gr.dx) < -1; if ((o.layer === 'back') !== back) return null;
      var X = R(hx), Y = R(hy), aimAng = null;
      if (o.swing && !o.flip) { aimAng = o.aim ? (Math.atan2(o.aim.x - hx, -(o.aim.y - hy)) / D2R + 360) % 360 : 95; ang = swingAng(o.swing, ang, aimAng); }
      ang = ((ang % 360) + 360) % 360; WP.stat.n++;
      if (o.alpha !== undefined) V.globalAlpha = o.alpha;
      /* the smear (m4's rule): two flat copies between where it was ~34 ms ago and now, only when it turned more than 25 degrees */
      var old = null, i; for (i = hist.length - 1; i >= 0; i--) if (o.g - hist[i].g >= 30) { old = hist[i]; break; }
      if (old && !o.white && Math.abs(old.x - X) + Math.abs(old.y - Y) < 30 * K) { var da = adiff(ang, old.ang); if (Math.abs(da) > 25) [0.66, 0.33].forEach(function (p) { var sw = ST.wr(d, ST.q64(ang - da * p), rc.hi); V.setTransform(K, 0, 0, K, R(X + (old.x - X) * p * 0.5), R(Y + (old.y - Y) * p * 0.5)); V.globalAlpha = 0.7; V.drawImage(sw.c, -sw.ox, -sw.oy); V.globalAlpha = 1; }); }
      if (!hist.length || hist[hist.length - 1].g !== o.g) hist.push({ g: o.g, x: X, y: Y, ang: ang }); if (hist.length > 12) hist.shift();
      var r = ST.wr(d, ST.q64(ang), o.white ? '#FFFFFF' : undefined);
      V.imageSmoothingEnabled = false; V.setTransform(K, 0, 0, K, X, Y); V.drawImage(r.c, -r.ox, -r.oy); V.setTransform(1, 0, 0, 1, 0, 0); V.globalAlpha = 1;
      return { hx: hx, hy: hy, X: X, Y: Y, ang: ang, err: Math.hypot(X - hx, Y - hy) / K, aim: aimAng, contact: null, tipX: X + Math.sin(ang * D2R) * d.L * K, back: back }; };
    /* the card picture (brief 266: painted like the KEEL card, in code): the captain close up mid-swing on the rarity's own bright field with speed streaks, the weapon big in his hand, a slash crescent and an impact star */
    var cv = F.canvas(140, 72), g = cv.getContext('2d'), i2, f = rc.f; g.imageSmoothingEnabled = false;
    g.fillStyle = f[2]; g.fillRect(0, 0, 140, 72); g.fillStyle = f[1]; g.fillRect(0, 0, 140, 12); g.fillRect(0, 60, 140, 12); g.fillStyle = rc.c; g.fillRect(0, 22, 140, 26);
    for (i2 = 0; i2 < 16; i2++) { var sy0 = (i2 * 23) % 70, sx0 = (i2 * 53) % 150 - 20, sl = 16 + (i2 * 13) % 34; g.fillStyle = i2 % 3 === 0 ? rc.hi : i2 % 3 === 1 ? f[3] : f[1]; g.fillRect(sx0, sy0, sl, i2 % 4 === 0 ? 2 : 1); }
    (function () { var cx = 96, cy = 38, a, r, k2; for (k2 = 0; k2 < 3; k2++) for (a = -78; a <= 66; a += 2) { var ar = a * D2R, th = Math.max(1, R((4 - k2 * 1.3) * (1 - Math.abs(a + 6) / 80))); r = 30 - k2 * 3; g.fillStyle = k2 === 0 ? f[3] : k2 === 1 ? rc.hi : '#FFFFFF'; g.fillRect(R(cx + Math.cos(ar) * r), R(cy + Math.sin(ar) * r * 1.02), th + 1, th + 1); } })();
    try { var hs = E.spr(E.hero, 'attack', 6, false, '#010101', '', 1), gr0 = M4.grip('attack', 6, false) || { dx: 14, dy: -22 }, SX = 74, SY = 84; g.drawImage(hs, SX, SY, 70, 36, -8, 0, 140, 72);
      var pc = ST.wr(d, ST.q64(58)), gx0 = (100 + gr0.dx - SX) * 2 - 8, gy0 = (130 + gr0.dy - SY) * 2; g.drawImage(pc.c, 0, 0, pc.c.width, pc.c.height, R(gx0 - pc.ox * 2), R(gy0 - pc.oy * 2), pc.c.width * 2, pc.c.height * 2); } catch (e5) { var pr = ST.wr(d, ST.q64(73)); g.drawImage(pr.c, R(70 - pr.ox), R(50 - pr.oy)); }
    (function () { var x = 122, y = 30, k3; g.fillStyle = '#FFFFFF'; for (k3 = 0; k3 < 9; k3++) { g.fillRect(x - k3, y - (k3 < 3 ? 1 : 0), 1, k3 < 3 ? 3 : 1); g.fillRect(x + k3, y - (k3 < 3 ? 1 : 0), 1, k3 < 3 ? 3 : 1); g.fillRect(x - (k3 < 3 ? 1 : 0), y - k3, k3 < 3 ? 3 : 1, 1); g.fillRect(x - (k3 < 3 ? 1 : 0), y + k3, k3 < 3 ? 3 : 1, 1); } g.fillStyle = rc.hi; g.fillRect(x - 2, y - 2, 5, 5); g.fillStyle = '#FFFFFF'; g.fillRect(x - 1, y - 1, 3, 3); })();
    WP.picCanvas = cv; WP.pic = cv.toDataURL(); WP.img = new Image(); WP.img.src = WP.pic;
    WP.warm = function () { var P = window.PEOPLE, jobs = [], seen = {}; function pose(an, t, fl) { var k = an + '|' + t + '|' + (fl ? 1 : 0); if (seen[k]) return; seen[k] = 1; jobs.push(function () { E.spr(E.hero, an, t, fl, '#010101', '', 1); M4.grip(an, t, fl); }); }
      ['idle', 'attack', 'flurry_a', 'crouch', 'jump', 'downslash', 'stagger', 'hit', 'cast', 'victory', 'dash'].forEach(function (an) { for (var i = an === 'idle' ? -7 : 0; i < Math.max(4, P.len(E.hero, an)); i++) { pose(an, i, false); if (an === 'attack' || an === 'jump' || an === 'idle') pose(an, i, true); } });
      for (var q = 0; q < 64; q++) (function (q) { jobs.push(function () { ST.wr(d, q * 5.625); }); })(q);
      var i = 0; (function step() { var t0 = performance.now(); while (i < jobs.length && performance.now() - t0 < 5) { try { jobs[i++](); } catch (e) { /* a pose the engine does not have */ } } if (i < jobs.length) setTimeout(step, 30); })(); };
    return (ADAPT[id] = WP); }

  /* ------------------------------------------------ the HUD's part (DOM over the canvas): the plate announces, FIGHT becomes CLAIM, the HUD leaves and returns */
  function mk(tag, id, par, txt) { var e = document.createElement(tag); if (id) e.id = id; if (txt !== undefined) e.textContent = txt; if (par) par.appendChild(e); return e; }
  function again(e, cls) { e.classList.remove(cls); void e.offsetWidth; e.classList.add(cls); }
  function buildDom() { hud = document.getElementById('hud'); if (!hud || el.plate) return !!hud;
    el.plate = mk('div', 'c2-plate', hud); el.plate.className = 'h-pl'; el.pt = mk('b', '', el.plate, ''); el.ps = mk('i', '', el.plate, '');
    el.pct = mk('div', 'c2-pct', hud); el.pctB = mk('b', '', el.pct, ''); el.pctI = mk('i', '', el.pct, 'DAMAGE');
    el.claim = mk('div', 'c2-claim', hud); el.claim.setAttribute('data-k', 'c2-claim'); el.cf = mk('div', '', el.claim); el.cf.className = 'c2-cf'; el.ci = F.canvas(40, 38); el.cf.appendChild(el.ci); mk('span', '', el.cf, 'CLAIM'); el.cbar = mk('u', '', el.claim);
    el.claim.addEventListener('click', function (e) { e.stopPropagation(); claim('button'); });
    return true; }
  function tagHud() { Array.prototype.forEach.call(hud.children, function (e) { if (e === el.plate || e.classList.contains('c2-t') || e.classList.contains('c2-b')) return; var r = e.getBoundingClientRect(), h = hud.getBoundingClientRect(), k = h.height / 720 || 1, cy = (r.top - h.top + r.height / 2) / k; if (r.width < 2 && r.height < 2) return; e.classList.add(cy < 330 ? 'c2-t' : 'c2-b'); }); el.plate.classList.add('c2-t'); }
  function plate(txt, sub, col, cls) { if (!el.plate) return; el.pt.textContent = txt; el.ps.textContent = sub || ''; el.plate.style.setProperty('--c2c', col || '#FFE9A8'); el.plate.className = 'h-pl c2-t on' + (cls ? ' ' + cls : '') + (sub ? ' sub' : ''); again(el.plate, 'pop'); hud.classList.add('c2-ann'); }
  function plateOff() { if (el.plate) el.plate.classList.remove('on'); if (hud) hud.classList.remove('c2-ann'); }
  function claimShow(type) { var g = el.ci.getContext('2d'); g.clearRect(0, 0, 40, 38); g.imageSmoothingEnabled = false; var ic = F.canvas(C4.GW, C4.GH); C4.draw(ic.getContext('2d'), M.TYPES[type].id, C4.CX, C4.GY, { rar: -1 }); g.drawImage(ic, C4.CX - 44, C4.GY - 80, 88, 84, 0, 0, 40, 38);
    el.claim.className = 'on'; hud.classList.add('c2-claimon'); }
  function claimOff() { if (el.claim) el.claim.className = ''; if (hud) hud.classList.remove('c2-claimon'); }
  function hudOut() { tagHud(); hud.classList.remove('c2-in'); hud.classList.add('c2-on'); void hud.offsetWidth; hud.classList.add('c2-out'); }
  function hudIn() { if (!hud) return; hud.classList.add('c2-in'); hud.classList.remove('c2-out'); setTimeout(function () { if (hud && !active) hud.classList.remove('c2-in', 'c2-on'); }, 900); }
  function cardGot() { var c = hud && hud.querySelector('[data-k="card0"]'); if (c) again(c, 'c2-got'); }
  function pos(e) { var r = view.getBoundingClientRect(); return [(e.clientX - r.left) * 1280 / r.width, (e.clientY - r.top) * 720 / r.height]; }
  function onClick(e) { if (!active) return; var p = pos(e);
    if (phase === 'arrive' || phase === 'wait') { if (cur && cur.landed && Math.abs(p[0] - 640) < 110 && p[1] > 330 && p[1] < 516) { e.stopPropagation(); claim('chest'); } return; }
    e.stopPropagation(); e.preventDefault(); if (phase === 'card') { var hit = RV.tap(p[0], p[1]); if (hit) lg('c2_choice', hit); } }
  function onMove(e) { if (!active || phase !== 'card') { if (view && view.style.cursor) view.style.cursor = ''; return; } var p = pos(e); view.style.cursor = RV.hover(p[0], p[1]) ? 'pointer' : ''; }
  function claim(how) { if (!active || !cur || !cur.landed || cur.claimed) return false; cur.claimed = how; RV.claim(); lg('c2_claim', how); return true; }

  /* ------------------------------------------------ the reveal's events */
  RV.onError = err;
  RV.on = function (n, d) { if (!cur) return; var P = cur.plan, now = performance.now();
    if (n === 'reward') { plate('REWARD!', '', '#FFE27A', 'big'); cur.T.reward = now; }
    else if (n === 'landed') { cur.landed = true; var TT = M.TYPES[P.type]; plate(TT.n, P.type === 5 ? 'THE RAREST OF SIX' : P.type > 0 ? 'CHEST ' + (P.type + 1) + ' OF SIX' : '', TT.c); claimShow(P.type); cur.T.landed = now; if (cur.claimed) RV.claim(); }
    else if (n === 'wait') { phase = 'wait'; el.claim.style.setProperty('--c2auto', KB.auto + 'ms'); el.claim.classList.add('count'); }
    else if (n === 'claim') { phase = 'reveal'; cur.T.claim = now; if (!cur.claimed) { cur.claimed = 'auto'; lg('c2_claim', 'auto'); } claimOff(); hudOut(); setTimeout(plateOff, 400); var w = adapter(P); if (w) w.warm(); }
    else if (n === 'card') { phase = 'card'; cur.T.card = now; var en = RV._S().ui.end; cur.D = decide(P); en.map = cur.D.map; en.lab = cur.D.lab; en.star = cur.D.star; en.scrap = cur.D.scrap; if (held) { en.mine = { name: 'YOUR ' + held.name.split(' ').pop(), power: held.power };   /* short, so the line fits the card */ en.vs = Math.round((P.power / held.power - 1) * 100); } else en.noVs = true;   // the starting cutlass has no POWER number: nothing honest to compare with
      if (cur.D.star) { en.noVs = true; cur.D.star.name = 'YOUR ' + String(P.name || '').split(' ').pop(); }   // brief 312-A: a duplicate shows its star row there instead; 317-F2: the big number is YOUR weapon's new power
      lg('c2_card', cur.D.mode + ' ' + M.RAR[P.rarity].n + ' ' + M.GRADES[P.grade] + ' x' + F.fmtL(P.luck) + ' 1 in ' + P.oneIn); }
    else if (n === 'return') { phase = 'return'; cur.T.choice = now; cur.choice = d; hudIn(); }
    else if (n === 'done') finish(d); };
  function finish(hit) { var P = cur.plan, D = cur.D || { mode: 'up' }, scrapIt = hit !== 'equip' && !!D.scrap, pw = D.star ? D.star.p1 : P.power; active = false; phase = 'idle'; cur.T.done = performance.now();
    if (hit === 'equip') { var w = adapter(P); if (w) w.power = pw; if (w && api.setWeapon(w)) { var m0 = held ? mulOf(held.power) : 1; firstHit = { pct: Math.round((mulOf(pw) / m0 - 1) * 100), col: M.RAR[P.rarity].c, hi: M.RAR[P.rarity].hi }; held = { id: P.weapon, name: P.name, power: pw, rarity: P.rarity, grade: P.grade }; cardGot(); } }
    else if (!scrapIt) { kept.push({ id: P.weapon, name: P.name, power: P.power, rarity: P.rarity, grade: P.grade }); if (D.star && held && held.id === P.weapon) { held.power = pw; if (ADAPT[P.weapon]) ADAPT[P.weapon].power = pw; } }
    result(P, D, hit, scrapIt);
    var T = cur.T; TIMES.push({ type: M.TYPES[P.type].n, rarity: M.RAR[P.rarity].n, grade: M.GRADES[P.grade], luck: P.luck, oneIn: P.oneIn, stage: P.stage, seed: P.seed, choice: hit, mode: D.mode, claimed: cur.claimed, killToTake: R(T.take - T.kill), killToClaim: R(T.claim - T.kill), killToCard: R(T.card - T.kill), claimToCard: R(T.card - T.claim), cardToChoice: R(T.choice - T.card) });
    lg('c2_done', hit); cur = null; if (view) view.style.cursor = ''; api.resume(); }
  /* ------------------------------------------------ brief 312-A: what the end card offers, decided from what the player OWNS (PLAYER.weapons in the game, else this run's own hand) */
  var OWN = {};   /* outside the game: key -> { stars, power, base } of this run */
  function game() { return !!(window.SHELL_FIGHT && SHELL_FIGHT.onWeapon && window.PLAYER && Array.isArray(PLAYER.weapons)); }
  function entryOf(key) { if (game()) { var L = PLAYER.weapons, i; for (i = 0; i < L.length; i++) if (L[i] && L[i].id === 'c2_' + key) return L[i]; return null; } return OWN[key] || null; }
  function baseOf(e) { return Math.max(1, +e.base || Math.round((+e.power || 1) / (1 + KB.starPow * (+e.stars || 0)))); }
  function scrapHave() { try { return game() ? (+(PLAYER.items && PLAYER.items.scrap) || 0) : (OWN._scrap || 0); } catch (e) { return 0; } }
  function decide(P) { var e = entryOf(P.weapon), hp = held ? held.power : 0, isHeld = !!(held && held.id === P.weapon), sc = function (word) { var n = KB.scrap[P.rarity] || 1; return { n: n, have: scrapHave() + n, need: KB.temper, word: word }; };
    if (e && (+e.stars || 0) < KB.maxStars) { var s0 = +e.stars || 0, base = Math.max(baseOf(e), P.power), p0 = +e.power || P.power, p1 = Math.round(base * (1 + KB.starPow * (s0 + 1)));
      var D = { mode: 'star', star: { from: s0, to: s0 + 1, p0: p0, p1: Math.max(p0, p1), base: base } };
      if (!isHeld && D.star.p1 > hp) { D.map = { equip: 'equip', collect: 'collect' }; D.lab = { small: '+1 STAR', smallDone: 'STARRED' }; }   /* stronger than the one in his hand: EQUIP stays the big one, the star lands either way */
      else { D.map = { equip: 'collect', collect: null }; D.lab = { big: '+1 STAR', bigDone: 'STARRED!' }; }
      return D; }
    if (e) return { mode: 'max', scrap: sc('MAX STARS:'), map: { equip: 'collect', collect: isHeld ? null : 'equip' }, lab: { big: 'KEEP YOURS', bigDone: 'KEPT!', small: 'EQUIP IT', smallDone: 'EQUIPPED' } };
    if (!held || P.power >= hp) return { mode: 'up', map: { equip: 'equip', collect: 'collect' }, lab: {} };
    return { mode: 'down', scrap: sc('IT BECOMES'), map: { equip: 'collect', collect: 'equip' }, lab: { big: 'KEEP YOURS', bigDone: 'KEPT!', small: 'EQUIP IT', smallDone: 'EQUIPPED' } }; }
  /* the result into PLAYER by the contract: a new weapon or +1 star through shellbridge's onWeapon (one entry per id), the star's POWER on top; a weaker one kept away = items.scrap */
  function result(P, D, hit, scrapIt) { var w = { key: P.weapon, name: P.name, power: P.power, rarity: P.rarity, grade: M.GRADES[P.grade] };
    if (!game()) { if (scrapIt) OWN._scrap = (OWN._scrap || 0) + D.scrap.n; else { var o = OWN[P.weapon]; if (o) { o.stars = Math.min(KB.maxStars, o.stars + 1); o.base = D.star ? D.star.base : o.base; o.power = D.star ? D.star.p1 : o.power; } else OWN[P.weapon] = { stars: 0, power: P.power, base: P.power }; } }
    try { if (scrapIt) { if (game()) { PLAYER.items = PLAYER.items || {}; PLAYER.items.scrap = (+PLAYER.items.scrap || 0) + D.scrap.n; PLAYER.changed('items'); if (window.SHELL && SHELL.save) SHELL.save(); } lg('c2_scrap', D.scrap.n); }
      else if (window.SHELL_FIGHT && SHELL_FIGHT.onWeapon) { SHELL_FIGHT.onWeapon(w, hit);   // brief 281 P3: the chest weapon goes into PLAYER.weapons (shellbridge.js: +1 star on the same id)
        var e = D.star && entryOf(P.weapon); if (e) { e.base = D.star.base; e.power = D.star.p1; e.stars = Math.min(KB.maxStars, D.star.to); PLAYER.changed('weapons'); if (window.SHELL && SHELL.save) SHELL.save(); } } } catch (e2) { err(e2); } }
  function bail(e) { err(e); try { RV.stop(); } catch (e2) { /* stopped */ } active = false; phase = 'idle'; pend = null; cur = null; claimOff(); plateOff(); if (hud) hud.classList.remove('c2-out', 'c2-in', 'c2-on'); try { api.resume(); } catch (e3) { /* the fight goes on */ } }

  function begin() { var sp = api.spots(), P = pend.plan; cur = { plan: P, T: { kill: pend.killAt, take: performance.now() }, landed: false, claimed: null }; pend = null;
    RV.play({ plan: P, seed: (P.seed % 100000) || 7, from: { heroX: sp.hero.x / 2, bossX: cur.bossX = Math.max(360, Math.min(600, pendBossX)), crew: sp.crew.map(function (c) { return { id: c.id, x: c.x / 2, y: c.y / 2 }; }), hold: held ? held.id : null, sinceKill: KB.breath } });
    active = true; phase = 'arrive'; lg('c2_take', M.TYPES[P.type].n); }
  var pendBossX = 452;

  window.CHEST2 = {
    errors: ERR, log: LOG, times: TIMES, knobs: KB,
    init: function (a) { api = a; view = a.view; var par = view.parentNode || document; par.addEventListener('click', onClick, true); par.addEventListener('mousemove', onMove, true);
      RV.init(function () { ready = true; lg('c2_on', 1); }); },
    boss: function (o) { if (!ready || active || pend) return null; if (!buildDom()) return null; var P = roll('boss'); pendBossX = api.toS(o.x, 126).x / 2;
      pend = { plan: P, t0: api.g(), at: api.g() + Math.max(KB.breath, o.delay + 300), killAt: performance.now(), said: 0, sea: api.sea() };
      lg('c2_roll', M.TYPES[P.type].n + ' > ' + M.RAR[P.rarity].n + ' ' + M.GRADES[P.grade] + ' stage ' + P.stage + ' seed ' + P.seed);
      return { x: o.x - 18, coinAt: KB.coinAt }; },
    busy: function () { if (pend) { var a = api.g() - pend.t0; try {
          if (pend.said < 1 && a >= KB.defeated) { pend.said = 1; plate('BOSS DEFEATED', '', '#FFE27A', 'big'); }
          if (pend.said < 2 && a >= KB.cleared) { pend.said = 2; var LI = window.SHELL_FIGHT && SHELL_FIGHT.lastIron, ir = LI && performance.now() - LI.t < 6000 ? '+' + LI.n + ' IRON' : ''; plate('SEA ' + pend.sea + ' CLEARED', ir, '#B6FFC8', 'big'); }   /* brief 317-F2: the boss's iron (shellbridge.js) on the boss reward */
          if (api.g() >= pend.at) begin(); } catch (e) { bail(e); } }
      return active; },
    frame: function (V, dt) { try { RV.step(dt); if (!active) { return; } liveUpdate(); V.setTransform(1, 0, 0, 1, 0, 0); V.globalAlpha = 1; V.globalCompositeOperation = 'source-over'; V.filter = 'none'; RV.draw(V); if (phase === 'arrive' || phase === 'wait') api.post(V); V.setTransform(1, 0, 0, 1, 0, 0); V.globalAlpha = 1; } catch (e) { bail(e); } },
    /* test hooks */
    /* slice.js asks for every blow of the captain himself: the held reward weapon scales it; the FIRST blow with a better weapon is the payoff beat (the world slows, a bigger number, a +X% pop) */
    dmg: function (d, o, x, tier) { if (!held || active) return 0; var nd = d * mulOf(held.power);
      if (firstHit) { var fh = firstHit; firstHit = null; if (fh.pct > 0) { o.big = true; o.crit = true; o.solo = true; if (api.slow) api.slow(KB.firstMs, KB.firstSlow); api.shake(7, 320); if (el.pct) { el.pctB.textContent = '+' + F.fmt(fh.pct) + '%'; el.pct.style.left = Math.max(170, Math.min(1110, x)) + 'px'; el.pct.style.setProperty('--c2c', fh.col); el.pct.style.setProperty('--c2h', fh.hi); again(el.pct, 'on'); } lg('c2_first', '+' + fh.pct + '% ' + d + ' > ' + Math.round(nd)); } }
      return nd; },
    mul: function () { return held ? mulOf(held.power) : 1; },
    force: function (o) { o = o || {}; ['type', 'rarity', 'grade', 'stage', 'variantKind', 'seed'].forEach(function (k) { FORCE[k] = o[k]; }); return FORCE; },
    /* brief 281 P3: a chest weapon the player already owns and has EQUIPPED is back in the hand when the fight page opens (w = { key, name, power, rarity, grade index }) */
    hold: function (w) { try { if (!ready || active || !w) return false; if (!w.key) { held = { id: w.id, name: w.name, power: w.power, rarity: w.rarity, grade: w.grade }; return true; }   /* an m4 weapon is drawn by wpn.js: only its stored POWER is taken */
      var a = adapter({ weapon: w.key, name: w.name, power: w.power, grade: w.grade, rarity: w.rarity }); if (!a || !api.setWeapon(a)) return false; held = { id: w.key, name: w.name, power: w.power, rarity: w.rarity, grade: w.grade }; if (!OWN[w.key]) OWN[w.key] = { stars: +w.stars || 0, power: w.power, base: w.power }; return true; } catch (e) { err(e); return false; } },
    claim: function () { return claim('test'); }, choose: function (hit) { return RV.choose(hit === 'keep' ? 'collect' : 'equip'); },
    state: function () { return { ready: ready, active: active, phase: phase, pending: !!pend, landed: !!(cur && cur.landed), plan: cur ? { type: cur.plan.type, rarity: cur.plan.rarity, grade: cur.plan.grade, luck: cur.plan.luck, oneIn: cur.plan.oneIn, stage: cur.plan.stage, weapon: cur.plan.weapon, name: cur.plan.name } : null, t: active ? RV.t() : 0, marks: active ? RV.marks() : null, held: held, kept: kept.length, decide: cur && cur.D ? { mode: cur.D.mode, map: cur.D.map, star: cur.D.star || null, scrap: cur.D.scrap || null } : null, rv: active ? RV.state() : null }; }
  };
})();
