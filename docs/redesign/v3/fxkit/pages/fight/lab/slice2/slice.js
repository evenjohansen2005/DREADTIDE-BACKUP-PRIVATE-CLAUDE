/* THE SLICE, FIGHT half (contract: SPEC.md in this folder). Canvas #fight: the world, the fighters, small bars over heads,
   damage numbers and deck words. No buttons, plates, counters or card art here: that is hud.js, which reads window.SLICE.
   Built on: the dojo engine (window.DJ), the swarm lanes s1-s3, the m1 enemy cast and the SPLIT kit (parts/p6-splitter):
   a card plays its swarm clip IN PLACE on the live enemies with the real damage numbers. Live loop after core2/f.
   Nothing outside this folder is edited. */
(function () {
  'use strict';
  /* ------------------------------------------------------------ knobs (every number in one place) */
  var DEPTH = /[?&]space=depth(&|$)/.test(location.search);   // brief 083: ?space=wide (default) = slots 60 art px apart; ?space=depth = today's spread, the middle man one row back
  var KN = {
    scale: 2, hxS: 400, gyS: 500, heroX: 92,          // ONE whole scale (captain 58 art px x2 = 116 px); captain's feet at stage x 400, y 500 (art x 92, y 126 = the clips' own coordinates)
    slots3: DEPTH ? [272, 317, 362] : [272, 332, 392], slots2: DEPTH ? [292, 342] : [302, 362], slots1: DEPTH ? [292] : [302], gap: DEPTH ? 45 : 60, bossX: 351, walk: 0.24, feet: [0, -2, 1], waveSpd: 0.55,   // enemies' feet at stage x 760/850/940 (three), 800/900 (two); boss at 900
    crewX: [42, -0.5], crewY: 123,                                                                                    // crew feet at stage x 300 and 215, 6 px higher than his
    heroHp: 1000, swingEvery: 700, baseDmg: [66, 86], crit: 0.20, critMul: 2, critSize: 1.4, sweep: 0.5, sweep2: 0.7, lvDmg: 0.10, lvHp: 0.10, lastStand: 1.5,
    dashMs: 180, dashLean: 0.26, hopHome: 4, slashMs: 120, slashHit: 40, retMs: 260, reach: 60,                                      // captain's basic attack: dash to 30 px in front of the target, slash, back
    tellMs: 450, sprintMs: 220, strikeMs: 90, hopMs: 320, settleMs: 100, hopH: 16, foeReach: 40, toCrew: 0.2, toCrewR: 0.25,                       // a regular's melee: tell on his spot, sprint, strike, hop back in an arc
    waves: { a: ['m1_swinger', 'm1_gunner', 'm1_hatch'], b: ['m1_keg', 'm1_brawler', 'm1_gunner'], elite: ['m1_hatch', 'm1_brawler'] },   // wave 2: MELEE, GUN, LOB; wave 3 brings the REACH man; wave 4 = elite + LOB + REACH
    gaps: { NEAR: 200, MID: 280, FAR: 360 }, gap0: 'MID', gapMs: 400, gapFront: [26, 26], dashMax: 300,   // rest gap presets (stage px, captain's front edge to the nearest enemy's front edge); keys 1/2/3
    range: { captain: 'MELEE', wren: 'GUN', sorrel: 'LOB', m1_powder: 'MELEE', m1_flounder: 'MELEE', m1_puffer: 'MELEE', m1_swinger: 'MELEE', m1_keg: 'MELEE', m1_gunner: 'GUN', m1_hatch: 'LOB', m1_brawler: 'REACH', m1_chief: 'MELEE', warden: 'MELEE' },   // the four attack ranges
    gunAim: 500, gunFly: 80, gunRecoil: 320, lobFly: 450, lobTell: 450, lobAfter: 200, reachTell: 300, reachOut: 140, reachIn: 260, reachHold: 60, reachSettle: 240, crewAim: 250,
    /* brief 073: ONE main action at a time (the token). Order: captain basic -> enemy A -> captain -> enemy B ... (boss: boss move -> captain basic -> boss move) */
    mainGap: 180, cardWait: 900, lead: 6, dimTo: 0.6, gunDmg: 55, lobDmg: 80, lobSplash: 30, hurtKbOut: 160, hurtKbBack: 240, hurtSquash: 90, ghostMs: 400, walkInMs: 700, calmMs: 200,
    band: { ms: 420, ult: 560, in: 120, out: 120, slow: 0.25, slowIn: 80, slowOut: 120, again: 12000, shortMs: 200, shortSlow: 0.4, stageMs: 500 }, wRelease: 200, wWait: 850, wFirstWait: 300, wSeaHp: 0.15, wDmg: 0.75 /* brief 088: was 0.55 */, wSeaDmg: 0.1, wCycle: 1420, wCardWait: 6000, wOpenWait: 4000, wClipLift: 66,
    shotMs: 260, lobMs: 300, dodge: 0.25, dodgeMs: 380, dodgePx: 12, heal: 55, healEvery: 8000, numJoin: 500, clipDash: 200,
    mateCut: { wait: 200, giveUp: 2500, mul: 0.6, dashMax: 320 },   // brief 307-A: a MELEE mate's dash-cut (Knox, Kuroshio): waits for the captain to be home, gives up after 2.5 s, 0.6 x his basic
    crewEvery: 1500, crewDmg: [36, 46], healWave: 0.10, secondWind: 0.15, secondWindTo: 0.5, pushedMs: 1500,
    tier: {
      fodder: { hp: 60, dmg: 12, tell: 250, dash: 150, gap: [1500, 2100], coin: 3, xp: 5, ids: ['m1_powder', 'm1_flounder', 'm1_puffer'] },
      regular: { hp: 220, dmg: 70, tell: 300, dash: 220, gap: [900, 1300], coin: 6, xp: 12, ids: ['m1_swinger', 'm1_keg', 'm1_gunner', 'm1_brawler', 'm1_hatch'], ranged: { m1_gunner: 1 } },
      elite: { hp: 300, dmg: 110, tell: 550, dash: 250, gap: [1300, 1800], coin: 20, xp: 40, ids: ['m1_chief'] },
      boss: { hp: 5200, dmg: 95, tell: 400, dash: 250, gap: [1300, 1800], coin: 0, xp: 80, ids: ['warden'] }
    },
    waveHp: 0.15, seaMul: 1.25, finishOne: 0.25, finishAll: 0.35,
    bossSegs: 3, breakAt: [0.5, 0.62, 0.62], crewHp: 220, crewShare: 0.4, openMul: 1 /* owner entry 145: keep the open LOOK (A, gold rim: he reads exhausted, a cooldown before his next attack), no x1.5 (was 1.5) */, stageSpd: [1, 0.75, 0.6], throwDmg: 80, ultBoss: 0.4,
    wStage: [1, 1.2, 1.4],   // brief 088 (new): was none (x1 in every stage); the Warden's damage multiplier in stage 1 / 2 / 3 (all his blows, the slam too)
    /* the Warden (warden.js): SWING = dmg (shared with a mate), THROW = throwDmg, SLAM = blowDmg of our max HP, REACH SLAM = throwDmg on each of its two contacts */
    wPx: 930, wStride: 120, wReach: 44, wGap: [1200, 1600], wFirst: 300, wHd: 118, wLists: [['swing', 'throw'], ['reach', 'swing', 'throw'], ['slam', 'swing', 'reach', 'throw']],
    wDeaths: ['death', 'death2'], wChest: { death: 1100, death2: 1900 },
    breakMs: 2000, blowWind: 1500, blowDmg: 0.34 /* brief 088: was 0.25 (x wStage[2] 1.4 = 0.48 of our max HP in stage 3) */, blowDelay: 600, segCoin: 40, bossCoin: 150, rewardMs: 2600,
    autoDelay: 1200, charge0: 0.4, clipTailHit: 380, clipTailKill: 650,
    xpMax0: 60, xpGrow: 1.6, clearCoin: 10, chestMs: 2600,
    /* brief 078: ONE ladder for every hit on anyone (share of the VICTIM's max HP: under 10% / 10-25% / 25-50% / over 50% or a kill) */
    feel: { at: [0.10, 0.25, 0.50], atUs: [0.03, 0.08, 0.15], stop: [0, 30, 60, 90], shake: [0, 0, 3, 6], shakeUs: [0, 2, 3, 6], kb: [8, 14, 22, 34], flash: [40, 60, 60, 80], edge: [0, 0.15, 0.3, 0.55], slamShake: 14, slamMs: 350 },   // our side: lower thresholds (our HP pool is large), step 2 gets 2 px + a faint edge
    /* brief 078 part 2: SHADOW STEP (a dodged MELEE blow becomes a counter), CREW TAKES IT (a mate guards a big blow), SILENT FINISHING CUT */
    counterP: 0.35, counterMs: 620, counterCut: 200, counterVanish: 120, counterBehind: 23, counterMul: 1.5, guardP: 0.5, guardHp: 0.3, guardCd: 6000, guardDash: 140, finCutAt: 0.3,
    bossMin: { swing: 2, throw: 2, reach: 2, slam: 3 },   // a boss move's minimum step (index): SWING/THROW/REACH step 3, SLAM step 4
    num: { px: [22, 30, 40, 52], bossPx: [26, 34, 42, 52], bossAt: [1.2, 3, 8], join: 500, life: 650, roll: 120, group: 700, goldHold: 250, goldFly: 350, openK: 1.3, openCol: '#FFD36A' },   // brief 087: a hit in the Warden's open window: x1.3 size, gold
    bossName: 'THE HARBOUR WARDEN',
    /* brief 080 lane A: MOBS MUST HURT. foeMul scales every regular/elite blow (melee, gun, lob, chain); ONE heavy blow per wave from wave 2 (waves 2-4 of each sea):
       a regular steps out (step art px), a 500 ms tell, then share x the captain's max HP (step 3 of our ladder), no dodge, no guard */
    foeMul: 1.4, fodMul: 1, heavy: { share: 0.15, tell: 500, step: 14, after: 700 }, gov: [0.5, 0.7, 0.3, 0.8, 2.4],   // gov: below 70% HP ordinary blows shrink (to 30% at 50% HP), above 80% they grow (to 2.4x at full HP): every wave hurts, none snowballs
    sp: { dy: -10, sc: 0.92, ease: 90, pad: 100, landMin: 480, maxWait: 600, allWait: 2500 },   // brief 083: depth row (art px up, scale); a new wave's first landing waits for the last death's end + pad (landMin = world.js jump landing 0.8 x 600 ms), at most maxWait ms extra [brief 087: pad/landMin/maxWait unused now: the wave starts after the last death's end, at most allWait ms extra]
    sailMs: 3000, sailAt: 1900,   // EXT.world.sail: a 3 s phase after the boss's chest has burst (only with a world module)
    /* brief 317-F1 (MY VERSION). [317-B5] THE PROMISE: a new player's opening shot before wave 1 (ms from its start; zoom 2 on the Warden on the moored ship, focus fx/fy stage px);
       [317-B2] THE TAP MATTERS: the TAP label leaves after tapHint taps, the first boss's BREAK window is breakMsNew long; [317-F4] crewLv: the crew's max HP grows with the level like the captain's (KN.lvHp);
       [317-5b] edgeAt: the red damage edge only below this share of the captain's HP; [317-F3] goals: the goal ladder (then every 5 seas: REACH SEA n, BEAT THE SEA n BOSS) */
    promise: { ms: 3300, fadeIn: 250, l1: 250, l2: 850, mark: 1500, pull: 2750, zoom: 2, fx: 990, fy: 236, wx: 1000, wy: 336, cx: 1112, cy: 336, cut: 320, swingAt: 900, swingMs: 1700 },   // [318-D] one slow anchor swing in the shot (the rig's WAIT twirl stretched to swingMs), idle breathing before it
    tapHint: 3, breakMsNew: 3600, crewLv: true, edgeAt: 0.5,
    first: { dmg: 0.6, hp: 1 },
    pow: { hits: 3, win: [0.4, 1.0], col: '#FFD23C', ink: '#7A4A08', ring: 520 },   // [318-B] brief 317-F3: after a TRAIN DAMAGE buy the next 'hits' captain blows flash gold (blade + body tint over the dash's last 60% to the slash's end) and their numbers are gold   // [318-A] brief 317-F3 (MY VERSION): the FIRST Warden (sea 1) only: his blows x dmg (captain and crew, the slam too), his HP x hp; later bosses unchanged
    goals: [['boss', 1], ['boss', 2], ['sea', 5], ['boss', 5], ['sea', 10], ['boss', 10]]
  };
  var CARD = {   // power = damage of the HIT form on the target; the KILL form is at least double and never less than the target's HP
    keel: { range: 'MELEE', name: 'KEEL BREAKER', word: 'KEEL', clip: 's1/keelS', spread: 'splash', pct: 0.5, power: 150, sec: 6, fx: 142 },
    smoke: { range: 'REACH', name: 'SMOKE FAN', word: 'SMOKE', clip: 's2/smokefan_s', spread: 'chain', pct: 0.6, power: 130, sec: 9, fx: 142 },
    moon: { range: 'REACH', name: 'MOONWELL', word: 'MOON', clip: 's1/moonwellS', spread: 'all', pct: 0.8, power: 120, sec: 13, fx: 142 },
    sky: { range: 'LOB', name: 'SKYFIRE SALUTE', word: 'SKYFIRE', clip: 's2/skyfire_s', spread: 'all', pct: 1, power: 600, sec: 26, fx: 142, ult: 1 },
    snuff: { range: 'MELEE', name: 'LANTERN SNUFF', word: 'SNUFF', clip: 's1/lanternS', spread: 'pierce', pct: 0.7, power: 160, sec: 10, fx: 142 },
    wire: { range: 'REACH', name: 'LIVE WIRE', word: 'WIRE', clip: 's3/wireS', spread: 'chain', pct: 0.7, power: 160, sec: 10, fx: 166 },
    beacon: { range: 'REACH', name: 'LIGHTHOUSE', word: 'BEACON', clip: 's3/lighthouseS', spread: 'pierce', pct: 0.7, power: 170, sec: 10, fx: 166 },
    forge: { range: 'REACH', name: 'FORGE FLOOR', word: 'FORGE', clip: 's3/forgeS', spread: 'all', pct: 0.8, power: 150, sec: 10, fx: 162 }
  };
  /* brief 307-A: YOUR crew and YOUR fruit (crewdeck.js). Card 2 = CREW (the FRONT mate's move), card 3 = FRUIT (PLAYER.fruit; none yet = a locked ROLL socket).
     The rows ('c-<mate>', 'f-<fruit>', 'f-none') come from crewdeck.js with their clip: the move's own cf/<id> (brief 307-C) or a stand-in (row.own false). */
  var CD = window.CREWDECK || null; if (CD) { try { CD.rows(CARD); } catch (e) { CD = null; } }
  var SLOTN = ['WEAPON', 'CREW', 'FRUIT', 'ULTIMATE'];
  var DAWN = { sky: '#3A2A5A', sky2: '#7A4A6A', sky3: '#D88A5A', sea: '#3A5A8A', seaL: '#FFC890', rail: '#4A2E1A', post: '#6B4428', railL: '#9A6A3C', under: '#5A3A22', deck: '#7A5030', deckL: '#8E6038', deckD: '#54341C', star: '#FFE8C0' };

  var E = window.DJ, P = null, COL = null;
  var view = document.getElementById('fight'), V = view.getContext('2d');
  var KK = KN.scale, OX = 0, OY = 0, so0 = [0, 0], NODIM = /[?&]nodim(=1)?(&|$)/.test(location.search);   // ?nodim: test switch (entry 139) that turns off the per-draw dim filter on non-attackers   // art px -> stage px: x * KK + OX (OX/OY carry the shake; whole numbers)
  var wl = document.createElement('canvas'); wl.width = 660; wl.height = 380; var WL = wl.getContext('2d'); WL.imageSmoothingEnabled = false;   // the static deck only (low-res)
  var cpc = document.createElement('canvas'); cpc.width = 256; cpc.height = 144; var CP = cpc.getContext('2d', { willReadFrequently: true });   // 2026-12-15 lag fix (entry 139): keyClip reads this canvas back EVERY clip frame; this keeps it on the CPU so a GPU browser does not stall on each skill CP.imageSmoothingEnabled = false;   // a skill clip, read back at 1:1 art px
  var LOG = [], ERR = [], LIS = {}, FAST = 1, FT = [], BOSSONLY = /[?&]boss=1/.test(location.search);
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function eo(u) { u = clamp(u, 0, 1); return 1 - (1 - u) * (1 - u) * (1 - u); }   // ease-out cubic
  function ei(u) { u = clamp(u, 0, 1); return u * u * u; }                         // ease-in cubic
  function eio(u) { u = clamp(u, 0, 1); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; }
  function eback(u) { u = clamp(u, 0, 1); var c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); }   // overshoot then settle
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function emit(n, d) { (LIS[n] || []).forEach(function (f) { try { f(d || {}); } catch (e) { ERR.push('listener ' + n + ': ' + e); } }); if (window.EXT && window.EXT.world) xcall('world', function (m) { if (m.event) m.event(n, d || {}); }); }
  function tm(k) { try { var T = window.TRAIN, v = T && T.mul ? +T.mul(k) : 1; return v > 0 && isFinite(v) ? v : 1; } catch (e) { return 1; } }   // [317-6] brief 317-F1 item 6: TRAIN (lever.js, brief 317-F2) multipliers 'dmg' | 'crew' | 'coins', read at the moment of use (no TRAIN = x1)
  /* ---- brief 080: THE PLUG-IN CONTRACT (window.EXT). A module that is absent does nothing; a module that throws is switched off for good (XERR) */
  var XOFF = {}, XERR = [];
  function xmod(name) { var X2 = window.EXT; return X2 && !XOFF[name] && X2[name] ? X2[name] : null; }
  function xcall(name, fn) { var m = xmod(name); if (!m) return null; try { return fn(m); } catch (e) { xfail(name, e); return null; } }
  function xfail(name, e) { if (XOFF[name]) return; XOFF[name] = true; XERR.push(name + ': ' + String(e && e.message || e)); LOG.push({ t: Math.round(S.g / 10) / 100, e: 'ext_off', v: name }); try { console.warn('EXT.' + name + ' switched off: ' + (e && e.message || e)); } catch (e2) { /* no console */ } }
  function log(e, v) { LOG.push({ t: Math.round(S.g / 10) / 100, e: e, v: v }); if (LOG.length > 4000) LOG.splice(0, 1000); }

  function mkCard(slot, key) { var d = CARD[key]; return { slot: slot, key: key, name: d.name, word: d.word, d: d, charge: d.locked ? 0 : KN.charge0, ready: false, finish: false, queued: false, isNew: false, newT: 0, readyAt: 0, locked: !!d.locked }; }
  /* brief 307-A: the two mates on deck, from PLAYER.crew.deck (deck[0] = IN FRONT = today's Wren spot). Every mate keeps the crew machinery (HP, bars, down/up, guard, plates) */
  var DECK = CD ? CD.deck() : ['wren', 'sorrel'];
  DECK.forEach(function (id) { if (!KN.range[id]) KN.range[id] = CD ? CD.role(id) : 'GUN'; });
  function mkMate(id, i) { return { id: id, x: KN.crewX[i], bx: KN.crewX[i], y: KN.crewY, cd: i ? 1500 : 800, shot: -9999, hp: KN.crewHp, max: KN.crewHp, down: false, hopT: -9999, hurtT: -9999, num: null, ph: i ? 3.9 : 1.7, lob: KN.range[id] === 'LOB', healer: (CD ? CD.healer(id) : id === 'sorrel') && !(i && (CD ? CD.healer(DECK[0]) : DECK[0] === 'sorrel')) }; }   // two healers on deck: the front one keeps the +55 / 8 s tick (one HEAL clock on the plates)
  var S = {   /* brief 281 P2: with the game shell, S.coins is the shared player's Beli (see the accessor right after this object) */
    started: false, gap: null, gapName: KN.gap0, gapMoving: false, g: 0, stop: 0, speed: 1, auto: true, waveMode: 'together', held: false,
    phase: 'fight', phaseEnd: 0, sea: 1, palSea: 1, wave: 0, best: 0, coins: 0, lv: 1, xp: 0, xpMax: KN.xpMax0, goal: '' /* [317-F3] goalNow() fills it */,
    hero: { hp: KN.heroHp, max: KN.heroHp, gh: KN.heroHp, ghT: 0, lastStand: false, act: null, cd: 0, swingN: 0, hurtT: -9999, num: null, x: KN.heroX, bx: KN.heroX, dodgeT: -9999, healT: -9999, healFrom: 0, healTo: 0, healNext: KN.healEvery, hnum: null, word2: null },
    foes: [], fx: [], cracks: [], nums: [], tracers: [], waves: [], timers: [], shake: { amp: 0, t: 0, ms: 0 }, hword: null, flash: null,
    clip: null, boss: null, atk: null, atkFree: 0, nextAt: 0, waveLive: false, swUsed: false, pushT: 0,
    chest: null, run: null, defeat: null, slow: null, bestReached: 0, tok: null, tokAt: 0, tokN: 0, turn: 'us', eIdx: 0, crewI: 0, band: null, sband: null, lastFire: {}, paused: false, curBy: '', waveMin: 1, land: [], rage: 1, rageV: 1, nearNext: 0, warmT: -99999, stat: { minFight: 1, minBoss: 1 }, cnt: { heal: 0, dodge: 0, crit: 0, counter: 0, guard: 0, guardTry: 0, fincut: 0, feel: 0, feelStep: [0, 0, 0, 0], ladder: [0, 0, 0, 0], goldOut: 0, goldIn: 0, shatter: 0, intent: 0, numMax: 0, numMaxAt: 0, oCard: 0, oCardOpen: 0, oCardsFired: 0, oCardsFiredOpen: 0 }, group: null,
    crew: DECK.map(mkMate), mate: null,
    shots: [], bolts: [], scorch: [], storm: 0, farBolt: -9999, farNext: 0, farX: 230, gust: -9999, brace: 0, edge: null, deathN: 0,
    autoOK: true, autoPend: false, taps: 0, promise: null, cutT: -9999   // [317-B2] AUTO unlocked? / unlock due after the chest / card taps; [317-B5] the opening shot
  };
  /* brief 281 P2 (ONE GAME, ONE WALLET): inside the game shell the fight's coins ARE PLAYER.beli (pages/shared/state.js): every `S.coins += n` below pays the shared
     wallet, the shell saves it, and every other page's top strip shows it. Without the shell (?noshell=1) the fight counts for itself from 0, as before. */
  (function () { var P = window.PLAYER, pend = 0; if (!P || !window.SHELL || !SHELL.el) return;
    Object.defineProperty(S, 'coins', { enumerable: true, configurable: true, get: function () { return Math.floor(+P.beli || 0); },
      set: function (v) { v = +v || 0; if (v === P.beli) return; var was = Math.floor(+P.beli || 0); if (v > was && S.onEarn) S.onEarn(v - was); P.beli = v; /* brief 310-A: what the fight EARNS (never what is spent) feeds the AFK rate */ if (!pend) { pend = 1; setTimeout(function () { pend = 0; try { P.changed('beli'); } catch (e) { } }, 0); } } }); })();
  /* THE FIGHT'S PROGRESS IS SAVED (owner 307, new orchestrator 2026-12-17). Before this, every visit to another page reset LV, XP and the wave to 1 (P3-NOTES weak point 5).
     Inside the game shell: PLAYER.fight = { lv, xp, xpMax, wave, best } and PLAYER.level = the captain's level. Kept fresh on every kill (no save call: the shell's own
     pagehide/leave save picks it up) and saved at once on a new wave, a level-up, a clear, the boss's death and a hop back. The fight opens on the wave it was left on
     (that wave starts fresh), with the saved level, XP and best. Not used with ?boss=1 or without the shell (?noshell=1). Backup: scratchpad slice.js.bak-307. */
  /* brief 310-A (ECONOMY CALLS 10, AFK): the fight measures what it EARNS per hour of ACTIVE play: doubloons gained (the coins setter, positive steps only) over real ms
     while the fight runs (not paused, not held, not defeated, the tab visible; 2x speed counts as it pays), both summed with an exponential decay (AFK.tau = 15 min),
     so the rate follows the player's current sea. Saved in PLAYER.fight.afk = { c, t } (the decayed sums); PLAYER.afkPerHour = round(AFK.share 0.15 x rate), written
     with every PROG save once AFK.minMs (60 s) of active fight is measured. The AFK pages (brief 310-C) read PLAYER.afkPerHour; nothing else about AFK is here. */
  var AFK = { tau: 15 * 60000, share: 0.15, minMs: 60000 };
  var PROG = (function () { var P = window.PLAYER; if (!P || !window.SHELL || !SHELL.el || BOSSONLY) return null;
    var A = { c: 0, t: 0 }; S.onEarn = function (n) { A.c += n; };
    function tick(ms) { if (!(ms > 0)) return; var k = Math.exp(-ms / AFK.tau); A.c *= k; A.t = A.t * k + ms; }
    function rate() { return A.t > 0 ? A.c / A.t * 3600000 : 0; }
    function snap() { var live = S.waveLive || S.phase === 'boss' || S.phase === 'defeat', w = live ? Math.max(1, S.wave) : Math.max(S.wave + 1, (S.sea - 1) * 5 + 1);   // a cleared wave (or a dead boss: reward, sail, sea already +1) saves the NEXT one
      P.fight = { lv: S.lv, xp: S.xp, xpMax: S.xpMax, wave: w, best: S.best, au: !!S.autoOK, auto: !!S.auto, tp: S.taps | 0, afk: { c: Math.round(A.c * 100) / 100, t: Math.round(A.t) } };   /* [317-B2] au = AUTO unlocked, auto = his AUTO choice, tp = card taps */ P.level = S.lv;
      if (A.t >= AFK.minMs) P.afkPerHour = Math.round(AFK.share * rate()); }
    function save() { setTimeout(function () { try { snap(); P.changed('fight'); } catch (e) { ERR.push('prog save: ' + e); } }, 0); }   // after the emitting code has finished (bossDie raises the sea after 'reward')
    function load() { var f = P.fight; if (f && f.afk && f.afk.t > 0) { A.c = +f.afk.c || 0; A.t = +f.afk.t || 0; } if (!f || !(f.lv >= 1)) { var pl = P.level | 0; if (pl > 1) { S.lv = Math.min(999, pl); var xm = KN.xpMax0, j; for (j = 1; j < S.lv; j++) xm = Math.round(xm * KN.xpGrow); S.xpMax = xm; S.best = Math.max(0, (P.bossesBeaten | 0) * 5); hpFor(); } return 0; }   // [317-5a] a save with PLAYER.level and no PLAYER.fight (the RICH save) shows its real level (best = 5 x bosses beaten)
      S.lv = f.lv | 0; S.xp = +f.xp || 0; S.xpMax = +f.xpMax || KN.xpMax0; S.best = f.best | 0;
      S.autoOK = f.au !== false; S.auto = f.auto === undefined ? true : !!f.auto; if (!S.autoOK) S.auto = false; S.taps = f.tp | 0;   // [317-B2] a returning save keeps its own AUTO (a save from before 317 = unlocked)
      hpFor(); return Math.max(1, f.wave | 0); }
    function hpFor() { var m = KN.heroHp, i; for (i = 1; i < S.lv; i++) m = Math.round(m * (1 + KN.lvHp)); S.hero.max = S.hero.hp = S.hero.gh = m; }
    return { had: function () { return !!(P.fight && P.fight.lv >= 1); }, snap: snap, save: save, load: load, tick: tick, rate: rate, sums: function () { return { c: A.c, t: A.t }; } }; })();
  var cards = [mkCard('WEAPON', 'keel'), mkCard('CREW', CD && CARD[CD.crewKey()] ? CD.crewKey() : 'smoke'), mkCard('FRUIT', CD && CD.fruitKey() && CARD[CD.fruitKey()] ? CD.fruitKey() : 'moon'), mkCard('ULTIMATE', 'sky')];
  var WP = window.WPN || null;   // brief 086: ?wpn=<m4 id> (wpn.js, loaded only then): the captain holds that m4 weapon; the WEAPON card is its own clip and death, with today's WEAPON numbers
  if (WP) { CARD.wpn = { range: 'MELEE', name: WP.name, word: WP.word, clip: WP.clipS, clipF: WP.clipF, spread: CARD.keel.spread, pct: CARD.keel.pct, power: CARD.keel.power, sec: CARD.keel.sec, fx: WP.fx, wpn: 1 }; cards[0] = mkCard('WEAPON', 'wpn'); }
  /* brief 090: ?loot=1 (plunder.js, loaded only then): the boss chest, enemy drops, the bag. A plug-in that throws is logged in ERR and the fight goes on */
  var PL = window.PLUNDER || null;
  function plg(fn) { if (!PL) return null; try { return fn(PL); } catch (e) { ERR.push('plunder: ' + (e && e.message || e)); return null; } }
  /* brief 246: ?chest=2 (chest2/chest2.js, loaded only then): OUR chest reveal (lab/reveal4v2, copied into chest2/) replaces what the boss leaves. Hooks, each in try:
     init(api), boss({delay, x, kind}) -> {x, coinAt}, busy() (true while the reveal owns the canvas), frame(V, realMs). A plug-in that throws is logged in ERR and the fight goes on */
  var C2 = window.CHEST2 || null, BOBQ = false;
  function c2g(fn) { if (!C2) return null; try { return fn(C2); } catch (e) { ERR.push('chest2: ' + (e && e.stack || e)); return null; } }
  function c2resume() { if (!S.c2next) return false; S.c2next = false; if (S.autoPend) after(700, unlockAuto);   /* [317-B2] */ if (S.phase === 'defeat') return false; if (!BOSSONLY && xmod('world') && xmod('world').sail) startSail(); else S.nextAt = S.g + 500; return true; }   // the reveal is over: the sail to the next sea (or, with ?boss=1, the next boss)
  function c2back(ctx) { var V0 = V, s0 = so0; V = ctx; so0 = [0, 0]; BOBQ = true; try { S.ws = xmod('world') ? worldS() : null; drawBackdrop(true); } finally { V = V0; so0 = s0; BOBQ = false; } ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; return BD ? BD.bobNow || 0 : 0; }   // the fight's own living backdrop of this frame, drawn into the reveal's canvas (1280 x 720, no shake)
  function c2post(ctx) { var V0 = V; V = ctx; try { var bf = bossFoe(); if (bf && bf.dead) { drawWarden(bf, 'under'); drawWarden(bf, 'over'); } overheads(); weather(); var wa = S.g - S.warmT; if (wa >= 0 && wa < 2600) { V.setTransform(1, 0, 0, 1, 0, 0); V.fillStyle = 'rgba(255,170,90,' + (0.16 * Math.sin(Math.PI * wa / 2600)).toFixed(3) + ')'; V.fillRect(0, 0, 1280, 500); } if (OPT('numbers')) numbers(); } finally { V = V0; } ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; }   // what the fight still has in the air when the reveal takes the canvas (what is left of the Warden, the bars over our three, the last rain, the warm light, the gold numbers)
  function setWpn(w) {   // brief 090: change the held m4 weapon at runtime (086's mechanics: the captain holds it, the WEAPON card plays its clip and shows its picture)
    if (!w) return false; WP = w; CARD.wpn = { range: 'MELEE', name: w.name, word: w.word, clip: w.clipS, clipF: w.clipF, spread: CARD.keel.spread, pct: CARD.keel.pct, power: CARD.keel.power, sec: CARD.keel.sec, fx: w.fx, wpn: 1 };
    var o = cards[0], c = cards[0] = mkCard('WEAPON', 'wpn'); if (o) { c.charge = o.charge; c.ready = o.ready; c.readyAt = o.readyAt; c.queued = o.queued; c.finish = o.finish; } c.isNew = true; c.newT = 4000; log('loot_equip', w.id); return true; }
  if (window.ULTSHOW && window.ULTSHOW.mode === 'tide') { cards[3].name = 'TIDE BREAKER'; cards[3].word = 'TIDE'; }   // entry 139: with ?ult=tide the ultimate's card names and shows TIDE BREAKER

  /* ------------------------------------------------------------ camera: the world is drawn in the clips' own coordinates (hero home x 92, feet y 126) */
  /* one whole scale, no camera moves. Art (x, y) -> stage (OX + x * KK, OY + y * KK); OX = 400 - 92 * 2 = 216, OY = 500 - 126 * 2 = 248 (+ shake) */
  /* the rest gap: our spots shift left and theirs right by the same amount (eased over 400 ms when the preset changes) */
  function gapOffOf(n) { var base = (KN.slots3[0] - KN.gapFront[1]) - (KN.heroX + KN.gapFront[0]); return (KN.gaps[n] / KN.scale - base) / 2; }
  function gapOff() { var g = S.gap; if (!g) return gapOffOf(KN.gap0); var u = (S.g - g.t) / KN.gapMs; if (u >= 1) { S.gapMoving = false; return g.to; } return g.from + (g.to - g.from) * eio(u); }
  function HX() { return KN.heroX - gapOff(); }   // the captain's home spot (art x)
  var OX0 = KN.hxS - KN.heroX * KK, OY0 = KN.gyS - 126 * KK;
  function cam() { var wx0 = Math.floor(-OX0 / KK) - 2, wy0 = Math.floor(-OY0 / KK) - 2; return { k: KK, wx0: wx0, wy0: wy0, lw: Math.ceil(1280 / KK) + 6, lh: Math.ceil(720 / KK) + 6 }; }
  function toS(wx, wy) { return { x: OX0 + wx * KK, y: OY0 + wy * KK }; }
  function rightEdge() { return (1280 - OX0) / KK; }
  /* smooth drawing: a sprite frame (its own 200x150 canvas, feet at 100,130) drawn straight onto the stage canvas, scaled by the whole scale,
     placed at a whole STAGE pixel (not a whole art pixel): art stays crisp, motion moves in 1 px steps instead of 2 */
  function sx(x) { return Math.round(OX + x * KK); } function sy(y) { return Math.round(OY + y * KK); }
  function sfig(h, o) {
    var X0 = sx(o.x), Y0 = sy(o.y === undefined ? 126 : o.y) + (o.bob || 0), img;
    if (o.alpha !== undefined) V.globalAlpha = o.alpha;
    if (o.outline) { img = E.spr(h, o.anim, o.tick, o.flip, o.trail, 'fill:' + o.outline, o.nw); [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (d) { put(img, X0 + d[0] * KK, Y0 + d[1] * KK, o); }); }
    img = E.spr(h, o.anim, o.tick, o.flip, o.trail, o.mode || '', o.nw); if (o.dim) img = dimOf(img); put(img, X0, Y0, o);
    V.globalAlpha = 1; V.setTransform(1, 0, 0, 1, 0, 0);
  }
  function put(img, X0, Y0, o) { var a = o.sx || 1, b = o.sy || 1;
    if (o.clipY) { var t0 = o.clipY[0], t1 = o.clipY[1]; V.setTransform(KK * a, 0, 0, KK * b, X0, Y0); V.drawImage(img, 0, t0, 200, t1 - t0, -100, -130 + t0, 200, t1 - t0); return; }
    if (o.rot) { V.setTransform(KK, 0, 0, KK, X0, Y0); V.translate(0, -28); V.rotate(o.rot); V.scale(a, b); V.drawImage(img, -100, -102); }
    else { V.setTransform(KK * a, 0, 0, KK * b, X0, Y0); V.drawImage(img, -100, -130); } }
  /* draw art-px shapes (fillRect, the engine's FX painters) around a moving point: the point lands on a whole stage pixel */
  function atArt(x, y, fn) { var X0 = sx(x), Y0 = sy(y); V.setTransform(KK, 0, 0, KK, X0, Y0); fn(V); V.setTransform(1, 0, 0, 1, 0, 0); }
  function artT() { V.setTransform(KK, 0, 0, KK, OX, OY); }
  /* where a figure's pixels really are (for bars over heads and the measured gap) */
  var BBC = {};
  function bbox(h, anim, tick, flip) { var key = h.id + (h.half ? 'H' : '') + anim + tick + (flip ? 1 : 0); if (BBC[key]) return BBC[key];
    var c = E.spr(h, anim, tick, flip, undefined, ''), q = c.bb || { t: 999, l: 999, r: -1 };   // brief 084: the box the engine measured when it made the sprite (no read-back from a GPU canvas)
    return (BBC[key] = { top: 130 - q.t, l: q.l - 100, r: q.r - 100 }); }
  /* brief 084: the dim of non-attackers WITHOUT ctx.filter: a dimmed copy of each sprite, made once by compositing (no read-back) and kept on the sprite.
     saturate(60%): a 'saturation' blend of grey at 40% (luma weights .30/.59/.11 instead of the filter's .21/.72/.07), then the alpha cut back to the sprite;
     brightness(dimTo): a black fill at (1 - dimTo) with source-atop. Measured against the old filter: see NOTES / brief 084 report */
  function dimOf(img) { var k = KN.dimTo; if (img.__dim && img.__dimK === k) return img.__dim;
    var c = document.createElement('canvas'); c.width = img.width; c.height = img.height; var g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    g.drawImage(img, 0, 0); g.globalCompositeOperation = 'saturation'; g.fillStyle = 'rgba(128,128,128,0.4)'; g.fillRect(0, 0, c.width, c.height);
    g.globalCompositeOperation = 'destination-in'; g.drawImage(img, 0, 0);
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(0,0,0,' + (1 - k) + ')'; g.fillRect(0, 0, c.width, c.height);
    img.__dim = c; img.__dimK = k; return c; }
  function headOf(f) { if (!f.hd) { try { f.hd = bbox(f.h, 'idle', 0, true).top; } catch (e) { f.hd = 60; } } return f.hd; }
  function slotsFor(n) { return n >= 3 ? KN.slots3 : n === 2 ? KN.slots2 : KN.slots1; }
  function lastSlot() { return KN.slots3[2] + gapOff(); }
  function pal() { return S.palSea % 2 === 1 ? 'night' : 'slicedawn'; }

  /* the dojo deck, tiled wider than a clip (same painter as the engine's own background, so a pasted clip has no edge) */
  function drawBg(c, x0, x1, y0, y1, name) {
    var p = E.PAL[name] || E.PAL.deck, i, x, w = x1 - x0;
    c.fillStyle = p.sky; c.fillRect(x0, y0, w, y1 - y0);
    c.fillStyle = p.sky2; c.fillRect(x0, 36, w, 40); c.fillStyle = p.sky3; c.fillRect(x0, 64, w, 22);
    c.fillStyle = p.sea; c.fillRect(x0, 86, w, 20);
    var t0 = Math.floor((x0 + 12) / 280) - 1, t1 = Math.ceil((x1 + 12) / 280) + 1, tile;
    for (tile = t0; tile <= t1; tile++) { var bx = tile * 280 - 12;
      c.fillStyle = p.seaL; for (i = 0; i < 30; i++) c.fillRect(bx + (i * 37) % 280, 90 + (i * 5) % 14, 6 + (i % 3) * 3, 1);
      c.fillStyle = p.star; for (i = 0; i < 18; i++) c.fillRect(bx + (i * 71 + 13) % 280, -6 + (i * 17) % 40, 1, 1); }
    skyLife(c, p, x0, x1);
    var sto = S.storm; if (sto > 0.01) { c.fillStyle = 'rgba(8,10,28,' + (0.45 * sto).toFixed(3) + ')'; c.fillRect(x0, y0, w, 86 - y0);
      c.fillStyle = mix(p.sky, '#05060F', 0.45); var shf = Math.round((1 - sto) * 300); for (i = 0; i < 10; i++) { var sx2 = -30 + i * 42 + shf + Math.round(Math.sin(S.g / 1900 + i) * 3), sy2 = 30 + (i % 3) * 5; c.fillRect(sx2, sy2, 54, 9); c.fillRect(sx2 + 8, sy2 - 4, 32, 5); c.fillRect(sx2 + 4, sy2 + 9, 40, 2); }
      if (S.g - S.farBolt < 120) { c.fillStyle = '#AFC0F0'; var lx = S.farX, ly = 44; for (i = 0; i < 7; i++) { c.fillRect(lx, ly, 1, 6); ly += 6; lx += ((i * 7 + S.farX) % 3) - 1; } } }   // far lightning: weather only, never damage
    c.fillStyle = p.rail; c.fillRect(x0, 100, w, 6);
    c.fillStyle = p.post; for (x = Math.floor((x0 + 12) / 22) * 22 - 12; x < x1; x += 22) c.fillRect(x, 92, 3, 10);
    c.fillStyle = p.railL; c.fillRect(x0, 92, w, 2);
    c.fillStyle = p.under; c.fillRect(x0, 106, w, 12);
    c.fillStyle = p.deck; c.fillRect(x0, 118, w, y1 - 118); c.fillStyle = p.deckL; c.fillRect(x0, 118, w, 2);
    c.fillStyle = p.deckD; for (i = 0; i < 8; i++) c.fillRect(x0, 124 + i * 7, w, 1);
    for (tile = t0; tile <= t1; tile++) for (i = 0; i < 50; i++) c.fillRect(tile * 280 - 12 + (i * 53) % 280, 124 + (i % 8) * 7, 1, 7);
  }

  /* life in the sky, all low contrast so numbers stay readable: drifting clouds, a moon between the captain and the first enemy, two far ships */
  var MIXC = {};
  function mix(a, b, u) { var k = a + b + u; if (MIXC[k]) return MIXC[k]; var A = hex(a), B = hex(b); return (MIXC[k] = 'rgb(' + Math.round(A[0] + (B[0] - A[0]) * u) + ',' + Math.round(A[1] + (B[1] - A[1]) * u) + ',' + Math.round(A[2] + (B[2] - A[2]) * u) + ')'); }
  function skyLife(c, p, x0, x1) {
    var i, q, cl = mix(p.sky2, p.sky3, 0.55), t = S.g * 0.0022;
    for (i = 0; i < 5; i++) { var cx = ((i * 97 + t * (1 + (i % 3) * 0.4)) % 460) - 80, cy = 40 + (i * 7) % 16, cw = 26 + (i * 11) % 22; if (cx + cw < x0 || cx > x1) continue;
      c.fillStyle = cl; c.fillRect(Math.round(cx), cy, cw, 3); c.fillRect(Math.round(cx) + 5, cy - 2, cw - 12, 2); c.fillRect(Math.round(cx) + 3, cy + 3, cw - 9, 1); }
    c.fillStyle = mix(p.sky2, p.star, 0.75); for (q = -6; q <= 6; q++) { var hw = Math.round(Math.sqrt(49 - q * q)); c.fillRect(127 - hw, 52 + q, hw * 2, 1); }   // the moon
    c.fillStyle = mix(p.sky2, p.star, 0.5); c.fillRect(124, 49, 3, 2); c.fillRect(129, 54, 2, 2); c.fillRect(123, 55, 2, 1);
    var sh = mix(p.sea, p.rail, 0.7), sl = mix(p.sky3, p.rail, 0.45);
    [[268, 1], [18, 0.7]].forEach(function (d) { var bx = d[0] + Math.round(Math.sin(S.g / 2600 + d[0]) * 1), k = d[1];   // far ships on the horizon
      c.fillStyle = sh; c.fillRect(bx, 86 - Math.round(4 * k), Math.round(22 * k), Math.round(4 * k)); c.fillRect(bx + Math.round(10 * k), 86 - Math.round(20 * k), 1, Math.round(16 * k));
      c.fillStyle = sl; c.fillRect(bx + Math.round(3 * k), 86 - Math.round(18 * k), Math.round(6 * k), Math.round(12 * k)); c.fillRect(bx + Math.round(12 * k), 86 - Math.round(16 * k), Math.round(6 * k), Math.round(10 * k)); });
  }

  /* ------------------------------------------------------------ small helpers: fx, numbers, words, loot */
  function fx(o) { o.born = S.g; o.life = o.life || 300; S.fx.push(o); }
  function star(x, y, L, col) { fx({ type: 'star', x: x, y: y, L: L, col: col || COL.gold, life: 140 }); fx({ type: 'parts', x: x, y: y, n: 7, seed: (S.g | 0) + 7, spd: [90, 220], ang: [-1.6, 0.6], grav: 500, life: 280, cols: [COL.gold, COL.orange, COL.pale], streak: 0.035, size: 1 }); }
  function crack(x, r, glow) { S.cracks.push({ type: 'crack', x: x, y: 126, r: r, n: 6, seed: (S.g | 0) % 997 + 3, col: COL.woodD, glow: glow, born: S.g, life: 5000 }); if (S.cracks.length > 8) S.cracks.shift(); }
  function shake(a, ms) { var s = S.shake, left = s.ms ? s.amp * (1 - (S.g - s.t) / s.ms) : 0; if (a >= left) S.shake = { amp: a, t: S.g, ms: ms || a * 40 + 80 }; }
  function heroWord(s, col, dur, size) { S.hword = { s: s, col: col || '#FFF4D8', born: S.g, dur: dur || 900, size: size || 1 }; }
  /* ---- brief 078: ONE FEEDBACK LADDER. feel(amount, maxHp) = the whole reaction to any hit on anyone, by the share of the victim's max HP */
  function feel(amount, maxHp, o) {
    o = o || {}; var F = KN.feel, i = o.kill ? 3 : feelStep(amount, maxHp, !!o.ours && !o.crew); if (o.ours && S.feelMin) i = Math.max(i, S.feelMin);   // a boss move carries its minimum step
    S.cnt.feel++; S.cnt.feelStep[i]++;
    var r = { step: i + 1, stop: F.stop[i], shake: OPT('shake') ? (o.ours ? F.shakeUs : F.shake)[i] : 0, kb: F.kb[i], flash: F.flash[i], edge: o.ours && !o.crew && S.hero.hp < S.hero.max * KN.edgeAt ? F.edge[i] : 0 };   // [317-5b] the red edge only when the captain is really in danger (under half HP), never for a mate's hit
    S.stop = Math.max(S.stop, r.stop); if (r.shake) shake(r.shake); if (r.edge) S.edge = { born: S.g, a: r.edge };   // hit-stop, screen shake, the red edge (our side, top two steps)
    return r;
  }
  function feelStep(v, max, ours) { var A = ours ? KN.feel.atUs : KN.feel.at, s = v / Math.max(1, max); return s < A[0] ? 0 : s < A[1] ? 1 : s < A[2] ? 2 : 3; }
  function basicAvg() { return (KN.baseDmg[0] + KN.baseDmg[1]) / 2 * lvMul(); }
  function stepOf(v, max) { var F = KN.feel.at, s = v / Math.max(1, max); return s < F[0] ? 0 : s < F[1] ? 1 : s < F[2] ? 2 : 3; }
  /* ---- ONE NUMBER LADDER: one slot per target; blows within 500 ms add into it (it counts up over 120 ms and bumps); its size is set by the TOTAL */
  function addNum(t, d, o) {
    o = o || {}; var n = t.num, ours = !!(o.hero || !t.tier), max = t.max || 1;
    if (n && n.gold) return;   // a killing blow's number is already on its way to the counter
    if (!n || (C2 && (n.solo || o.solo)) || S.g - n.last > KN.num.join || S.nums.indexOf(n) < 0) { /* C2: brief 266, the first blow with a new weapon shows its own damage alone */ if (n) dropNum(n); n = t.num = { v: 0, from: d, rollT: S.g - KN.num.roll, born: S.g, last: S.g, bump: S.g, t: t, ours: ours, max: max, crit: false, step: 0, big: false, flashT: -9999 }; var hp0 = hitPoint(t, o); n.px = hp0.x; n.py = hp0.y - freeLift(n, hp0, o.lift !== undefined ? o.lift : numLift(t)); S.nums.push(n); }
    if (n.v > 0) { n.from = numShown(n); n.rollT = S.g; } n.v += d; n.last = S.g; n.bump = S.g; if (C2 && o.solo) n.solo = true; if (o.crit) n.crit = true; if (o.pow) n.pow = true; /* [318-B] */ if (o.big) n.big = true; if (o.open && KN.openMul > 1) n.open = true;   /* entry 145: no bonus, so no gold number */   // brief 087: a hit in his open window
    if (o.col) n.col = o.col;   // brief 118: a crew signature's number in the mate's colour (crewsig.js; never set without ?crew=)
    var st = n.big ? 3 : t.tier === 'boss' ? bossStep(n.v) : stepOf(n.v, max); if (st > n.step) { n.step = st; if (st === 3) n.flashT = S.g; }
  }
  function bossStep(v) { var A = KN.num.bossAt, r = v / basicAvg(); return r <= A[0] ? 0 : r <= A[1] ? 1 : r <= A[2] ? 2 : 3; }   // the Warden's numbers: by the blow against the captain's basic hit
  function numLift(t) {   // neighbours never share a height: the middle enemy's and the front crew mate's slots sit 34 px higher (art 17)
    if (t === S.hero) return 0; if (!t.tier) return t === S.crew[0] ? 17 : 0; var a = alive(), i = a.indexOf(t); return i === 1 ? 17 : 0; }
  function freeLift(n, p, l0) {   // no two numbers overlap: the new slot moves up in 17 art px steps (34 px) until no live number is within 56 x 19 art px
    var cand = [l0, l0 + 17, l0 + 34, l0 - 17, l0 + 51], i, k; for (i = 0; i < cand.length; i++) { var y = p.y - cand[i], hit = false;
      for (k = 0; k < S.nums.length; k++) { var m = S.nums[k]; if (m === n) continue; var my = m.py - 14 * eo(Math.min(S.g - m.born, 500) / 500); if (Math.abs(m.px - p.x) < 56 && Math.abs(my - y) < 19) { hit = true; break; } }
      if (!hit) return cand[i]; } return l0; }
  function numShown(n) { var u = clamp((S.g - n.rollT) / KN.num.roll, 0, 1); return Math.round(n.from + (n.v - n.from) * eo(u)); }
  function dropNum(n) { var i = S.nums.indexOf(n); if (i < 0) return; S.nums.splice(i, 1); S.cnt.ladder[n.gold ? 3 : n.step]++; }
  /* FINISH GOLD: the killing blow's number turns gold, holds 250 ms, flies to the coin counter in 350 ms; the kill's coins are paid on arrival */
  function goldNum(f, coins, payAt) {   // payAt: an EXT death pays at its own end (the hold grows, the flight stays 350 ms)
    var n = f.num; if (!n || S.nums.indexOf(n) < 0) return false;
    n.gold = { t: S.g, coins: coins, paid: false, hold: Math.max(KN.num.goldHold, (payAt || 0) - KN.num.goldFly) }; n.step = 3; n.flashT = S.g; n.from = n.v; n.rollT = S.g - KN.num.roll; S.cnt.goldOut++; log('gold', coins); return true;
  }
  function coinTarget() { try { if (window.HUD && HUD.ready && HUD.target) { var p = HUD.target('coins'); if (p && isFinite(p.x)) return p; } } catch (e) { /* no frame */ } return { x: 1180, y: 40 }; }
  function goldEnd() { var T = coinTarget(); return { x: T.x, y: T.y + 30 }; }   // the counter's lower edge: the frame is drawn over the canvas, so the number ends where it is still seen
  function goldPos(n) {   // stage px of a number (with its flight to the counter)
    var x0 = clamp(OX0 + n.px * KK, 40, 1240), y0 = Math.max(104, OY0 + n.py * KK - 28 * eo(Math.min(S.g - n.born, 500) / 500)), g = n.gold;
    if (!g) return { x: x0, y: y0, u: 0 }; var a = S.g - g.t; if (!g.y0) { g.x0 = x0; g.y0 = y0; }
    if (a < g.hold) return { x: g.x0, y: g.y0, u: 0 };
    /* brief 080: it climbs straight up out of the fight band first (above y 300 before it moves sideways), then glides in to the counter from below: no other number is crossed, no hop over the counter */
    var u = clamp((a - g.hold) / KN.num.goldFly, 0, 1), e = eio(u), T = g.tg || (g.tg = goldEnd()), w = 1 - e, top = Math.min(g.y0 - 70, 250),
      p1x = g.x0, p1y = top, p2x = T.x - (T.x - g.x0) * 0.15, p2y = Math.min(top, T.y + 140);
    return { x: w * w * w * g.x0 + 3 * w * w * e * p1x + 3 * w * e * e * p2x + e * e * e * T.x, y: w * w * w * g.y0 + 3 * w * w * e * p1y + 3 * w * e * e * p2y + e * e * e * T.y, u: u };
  }
  /* brief 080: the gold number IS the coin: it lands on the counter and emits coin_land (no second coin hopping over it); the HUD counts up */
  function numStep() {   // pays the gold numbers that reached the counter; drops expired numbers
    S.nums.slice().forEach(function (n) {
      if (n.gold) { if (S.g - n.gold.t >= n.gold.hold + KN.num.goldFly) { if (!n.gold.paid) { n.gold.paid = true; var T = n.gold.tg || goldEnd(); if (n.gold.coins) { S.coins += n.gold.coins; emit('coin_land', { n: n.gold.coins, x: Math.round(T.x), y: Math.round(T.y) }); } S.cnt.goldIn++; log('goldin', n.gold.coins); } dropNum(n); } return; }
      if (S.g >= n.last + KN.num.life + (n.step === 3 ? 150 : 0) || S.g >= n.born + 2200) dropNum(n); });
    var G = S.group; if (G && S.g - G.last > KN.num.group) S.group = null;
  }
  function hitPoint(t, o) {   // where a number is born: on the body of the one hit (art px)
    if (o && o.hero) return { x: HX() + 2, y: 126 - 34 };
    if (t.tier) return { x: t.x - (t.off || 0) + (t.kb || 0) - 4, y: 126 + (t.dy || 0) - (t.hop || 0) - headOf(t) * 0.62 };
    return { x: (t.guard ? guardX(t) : t.x) + 2, y: (t.y || KN.crewY) - 32 };
  }
  function coin(n, wx, wy) { S.coins += n; var p = toS(wx, wy); emit('coin', { n: n, x: Math.round(clamp(p.x, 40, 1240)), y: Math.round(clamp(p.y, 110, 500)) });
    fx({ type: 'parts', x: wx, y: wy, n: Math.min(14, 4 + n), seed: (S.g | 0) + n, spd: [60, 200], ang: [-2.6, -0.5], grav: 520, life: 420, cols: [COL.gold, COL.goldD, COL.pale], streak: 0, size: 2 }); }
  function addXp(n) { S.xp += n; while (S.xp >= S.xpMax) { S.xp -= S.xpMax; S.xpMax = Math.round(S.xpMax * KN.xpGrow); S.lv++; var h = S.hero; h.max = Math.round(h.max * (1 + KN.lvHp)); h.hp = h.max; h.gh = h.max;
      S.flash = { col: '255,210,60', born: S.g, ms: 300 }; fx({ type: 'ring', x: HX(), y: 126, r0: 4, r1: 40, th: 3, sq: 0.3, col: COL.gold, life: 380 }); emit('levelup', { lv: S.lv }); log('special', 'levelup'); } }
  function after(ms, fn) { S.timers.push({ at: S.g + ms, fn: fn }); }

  /* ------------------------------------------------------------ enemies */
  function Foe(id, tier, x) {
    var T = KN.tier[tier]; this.id = id; this.tier = tier; this.T = T; this.h = tier === 'boss' ? null : E.foeH(id);   // the boss has NO sprite: only the Warden rig (warden.js) draws him
    var wi = (S.wave - 1) % 5, mul = (tier === 'boss' || tier === 'elite' || wi === 3 ? (tier === 'regular' ? 0.6 : 1) : 1 + KN.waveHp * wi) * (tier === 'boss' ? (1 + KN.wSeaHp * (S.sea - 1)) * (S.sea === 1 && KN.first ? KN.first.hp : 1) : Math.pow(KN.seaMul, S.sea - 1));   /* [318-A] */   // the boss's HP grows slower than our level (his fight stays 24-30 s)   // +15% a wave; the elite wave's own men are not scaled (the elite is the weight)
    this.bh = C2B[id] || null; if (this.bh && this.bh.hp) mul *= this.bh.hp;   // brief 080: a cast2 type's behaviour (blockFirst / speed, hp, hits / LOB with a fuse)
    this.max = Math.round(T.hp * mul); this.hp = this.max; this.gh = this.max; this.ghT = 0; this.dmg = Math.round(T.dmg * Math.pow(KN.seaMul, S.sea - 1) * (tier === 'boss' ? 1 : tier === 'fodder' ? KN.fodMul : KN.foeMul));
    this.x = x; this.tx = x; this.bx = x; this.st = 'walk'; this.x0 = x; this.walk0 = S.g; this.age = 0; this.windCd = rnd(300, 900); this.hitT = -9999; this.kb = 0; this.kbA = 0; this.kbT = -9999; this.ph = Math.random() * 6.28; this.dead = null; this.finish = false; this.num = null; this.head = tier === 'boss' ? 104 : 64; this.off = 0; this.hop = 0; this.dy = 0; this.ranged = !!(T.ranged && T.ranged[id]); if (tier === 'boss') this.hd = KN.wHd;
  }
  function alive() { return S.foes.filter(function (f) { return !f.dead && f.st !== 'leave'; }); }
  function atSlot(f) { return Math.abs(f.x - f.tx) < 0.5 && f.tx <= lastSlot() + 0.5; }
  function inReach() { var brk = S.boss && S.boss.breakOpen; return alive().filter(function (f) { return f.x <= lastSlot() + 14 && f.st !== 'arrive' && !(f.tier === 'boss' && (brk || f.st === 'enter' || f.st === 'roar')); }); }   // a broken boss is left for the finisher; nobody attacks during his entrance or his stage change   // a broken boss is left for the finisher
  function spawnWave() {
    var idx = (S.wave - 1) % 5, re = rightEdge() + 16, list;
    S.waveLive = true; emit('wave', { n: S.wave }); log('wave', S.wave); if (!S.run) runStart(); reviveCrew(); S.waveMin = S.hero.hp / S.hero.max; S.turn = 'us'; S.eIdx = 0;   // each wave opens with the captain's blow; then enemy A (the front man), B, C in turn
    if (idx === 4) {
      var f = new Foe('warden', 'boss', KN.bossX + gapOff()); f.st = 'enter'; f.tx = f.x; f.mt0 = S.g; S.foes.push(f); S.phase = 'boss';
      S.boss = { foe: f, name: KN.bossName, seg: 0, breakOpen: false, breakT: 0, breakStart: 0, moveN: 0, t0: S.g }; S.stat.minBoss = 1; S.rage = 1; S.rageV = 1; if (BOSSONLY) { S.hero.hp = S.hero.max; S.hero.gh = S.hero.max; S.swUsed = false; }   // ?boss=1: each test fight starts at full HP
      W.reset(); W.setStage(1); W.aim({ x: wX(f), y: 500, railTop: 398, deckTop: 440 }); W.play('enter', S.g);   // he drops from the moored ship's rail onto our deck
      emit('boss_in', { name: KN.bossName }); log('boss_in', KN.bossName); return;
    }
    var F3 = KN.tier.fodder.ids, WV = KN.waves, a = S.sea === 1 ? 0 : Math.floor(Math.random() * 3);
    if (idx === 0) list = [['fodder', F3[0]], ['fodder', F3[1]], ['fodder', F3[2]]];   // every sea opens on easy prey: a kill inside 2 s of the reward
    else if (idx === 3) list = [['elite', 'm1_chief']].concat(WV.elite.map(function (id) { return ['regular', id]; }));
    else list = WV[idx === 1 ? 'a' : 'b'].map(function (id, i) { return ['regular', WV[idx === 1 ? 'a' : 'b'][(i + a) % 3]]; });   // each wave of three: different ranges
    var NEW = c2keys(); if (NEW.length && idx >= 1 && idx <= 3) {   // brief 080 wave mix: sea 1 waves 1-2 old regulars only, wave 3 one new type, wave 4 two; from sea 2 one or two new types in every wave of regulars
      var nNew = S.sea === 1 ? (idx === 2 ? 1 : idx === 3 ? 2 : 0) : 1 + (Math.random() < 0.5 ? 1 : 0), slots = []; list.forEach(function (d, i) { if (d[0] === 'regular') slots.push(i); });
      var pool = NEW.slice().sort(function () { return Math.random() - 0.5; }); for (var q = 0; q < Math.min(nNew, slots.length); q++) list[slots[slots.length - 1 - q]] = ['regular', pool[q % pool.length]]; }
    list.forEach(function (d, i) { S.foes.push(new Foe(d[1], d[0], re + i * KN.gap)); });
    S.waveT0 = S.g;
    if (!(S.wave === 1 && S.g < 50) && xmod('arrive')) { var nw = S.foes.slice(-list.length), sl0 = slotsFor(nw.length); nw.forEach(function (f, i) { arrive(f, i, (i < sl0.length ? sl0[i] : sl0[sl0.length - 1] + KN.gap * (i - sl0.length + 1)) + gapOff()); }); holdAt('arrive'); }   // EXT.arrive: rope, plank, jump
    if (S.wave === 1 && S.g < 50) {   // the hook: one enemy is already at the captain's blade, the swing is in the air
      var a0 = S.foes[S.foes.length - 3], b0 = S.foes[S.foes.length - 2], c0 = S.foes[S.foes.length - 1];
      a0.x = a0.tx = KN.slots3[0]; a0.st = 'idle'; a0.x0 = undefined; b0.x = b0.x0 = 400; c0.x = c0.x0 = 450; takeTok('captain', 'captain'); S.hero.act = { k: 'atk', t: 60, kind: 'c', hit: false, crit: true, tg: a0, cx: a0.x - KN.reach }; S.hero.cd = KN.swingEvery;
    }
  }
  /* EXT.arrive.pick(info) per enemy of a new wave: during ms he cannot be hit or act; he is drawn where at(t01) says, extra(ctx, t01) behind him */
  function arrive(f, i, ax) {
    var info = { id: f.id, slotX: stX(ax), feetY: OY0 + (126 + KN.feet[i % 3] + (DEPTH && i === 1 ? KN.sp.dy : 0)) * KK, h: Math.round(headOf(f) * KK), tier: f.tier, index: i, wave: S.wave, sea: S.sea, shipRail: shipRail() };
    var r = xcall('arrive', function (m) { return m.pick ? m.pick(info) : null; }); if (!r || !(r.ms > 0) || typeof r.at !== 'function') return;
    f.arr = { o: r, info: info, t0: S.g, ms: clamp(r.ms, 100, 4000) }; f.st = 'arrive'; f.x = f.tx = ax; f.x0 = undefined; S.cnt.arrive = (S.cnt.arrive || 0) + 1; log('arrive', r.kind || '?');
  }
  function shipRail() { return { x: 1120, y: 326 + Math.round(Math.sin(S.g / 1500) * 2), x0: 572, x1: 1270, bob: Math.round(Math.sin(S.g / 1500) * 2) }; }   // the moored ship's real gunwale (buildBackdrop: hull from stage y 330, bow at x 552)
  function arrAt(f, u) { var p = null; try { p = f.arr.o.at(clamp(u, 0, 1)); } catch (e) { xfail('arrive', e); f.arr = null; } return p && isFinite(p.x) && isFinite(p.y) ? p : null; }
  function arriveStep(f) { var A = f.arr; if (A && S.g - A.t0 < A.ms) return; var p = A ? arrAt(f, 1) : null; f.arr = null; f.st = 'idle'; f.age = 0; if (p) f.x = (p.x - OX0) / KK; }   // he lands; if not on his spot he walks the rest
  function drawArrive(f) { var A = f.arr, u = clamp((S.g - A.t0) / A.ms, 0, 1), p = arrAt(f, u); if (!p) return;
    V.save(); V.setTransform(1, 0, 0, 1, OX - OX0, OY - OY0);
    try { if (A.o.extra) A.o.extra(V, u); } catch (e) { xfail('arrive', e); f.arr = null; V.restore(); V.setTransform(1, 0, 0, 1, 0, 0); return; }
    V.restore(); V.setTransform(1, 0, 0, 1, OX - OX0, OY - OY0); bodyFn(f)(V, p.x, p.y, { pose: p.pose, rot: p.rot || 0, sx: (p.sx || 1) * (f.dsc || 1), sy: (p.sy || 1) * (f.dsc || 1) }); V.setTransform(1, 0, 0, 1, 0, 0); V.globalAlpha = 1; }
  function computeFinish() {
    var r = inReach(), allLow = S.waveMode === 'together' && r.length > 0 && r.every(function (f) { return f.hp <= f.max * KN.finishAll; });
    S.foes.forEach(function (f) { if (f.dead) { f.finish = false; return; } if (f.tier === 'boss') { f.finish = !!(S.boss && S.boss.breakOpen); return; } f.finish = f.hp <= f.max * KN.finishOne || (allLow && r.indexOf(f) >= 0); });
  }
  function winder() { var w = null, wu = -1; S.foes.forEach(function (f) { if (f.dead) return; var u = -1, big = false;
      if (f.tier === 'boss') return;   // the Warden draws his own warnings (the slam's red zone, the reach's dotted arc)
      if (f.st === 'wind' && f.rg === 'MELEE') u = clamp(f.age / f.tellMs, 0, 1); else if (f.st === 'dash') u = 1;
      if (u < 0) return; if (big) u += 2; if (u > wu) { wu = u; w = { f: f, u: clamp(big ? u - 2 : u, 0, 1), big: big }; } }); return w; }
  function front() { var a = alive(); return a.length ? a[0] : null; }
  function finishExists() { var f = front(); return !!(f && f.finish && atSlot(f)); }

  function segFloor() { var b = S.boss; return b ? Math.round(b.foe.max * (1 - (b.seg + 1) / KN.bossSegs)) : 0; }
  function dmgFoe(f, d, o) {
    o = o || {}; d = Math.max(1, Math.round(d));
    if (C2 && !o.crew && (!o.by || o.by === 'captain')) { var c2d = c2g(function (m) { return m.dmg ? m.dmg(d, o, Math.round(stX(f.x)), f.tier) : 0; }); if (c2d) d = Math.max(1, Math.round(c2d)); }   // brief 266: a reward weapon's POWER scales the captain's own blows (chest2.js)
    if (f.bh && f.bh.blockFirst && !f.blocked && f.tier !== 'boss' && !f.dead) { f.blocked = true; f.blockT = S.g; f.hitT = S.g; f.kbA = (f.bh.blockSlide || 10) / KK; f.kbT = S.g; S.cnt.block = (S.cnt.block || 0) + 1; log('block', f.id); emit('block', { id: f.id, by: o.by || 'captain', x: Math.round(stX(f.x)) }); return; }   // the Shieldman: the first blow is blocked (0 damage, BLOCK, he slides back)
    if (f.tier === 'boss' && f.open) { d = Math.round(d * KN.openMul); o.open = true; }   // he is open after his own attack has landed (brief 087: its number is gold and a step bigger)
    if (f.tier === 'boss' && S.boss) { var fl = segFloor() + 1; if (f.hp - d < fl) d = Math.max(0, f.hp - fl); if (d <= 0) { f.hitT = S.g; return; } }
    var kills = f.tier !== 'boss' && f.hp - d <= 0, hp0 = f.hp;
    f.hp = Math.max(0, f.hp - d); f.hitT = S.g; f.ghT = S.g; var fl = feel(d, f.max, { kill: kills }); f.flashMs = fl.flash; f.kbA = (f.tier === 'boss' && f.st === 'atk' ? 0 : fl.kb / KK); f.kbT = S.g; addNum(f, d, o); log('hit', d);   // the ladder: flash, knock-back, hit-stop, shake
    emit('hit', { amount: d, by: o.by || (o.crew ? 'crew' : 'captain'), target: f.id, crit: !!o.crit });
    if (f.tier === 'boss' && o.crit) bossHurt(f);   // HURT on crits (and card hits); a basic hit only flashes his parts white
    if (!o.crew) star(f.x - f.off - 14, 126 - (f.tier === 'boss' ? 56 : 32), o.crit ? 11 : 6, o.crit ? COL.gold : COL.pale); else fx({ type: 'star', x: f.x - f.off - 14, y: 126 - 34, L: 4, col: COL.pale, life: 90 });
    if (f.hp <= 0) killFoe(f, { fin: false, blow: { d: d, hp0: hp0, crit: !!o.crit } });
  }
  function killFoe(f, o) {
    if (holder(f) && !countering(f)) relTok(f);
    f.hp = 0; f.dead = { t: S.g, vx: 200 + rnd(0, 120), vy: -280 - rnd(0, 80), inClip: !!o.inClip }; if (S.atk === f) S.atk = null;
    var xd = !o.wpn && !o.own && (!o.inClip || o.clipX !== undefined) && (f.tier === 'regular' || f.tier === 'elite') ? extDeath(f, o) : null; f.dead.ext = xd;   // brief 086: a kill by the m4 weapon card keeps that weapon's own death   // EXT.death: a rare death replaces the fall; a card's kill too when the slice draws that clip's figures (the clip's own death is then hidden)
    var p = toS(f.bx, 126 - 30); emit('kill', { id: f.id, x: Math.round(p.x), y: Math.round(p.y), finisher: !!o.fin, cause: xd ? xd.cause : undefined, rare: !!xd }); log('kill', f.id + (o.fin ? ' finisher' : ''));
    if (f.T.coin) { var cn = Math.round(f.T.coin * (o.fin ? 2 : 1) * tm('coins'));   /* [317-6] */ if (!goldNum(f, cn, xd ? xd.o.ms : 0)) { if (xd) after(xd.o.ms, function () { coin(cn, f.bx, 126 - 30); }); else coin(cn, f.bx, 126 - 30); } } addXp(f.T.xp);   // FINISH GOLD pays when the number reaches the counter (an EXT death: at its end)
    if (!o.inClip) star(f.x - 4, 126 - 30, 12, COL.pale);
    if (f.tier !== 'boss') plg(function (m) { m.kill({ id: f.id, tier: f.tier, x: Math.round(p.x), y: Math.round(p.y) }); });   // brief 090: enemies sometimes drop what they hold
  }

  /* EXT.death.pick(info): cause = 'last' (no enemy of the wave left alive), else 'overkill' (the blow >= 2x his remaining HP and >= 25% of his max), else 'crit', else 'plain' */
  function causeOf(f, o) { var bl = o.blow || {}; if (!alive().length) return 'last'; if (bl.d >= 2 * bl.hp0 && bl.d >= 0.25 * f.max) return 'overkill'; return bl.crit ? 'crit' : 'plain'; }
  function feetYOf(f) { return OY0 + (126 + (f.dy || 0)) * KK; }
  /* ---- brief 080: EXT.cast2, three new regulars (Shieldman, Deck Rat, Fuse Bosun) */
  var C2B = {};
  function cast2Install() { var L = window.EXT && window.EXT.cast2; if (!L || !L.length) return; try { if (L.install) L.install(); } catch (e) { xfail('cast2', e); return; }
    L.forEach(function (c) { try { if (!window.RIG || !window.RIG.FOE || !window.RIG.FOE[c.key]) return; C2B[c.key] = c.behave || {}; KN.range[c.key] = (c.behave && c.behave.range) || 'MELEE'; if (KN.tier.regular.ids.indexOf(c.key) < 0) KN.tier.regular.ids.push(c.key); } catch (e) { xfail('cast2', e); } }); }
  function c2keys() { return Object.keys(C2B); }
  function c2fx() { var L = window.EXT && window.EXT.cast2; return L && L.fx && !XOFF.cast2 ? L.fx : null; }
  function bodyFn(f) {   // body(ctx, x, feetY, o): HIS sprite, feet at (x, feetY) stage px; o = { pose 'idle'|'hurt'|'walk', rot (rad, round the feet), sx, sy, alpha, tint, clip [x0,y0,x1,y1] of his body box }
    return function (ctx, x, feetY, o) { o = o || {}; var an = o.pose === 'hurt' ? 'hit' : o.pose === 'walk' ? 'walkin' : 'idle', tk = o.pose === 'hurt' ? 1 : o.pose === 'walk' ? Math.floor(S.g / 60) % Math.max(1, P.len(f.h, 'walkin')) : Math.floor(S.g / 100 + (f.ph || 0)) % Math.max(1, P.len(f.h, 'idle')),
      img = E.spr(f.h, an, tk, true, undefined, o.tint ? 'fill:' + o.tint : ''), bb = bbox(f.h, an, tk, true);
      ctx.save(); ctx.imageSmoothingEnabled = false; if (o.alpha !== undefined) ctx.globalAlpha *= clamp(o.alpha, 0, 1);
      ctx.translate(x, feetY); if (o.rot) ctx.rotate(o.rot); ctx.scale(KK * (o.sx === undefined ? 1 : o.sx), KK * (o.sy === undefined ? 1 : o.sy));
      if (o.clip) { var c = o.clip, w = bb.r - bb.l + 1, h = bb.top + 1; ctx.beginPath(); ctx.rect(bb.l + c[0] * w, -bb.top + c[1] * h, (c[2] - c[0]) * w, (c[3] - c[1]) * h); ctx.clip(); }
      ctx.drawImage(img, -100, -130); ctx.restore(); }; }
  function extDeath(f, o) {
    if (!xmod('death')) return null; var cause = causeOf(f, o), bl = o.blow || {};
    var info = { id: f.id, x: o.clipX !== undefined ? o.clipX : stX(f.x - (f.off || 0) + (f.kb || 0)), feetY: feetYOf(f), h: Math.round(headOf(f) * KK), facing: -1, tier: f.tier, cause: cause, dmg: Math.round(bl.d || 0), hpMax: f.max, body: bodyFn(f), now: S.g };
    var r = S.forceDeath && xmod('death') && xmod('death').make ? xcall('death', function (m) { var k = S.forceDeath; S.forceDeath = null; return m.make(k, info); }) : xcall('death', function (m) { return m.pick ? m.pick(info) : null; });
    if (!r || !(r.ms > 0) || typeof r.draw !== 'function') return null;
    r.ms = clamp(r.ms, 100, 3000); if (r.slow && r.slow.k > 0) S.slow = { t: 0, dur: clamp(r.slow.ms || 350, 50, 1500), low: clamp(r.slow.k, 0.05, 1), inn: 40, out: 80 };   // the world slows (world time: the death slows with it)
    S.cnt.xdeath = (S.cnt.xdeath || 0) + 1; log('xdeath', f.id + ' ' + cause); return { o: r, info: info, cause: cause };
  }
  function drawXDeaths() { S.foes.forEach(function (f) { if (f.dead && f.dead.ext) drawXDeath(f); }); }   // one layer over every enemy, clipped to the fight band
  function drawXDeath(f) { var xd = f.dead.ext, a = S.g - f.dead.t; if (a < 0 || a >= xd.o.ms) return;
    V.save(); try { V.setTransform(1, 0, 0, 1, 0, 0); V.beginPath(); V.rect(0, 92, 1280, 424); V.clip(); V.setTransform(1, 0, 0, 1, OX - OX0, OY - OY0); xd.o.draw(V, a, xd.info); } catch (e) { xfail('death', e); f.dead.ext = null; } V.restore(); V.setTransform(1, 0, 0, 1, 0, 0); V.globalAlpha = 1; V.filter = 'none'; }
  function kbOf(f) { var a = S.g - f.kbT; if (a < 0 || a > 420) return 0; return f.kbA * (a < 70 ? eo(a / 70) : 1 - eio((a - 70) / 350)); }   // knocked back fast, decelerating; drifts home
  function busy(f) { return /wind|dash|strike|shoot|cast|reach/.test(f.st); }   // one attacker at a time: the next may start his tell while the first hops back
  function heroFree() { var h = S.hero; return !h.act && !h.ret && S.g - h.dodgeT > KN.dodgeMs && !S.clip; }
  /* ---- THE ACTION TOKEN (brief 073): one main action at a time; 180 ms of stillness between main actions */
  function tokFree() { return !S.tok && S.g >= S.tokAt && !S.held; }
  function takeTok(who, kind) { if (S.tok) { log('overlap', S.tok.kind + ' / ' + kind); relTok(); } S.tok = { who: who, kind: kind, t0: S.g, n: ++S.tokN }; log('mainS', S.tokN + ' ' + kind); }
  function relTok(who) { if (!S.tok || (who !== undefined && S.tok.who !== who)) return; log('mainE', S.tok.n + ' ' + S.tok.kind); var k = S.tok.kind; S.tok = null; S.tokAt = S.g + KN.mainGap; S.turn = /^(enemy|boss)/.test(k) ? 'us' : 'them'; }
  function holder(f) { return !!(S.tok && S.tok.who === f); }
  function schedule() {   // who takes the free token: a queued card first (it waits at most one main action), then the side whose turn it is, else the other side
    if (!tokFree() || S.clip || S.phase === 'pushed' || S.phase === 'defeat' || !S.started) return;
    for (var i = 0; i < 4; i++) if (cards[i].queued && cards[i].ready && canFire()) { fire(i); return; }
    var b = S.boss; if (b && b.breakOpen) { autoCards(); return; }   /* [317-B2] a QUEUED tap fires in the BREAK in MANUAL too (autoCards fires queued cards first, the rest only on AUTO) */   // a BREAK is answered by a card (or the captain's finisher, bossUpdate)
    var us = function () { if (S.auto && autoCards()) return true; return heroStart(); }, them = function () { return enemyStart(); };
    if (S.turn === 'us') { if (!us()) them(); } else if (!them()) { if (b && b.next) heroStart(); else us(); }   // while the Warden counts down to his move only a basic fits in: cards wait for our turn
  }
  function enemyStart() {   // the next enemy in turn (round robin) who stands on his spot starts his attack
    var a = alive().filter(function (f) { return f.st === 'idle' && atSlot(f) && (f.tier !== 'boss' || f.landed); }); if (!a.length || S.held || S.solo) return false;
    var f = a[S.eIdx++ % a.length]; if (f.tier === 'boss') return bossTurn(f); foeStart(f); return true;
  }
  function foeStart(f) {
    var wi = (S.wave - 1) % 5, hv = (f.tier === 'regular' || (f.tier === 'elite' && S.g - (S.waveT0 || 0) >= 2500)) && wi >= 1 && wi <= 3 && S.heavyWave !== S.wave + '/' + S.sea && S.g - (S.waveT0 || 0) >= KN.heavy.after && (!S.solo || S.holdOn === 'heavy' || S.solo === f);   // brief 080: ONE heavy blow per wave (waves 2-4 of a sea)
    var rg = hv ? 'MELEE' : rangeOf(f); takeTok(f, 'enemy ' + f.id + ' ' + rg + (hv ? ' heavy' : ''));
    f.st = 'wind'; f.age = 0; f.atkN = (f.atkN || 0) + 1; f.skill = !hv && f.tier === 'regular' && (rg === 'MELEE' || rg === 'GUN') && f.atkN % 3 === 2; f.rg = rg; f.heavy = hv; f.off0 = 0;
    if (hv) { S.heavyWave = S.wave + '/' + S.sea; S.cnt.heavy = (S.cnt.heavy || 0) + 1; log('heavy', f.id); }
    var bh = f.bh || {}; f.spd = bh.speed || 1;
    f.tellMs = hv ? KN.heavy.tell : bh.fuseMs && rg === 'LOB' ? bh.fuseMs : rg === 'GUN' ? KN.gunAim : rg === 'LOB' ? KN.lobTell : rg === 'REACH' ? KN.reachTell : (f.tier === 'regular' ? KN.tellMs : Math.max(KN.tellMs, f.T.tell)); if (f.skill) f.tellMs += 220; if (f.spd > 1 && !hv) f.tellMs = Math.round(f.tellMs / 1.3);
    f.tgt = !hv && (rg === 'GUN' || rg === 'LOB' || rg === 'REACH') ? pickTarget(KN.toCrewR) : null;
    f.preC = !hv && rg === 'MELEE' && f.tier !== 'elite' && !S.solo && Math.random() < KN.toCrew ? pickTarget(1) : null;   // the melee target is chosen at the tell (same odds as before), so the intent can show it
    if (hv && S.holdOn === 'heavy') { S.held = true; S.holdOn = null; S.solo = f; }
    f.intentDone = false; f.intent = intentOf(f); S.cnt.intent++; if (S.holdOn === rg) { S.held = true; S.holdOn = null; S.solo = f; }
  }
  function countering(f) { var a = S.hero.act; return !!(a && a.k === 'counter' && a.f === f); }
  function foeDone(f) { f.st = 'idle'; f.age = 0; f.off = 0; f.hop = 0; if (!countering(f)) relTok(f); }   // a counter keeps the token until the captain is home
  function foeUpdate(f, dt) {
    f.age += dt; f.kb = kbOf(f);
    if (S.g - f.ghT > 240) f.gh += (f.hp - f.gh) * Math.min(1, dt / 140);
    if (f.dead) return;
    if (f.st === 'leave') { f.x += dt * 0.3; return; }
    if (f.st === 'arrive') { f.bx = f.tx; arriveStep(f); return; }
    if (f.tier === 'boss') { bossAI(f, dt); return; }
    if (f.st === 'idle' || f.st === 'walk') {
      var dist = Math.abs(f.x - f.tx);
      if (f.x0 !== undefined && f.st === 'walk' && S.g - f.walk0 <= KN.walkInMs) { var wu = clamp((S.g - f.walk0) / KN.walkInMs, 0, 1); f.x = f.x0 + (f.tx - f.x0) * eo(wu); if (wu >= 1) { f.x = f.tx; f.st = 'idle'; f.age = 0; f.x0 = undefined; } }   // the next wave walks in over 700 ms, in stance on arrival
      else if (dist > 0.3) { f.x0 = undefined; f.st = 'walk'; var sp = KN.walk * (f.spd || (f.bh && f.bh.speed) || 1) * dt * clamp(dist / 18, 0.22, 1); f.x = f.x > f.tx ? Math.max(f.tx, f.x - sp) : Math.min(f.tx, f.x + sp);   // he walks in and slows into his spot
        if (Math.abs(f.x - f.tx) <= 0.3) { f.x = f.tx; f.st = 'idle'; f.age = 0; } }
      else if (f.st === 'walk') { f.x = f.tx; f.st = 'idle'; f.age = 0; }
    }
    f.bx = f.x - f.tx > 24 ? f.x : f.tx;   // bars and numbers sit over the slot
    if (f.st === 'stagger' || f.st === 'countered') return;
    f.leadV = (f.leadV || 0) + ((holder(f) && f.st !== 'idle' ? KN.lead : 0) - (f.leadV || 0)) * Math.min(1, dt / 90);   // the star steps 12 px forward for his attack
    if (f.st === 'idle') return;
    var T = f.T;
    if (f.st === 'wind' && f.heavy) f.off = KN.heavy.step * eo(f.age / 240);   // the heavy: he steps out of the line first
    if (f.st === 'wind') { if (f.age >= f.tellMs) { f.struck = false;
        if (f.rg === 'GUN') { if (!f.tgt) tryGuard(f.id, capShare(f)); f.st = 'shoot'; f.age = 0; f.shots = f.skill ? 2 : 1; gunShot(f, f.tgt, gunD(f) * (f.skill ? 0.7 : 1), f.x - 22, 126 - 34); }                 // GUN: aimed with a red sight line, a tracer crosses in 80 ms
        else if (f.rg === 'LOB') { if (!f.tgt) tryGuard(f.id, capShare(f)); f.st = 'cast'; f.age = 0; f.thrownT = S.g; lobShot(f.tgt, KN.lobDmg * seaK() * KN.foeMul, f.x - 12, 126 - 44, COL.woodL, false, f.id, KN.lobSplash * seaK() * KN.foeMul); }                                                 // LOB: a bomb on an arc, its shadow on the deck
        else if (f.rg === 'REACH') { if (!f.tgt && !heroFree()) return; if (!f.tgt) tryGuard(f.id, capShare(f)); f.st = 'reach'; f.age = 0; f.rt = f.tgt; }                                                       // REACH: the chain crosses the gap, he stays home
        else { var c = f.preC && !f.preC.down ? f.preC : null;   // MELEE: he runs at the captain, or at a crew mate (chosen at the tell)
          if (!c && !heroFree()) return;   // (with the token the captain is always home here)
          f.tgtC = c; f.cx = (c ? c.x : HX()) + KN.foeReach + (f.tier === 'elite' ? 6 : 0); f.st = 'dash'; f.age = 0; f.off0 = f.off || 0; if (!c && !f.heavy) tryGuard(f.id, capShare(f));
          f.dashMs = clamp((f.x - f.cx) / (KN.slots3[0] - KN.heroX - KN.foeReach) * (f.tier === 'regular' ? KN.sprintMs : T.dash) / (f.spd || 1), 70, KN.dashMax);   // same speed at every gap; never over 300 ms
          fx({ type: 'dust', x: f.x + 6, y: 126, n: 7, dir: 1, seed: (S.g | 0) % 97, life: 320 }); } } return; }
    if (f.st === 'dash') { var u = Math.min(1, f.age / f.dashMs), o0 = f.off0 || 0; f.off = o0 + (f.x - o0 - f.cx) * ei(u); if (f.skill && f.id === 'm1_keg') f.hop = Math.sin(u * Math.PI) * 20;      // the sprint: eases in, snaps onto him
      if (u > 0.3 && !f.dust2) { f.dust2 = true; fx({ type: 'dust', x: f.x - f.off + 8, y: 126, n: 5, dir: 1, seed: 21, life: 260 }); }
      if (u >= 1) { f.st = 'strike'; f.age = 0; f.hop = 0; f.dust2 = false; var d = f.dmg;
        if (f.skill && f.id === 'm1_keg') { d *= 1.4; fx({ type: 'ring', x: f.cx - 6, y: 126, r0: 4, r1: 26, th: 2, sq: 0.3, col: COL.dust, life: 260 }); }
        if (!f.heavy && f.bh && f.bh.hits >= 2) { d *= 0.55; after(110, function () { if (S.phase !== 'pushed' && !S.clip) meleeHit(f, f.dmg * 0.55); }); fx({ type: 'arc', x: f.cx - 14, y: 126 - 22, r: 11, a0: 2.0, a1: 4.3, th: 3, life: 180, col: '#FF8A5A', edge: '#FFFFFF', deep: '#7A1622' }); }   // the Deck Rat: two quick knife cuts
        if (f.skill && f.id === 'm1_swinger') { d *= 0.6; after(120, function () { if (S.phase !== 'pushed' && !S.clip) meleeHit(f, f.dmg * 0.6); }); fx({ type: 'arc', x: f.cx - 16, y: 126 - 30, r: 16, a0: 2.0, a1: 4.3, th: 4, life: 220, col: '#FF8A5A', edge: '#FFFFFF', deep: '#7A1622' }); }   // swinger: a two-cut spin
        if (f.heavy) { d = heavyD(); fx({ type: 'arc', x: f.cx - 20, y: 126 - 32, r: 22, a0: 1.9, a1: 4.4, th: 7, life: 260, col: '#FF5A4A', edge: '#FFE0C0', deep: '#7A1622' }); fx({ type: 'ring', x: f.cx - 10, y: 126, r0: 4, r1: 30, th: 2, sq: 0.3, col: COL.dust, life: 300 }); }
        else fx({ type: 'arc', x: f.cx - 20, y: 126 - 30, r: 14, a0: 2.2, a1: 4.1, th: 4, life: 200, col: '#FF5A4A', edge: '#FFE0C0', deep: '#7A1622' });
        if (f.heavy) { f.intentDone = true; S.curBy = f.id; S.cnt.meleeCap = (S.cnt.meleeCap || 0) + 1; hurtHero(d, { heavy: true }); emit('heavy', { by: f.id, amount: d, share: Math.round(d / S.hero.max * 1000) / 1000 }); if (S.holdOn === 'heavyhit') { S.held = true; S.holdOn = null; } } else
        meleeHit(f, f.tier === 'elite' && !f.tgtC && !guardedBy(f.id) ? share(d) : d); } return; }
    if (f.st === 'strike') { if (f.age >= KN.strikeMs) { f.st = 'back'; f.age = 0; } return; }
    if (f.st === 'back') { var v = Math.min(1, f.age / (KN.hopMs / (f.spd || 1))); f.off = (f.x - f.cx) * (1 - eo(v)); f.hop = Math.sin(v * Math.PI) * KN.hopH; if (v >= 1) { f.off = 0; f.hop = 0; f.st = 'settle'; f.age = 0; fx({ type: 'dust', x: f.x, y: 126, n: 4, dir: -1, seed: 3, life: 240 }); } return; }   // hop back in an arc, slowing into his spot
    if (f.st === 'settle') { if (f.age >= KN.settleMs) foeDone(f); return; }
    if (f.st === 'reach') { if (reachStep(f, f.dmg, f.x - 16, 126 - 30)) { f.st = 'settle'; f.age = -KN.reachSettle + KN.settleMs; } return; }
    if (f.st === 'cast') { if (f.age >= KN.lobFly) f.intentDone = true; if (f.age >= KN.lobFly + KN.lobAfter) foeDone(f); return; }
    if (f.st === 'shoot') { if (f.age >= KN.gunFly + (f.shots > 1 ? 200 : 0)) f.intentDone = true; if (f.shots > 1 && f.age >= 200 && !f.struck) { f.struck = true; gunShot(f, f.tgt, gunD(f) * 0.7, f.x - 22, 126 - 34); }
      if (f.age >= KN.gunFly + KN.gunRecoil + (f.shots > 1 ? 200 : 0)) foeDone(f); }
  }
  function heavyD() { return Math.round(S.hero.max * KN.heavy.share); }
  function rangeOf(f) { return KN.range[f.id] || 'MELEE'; }
  /* ---- INTENT NUMBERS (brief 078): what the attacker is about to deal, and to whom. hits = [{ who (null = the captain, or a crew mate), d }] */
  function intentOf(f) {
    var rg = f.rg, sk = f.skill, hits = [];
    if (f.heavy) hits = [{ who: null, d: heavyD() }];
    else if (rg === 'MELEE') { var d = f.dmg * (sk && f.id === 'm1_keg' ? 1.4 : 1) * (sk && f.id === 'm1_swinger' ? 1.2 : 1), c = f.preC; if (!c && f.tier === 'elite' && standing().length) { var part = Math.round(d * KN.crewShare); hits = [{ who: null, d: d - part }, { who: standing()[standing().length - 1], d: part }]; } else hits = [{ who: c || null, d: d }]; }
    else if (rg === 'GUN') hits = [{ who: f.tgt || null, d: gunD(f) * (sk ? 1.4 : 1) }];
    else if (rg === 'LOB') { hits = [{ who: f.tgt || null, d: KN.lobDmg * seaK() * KN.foeMul }]; var nb = f.tgt ? null : standing()[0]; hits.push({ who: f.tgt ? null : nb, d: KN.lobSplash * seaK() * KN.foeMul }); if (!f.tgt && !nb) hits.pop(); }
    else hits = [{ who: f.tgt || null, d: f.dmg }];
    hits.forEach(function (h) { h.d = Math.round(h.d); });
    return { v: hits.reduce(function (s, h) { return s + h.d; }, 0), hits: hits, t0: S.g };
  }
  function wStg() { return S.boss ? KN.wStage[Math.min(2, S.boss.seg)] * (S.sea === 1 && KN.first ? KN.first.dmg : 1) : 1; }   // [318-A] x the first boss's beginner knob   // brief 088: every Warden blow x his stage's multiplier (no number scaled his damage by stage; stageSpd is read nowhere)
  function bossIntent(f) {   // the Warden's coming move: the same, from his declared targets
    var sea = (1 + KN.wSeaDmg * (S.sea - 1)) * KN.wDmg * wStg(), T = f.tgts || [], mv = f.move, hits = [];
    if (mv === 'swing') { var d = KN.tier.boss.dmg * sea, st = standing(); if (st.length) { var part = Math.round(d * KN.crewShare); hits = [{ who: null, d: d - part }, { who: st[st.length - 1], d: part }]; } else hits = [{ who: null, d: d }]; }
    else if (mv === 'throw') hits = [{ who: T[0] && !T[0].down ? T[0] : null, d: KN.throwDmg * sea }];
    else if (mv === 'reach') { if (T[0] && !T[0].down) hits.push({ who: T[0], d: KN.throwDmg * sea }); hits.push({ who: null, d: KN.throwDmg * sea }); }
    else if (mv === 'slam') { hits = [{ who: null, d: S.hero.max * KN.blowDmg * wStg() }]; T.slice(1).forEach(function (m) { if (m && !m.down) hits.push({ who: m, d: KN.throwDmg * sea * 0.5 }); }); }
    hits.forEach(function (h) { h.d = Math.round(h.d); });
    return { v: hits.reduce(function (s, h) { return s + h.d; }, 0), hits: hits, t0: S.g };
  }
  function shatterIntent(f) { var it = f.intent; if (!it || it.shat) return; it.shat = S.g; holdAt('shatter'); S.cnt.shatter++; log('fb', 'intent_shatter'); }
  function intentLive(f) {   // shown from the tell until the blow lands (or shatters on a dodge)
    if (f.dead || !f.intent || S.clip || S.phase === 'defeat') return false; var it = f.intent;
    if (it.shat) return S.g - it.shat < 360;
    if (f.tier === 'boss') return f.st === 'atk' && f.cts && f.cts.some(function (c) { return !c.done; });
    return !f.intentDone && /wind|dash|strike|shoot|cast|reach/.test(f.st);
  }
  function seaK() { return Math.pow(KN.seaMul, S.sea - 1); }
  function gunD(f) { return f.tier === 'regular' ? KN.gunDmg * seaK() * KN.foeMul : f.dmg; }
  /* ---- the four ranges' shots, shared by both sides. A target is a foe (ours hit them), a crew mate, or null = the captain */
  function tgtPos(t) { if (!t) return { x: HX() + 6, y: 126 - 32, gy: 126 }; if (t.tier) return { x: t.x - t.off - 6, y: 126 - 32 + (t.dy || 0), gy: 126 + (t.dy || 0) }; return { x: t.x + 8, y: KN.crewY - 30, gy: KN.crewY }; }
  function landOn(t, d, foeSide, knock, by) {   // damage on arrival
    S.curBy = by || S.curBy;
    if (foeSide) { if (t && !t.dead && t.st !== 'leave') dmgFoe(t, d, { crew: true, by: by }); return; }
    if (t && !t.down) { hurtCrew(t, d); return; } hurtHero(d, {}); if (knock) S.hero.knockT = S.g;
  }
  function gunShot(src, t, d, x0, y0, foeSide) {   // flintlock: muzzle flash, a tracer that crosses in 80 ms, a puff and a small knock
    var p = tgtPos(t); fx({ type: 'star', x: x0, y: y0, L: 8, col: COL.fire, life: 100 }); fx({ type: 'puff', x: x0, y: y0, r: 4, col: COL.smokeL, life: 220 });
    S.shots.push({ kind: 'tracer', crew: !!foeSide, x0: x0, y0: y0, x1: p.x, y1: p.y, born: S.g, dur: KN.gunFly, col: foeSide ? '#FFF4A0' : COL.fire, hit: function () { landOn(t, d, foeSide, true, src && src.id); var q = tgtPos(t); fx({ type: 'puff', x: q.x, y: q.y, r: 6, col: COL.smokeL, life: 260 }); fx({ type: 'star', x: q.x, y: q.y, L: 5, col: COL.fire, life: 90 }); } });
  }
  function lobShot(t, d, x0, y0, col, foeSide, by, splash) {   // a bomb or bolt on an arc over 450 ms; its shadow runs along the deck to where it lands; a small blast
    var p = tgtPos(t); S.shots.push({ kind: 'lob', x0: x0, y0: y0, x1: p.x, y1: p.gy - 6, gy0: 126, gy1: p.gy, born: S.g, dur: KN.lobFly, arc: 56, col: col, shadow: 1, foeSide: !!foeSide,
      hit: function () { var qq = tgtPos(t); emit('blast', { x: Math.round(stX(qq.x)), y: Math.round(OY0 + qq.gy * KK), by: by || '' }); landOn(t, d, foeSide, false, by); if (splash && !foeSide) { if (t) landOn(null, splash, false, false, by); else { var nb = standing()[0]; if (nb) landOn(nb, splash, false, false, by); } } /* LOB splash: 20 to the neighbour */ var q = tgtPos(t); fx({ type: 'ring', x: q.x, y: q.gy, r0: 3, r1: 22, th: 2, sq: 0.35, col: COL.fire, life: 280 }); fx({ type: 'parts', x: q.x, y: q.gy - 6, n: 10, seed: (S.g | 0) % 77, spd: [60, 180], ang: [-2.8, -0.3], grav: 520, life: 340, cols: [COL.fire, COL.orange, COL.smokeL], streak: 0.02, size: 1 }); fx({ type: 'star', x: q.x, y: q.gy - 8, L: 7, col: COL.fire, life: 110 }); } });
  }
  function reachStep(f, d, hx, hy) {   // REACH: out in 140 ms (ease-out), hit, hold, back in 260 ms (ease-in). Returns true when done.
    var a = f.age, O = KN.reachOut, Hd = KN.reachHold, I = KN.reachIn, t = f.rt && !f.rt.down ? f.rt : null, p = tgtPos(t);
    f.chain = { x0: hx, y0: hy, x1: p.x + 4, y1: p.y + 4, u: a < O ? eo(a / O) : a < O + Hd ? 1 : 1 - ei((a - O - Hd) / I), boss: f.tier === 'boss' };
    if (a >= O && !f.struck) { f.struck = true; S.curBy = f.id; f.intentDone = true; if (!t && !guardedBy(f.id) && Math.random() < KN.dodge) dodge(f); else landOn(t, d, false, true, f.id); fx({ type: 'star', x: p.x, y: p.y, L: 8, col: COL.pale, life: 110 }); }
    if (a >= O + Hd + I) { f.chain = null; return true; } return false;
  }
  function meleeHit(f, d) {   // the blow lands: on a crew mate, or on the captain (who may dodge it)
    if (f.st === 'countered' || f.dead) return;   // (the swinger's second cut after a counter)
    var c = f.tgtC && !f.tgtC.down ? f.tgtC : null; S.curBy = f.id; f.intentDone = true;
    if (c) { hurtCrew(c, d); star(c.x + 10, KN.crewY - 34, 7, COL.red); return; }
    S.cnt.meleeCap = (S.cnt.meleeCap || 0) + 1;
    if (!guardedBy(f.id) && Math.random() < Math.max(KN.dodge, KN.counterP)) { dodge(f); if (f.tier !== 'boss' && !S.hero.act && !S.clip) startCounter(f); return; }
    hurtHero(d, {});
  }
  function dodge(f) { var h = S.hero; if (f && f.intent) shatterIntent(f); h.dodgeT = S.g; h.word2 = { s: 'DODGE', born: S.g, col: '#D8DCEA' }; S.cnt.dodge++; log('fb', 'dodge'); fx({ type: 'dust', x: HX() - 4, y: 126, n: 5, dir: -1, seed: 17, life: 260 }); }

  function holdAt(k) { if (S.holdOn === k) { S.held = true; S.holdOn = null; } }   // strips: freeze the game the moment this starts
  /* ---- SHADOW STEP: a dodged MELEE blow becomes a counter inside the same token (620 ms): vanish, behind him (+46 px), one cut (1.5x basic, a crit), slide home */
  function startCounter(f) { var h = S.hero; h.act = { k: 'counter', t: 0, f: f, hit: false, bx: f.x - f.off + KN.counterBehind }; h.word2 = null; f.st = 'countered'; f.age = 0; S.cnt.counter++; log('fb', 'counter'); holdAt('counter');
    fx({ type: 'puff', x: HX() + 2, y: 126 - 24, r: 10, col: '#9AA4B8', life: 260 }); }
  function counterCut(a) { var f = a.f, h = S.hero; if (f.dead) return; h.cword = { born: S.g };
    fx({ type: 'arc', x: a.bx - 14, y: 126 - 30, r: 18, a0: 2.0, a1: 4.3, th: 5, life: 200, col: '#FFF4D8', edge: '#FFFFFF', deep: '#FFD23C' });
    dmgFoe(f, rnd(KN.baseDmg[0], KN.baseDmg[1]) * lvMul() * KN.counterMul, { crit: true, by: 'captain' });
    if (f.dead) { f.x -= f.off; f.off = 0; f.dead.vx = -Math.abs(f.dead.vx) * 0.5; } else { f.kbA = -Math.abs(f.kbA); f.st = 'back'; f.age = 0; } }   // cut from behind: knocked toward our side   // his attack ends here: he hops home
  /* ---- CREW TAKES IT: a big blow (step 3-4) at the captain; a mate over 30% HP steps in front 35% of the time (6 s cooldown each) */
  function capShare(f) { var it = f.intent, d = 0; if (it) it.hits.forEach(function (hh) { if (!hh.who) d += hh.d; }); return d; }
  function guardedBy(id) { return !!(S.guard && S.guard.by === id); }
  function guardX(c) { return HX() + 26; }   // just in front of the captain, not on him
  function tryGuard(by, d, min) {
    if (S.guard || S.phase === 'defeat' || S.clip || !d) return false; var st = Math.max(feelStep(d, S.hero.max, true), min || 0); if (st < 2) return false;
    var ok = standing().filter(function (c) { return c.hp > c.max * KN.guardHp && S.g >= (c.guardCd || 0) && !c.guard; }); if (!ok.length) return false; S.cnt.guardTry++;
    if (Math.random() >= KN.guardP) return false; var c = pick(ok);
    c.guard = { t0: S.g, hitT: 0 }; c.guardCd = S.g + KN.guardCd; c.aim = null; S.guard = { c: c, by: by, t0: S.g }; log('guardgo', c.id); S.cnt.guardGo = (S.cnt.guardGo || 0) + 1; holdAt('guard'); return true; }
  function guardStep() { if (S.guard && S.g - S.guard.t0 > 1600) S.guard = null;   // the blow never came (a card cut in)
    S.crew.forEach(function (c) { var g = c.guard; if (!g) return; if (g.hitT ? S.g - g.hitT > 620 : S.g - g.t0 > 1700) c.guard = null; }); }
  var GCOL = { wren: '#7FD8FF', sorrel: '#FF9AC8' }; DECK.forEach(function (id) { if (!GCOL[id] && CD) GCOL[id] = CD.col(id); });
  function drawGuards() { S.crew.forEach(function (m) { var g = m.guard; if (!g || m.down) return; var h = E.mateH(m.id), a = S.g - g.t0, gx = guardX(m), x, y = m.y, an = 'jump', tk = 1, md = '';
      if (!g.hitT) { if (a < KN.guardDash) { var u = eo(a / KN.guardDash); x = m.x + (gx - m.x) * u; y = m.y - Math.sin(u * Math.PI) * 8; } else { x = gx; an = 'attack'; tk = 1; } }
      else { var ha = S.g - g.hitT, fm = m.flashMs || 60; if (ha < fm) md = 'fill:#FFFFFF'; if (ha < 260) { x = gx - Math.min(5, hurtOff(ha, m.kbPx || 14)); /* a short knock: she must not land on the captain */ an = 'hit'; tk = 1; } else { var ub = clamp((ha - 260) / 360, 0, 1); x = gx + (m.x - gx) * eio(ub); y = m.y - Math.sin(ub * Math.PI) * 10; } }
      shadow(x, 16, m.y); sfig(h, { anim: an, tick: Math.min(tk, Math.max(0, P.len(h, an) - 1)), x: x, y: y, mode: md });
      if (!g.hitT && a < 700) txt('!', sx(x) + 4, sy(m.y - 62) - 6 * eo(a / 120), 34 * (a < 90 ? eback(a / 90) : 1), GCOL[m.id] || '#FFF4D8'); }); }   // a shout mark in her own colour
  function finCut(tg, base) { return !!(tg && !tg.dead && (tg.tier === 'regular' || tg.tier === 'fodder') && tg.hp - base > 0 && tg.hp - base <= KN.finCutAt * tg.max); }
  /* ---- crew: they have HP, they fall before the captain, they come back with the next wave */
  function standing() { return S.crew.filter(function (c) { return !c.down; }); }
  function pickTarget(p) { var st = standing(); return st.length && Math.random() < p ? pick(st) : null; }
  function hurtCrew(c, d) {   // returns what he could not take
    d = Math.round(d); if (c.down || d <= 0) return d; var take = Math.min(c.hp, d); if (c.gh === undefined || c.gh < c.hp) c.gh = c.hp; c.hp -= take; c.hurtT = S.g; c.kbT = S.g; c.ghT = S.g; addNum(c, take, {}); log('crewhurt', take);
    emit('hurt', { dmg: take, amount: take, by: S.curBy || '', target: c.id }); var fl = feel(take, c.max, { ours: true, crew: true, kill: c.hp <= 0 });   // a mate's own (small) HP pool: the standard thresholds c.kbPx = fl.kb; c.flashMs = fl.flash; fx({ type: 'dust', x: c.x - 8, y: KN.crewY, n: 5, dir: -1, seed: (S.g | 0) % 53, life: 280 });
    if (c.hp <= 0) { c.down = true; c.downT = S.g; log('special', 'crew_down'); emit('crewdown', { id: c.id }); fx({ type: 'star', x: c.x, y: KN.crewY - 20, L: 8, col: COL.red, life: 140 });
      if (!standing().length && !S.hero.lastStand && S.phase !== 'pushed') { S.hero.lastStand = true; emit('laststand'); log('special', 'last_stand'); heroWord('LAST STAND', '#FFD23C', 1400); S.flash = { col: '255,210,60', born: S.g, ms: 350 }; fx({ type: 'ring', x: HX(), y: 126, r0: 6, r1: 60, th: 3, sq: 0.3, col: COL.gold, life: 420 }); } }
    return d - take;
  }
  function share(d) { var st = standing(); if (!st.length) return d; var part = Math.round(d * KN.crewShare); return d - part + hurtCrew(st[st.length - 1], part); }   // a heavy blow is shared with a standing mate
  function reviveCrew() { S.crew.forEach(function (c) { if (c.down) { c.down = false; c.hopT = S.g; emit('crewup', { id: c.id }); } c.hp = c.max; c.gh = c.max; }); S.mate = null; S.hero.lastStand = false; }
  /* ---- the boss's moves. Each: a held tell, the strike, a recovery where he is open (x1.5 damage) */
  function strike(x) { S.bolts.push({ x: x, born: S.g }); S.scorch.push({ x: x, born: S.g }); if (S.scorch.length > 5) S.scorch.shift(); S.flash = { col: '255,255,255', born: S.g, ms: 60, flat: 0.25 }; shake(3, 220); log('fb', 'strike'); emit('thunder', { near: true }); }   // 60 ms white frame at 25%, a 3 px thunder shake
  function bolt(x) { S.bolts.push({ x: x, born: S.g }); S.scorch.push({ x: x, born: S.g }); if (S.scorch.length > 5) S.scorch.shift(); S.flash = { col: '220,230,255', born: S.g, ms: 180 }; }
  /* ---- the boss: THE HARBOUR WARDEN (warden.js, a parts rig). The rig runs on the game clock S.g; damage lands on each move's contact frame */
  var W = window.WARDEN;
  function stX(ax) { return OX0 + ax * KK; }                         // art x -> stage x (no shake)
  function wX(f) { return stX(f.x + (f.kb || 0)); }                   // his feet on the stage
  function bossHurt(f) { if (f.st !== 'idle' || !W || W.busy(S.g) || S.g - (f.hurtAt || -9999) < 260) return; f.hurtAt = S.g; W.play('hurt', S.g); }
  /* A target's BODY CENTRE (screen px): home = where the declared target stands (aiming), live = where he is drawn now (the landing check) */
  function bodyC(who, live) {
    if (!who) { var hp = live ? heroPose() : null, b = bbox(E.hero, 'idle', 0, false), x = hp ? hp.x : HX(), y = hp && hp.y !== undefined ? hp.y : 126; return { x: stX(x) + (b.l + b.r) / 2 * KK, y: OY0 + y * KK - b.top * KK / 2 }; }
    var b2 = bbox(E.mateH(who.id), 'idle', 0, false); return { x: stX(who.x) + (b2.l + b2.r) / 2 * KK, y: OY0 + who.y * KK - b2.top * KK / 2 };
  }
  function feetX(who) { return who ? stX(who.x) : stX(HX()); }
  function aimObj(f) {   // the move's strike points, from the declared targets' live spots (called at the tell and every step: a GAP change carries the landing)
    var o = { x: stX(f.x), y: 500 }, T = f.tgts, cap = bodyC(null);
    if (f.move === 'swing') { o.land = cap; o.stride = KN.wStride; }
    else if (f.move === 'throw') o.tg = bodyC(T[0]);
    else if (f.move === 'reach') { var c = T[0] ? bodyC(T[0]) : { x: cap.x - 90, y: 500 }; o.reach = { x: c.x, y: c.y, cap: cap }; }
    else if (f.move === 'slam') { var xs = T.slice(1).map(function (m) { return bodyC(m).x; }), lo = Math.min.apply(null, [cap.x].concat(xs)); o.slam = { x: cap.x, y: cap.y, crew: xs }; o.zone = { x: (lo + cap.x) / 2, rx: (cap.x - lo) / 2 + 70 }; }
    return o;
  }
  function bossMove(f, mv, pre) {
    var sea = (1 + KN.wSeaDmg * (S.sea - 1)) * KN.wDmg * wStg(), st = standing(), tg = null, hits = [];   // with the token he attacks every ~2 s: each blow is half the old value
    f.move = mv; log('bmove', mv);
    /* every attack has a declared target, chosen here (the tell starts now) */
    if (mv === 'swing') { f.tgts = [null]; hits = [function () { hurtHero(guardedBy('warden') ? KN.tier.boss.dmg * sea : share(KN.tier.boss.dmg * sea), {}); }]; }
    else if (mv === 'throw') { tg = pre === undefined ? pickTarget(0.35) : pre; f.tgts = [tg]; hits = [function () { var d = KN.throwDmg * sea; if (tg && !tg.down) hurtCrew(tg, d); else hurtHero(d, {}); }]; }
    else if (mv === 'reach') { var c = pre && !pre.down ? pre : st.length ? (st.filter(function (m) { return m === S.crew[0]; })[0] || st[0]) : null; f.tgts = [c, null];   // lands behind the captain IN a mate, drags back THROUGH the captain
      hits = [function () { if (c && !c.down) hurtCrew(c, KN.throwDmg * sea); }, function () { hurtHero(KN.throwDmg * sea, {}); }]; }
    else if (mv === 'slam') { f.tgts = [null].concat(st); hits = [slamLand].concat(st.map(function (m) { return function () { if (!m.down) hurtCrew(m, KN.throwDmg * sea * 0.5); }; })); }   // the anchor comes down IN the captain; its shock ring runs on through the mates
    f.intent = bossIntent(f); S.cnt.intent++;
    W.aim(aimObj(f)); var ct = W.contacts(mv);
    f.cts = ct.map(function (t, i) { return { t: t, i: i, fn: hits[i], who: f.tgts[i], anchor: !(mv === 'slam' && i > 0) && !(mv === 'reach' && i === 0 && !f.tgts[0]) }; });
    f.marks = mv === 'slam' ? [] : f.cts.filter(function (c) { return c.anchor; }).map(function (c) { return { who: c.who, c: c }; });
    emit('boss_move', { move: mv, contacts: ct.slice(), dur: W.durOf(mv) }); W.play(mv, S.g); f.st = 'atk'; f.mt0 = S.g; f.c0 = ct[0]; f.cEnd = ct[ct.length - 1]; f.mdur = W.durOf(mv); f.open = false;
    if (S.holdOn === 'B:' + mv) { S.held = true; S.holdOn = null; S.solo = f; }
  }
  function bossContact(f, c) {   // the damage frame: freeze the rig on the exact contact time and record how far the anchor's crown is from the target's body
    c.done = true; emit('boss_contact', { move: f.move, i: c.i }); S.curBy = 'warden'; var T = f.mt0 + c.t; f.freezeT = T;   // the hit-stop and shake come from feel() in the hurt that follows
    if (c.anchor) { var cr = W.crownAt(T, stX(f.x), 500), bc = bodyC(c.who, true), d = Math.hypot(cr.x - bc.x, cr.y - bc.y); S.land.push({ move: f.move, who: c.who ? c.who.id : 'captain', d: Math.round(d * 10) / 10 }); log('land', Math.round(d * 10) / 10); }
    else if (f.move === 'slam') { log('ring', c.who ? c.who.id : ''); }
    S.feelMin = KN.bossMin[f.move] || 0; if (f.move === 'slam' && c.i === 0 && OPT('shake')) shake(KN.feel.slamShake, KN.feel.slamMs);   // the slam's own heavy shake: 14 px decaying over 350 ms
    S.guardOk = f.move !== 'slam'; try { c.fn(); } finally { S.feelMin = 0; S.guardOk = false; }
  }
  function planNext(f, wait) {   // his next move and its target are chosen as soon as the previous one ends: SLICE.state().boss.next (the frame draws the timer)
    var b = S.boss; if (!b) return; var list = KN.wLists[Math.min(2, b.seg)], mv = b.force || list[b.moveN++ % list.length]; b.force = null;
    var st = standing(), tg = mv === 'throw' ? pickTarget(0.35) : mv === 'reach' ? (st.filter(function (m) { return m === S.crew[0]; })[0] || st[0] || null) : null;
    b.next = { mv: mv, tg: tg, t0: S.g, at: wait === undefined ? Math.max(S.g + 300, (f.mt0 || S.g) + KN.wCycle) : S.g + wait };   // a move starts every 1.6 s (at least 300 ms of pacing)
  }
  function startWait(f) { var b = S.boss; if (!b || !b.next) return; W.play('wait', S.g, Math.max(250, b.next.at - S.g)); }   // he paces, twirls the anchor, then plants and his eye flares
  function bossTurn(f) {   // boss move -> captain basic -> boss move ... (on his clock: b.next.at)
    var b = S.boss; if (!b || f.st !== 'idle' || !f.landed || S.held || (S.solo && S.solo !== f) || !b.next || S.g < b.next.at) return false;
    var nx = b.next; b.next = null; takeTok(f, 'boss ' + nx.mv); bossMove(f, nx.mv, nx.tg); return true;
  }
  function bossAI(f, dt) {
    var b = S.boss; if (!b) return; var spd = KN.stageSpd[Math.min(2, b.seg)], a = S.g - f.mt0;
    f.x = f.tx; f.bx = f.tx; f.off = W ? -W.strideNow(S.g) / KK : 0;   // the stride of his SWING carries the bar, the numbers and the captain's target with him
    if (f.st === 'enter') {
      if (a >= 700 && !f.landed) { f.landed = true; emit('boss_land', {}); S.stop = Math.max(S.stop, 90); S.brace = S.g + 520; log('special', 'boss_land');
        fx({ type: 'ring', x: f.x - 2, y: 126, r0: 6, r1: 56, th: 3, sq: 0.3, col: COL.dust, life: 380 }); }
      if (a >= 1200) { f.st = 'idle'; f.age = 0; S.turn = 'them'; planNext(f, KN.wFirstWait); startWait(f); } return; }
    if (f.st === 'roar') {   // the stage change: his STAGE move, 1.0 s, nobody attacks
      if (!f.roared && a >= 150) { f.roared = true; S.gust = S.g; S.brace = S.g + 650; emit('boss_stage', { stage: b.seg }); log('special', 'stage_' + (b.seg + 1));
        fx({ type: 'parts', x: f.x - 4, y: 132, n: 18, seed: 31, spd: [80, 260], ang: [-3.0, -0.1], grav: 520, life: 520, cols: [COL.red, COL.gold, COL.pale], streak: 0.02, size: 2 }); }   // his bar's segment shatters
      if (a >= 333 && S.rage !== b.seg + 1) { S.rage = b.seg + 1; log('special', 'rage_' + S.rage); }   // body, light and weather change with the tear
      if (a >= 1000) { f.st = 'idle'; f.age = 0; f.roared = false; S.turn = 'them'; planNext(f, KN.wFirstWait); startWait(f); } return; }
    if (f.st === 'stagger') return;
    if (f.st === 'idle') return;   // he acts when the token comes to him (bossTurn)
    if (f.st === 'atk') {
      W.retarget(aimObj(f), S.g); var ct = W.contactsNow(S.g); f.cts.forEach(function (c, i) { if (!c.done && ct[i] !== undefined) c.t = ct[i]; });   // the landing follows the live target
      f.cts.forEach(function (c) { if (!c.done && !c.gTried && f.move !== 'slam' && !c.who && c.anchor && a >= c.t - KN.guardDash) { c.gTried = true; var cd = 0; (f.intent ? f.intent.hits : []).forEach(function (hh) { if (!hh.who) cd = Math.max(cd, hh.d); }); tryGuard('warden', cd, KN.bossMin[f.move] || 0); } });   // a mate may step in 140 ms before the blow
      f.cts.forEach(function (c) { if (!c.done && a >= c.t) bossContact(f, c); }); f.open = a >= f.cEnd;
      if (holder(f) && a >= Math.min(f.mdur, f.cEnd + KN.wRelease)) { relTok(f); planNext(f); }   // he gives the token back once his last blow has landed; the rig plays its tail
      if (a >= f.mdur) { f.st = 'idle'; f.age = 0; f.open = false; if (holder(f)) { relTok(f); planNext(f); } startWait(f); } }
  }
  function slamLand() {   // the slam's shock ring reaches us: a crew mate who jumped in takes it first; what he cannot take reaches the captain
    var h = S.hero, d = Math.round(h.max * KN.blowDmg * wStg()); if (S.boss) S.boss.slammed = true; emit('slam', { x: Math.round(stX(HX())), y: 500 });
    hurtHero(d, { blow: true });
    fx({ type: 'ring', x: HX() + 10, y: 126, r0: 6, r1: 60, th: 3, sq: 0.3, col: COL.pale, life: 420 });
  }
  function foePose(f) {
    var a = f.age, h = f.h, len = function (an) { return Math.max(1, P.len(h, an)); };
    if (f.dead) { var s = (S.g - f.dead.t) / 1000; return { anim: 'hit', tick: 2, x: f.x + f.dead.vx * s, y: Math.min(126, 126 + f.dead.vy * s + 0.5 * 1500 * s * s), rot: 0.6 * s * 6 }; }
    var x = f.x + f.kb - f.off - (f.leadV || 0), y = 126 + f.dy - f.hop, hitA = S.g - f.hitT;
    if (f.st === 'leave') return { anim: 'walkin', tick: Math.floor(S.g / 60) % len('walkin'), x: x, y: y, flip: false };
    if (f.st === 'walk') return { anim: 'walkin', tick: Math.floor(S.g / 60) % len('walkin'), x: x, y: y };
    if (f.st === 'countered') return { anim: 'hit', tick: 1, x: x, y: y };   // caught: he freezes in his blow while the captain appears behind him
    if (f.st === 'stagger') return { anim: 'stagger', tick: Math.floor(a / 120) % len('stagger'), x: x + (Math.floor(a / 90) & 1), y: y };
    if (f.st === 'blow') { var ub = clamp(a / KN.blowWind, 0, 1); return { anim: 'windup', tick: Math.min(len('windup') - 1, Math.floor(ub * 2 * len('windup'))), x: x + 6 * ub + (a > 600 ? (Math.floor(a / 45) & 1) : 0), y: y, sx: 1 + 0.08 * ub, sy: 1 - 0.06 * ub }; }
    if (f.st === 'dash') return { anim: 'walkin', tick: Math.floor(a / 35) % len('walkin'), x: x, y: y, sx: 1.12, sy: 0.92 };
    if (f.st === 'strike' || f.st === 'shoot' || f.st === 'cast') return { anim: 'attack', tick: Math.min(len('attack') - 1, 3 + Math.floor(a / 40)), x: x, y: y };
    if (f.st === 'back') return { anim: 'walkin', tick: 1, x: x, y: y, sx: 0.96, sy: 1.04 };
    // a hit: white flash, then a recoil (drawFoe)
    if (f.st === 'wind') { var u = clamp(a / f.tellMs, 0, 1), lb = eo(u); return { anim: 'windup', tick: Math.min(len('windup') - 1, Math.floor(u * len('windup'))), x: x + 1.5 * lb, y: y, sx: 1 + 0.05 * lb, sy: 1 - 0.05 * lb, rot: 0.06 * lb }; }   // the tell: he leans back (the glint is drawn on top)
    var bob = Math.round(Math.sin(S.g / 520 + f.ph) * 1.5);   // nobody is a statue: a 1-2 px breath at his own phase
    if (f.finish && f.tier !== 'boss') return { anim: 'stagger', tick: Math.floor(S.g / 260) % len('stagger'), x: x, y: y, bob: bob };   // a low enemy pants and sways: no word needed
    return { anim: 'idle', tick: Math.floor(S.g / 100 + f.ph) % 8, x: x, y: y, bob: bob };
  }

  /* ------------------------------------------------------------ the captain */
  var KINDS = ['a', 'c', 'a', 'c'];   // brief 080: only the upright cuts (flurry_b, downslash and the crouch put his head 16-26 px low or high)
  function slashPose(a, k, x) {   // E.swing2's timing (wind 14, strike 26, hold 100, follow 100) with upright frames and no squash below 1
    var tr = E.TRAIL, A = k === 'c' ? ['attack', 5, 6, 7] : ['flurry_a', 0, 1, 2];   // hair top (art px over the feet): idle 54, flurry_a 51-54, attack 5-7 52 (flurry_b 45, flurry_c 48, crouch 41, jump 65 are no longer used in the basic)
    if (a < 14) return { anim: 'attack', tick: 1, x: x - 3, trail: tr };
    if (a < 40) return { anim: A[0], tick: A[1], x: x + 4.2, sx: 1.06, sy: 1, trail: tr, smear: 1 };
    if (a < 140) return { anim: A[0], tick: A[1], x: x + 6, trail: tr };
    if (a < 240) return { anim: A[0], tick: A[2], x: x + 4.2, trail: tr };
    return { anim: A[0], tick: A[3], x: x + 1.8, trail: tr }; }
  function lvMul() { return (1 + KN.lvDmg * (S.lv - 1)) * (S.hero.lastStand ? KN.lastStand : 1) * tm('dmg'); }   // [317-6] x TRAIN 'dmg' (basic, counter, every card)
  function heroUpdate(dt) {
    var h = S.hero, a = h.act; h.cd -= dt;
    if (S.g - h.ghT > KN.ghostMs) h.gh += (h.hp - h.gh) * Math.min(1, dt / 140);
    if (a) { a.t += dt;
      if (a.k === 'atk') { var D = a.D || KN.dashMs; if (!a.hit && a.t >= D + KN.slashHit) { a.hit = true; basicHit(a); } if (a.t >= D + KN.slashMs + KN.retMs) { h.act = null; relTok('captain'); } }
      else if (a.k === 'counter') { if (!a.hit && a.t >= KN.counterCut) { a.hit = true; counterCut(a); } if (a.t >= KN.counterMs) { h.act = null; if (a.f.st === 'countered') { a.f.st = 'idle'; a.f.off = 0; } if (S.tok && S.tok.who === a.f) relTok(a.f); } }
      else if (a.k === 'punish') { if (!a.hit && a.t >= 360) { a.hit = true; punishLand(); } if (a.t >= 760) { h.act = null; relTok('captain'); } } }
    if (h.ret && S.g - h.ret.t >= KN.clipDash) h.ret = null;
  }
  function heroStart() {   // the captain's basic attack (a main action): 560 ms whole; one crew mate fires a minor shot during it
    var h = S.hero, r = inReach();
    if (h.act || h.ret || (S.solo && S.solo !== 'captain') || !r.length || S.g - h.dodgeT < KN.dodgeMs || r[0].st === 'walk' || Math.abs(r[0].x - r[0].tx) >= 8) return false;
    var tg = r[0]; takeTok('captain', 'captain'); h.act = { k: 'atk', t: 0, kind: KINDS[h.swingN++ % 4], hit: false, crit: Math.random() < KN.crit, tg: tg, cx: tg.tier === 'boss' ? tg.x - tg.off - KN.wReach : tg.x - KN.reach - (tg.tier === 'elite' ? 4 : 0) };
    h.act.base = rnd(KN.baseDmg[0], KN.baseDmg[1]) * lvMul() * (h.act.crit ? KN.critMul : 1); if (S.pow > 0) { S.pow--; h.act.pow = true; }   /* [318-B] */ h.act.fin = finCut(tg, h.act.base); if (h.act.fin) holdAt('fincut');   // SILENT FINISHING CUT: decided at the dash
    var D0 = KN.slots3[0] - KN.reach - KN.heroX; h.act.D = clamp((h.act.cx - HX()) / D0 * KN.dashMs, 80, KN.dashMax);   // same speed at every gap; never over 300 ms
    fx({ type: 'dust', x: HX() - 6, y: 126, n: 5, dir: -1, seed: (S.g | 0) % 89, life: 260 }); if (S.holdOn === 'captain') { S.held = true; S.holdOn = null; S.solo = 'captain'; } log('atk', tg.id);
    crewShot(); return true;
  }
  function basicHit(a) {   // the slash lands on his target; in a crowd the cut flies on and grazes the men behind
    var r = inReach(); if (!r.length) return; var tg = a.tg && !a.tg.dead && r.indexOf(a.tg) >= 0 ? a.tg : r[0], rest = S.waveMode === 'together' ? r.filter(function (f) { return f !== tg; }) : [];
    var base = a.base || rnd(KN.baseDmg[0], KN.baseDmg[1]) * lvMul() * (a.crit ? KN.critMul : 1);
    if (finCut(tg, base)) {   // the finishing cut: a wider, brighter arc; he is cut down at once; the full remaining HP as a gold kill number
      if (tg.num) dropNum(tg.num); tg.num = null; S.cnt.fincut++; log('fb', 'fincut'); fx({ type: 'arc', x: a.cx + 16, y: 126 - 30, r: 30, a0: -1.35, a1: 1.35, th: 8, life: 240, col: '#FFF4D8', edge: '#FFFFFF', deep: '#FFD23C' }); fx({ type: 'arc', x: a.cx + 16, y: 126 - 30, r: 22, a0: -1.2, a1: 1.2, th: 3, life: 180, col: '#FFFFFF', edge: '#FFFFFF', deep: '#FFE27A' });
      dmgFoe(tg, tg.hp, { pow: a.pow }); } else
    dmgFoe(tg, base, { crit: a.crit, pow: a.pow });
    if (a.pow) { fx({ type: 'arc', x: a.cx + 16, y: 126 - 30, r: 28, a0: -1.3, a1: 1.3, th: 6, life: 220, col: '#FFE27A', edge: '#FFF4D8', deep: KN.pow.col }); star(a.cx + 22, 126 - 34, 14, KN.pow.col); log('fb', 'pow'); }   /* [318-B] the trained blow: a gold arc + a gold star */
    if (a.crit) { S.cnt.crit++; log('fb', 'crit'); }
    if (rest.length) S.waves.push({ x: a.cx + 26, tg: rest, i: 0, base: base * (rest.length === 1 ? KN.sweep2 : KN.sweep), crit: a.crit, born: S.g });
  }
  function wavesUpdate(dt) {
    S.waves.forEach(function (w) { w.x += KN.waveSpd * dt;
      while (w.i < w.tg.length && (w.tg[w.i].dead || w.x >= w.tg[w.i].x - w.tg[w.i].off - 14)) { var f = w.tg[w.i++]; if (f.dead || f.st === 'leave') continue; dmgFoe(f, w.base, { crit: w.crit }); } });
    S.waves = S.waves.filter(function (w) { return w.i < w.tg.length && w.x < rightEdge(); });
  }
  function punishLand() {   // the captain's own finisher on a broken boss when no card answered the break
    var b = S.boss; if (!b || b.foe.dead) return; var f = b.foe, rem = f.hp - segFloor();
    f.hitT = S.g; f.ghT = S.g; var fl = feel(Math.max(1, rem), f.max, { kill: true }); f.flashMs = fl.flash; addNum(f, Math.max(1, rem), { big: true }); log('hit', rem); log('special', 'punish'); emit('hit', { amount: Math.max(1, rem), by: 'captain', target: f.id, crit: false });
    crack(f.x - 10, 40, COL.gold); fx({ type: 'ring', x: f.x - 10, y: 126, r0: 4, r1: 46, th: 3, sq: 0.3, col: COL.pale, life: 320 }); star(f.x - 8, 126 - 50, 20, COL.gold);
    segFinish(false);
  }
  function heroPose() {
    var h = S.hero, a = h.act;
    if (S.phase === 'defeat' && S.defeat) { var ra = performance.now() - S.defeat.r0, uf = clamp(ra / 360, 0, 1), bo = ra > 360 && ra < 560 ? 3 * Math.sin(Math.PI * (ra - 360) / 200) : 0;   // knocked back, falls flat (rotated 90 degrees), a 6 px bounce
      return { anim: 'hit', tick: 2, x: HX() - 14 * eo(uf), y: 126 - bo, rot: -1.5 * eo(uf) }; }
    if (S.phase === 'pushed') { var u = clamp((S.g - S.pushT) / KN.pushedMs, 0, 1); return { anim: 'stagger', tick: Math.floor(S.g / 120) % 4, x: HX() - Math.round(22 * Math.sin(u * Math.PI)) }; }
    if (a && a.k === 'counter') { var tc = a.t, nat = Math.max(1, P.len(E.hero, 'attack'));   // SHADOW STEP: vanish, appear behind him, one cut, slide home
      if (tc < KN.counterVanish) return { anim: 'crouch', tick: 0, x: HX(), hide: true };
      if (tc < KN.counterCut) return { anim: 'attack', tick: 1, x: a.bx, flip: true, trail: E.TRAIL };
      if (tc < KN.counterCut + 100) return { anim: 'attack', tick: Math.min(nat - 1, 3 + Math.floor((tc - KN.counterCut) / 30)), x: a.bx, flip: true, trail: E.TRAIL };
      var us = clamp((tc - KN.counterCut - 100) / (KN.counterMs - KN.counterCut - 100), 0, 1); return { anim: 'jump', tick: us < 0.7 ? 2 : 3, x: a.bx + (HX() - a.bx) * eio(us), y: 126 - Math.sin(us * Math.PI) * 9, trail: E.TRAIL }; }   // the same hop home as after a basic
    if (a && a.k === 'atk') { var t = a.t, D = a.D || KN.dashMs, SL = KN.slashMs, home = HX(), nd = Math.max(1, P.len(E.hero, 'dash'));
      if (t < D) { var ud = t / D, xd = home + (a.cx - home) * ei(ud); if (ud < 0.35) return { anim: 'attack', tick: 1, x: xd - 1.5 * Math.sin(ud / 0.35 * Math.PI), sx: 1.03, sy: 0.98, trail: E.TRAIL };   // he draws back (upright: brief 080, the head stays within 12 px of standing)
        var ul = clamp((ud - 0.35) / 0.25, 0, 1); return { anim: 'attack', tick: ud < 0.7 ? 1 : 2, x: xd, rot: KN.dashLean * eo(ul), sx: 1 + 0.06 * ud, sy: 1 - 0.03 * ud, trail: E.TRAIL }; }   // brief 080: the dash stays upright (blade raised, leaning in at most 15 degrees), no longer the prone dive frame
      if (t < D + SL) return slashPose(t - D, a.kind, a.cx);                                                                                     // the slash (hit at 40 ms)
      var ur = (t - D - SL) / KN.retMs; return { anim: 'attack', tick: 1, x: a.cx + (home - a.cx) * eo(ur), y: 126 - Math.sin(clamp(ur, 0, 1) * Math.PI) * KN.hopHome, trail: E.TRAIL }; }   // back home, slowing in (a low hop: the head stays within 12 px)
    if (a && a.k === 'punish') { var t = a.t, tx = (S.boss ? S.boss.foe.x - S.boss.foe.off : KN.bossX) - 60;
      if (t < 90) return { anim: 'crouch', tick: 0, x: HX() - 2, sx: 1.08, sy: 0.92 };
      if (t < 300) { var u1 = (t - 90) / 210; return { anim: 'jump', tick: 1, x: HX() + (tx - HX()) * eio(u1), y: 126 - Math.sin(u1 * Math.PI * 0.6) * 46 }; }
      if (t < 360) return { anim: 'downslash', tick: 1, x: tx, y: 126 - 46 * (1 - (t - 300) / 60), smear: 1 };
      if (t < 560) return { anim: 'downslash', tick: 3, x: tx, y: 126 };
      var u2 = (t - 560) / 200; return { anim: 'jump', tick: 2, x: tx + (HX() - tx) * eo(u2), y: 126 - Math.sin(u2 * Math.PI) * 14 }; }
    var da = S.g - h.dodgeT; if (da >= 0 && da < KN.dodgeMs) { var ug = da / KN.dodgeMs, off = KN.dodgePx * (ug < 0.35 ? eo(ug / 0.35) : 1 - eio((ug - 0.35) / 0.65)); return { anim: 'crouch', tick: 0, x: HX() - off, sx: 1.04, sy: 0.96, dodge: 1 }; }   // he slides back 24 px and returns
    // a hit: white flash, then a recoil (drawHero)
    if (S.band && !S.band.short) return { anim: 'attack', tick: 1, x: HX(), sx: 1.03, sy: 0.95 };   // READY during the band: blade raised, a slight crouch
    if (S.clip && S.clip.fxOnly) { var nc = Math.max(1, P.len(E.hero, 'cast')), ck = S.clip.pre > 0 ? 1 - S.clip.pre / KN.clipDash : 1;   // against the Warden: he coils and casts from his own spot
      if (S.clip.pre > 0 && ck < 0.45) return { anim: 'crouch', tick: 3, x: HX(), sx: 1.05, sy: 0.95 };
      return { anim: P.len(E.hero, 'cast') ? 'cast' : 'attack', tick: Math.min(nc - 1, Math.floor((S.clip.pre > 0 ? 0 : S.clip.t) / 90)), x: HX(), trail: E.TRAIL }; }
    if (S.clip && S.clip.pre > 0 && !S.clip.ownMate) { var up = 1 - S.clip.pre / KN.clipDash, np = Math.max(1, P.len(E.hero, 'dash')); return { anim: up < 0.3 ? 'crouch' : 'attack', tick: up < 0.3 ? 3 : 1, x: HX() + (S.clip.hx0 + S.clip.dx - HX()) * ei(up), rot: up < 0.3 ? 0 : KN.dashLean * eo((up - 0.3) / 0.3), sx: 1 + 0.06 * up, sy: 1 - 0.03 * up, trail: E.TRAIL }; }   // into the gap for a skill (upright, brief 080)
    if (h.ret) { var ra = (S.g - h.ret.t) / KN.clipDash; if (ra < 1) return { anim: 'jump', tick: 2, x: h.ret.x + (HX() - h.ret.x) * eo(ra), y: 126 - Math.sin(ra * Math.PI) * 8, trail: E.TRAIL }; h.ret = null; }
    if (S.g < S.brace || S.g - S.gust < 600) return { anim: 'crouch', tick: 0, x: HX() - 3, sx: 1.06, sy: 0.94 };   // he braces
    var ip = E.idle(S.g, HX()); ip.bob = Math.round(Math.sin(S.g / 540) * 1.5); return ip;
  }
  function hurtHero(d, o) {
    var h = S.hero; if (!o.blow && S.guard && S.guard.by === S.curBy && !S.guard.c.down) { var gc = S.guard.c; S.guard = null; gc.guard.hitT = S.g; S.cnt.guard++; log('guard', gc.id); emit('guard', { id: gc.id, amount: Math.round(d) }); hurtCrew(gc, d); return; }   // CREW TAKES IT
    if (!o.blow && !o.heavy && S.curBy && !S.loseNext) { var G = KN.gov, fr0 = h.hp / h.max, gk = fr0 >= G[3] ? 1 + (G[4] - 1) * (fr0 - G[3]) / (1 - G[3]) : clamp(G[2] + (1 - G[2]) * (fr0 - G[0]) / (G[1] - G[0]), G[2], 1); if (S.boss && gk > 1) gk = 1; d *= gk; }   // brief 080: the governor (ordinary blows; the boss's only shrink; never the slam or the heavy)
    d = Math.round(d); if (S.loseNext) { S.loseNext = false; S.swUsed = true; d = Math.max(d, h.hp); }   // L / test.lose(): the next hit is the last
    h.hp = Math.max(0, h.hp - d); h.hurtT = S.g; h.ghT = S.g; emit('hurt', { dmg: d, amount: d, by: S.curBy || '', target: 'captain' }); log('hurt', d);
    var fl = feel(d, h.max, { ours: true }); h.kbPx = fl.kb; h.flashMs = fl.flash;   // the ladder: flash, knock-back, hit-stop, shake, red edge
    h.bx = HX(); addNum(h, d, { hero: true }); h.hnum = null;
    fx({ type: 'dust', x: HX() - 8, y: 126, n: 6, dir: -1, seed: (S.g | 0) % 61, life: 300 }); S.waveMin = Math.min(S.waveMin, h.hp / h.max);   // a dust puff at his heels
    star(HX() + 6, 126 - 34, fl.step >= 3 ? 12 : 6, COL.red);
    var fr = h.hp / h.max; if (S.phase === 'boss') S.stat.minBoss = Math.min(S.stat.minBoss, fr); else S.stat.minFight = Math.min(S.stat.minFight, fr);
    if (h.hp <= h.max * KN.secondWind) {
      if (!S.swUsed) { S.swUsed = true; h.hp = Math.round(h.max * KN.secondWindTo); S.flash = { col: '124,255,176', born: S.g, ms: 350 }; emit('secondwind'); log('special', 'second_wind'); heroWord('SECOND WIND', '#7CFFB0', 1300);
        fx({ type: 'ring', x: HX(), y: 126, r0: 4, r1: 50, th: 3, sq: 0.3, col: '#7CFFB0', life: 420 }); }
      else if (h.hp <= 0) defeat();
    }
  }
  /* ------------------------------------------------------------ DEFEAT (brief 075): replaces the old 'pushed' banner. The fall here; the panel is defeat.js */
  var RNAME = { MELEE: 'CUTLASS', GUN: 'FLINTLOCK', LOB: 'BOMB', REACH: 'CHAIN' };
  function faceOf(h, flip) { try { var c = E.spr(h, 'idle', 0, flip, undefined, ''), bb = bbox(h, 'idle', 0, flip), top = 130 - bb.top, cx = 100 + (bb.l + bb.r) / 2, sz = 30, o = document.createElement('canvas'); o.width = sz * 2; o.height = sz * 2; var g = o.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(c, Math.round(cx - sz / 2), top - 1, sz, sz, 0, 0, sz * 2, sz * 2); return o.toDataURL(); } catch (e) { return ''; } }
  function wardenFace() { try { var o = document.createElement('canvas'); o.width = 400; o.height = 420; var g = o.getContext('2d'); W.draw(g, 220, 400, S.g, { layer: 'body' }); var hc = W.headAt(S.g, 220, 400), f = document.createElement('canvas'); f.width = 64; f.height = 64; var g2 = f.getContext('2d'); g2.imageSmoothingEnabled = false; g2.drawImage(o, Math.round(hc.x - 34), Math.round(hc.y - 34), 68, 68, 0, 0, 64, 64); return f.toDataURL(); } catch (e) { return ''; } }
  function nameOf(id) { return String(id || '').replace(/^m1_/, '').toUpperCase(); }
  function runStart() {
    S.run = { t0: S.g, kills: 0, bosses: 0, dealt: 0, big: 0, bigBy: '', skills: 0, cardN: {}, healed: {}, crewDealt: S.crew.reduce(function (o, c) { o[c.id] = 0; return o; }, {}), downs: {}, lv0: S.lv, xp0: S.xp, xpMax0: S.xpMax, coins0: S.coins, prevBest: S.bestReached };
    emit('runstart', { t: Math.round(S.g) / 1000 });
  }
  function runCount(n, d) { var R = S.run; if (!R) return;
    if (n === 'hit') { R.dealt += d.amount; if (d.amount > R.big) { R.big = d.amount; R.bigBy = /^card:/.test(d.by) ? ((CARD[d.by.slice(5)] || {}).name || 'FINISHER') : d.by === 'captain' ? 'BASIC' : nameOf(d.by); } if (d.by && R.crewDealt[d.by] !== undefined) R.crewDealt[d.by] += d.amount; }
    else if (n === 'kill') R.kills++; else if (n === 'boss_dead') R.bosses++;
    else if (n === 'card') { R.skills++; var k = cards[d.i] ? cards[d.i].key : ''; R.cardN[k] = (R.cardN[k] || 0) + 1; }
    else if (n === 'heal') R.healed[d.from] = (R.healed[d.from] || 0) + d.amount; else if (n === 'crewdown') R.downs[d.id] = (R.downs[d.id] || 0) + 1; }
  ['hit', 'kill', 'boss_dead', 'card', 'heal', 'crewdown'].forEach(function (n) { (LIS[n] = LIS[n] || []).push(function (d) { runCount(n, d); }); });
  function defeat() {
    if (S.phase === 'defeat') return; var h = S.hero, by = S.curBy || '', foe = null; S.foes.forEach(function (f) { if (f.id === by && !f.dead) foe = f; });
    S.phase = 'defeat'; S.defeat = { r0: performance.now(), g0: S.g }; S.stop = Math.max(S.stop, 120); S.slow = { t: 0, dur: 700, low: 0.2, inn: 60, out: 150 };   // 120 ms hit-stop, world at 20% for 700 ms
    S.tok = null; S.shots = []; S.waves = []; S.band = null; S.mate = null; h.act = null; h.ret = null; h.lastStand = false; S.hword = null;
    S.foes.forEach(function (f) { if (f.dead || f.st === 'leave') return; f.chain = null; f.off = 0; f.hop = 0; f.leadV = 0; if (f.tier === 'boss') { if (S.boss) S.boss.next = null; if (f.st !== 'enter') { f.st = 'idle'; W.play('idle', S.g); } } else f.st = 'idle'; });   // the enemies lower their weapons
    S.bestReached = Math.max(S.bestReached, S.wave);
    var R = S.run || {}, top = '', tn = 0; Object.keys(R.cardN || {}).forEach(function (k) { if (R.cardN[k] > tn) { tn = R.cardN[k]; top = k; } });
    var bossBy = /warden/.test(by), who = bossBy ? { name: 'THE HARBOUR WARDEN', kind: "THE WARDEN'S ANCHOR", face: wardenFace() } : foe ? { name: nameOf(foe.id), kind: RNAME[rangeOf(foe)] || 'CUTLASS', face: faceOf(foe.h, true) } : { name: nameOf(by) || 'THE SEA', kind: '', face: '' };
    var sum = { wave: S.wave, best: S.bestReached, prevBest: R.prevBest || 0, newBest: S.wave > (R.prevBest || 0), by: who, time: Math.round(S.g - (R.t0 || 0)) / 1000,
      enemies: (R.kills || 0) - (R.bosses || 0), bosses: R.bosses || 0, dealt: R.dealt || 0, big: R.big || 0, bigBy: R.bigBy || '', skills: R.skills || 0, topCard: top,
      lv0: R.lv0 || S.lv, xp0: R.xp0 || 0, xpMax0: R.xpMax0 || S.xpMax, lv: S.lv, xp: S.xp, xpMax: S.xpMax, coins: S.coins - (R.coins0 || 0),
      crew: S.crew.map(function (c) { return { id: c.id, name: c.id.toUpperCase(), face: faceOf(E.mateH(c.id), false), fact: c.healer ? 'HEALED ' + fmtN((R.healed || {})[c.id] || 0) : 'DEALT ' + fmtN((R.crewDealt || {})[c.id] || 0), downs: (R.downs || {})[c.id] || 0 }; }) };
    S.defeat.sum = sum; log('special', 'defeat'); log('defeat', JSON.stringify({ wave: sum.wave, time: sum.time, kills: R.kills || 0, dealt: sum.dealt, big: sum.big, skills: sum.skills })); emit('defeat', sum);
  }
  function fmtN(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function hopBackIn() {   // PLACEHOLDER RULE (to be decided with the game plan): restart at the first wave of the CURRENT sea, full HP, cards at 40%, level/coins/BEST kept, run counters reset
    if (S.phase !== 'defeat') return false; var h = S.hero;
    S.foes = []; S.boss = null; S.shots = []; S.tok = null; S.tokAt = S.g; S.chest = null; S.clip = null; S.band = null; S.sband = null; S.slow = null; S.defeat = null; S.mate = null; S.waves = []; S.sail = null; S.sailTok = (S.sailTok || 0) + 1;
    h.hp = h.max; h.gh = h.max; h.swUsed = false; S.swUsed = false; h.lastStand = false; h.hurtT = -9999; h.num = null; S.nums = [];
    cards.forEach(function (c) { c.charge = KN.charge0; c.ready = false; c.queued = false; c.finish = false; });
    S.rage = 1; S.rageV = 1; S.phase = 'fight'; S.wave = (S.sea - 1) * 5; S.waveLive = false; S.nextAt = S.g + 60; log('special', 'hopback'); runStart(); emit('hopback', { wave: S.wave + 1 });
    return true;
  }
  function pushed() {
    if (S.phase === 'pushed') return;
    S.phase = 'pushed'; S.phaseEnd = S.g + KN.pushedMs; S.pushT = S.g; emit('pushed'); log('special', 'pushed');
    S.foes.forEach(function (f) { if (!f.dead) { f.st = 'leave'; f.off = 0; f.hop = 0; } }); S.waves = []; S.boss = null; S.atk = null; S.hero.act = null; S.tok = null; S.tokAt = S.g; S.hero.lastStand = false; S.nextAt = 0; S.waveLive = false; S.mate = null; S.shots = [];
  }

  /* ------------------------------------------------------------ the boss: three segments, a break after each, one big blow */
  function bossUpdate() {
    var b = S.boss; if (!b) return; var f = b.foe; if (f.dead) return;
    var seg = f.max / KN.bossSegs, fl = segFloor();
    if (!b.breakOpen && f.landed && (b.seg < 2 || b.slammed) && f.hp <= fl + seg * KN.breakAt[Math.min(2, b.seg)] && f.st === 'idle') {
      b.breakOpen = true; b.breakT = S.g + (S.autoOK ? KN.breakMs : KN.breakMsNew); if (!S.autoOK) tapNowCard();   /* [317-B2] */ b.breakStart = S.g; f.st = 'stagger'; f.age = 0; f.hop = 0; W.play('kneel', S.g);   // he goes down on one knee for the window
      emit('boss_break', { seg: b.seg }); log('special', 'break'); S.stop = Math.max(S.stop, 100); shake(7, 300); crack(f.x - f.off - 4, 30);
      fx({ type: 'parts', x: f.x - f.off - 6, y: 126 - 60, n: 16, seed: 11, spd: [120, 300], ang: [-3.1, 0.1], grav: 300, life: 420, cols: ['#C8F4FF', COL.pale, '#7FD8FF'], streak: 0.03, size: 2 });
    }
    if (b.breakOpen && S.g >= b.breakT && !S.hero.act && !S.clip && tokFree()) { takeTok('captain', 'captain punish'); S.hero.act = { k: 'punish', t: 0, hit: false }; S.hero.cd = 900; }   // no card came: the captain ends it himself (the last stage too: then the Warden's own death plays)
  }
  function segFinish(inClip) {
    var b = S.boss; if (!b) return; var f = b.foe; f.hp = segFloor(); b.seg++; b.breakOpen = false; if (b.seg < KN.bossSegs) { f.st = 'roar'; f.age = 0; f.mt0 = S.g; f.roared = false; f.hop = 0; b.moveN = 0; W.play('stage', S.g); }   // stage 3 opens on the slam; it cannot break before the slam has landed
    if (b.seg < KN.bossSegs && S.holdEvery) { S.held = true; S.heldWhy = 'stage ' + (b.seg + 1); }
    if (b.seg < KN.bossSegs) S.sband = { t0: S.g, txt: b.seg === 1 ? 'THE WARDEN: ANGRY' : 'THE WARDEN: RAGE' };   // his own red band
    log('payoff', 'segment'); coin(Math.round(KN.segCoin * tm('coins')), f.x - 6, 126 - 60);   /* [317-6] */ fx({ type: 'ring', x: f.x - 6, y: 126 - 50, r0: 6, r1: 54, th: 3, sq: 1, col: COL.gold, life: 360 });
    if (b.seg >= KN.bossSegs) bossDie(inClip);
  }
  function bossDie(inClip) {
    var b = S.boss, f = b.foe, wx = f.x - 4, kind = KN.wDeaths[S.deathN++ % KN.wDeaths.length], dl = KN.wChest[kind]; f.hp = 0; f.dead = { t: S.g, vx: 150, vy: -360, inClip: false, kind: kind }; if (S.atk === f) S.atk = null;
    W.play(kind, S.g); emit('boss_death', { kind: kind }); log('special', 'death_' + kind); if (holder(f)) relTok(f); log('bossmin', Math.round(S.stat.minBoss * 1000) / 1000); if (S.holdOn === 'B:death') { S.held = true; S.holdOn = null; }   // cut apart / over the rail, alternating
    var p = toS(wx, 126 - 60); emit('kill', { x: Math.round(p.x), y: Math.round(p.y), finisher: true }); log('kill', 'boss finisher'); emit('boss_dead', {}); log('boss_dead', b.name); log('bosslen', Math.round((S.g - b.t0) / 100) / 10);
    S.hero.lastStand = false; S.boss = null; S.best = Math.max(S.best, S.wave); emit('cleared', { n: S.wave }); emit('wavecleared', { n: S.wave, boss: true });   /* [317-6] */
    var cxA = wx - 18, coinAt = dl + 600 + 620, c2 = c2g(function (m) { return m.boss({ delay: dl, x: wx, kind: kind }); }), plc = c2 ? null : plg(function (m) { return m.boss({ delay: dl, x: wx }); }); if (plc) { cxA = plc.x; coinAt = plc.coinAt; } if (c2) { cxA = c2.x; coinAt = c2.coinAt; }   // brief 246: with ?chest=2 our reveal takes the reward   // brief 090: the plunder chest replaces the small chest; its coins burst when it opens
    var bc = Math.round(KN.bossCoin * tm('coins')), each = Math.round(bc / 10);   /* [317-6] */ for (var i = 0; i < 10; i++) (function (i) { after(coinAt + i * 70, function () { coin(each, cxA + ((i * 7) % 9) - 4, 126 - 22); }); })(i);
    addXp(KN.tier.boss.xp); emit('reward', { coins: bc, xp: KN.tier.boss.xp }); log('reward', bc);
    S.chest = plc || c2 ? null : { x: wx - 18, born: S.g + dl }; if (!S.autoOK && !BOSSONLY) { S.autoPend = true; if (!c2) after(dl + KN.chestMs, unlockAuto); }   // [317-B2] his first boss win unlocks AUTO after its chest (the goal chip: goalNow)   // the reward: a chest drops, pops open, coins burst out, XP
    after(1200, function () { if (S.phase !== 'defeat') reviveCrew(); });   // 2026-12-16 (mission 167, sweep fault): the crew get up after the boss instead of lying on deck through the reward and the sail
    S.phase = 'reward'; S.phaseEnd = S.g + KN.rewardMs; S.sea++; S.swUsed = false; S.waveLive = false; S.nextAt = S.g + 300;
    if (!BOSSONLY && xmod('world') && xmod('world').sail) { S.nextAt = 0; var stok = S.sailTok = (S.sailTok || 0) + 1; after(dl + KN.sailAt, function () { if (S.sailTok === stok) startSail(); }); }   // EXT.world.sail: the next sea comes after a 3 s sail
    if (BOSSONLY) { S.wave += 4; S.nextAt = S.g + dl + KN.chestMs; }   // ?boss=1: the next fight is the next boss
    if (c2) { S.nextAt = 0; S.sailTok = (S.sailTok || 0) + 1; S.c2next = true; }   // brief 246: nothing comes next until the reveal hands the deck back (c2resume)
    shake(10, 500); S.flash = { col: '255,244,216', born: S.g, ms: 300 }; S.warmT = S.g + 600;   // the storm clears over 1.5 s, warm light returns
  }

  function unlockAuto() { if (S.autoOK || !S.autoPend) return; S.autoOK = true; S.autoPend = false; S.auto = true; log('special', 'auto_unlocked'); emit('autounlock', {}); if (PROG) PROG.save(); }   // [317-B2] AUTO UNLOCKED: its own reward moment (hud.js), AUTO on; from now on the button is his
  function tapNowCard() { if (cards.some(function (c) { return c.ready && !c.locked; })) return; for (var i = 0; i < cards.length; i++) { var c = cards[i]; if (!c.locked && !c.d.ult) { c.charge = 1; c.ready = true; c.readyAt = S.g; return; } } }   // [317-B2] before AUTO, the BREAK always has a card to TAP
  /* [317-F3] THE GOAL LADDER: the next goal not yet met (KN.goals, then every 5 seas) */
  function goalNow() { var G = KN.goals, b = S.best | 0, sr = Math.max(S.sea, Math.floor(b / 5) + 1), i, g, k;   // sr: the furthest sea reached (a save that starts back at wave 1 keeps its best)
    for (i = 0; i < 400; i++) { k = (Math.floor((i - G.length) / 2) + 3) * 5; g = i < G.length ? G[i] : [(i - G.length) % 2 ? 'boss' : 'sea', k];
      if (g[0] === 'boss' ? b < g[1] * 5 : sr < g[1]) return g[0] === 'boss' ? (g[1] === 1 ? 'BEAT THE WARDEN' : 'BEAT THE SEA ' + g[1] + ' BOSS') : 'REACH SEA ' + g[1]; }
    return 'SAIL ON'; }
  /* [317-F4] CREW HP SCALES: a mate's max HP = crewHp x (1 + lvHp)^(level - 1) x TRAIN 'crew', checked every step (a level-up or a purchase works at once, the HP share is kept) */
  function crewMax() { return Math.round(KN.crewHp * (KN.crewLv ? Math.pow(1 + KN.lvHp, S.lv - 1) : 1) * tm('crew')); }
  function syncCrew() { var m = crewMax(); S.crew.forEach(function (c) { if (c.max === m) return; var u = c.max > 0 ? c.hp / c.max : 1; c.max = m; if (!c.down) { c.hp = Math.max(1, Math.round(m * u)); c.gh = c.hp; } }); }
  /* [317-B5] THE PROMISE: a new player's first 3.3 s. The camera on the Harbour Warden on the moored ship, his chest glowing beside him, "SINK HIM. HIS CHEST IS YOURS.",
     BOSS IN 5 WAVES; a tap skips it; a white cut, then wave 1. Drawn with the Warden rig and CHEST4 (chest2/chest.js); no new art. ?promise=1 forces it, ?promise=0 turns it off */
  function docCls(on) { try { var R = document.documentElement; R.classList.toggle('x-promise', !!on); if (!on && !R.classList.contains('x-promise-in')) { R.classList.add('x-promise-in'); setTimeout(function () { R.classList.remove('x-promise-in'); }, 700); } } catch (e) { } }   // the HUD and the dock leave for the shot and step back in after it
  function startPromise() { S.phase = 'promise'; S.promise = { t0: S.g, wait: true }; setTimeout(function () { try { if (window.CHEST4) CHEST4.bake(); } catch (e) { } if (S.promise) { S.promise.wait = false; S.promise.t0 = S.g; } }, 0);   /* the chest art is baked (~0.3 s) under the black first frame, so the shot starts whole */ docCls(true); W.reset(); W.play('idle', S.g); log('special', 'promise'); emit('promise', { ms: KN.promise.ms }); }
  function endPromise(skipped) { if (!S.promise) return; S.promise = null; S.phase = 'fight'; S.storm = 0; S.cutT = S.g; docCls(false); W.reset(); log('special', skipped ? 'promise_skip' : 'promise_end'); emit('promise_end', { skipped: !!skipped });
    try { spawnWave(); } catch (e) { ERR.push('spawn: ' + (e && e.stack || e)); } }
  function pdisc(cx, cy, R, st) { for (var y = -R; y <= R; y += st) { var hw = Math.round(Math.sqrt(Math.max(0, R * R - y * y)) / st) * st; if (hw > 0) V.fillRect(cx - hw, cy + y, hw * 2, st); } }   // a disc on a st-px grid (no smooth edge)
  function promiseWorld() { var K = KN.promise, a = S.g - S.promise.t0, pu = 0.5 + 0.5 * Math.sin(a / 130), C4 = window.CHEST4, r;
    V.setTransform(1, 0, 0, 1, 0, 0); V.fillStyle = 'rgba(5,7,15,0.5)'; V.fillRect(0, 0, 1280, 720);   // the world goes dark: one light, the chest (the Maw's rule)
    if (W && W.ready) { ['under', 'body', 'over'].forEach(function (L) { W.draw(V, K.wx, K.wy, S.g, { layer: L }); }); V.setTransform(1, 0, 0, 1, 0, 0); }
    V.globalCompositeOperation = 'lighter';
    for (r = 6; r >= 1; r--) { V.fillStyle = 'rgba(70,210,190,' + (0.06 + 0.035 * pu).toFixed(3) + ')'; pdisc(K.cx, K.cy - 26, r * 14 + Math.round(4 * pu / 2) * 2, 2); }   // the glow: five stepped discs
    for (r = 0; r < 5; r++) { var ang = -1.5708 + (r - 2) * 0.32 + 0.05 * Math.sin(a / 400 + r), L2 = 90 + 20 * ((r * 7) % 3) + 12 * pu, x0 = K.cx, y0 = K.cy - 30;   // rays out of the lid
      V.fillStyle = 'rgba(190,255,240,' + (0.16 + 0.1 * pu).toFixed(3) + ')'; for (var q = 0; q < L2; q += 4) { var w2 = 2 + Math.round(q / 18) * 2; V.fillRect(Math.round((x0 + Math.cos(ang) * q) / 2) * 2 - w2 / 2, Math.round((y0 + Math.sin(ang) * q) / 2) * 2, w2, 4); } }
    V.globalCompositeOperation = 'source-over';
    if (C4 && !S.promise.wait) { try { V.setTransform(1, 0, 0, 1, 0, 0); C4.draw(V, 'deepsea', K.cx, K.cy, { rar: 4, gap: 1 + Math.round(2 * pu), gapCol: '#C8FFF4' });   /* 1 art px = 1 stage px: the 2x camera shows it on the game's 2-px grid */ } catch (e) { ERR.push('promise chest: ' + e); } V.setTransform(1, 0, 0, 1, 0, 0); }
  }
  function promiseTop() { var K = KN.promise, a = S.g - S.promise.t0, z = K.zoom, u, al;
    if (a >= K.pull) z = 1 + (K.zoom - 1) * (1 - eio((a - K.pull) / (K.ms - K.pull)));
    if (z > 1.001) { var sw = 1280 / z, sh = 720 / z, sx0 = Math.round(clamp(K.fx - sw / 2, 0, 1280 - sw)), sy0 = Math.round(clamp(K.fy - sh / 2, 0, 720 - sh)); GREY.getContext('2d').drawImage(view, 0, 0); V.setTransform(1, 0, 0, 1, 0, 0); V.imageSmoothingEnabled = false; V.drawImage(GREY, sx0, sy0, sw, sh, 0, 0, 1280, 720); }   // the camera: a whole 2x on him, then the pull back
    V.setTransform(1, 0, 0, 1, 0, 0); var bar = Math.round(64 * (a < K.pull ? eo(a / 220) : 1 - eio((a - K.pull) / (K.ms - K.pull))) / 2) * 2; V.fillStyle = '#05070F'; V.fillRect(0, 0, 1280, bar); V.fillRect(0, 720 - bar, 1280, bar);   // letterbox: a film
    al = a < K.pull ? 1 : 1 - clamp((a - K.pull) / 260, 0, 1); V.globalAlpha = al;
    if (a >= K.l1) { u = clamp((a - K.l1) / 160, 0, 1); txt('SINK HIM.', 300 + (u < 1 ? Math.round((1 - eo(u)) * -40) : 0), 236, Math.round(96 * (1 + 0.6 * (1 - eo(u)))), '#FFF4E8'); }
    if (a >= K.l2) { u = clamp((a - K.l2) / 160, 0, 1); txt('HIS CHEST IS YOURS.', 300, 330, Math.round(56 * (1 + 0.5 * (1 - eo(u)))), '#FFD23C'); }
    if (a >= K.mark) { u = eo(clamp((a - K.mark) / 220, 0, 1)); var my = Math.round(430 + 30 * (1 - u)), mx = 300;   // the marker: BOSS IN 5 WAVES and the road there (four waves, then his skull)
      V.globalAlpha = al * u; V.fillStyle = 'rgba(20,12,28,0.92)'; V.fillRect(mx - 190, my - 30, 380, 92); V.fillStyle = '#FFD23C'; V.fillRect(mx - 190, my - 30, 380, 4); V.fillRect(mx - 190, my + 58, 380, 4); V.fillRect(mx - 190, my - 30, 4, 92); V.fillRect(mx + 186, my - 30, 4, 92);
      txt('BOSS IN 5 WAVES', mx, my, 40, '#FFE8C0');
      for (var i = 0; i < 5; i++) { var px = mx - 128 + i * 64, py = my + 34, lit = i === 4; V.setTransform(1, 0, 0, 1, 0, 0);
        if (lit) { var bl = Math.sin(a / 90) > 0; V.fillStyle = bl ? '#FF3A2A' : '#B81A2A'; V.fillRect(px - 12, py - 10, 24, 20); V.fillStyle = '#F4F8FF'; V.fillRect(px - 8, py - 8, 16, 10); V.fillRect(px - 6, py + 2, 12, 4); V.fillStyle = '#05070F'; V.fillRect(px - 6, py - 5, 4, 4); V.fillRect(px + 2, py - 5, 4, 4); }
        else { V.fillStyle = '#FFE8C0'; V.fillRect(px - 2, py - 8, 4, 16); V.fillRect(px - 6, py - 4, 12, 8); V.fillRect(px - 8, py - 2, 16, 4); }
        if (i < 4) { V.fillStyle = 'rgba(255,232,192,0.5)'; V.fillRect(px + 16, py - 1, 32, 2); } } }
    V.globalAlpha = 1; if (a < K.fadeIn) { V.fillStyle = 'rgba(5,7,15,' + (1 - a / K.fadeIn).toFixed(3) + ')'; V.fillRect(0, 0, 1280, 720); }   // out of black
  }
  function skipPromise() { if (!S.promise) return false; endPromise(true); return true; }
  addEventListener('pointerdown', function () { if (S.promise && S.g - S.promise.t0 > 150) skipPromise(); }, true); addEventListener('keydown', function (e) { if (S.promise && (e.key === ' ' || e.key === 'Enter')) skipPromise(); });
  function startSail() { if (S.phase === 'defeat' || S.boss) return;
    S.sail = { t0: S.g, from: S.sea - 1, to: S.sea }; S.phase = 'sail'; S.nextAt = S.g + KN.sailMs; emit('sail', { from: S.sail.from, to: S.sail.to, ms: KN.sailMs }); log('special', 'sail'); holdAt('sail'); }
  /* ------------------------------------------------------------ crew: two small mates at the rail, a pot-shot every 1.5 s */
  function crewShot() {   // MINOR: one crew shot during each captain basic (mates take turns); at most one in the air
    if (S.solo || S.crew.some(function (c) { return c.aim || c.dash; }) || S.shots.some(function (q) { return q.foeSide || q.crew; })) return;
    var st = standing().filter(function (c) { return !c.guard && !(S.mate && S.mate.c === c); }); if (!st.length) return; var c = st[S.crewI++ % st.length];
    var r = inReach().filter(atSlot); if (!r.length) return; var t = r[0]; if (S.waveMode === 'together') r.forEach(function (f) { if (f.hp > t.hp) t = f; });
    c.aim = { t: t, born: S.g }; if (S.holdOn === 'crew' + KN.range[c.id]) { S.held = true; S.holdOn = null; }
  }
  function crewUpdate(dt) {
    S.crew.forEach(function (c) { if (S.g - (c.ghT || 0) > KN.ghostMs) c.gh = (c.gh === undefined ? c.hp : c.gh) + (c.hp - (c.gh === undefined ? c.hp : c.gh)) * Math.min(1, dt / 140);
      if (c.down || c.guard || (S.mate && S.mate.c === c)) { c.aim = null; c.dash = null; return; }
      var dmg = function () { return rnd(KN.crewDmg[0], KN.crewDmg[1]) * (1 + KN.lvDmg * (S.lv - 1)) * tm('dmg'); }   /* [318-B] TRAIN DAMAGE lifts the crew's shots too */, rg = KN.range[c.id];
      if (c.dash) { dashStep(c); return; }
      if (c.aim && rg === 'MELEE') { var mt = c.aim.t;   // brief 307-A: a MELEE mate (Knox, Kuroshio) dash-cuts once the captain is home and the stage is still (never through his own basic)
        if (mt.dead || mt.st === 'leave' || S.g - c.aim.born > KN.mateCut.giveUp) { c.aim = null; return; }
        if (S.g - c.aim.born >= KN.mateCut.wait && !S.hero.act && !S.hero.ret && !S.clip && !S.band && atSlot(mt) && !/dash|strike|back|shoot|cast|settle|enter|roar|arrive|atk/.test(mt.st)) { c.aim = null; startDash(c, mt); }
        return; }
      if (c.aim) { var tg = c.aim.t; if (tg.dead || tg.st === 'leave') { c.aim = null; return; }
        if (S.g - c.aim.born >= (rg === 'GUN' ? KN.crewAim : 200)) { c.aim = null; c.shot = S.g; emit('crew_shot', { id: c.id, range: rg });
          if (rg === 'GUN') gunShot(c, tg, dmg(), c.x + mzl(c)[0], c.y - mzl(c)[1], true); else lobShot(tg, dmg(), c.x + 10, c.y - 46, COL.gold, true, c.id); } } });
    healTick(dt);
    if (S.mate && S.g - S.mate.hitAt > 500 && !S.mate.c.down) S.mate = null;
  }
  /* brief 307-A: the MELEE mate's dash-cut, on the captain's own timings (KN.dashMs / slashMs / slashHit / retMs, same speed per px) at KN.mateCut.mul x his basic damage */
  function startDash(c, t) { var cx = t.tier === 'boss' ? t.x - t.off - KN.wReach : t.x - t.off - KN.reach - (t.tier === 'elite' ? 4 : 0), D0 = KN.slots3[0] - KN.reach - KN.heroX;
    c.dash = { t0: S.g, tg: t, cx: cx, x0: c.x, D: clamp((cx - c.x) / D0 * KN.dashMs, 80, KN.mateCut.dashMax), hit: false, d: rnd(KN.baseDmg[0], KN.baseDmg[1]) * KN.mateCut.mul * (1 + KN.lvDmg * (S.lv - 1)) };
    fx({ type: 'dust', x: c.x - 6, y: c.y, n: 4, dir: -1, seed: (S.g | 0) % 83, life: 240 }); emit('crew_shot', { id: c.id, range: 'MELEE' }); log('crew_cut', c.id); }
  function dashStep(c) { var m = c.dash, a = S.g - m.t0, t = m.tg;
    if (!m.hit && a >= m.D + KN.slashHit) { m.hit = true; if (t && !t.dead && t.st !== 'leave') { dmgFoe(t, m.d, { crew: true, by: c.id });
        fx({ type: 'arc', x: m.cx + 16, y: c.y - 28, r: 24, a0: -1.25, a1: 1.25, th: 5, life: 200, col: GCOL[c.id] || '#FFF4D8', edge: '#FFFFFF', deep: GCOL[c.id] || '#FFD23C' }); } }
    if (a >= m.D + KN.slashMs + KN.retMs) { c.dash = null; c.shot = S.g - 400; } }
  function dashPose(c) { var m = c.dash, a = S.g - m.t0, x, y = c.y, an, tk;
    if (a < m.D) { var u = eo(a / m.D); x = m.x0 + (m.cx - m.x0) * u; an = 'dash'; tk = 0; }
    else if (a < m.D + KN.slashMs) { x = m.cx; an = 'attack'; tk = Math.min(6, 2 + Math.floor((a - m.D) / 30)); }
    else { var v = clamp((a - m.D - KN.slashMs) / KN.retMs, 0, 1); x = m.cx + (m.x0 - m.cx) * eio(v); y = c.y - Math.sin(v * Math.PI) * 10; an = 'jump'; tk = 1; }
    return { x: x, y: y, anim: an, tick: tk }; }
  function mzl(c) { return c.id === 'biscuit' ? [12, 16] : [22, 34]; }   // brief 307-A: where a mate's shot leaves (Biscuit is 20 art px tall: its ink leaves its mouth)
  function healTick(dt) {   // a crew mate patches the captain up: +55 every 8 s (green number, a green tick along his bar, small pluses)
    var h = S.hero, c = S.crew.filter(function (m) { return m.healer && !m.down; })[0]; h.healNext -= dt; if (h.healNext > 0 || !c || S.phase === 'pushed' || S.phase === 'defeat') return;
    if (h.num && S.g - h.num.last < KN.numJoin) { h.healNext = 150; return; }   // one number over him at a time
    h.healNext = KN.healEvery; h.healFrom = h.hp; h.hp = Math.min(h.max, h.hp + KN.heal); h.healTo = h.hp; h.gh = Math.max(h.gh, h.hp); h.healT = S.g; h.hnum = { v: KN.heal, born: S.g }; c.healT = S.g;
    S.cnt.heal++; log('fb', 'heal'); emit('heal', { amount: h.hp - h.healFrom, from: c.id, to: 'captain' }); fx({ type: 'ring', x: HX(), y: 126, r0: 3, r1: 22, th: 1, sq: 0.3, col: '#7CFFB0', life: 360 }); fx({ type: 'ring', x: c.x + 2, y: c.y - 30, r0: 2, r1: 12, th: 1, sq: 1, col: '#7CFFB0', life: 300 });
  }
  /* brief 307-A: a heal MOVE (LAST BOTTLE +18% to all; STING OPERATION's +15% to the crew): the heal tick's own look on everyone standing */
  function healAll(pct, from) { var h = S.hero, n = 0;
    if (S.phase !== 'defeat' && pct > 0) { var add = Math.round(h.max * pct); h.healFrom = h.hp; h.hp = Math.min(h.max, h.hp + add); h.healTo = h.hp; h.gh = Math.max(h.gh, h.hp); h.healT = S.g; h.hnum = { v: add, born: S.g }; n += h.hp - h.healFrom;
      fx({ type: 'ring', x: HX(), y: 126, r0: 3, r1: 26, th: 1, sq: 0.3, col: '#7CFFB0', life: 420 }); }
    S.crew.forEach(function (m) { if (m.down) return; var v = Math.round(m.max * pct), was = m.hp; m.hp = Math.min(m.max, m.hp + v); m.gh = Math.max(m.gh === undefined ? m.hp : m.gh, m.hp); m.healT = S.g; n += m.hp - was;
      fx({ type: 'ring', x: m.x + 2, y: m.y - 30, r0: 2, r1: 14, th: 1, sq: 1, col: '#7CFFB0', life: 360 }); });
    S.cnt.heal++; log('fb', 'heal_move'); emit('heal', { amount: n, from: from, to: 'all' }); }
  function fireHeal(i) { var c = cards[i], d = c.d; c.charge = 0; c.ready = false; c.queued = false; c.finish = false; takeTok('card', 'card ' + c.key);
    emit('card', { i: i, form: 'hit' }); log('card', c.word + ' heal'); var lf = S.lastFire[c.key], again = lf !== undefined && S.g - lf < KN.band.again; S.lastFire[c.key] = S.g;
    if (again) { S.band = { short: true, t: 0, dur: KN.band.shortMs, low: KN.band.shortSlow, inn: 40, out: 60 }; heroWord(c.name, '#7CFFB0', 300, 1.7); }
    else S.band = { t: 0, dur: KN.band.ms, low: KN.band.slow, inn: KN.band.slowIn, out: KN.band.slowOut, ult: false, name: c.name, key: c.key };
    emit('band', { short: again, dur: S.band.dur, key: c.key }); if (S.holdOn === 'band' && !again) { S.held = true; S.holdOn = null; }
    var m = S.crew.filter(function (q) { return q.id === d.crew; })[0]; if (m) m.shot = S.g;   // she throws (the kick of her shot pose)
    after(Math.round(S.band.dur * 0.6), function () { healAll(d.heal, d.crew || 'crew'); }); after(S.band.dur + 120, function () { relTok('card'); }); }
  function matePose(c) {   // a mate jumps in front of the slam and is knocked flat
    var m = S.mate, t = S.g - m.born, hit = m.hitAt - m.born, tx = HX() + 30;
    if (S.g < m.hitAt) { var u = clamp(t / Math.max(1, hit - 120), 0, 1); return { anim: 'jump', tick: 1, x: c.x + (tx - c.x) * eio(u), y: KN.crewY + 3 * u - Math.sin(u * Math.PI) * 26 }; }
    var a = S.g - m.hitAt, v = clamp(a / 350, 0, 1); return { anim: 'hit', tick: 2, x: tx + (c.x - 4 - tx) * eo(v), y: (v < 1 ? 126 - Math.sin(v * Math.PI) * 18 : KN.crewY), rot: -1.5 * v };
  }

  /* ------------------------------------------------------------ cards: a swarm clip played in place by the SPLIT kit, real numbers on the live bars */
  function chargeCards(dt) { cards.forEach(function (c) { if (c.locked) return; if (c.charge < 1) { c.charge = Math.min(1, c.charge + dt / 1000 / c.d.sec); if (c.charge >= 1) { c.ready = true; c.readyAt = S.g; } }
    if (c.isNew) { c.newT -= dt; if (c.newT <= 0) c.isNew = false; } }); }
  function cardFlags() { var boss = !!(S.boss && front() === S.boss.foe && atSlot(S.boss.foe)); cards.forEach(function (c) { c.finish = c.ready && !!(S.boss && S.boss.breakOpen && boss); }); }
  function canFire() {
    if (S.clip || S.stop > 0 || !S.started) return false; if (S.phase === 'pushed') return false;
    var a = alive(); if (!a.length) return false; if (S.hero.act || S.hero.ret || S.g - S.hero.dodgeT < KN.dodgeMs) return false;   // he is home and still before a skill starts
    var bo = openBoss();   // brief 087: the Warden's open window does not wait for the stage to settle: a ready card may go straight into it
    if (!bo && (S.shots.length || S.g - S.hero.hurtT < 520 || (S.hero.num && S.g - S.hero.num.last < 520) || S.crew.some(function (c) { return S.g - c.hurtT < 520; }))) return false;   // the band starts only on a settled stage: no shot in the air, no fresh hurt number
    if (!tokFree()) return false;   // a card is a main action: it takes the token in a gap
    for (var i = 0; i < Math.min(3, a.length); i++) { if (!atSlot(a[i]) && a[i].tier !== 'boss') return false; if (/dash|strike|back|shoot|cast|settle|enter|roar|arrive/.test(a[i].st) || (a[i].st === 'atk' && holder(a[i]))) return false; }
    return true;
  }
  function openBoss() { var b = S.boss; return !!(b && !b.breakOpen && b.foe && !b.foe.dead && b.foe.st === 'atk' && b.foe.open); }   // brief 087: he is in his open window (x1.5)
  function autoCards() {   // returns true when a card fired
    if (!canFire()) return false; var i, c, fin = finishExists(), b = S.boss;
    for (i = 0; i < 4; i++) if (cards[i].queued && cards[i].ready) { fire(i); return true; }
    if (!S.auto) return false;
    if (b && !fin && !b.breakOpen) { var bo = openBoss();   // brief 087: in the boss fight AUTO fires as often as before (a plain card after wCardWait, the ultimate after autoDelay), but INTO his open window (x1.5); one that waited wOpenWait more for it fires anyway
      for (i = 0; i < 4; i++) { c = cards[i]; if (!c.ready) continue; var waited = S.g - c.readyAt - (c.d.ult ? KN.autoDelay : KN.wCardWait);
        if (c.d.ult && (b.foe.hp - segFloor()) < b.foe.max / KN.bossSegs * 0.5) continue;   // the ultimate's own rule: only while a big share of the segment remains
        if (waited >= 0 && (bo || waited >= KN.wOpenWait)) { fire(i); return true; } }
      return false; }
    for (i = 0; i < 4; i++) { c = cards[i]; if (!c.ready) continue;
      if (c.d.ult) { var big = b && (b.breakOpen || (b.foe.hp - segFloor()) >= b.foe.max / KN.bossSegs * 0.5); if (!(fin || big)) continue; if (fin || S.g - c.readyAt >= KN.autoDelay) { fire(i); return true; } continue; }
      if (fin || S.g - c.readyAt >= (b ? KN.wCardWait : KN.autoDelay)) { fire(i); return true; } }   // in the boss fight a plain card waits longer: his turns come round more often
    return false;
  }
  function yieldOpen() {   // brief 087: in the open window the captain's basic (his only main action there) gives way to a tapped card; he slides home in 200 ms while it starts
    var h = S.hero, a = h.act; if (!openBoss() || !a || a.k !== 'atk' || !(S.tok && S.tok.who === 'captain') || S.clip) return false;
    var keep = { act: a, tok: S.tok, tokAt: S.tokAt, turn: S.turn }, x = heroPose().x; h.act = null; S.tok = null; S.tokAt = S.g;
    if (canFire()) { log('mainE', keep.tok.n + ' captain (yields to a card)'); S.yieldRet = Math.abs(x - HX()) > 1 ? { t: S.g, x: x } : null; return true; }
    h.act = keep.act; S.tok = keep.tok; S.tokAt = keep.tokAt; S.turn = keep.turn; return false;
  }
  function whyNot() { if (S.clip) return 'clip'; if (S.stop > 0) return 'stop'; if (S.phase === 'pushed') return 'pushed'; var h = S.hero; if (h.act) return 'act ' + h.act.k; if (h.ret) return 'ret'; if (S.g - h.dodgeT < KN.dodgeMs) return 'dodge'; if (!tokFree()) return 'tok ' + (S.tok ? S.tok.kind : S.held ? 'held' : 'gap'); return canFire() ? 'free' : 'settle/slot'; }   // test only
  function tap(i) {
    var c = cards[i]; if (!c) return 'queued'; if (c.locked) { emit('locked', { i: i }); return 'locked'; } S.taps++; if (S.taps === KN.tapHint && PROG) PROG.save();   /* [317-B2] */   // brief 307-A: the empty FRUIT socket (no fruit rolled yet)
    if (c.ready && canFire()) { fire(i); return 'fired'; }   // in a gap it fires now; otherwise it is queued and takes the token at the next gap
    if (c.ready && yieldOpen()) { fire(i); S.hero.ret = S.yieldRet; S.yieldRet = null; return 'fired'; }   // brief 087: a tap into the Warden's open window always fires: the captain's own basic yields to it
    c.queued = true; emit('queued', { i: i, ready: c.ready }); return 'queued';   // no tap is refused: an uncharged card fires the moment it is full
  }
  var DUMMY = document.createElement('canvas').getContext('2d');
  function fire(i) {
    var c = i >= 0 ? cards[i] : null, d = c ? c.d : { clip: 's1/keelS', fx: 142, spread: 'single', pct: 0, power: 1, name: '' };
    if (c && c.locked) return;
    if (c && d.heal && !d.clip) return fireHeal(i);   // brief 307-A: a heal move (LAST BOTTLE) = the existing heal + the band, no clip
    if (c && d.echo) { var ek = S.lastCardKey, ed = ek && CARD[ek]; if (!ed || !ed.clip || ed.echo || ed.ult) ed = null;   // ECHO: the last card again at 70% (a stand-in: its own clip is cf/fathom)
      if (!(d.own && d.clip)) d = { clip: ed ? ed.clip : d.clip, fx: ed ? ed.fx : d.fx, spread: ed ? ed.spread : d.spread, pct: ed ? ed.pct : d.pct, power: Math.round((ed ? ed.power : d.power) * d.echo), name: d.name, word: d.word, sec: d.sec, clipF: ed && ed.clipF, wpn: ed && ed.wpn }; }
    if (c && !d.echo && d.clip) S.lastCardKey = c.key;
    if (c && d.heal) healAll(d.heal, c.d.crew || 'crew');   // STING OPERATION: the crew heals as the clip starts
    var a = alive(), tg = a[0], b = S.boss && S.boss.foe === tg ? S.boss : null, clipKey = d.clip, clipFx = d.fx, spread = d.spread, death = false;
    if (d.wpn && S.wpnKillNext && !b) { tg.finish = true; S.wpnKillNext = false; }   // brief 086 strips only (test.fireWpn(true))
    var kill = !!(b ? b.breakOpen : (d.ult || tg.finish)), mode, power, bossFin = false, pw = d.power * lvMul();
    if (d.wpn) { clipKey = kill && d.clipF ? d.clipF : d.clip; clipFx = WP.fx; log('wpnclip', clipKey); }   // brief 086: m4/<id>_s for a hit, m4/<id>_f for a kill
    var US = d.ult && c && window.ULTSHOW ? window.ULTSHOW.pick(d, S.lastFire[c.key], S.g) : null; if (US) { clipKey = US.clip; clipFx = US.fx; }   // brief 082: the ultimate's clip (?ult=sky|tide)
    if (b) { var rem = tg.hp - segFloor();
      if (kill) { bossFin = true; mode = 'hit'; power = Math.max(1, rem); }   // the card ends the segment; on the last one the Warden's own death plays after the clip
      else { mode = 'hit'; power = Math.max(1, Math.min((d.ult ? Math.max(pw, tg.max / KN.bossSegs * KN.ultBoss) : pw) * (tg.open ? KN.openMul : 1), rem - 1)); }   // brief 087: a card fired into his open window gets the same x1.5 as every other hit in it (dmgFoe); its clip hits land while the fight holds him open
      S.cnt.oCardsFired++; if (tg.open) S.cnt.oCardsFiredOpen++; }
    else if (kill) { mode = 'kill'; power = Math.max(pw * 2, tg.hp); }
    else { mode = 'hit'; power = pw; }
    power = Math.round(power);
    /* the clip plays where they stand: its whole frame is moved so its own enemy spot lands on the target's real spot (CX = whole art px) */
    var tgX = Math.round(tg.x - tg.off), CX = tgX - clipFx, others = a.slice(1).filter(function (f) { return f.x - CX < (/^cf\//.test(clipKey) && window.CREWFRUIT ? 520 : 250); }), opt = { mode: mode, power: power, spread: spread, pct: d.pct, bars: false, tag: false, hero: { hp: S.hero.hp, max: S.hero.max },
      target: { id: 'recruit', hp: Math.max(1, Math.round(tg.hp)), max: tg.max, tier: tg.tier === 'fodder' ? 'fodder' : tg.tier === 'regular' ? 'regular' : 'elite' },
      crowd: others.map(function (f) { return { id: 'recruit', hp: Math.max(1, Math.round(f.hp)), max: f.max, tier: f.tier === 'fodder' ? 'fodder' : f.tier === 'elite' ? 'elite' : 'regular', x: f.x - CX, row: 0 }; }) };
    /* brief 310-A: a crew/fruit clip (cf/<id>) is built FOR this fight: as many clip foes as there are enemies, standing where they stand, the captain at home, the mate on its deck spot (CREWFRUIT.stage, read by crewfruit.js T() while the clip is built) */
    var CFW = window.CREWFRUIT, mate0 = d.crew ? S.crew.filter(function (m) { return m.id === d.crew; })[0] : null, stg = null;
    function cfStage() { if (!CFW || !/^cf\//.test(clipKey)) return null; var xs = [tgX].concat(others.slice(0, 2).map(function (f) { return Math.round(f.x - (f.off || 0)); })).map(function (x) { return x - CX; });
      return (CFW.stage = { n: xs.length, xs: xs, hx: Math.round(HX()) - CX, mx: mate0 ? Math.round(mate0.x) - CX : null, my: mate0 ? KN.crewY : 126, boss: !!b, lift: b ? Math.round(KN.wClipLift / KK) : 0, crew: !!d.crew }); }
    var plan; try { stg = cfStage(); plan = window.SPLIT.build(clipKey, opt); } catch (e) { if (!(d.stand && d.stand.clip)) throw e; ERR.push('own clip ' + clipKey + ': ' + (e && e.message || e)); clipKey = d.stand.clip; CX += clipFx - d.stand.fx; clipFx = d.stand.fx; d.own = false; d.clip = clipKey; d.fx = clipFx; stg = null;
      opt.crowd.forEach(function (q, j) { q.x = others[j].x - CX; }); plan = window.SPLIT.build(clipKey, opt); } finally { if (CFW) CFW.stage = null; }   // brief 307-A: an own clip (cf/<id>) that SPLIT refuses falls back to its stand-in for good
    var hx0 = stg && stg.crew ? stg.hx : 92;   // where the clip's captain stands: 92 (he dashes into the gap), or his own home for a crew move (the mate acts, he stays)
    var cl = plan.clip, list = [tg].concat(others);
    plan.enemies.forEach(function (e, q) { if (list[q] && list[q].tier === 'boss') e.foe.visible = function () { return false; };   // the clip never draws a boss figure: the live Warden rig stands there
      if (b) e.foe.visible = function () { return false; };   // in the boss fight no clip draws any enemy body: only its effect layer
      if (list[q] && list[q].h) { e.foe.h = list[q].h; if (list[q].h.half) e.foe.half = true; if (q > 0 && list[q].dy) (function (dy) { e.foe.lift = function () { return dy; }; })(list[q].dy); } });
    reSprite(cl, plan);   // brief 310-A: a death that was cut from the clip's own sprite (split halves, shatter blocks) is cut again from the live enemy's
    /* the clip keeps its figures and effects; its own numbers, name band, camera, counters and the kit's plates are taken out: the live bars and numbers are ours */
    if (US) window.ULTSHOW.take(cl, S, plan, d, US);   // brief 082: the ultimate's face cut-in is taken (and drawn full size by ultshow.js) before the clip's are emptied
    cl.nums = []; cl.shouts = []; cl.words = []; cl.cutins = []; cl.count = null; cl.coins = null; cl.cam = null; cl.bg = function () { return pal(); };
    if (d.wpn) cl.segs = cl.segs.filter(function (sg) { return sg.kind !== 'cutin'; });   // brief 086 adapter: an m4 weapon's cut-in is taken out like every card's, and so is the freeze it held (no 520 ms frozen frame)
    var op = cl.paint; cl.paint = function (X, g, t, layer, ox, oy) { if (layer === 'hud') return; if (op) op.call(cl, X, g, t, layer, ox, oy);
      if (layer === 'bg') { X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.fillStyle = '#FF00FF'; X.fillRect(0, 0, 256, 144); X.restore();
        if (S.cfShift) { var st0 = Object.getPrototypeOf(X).setTransform, sh0 = S.cfShift; X.setTransform = function (a, b2, c2, d2, e2, f2) { return st0.call(this, a, b2, c2, d2, e2 + sh0, f2); }; S.cfX = X; } } };   // brief 310-A: the second pass (the clip's left half: our deck, the mate on its spot) is the same frame moved 256 art px right   // the clip's own stage is painted in a key colour and cut out: our backdrop shows through
    var lastG = 0, dieG = 0; plan.enemies.forEach(function (e) { e.ev.forEach(function (v) { lastG = Math.max(lastG, v.g); }); if (e.dies) dieG = Math.max(dieG, e.dieG); });
    var rd = cl.realDur(), end = Math.min(rd, Math.max(cl.realOf(lastG) + KN.clipTailHit, dieG ? cl.realOf(dieG) + KN.clipTailKill : 0));
    for (; end < rd; end += 30) { var hp = cl.hero(cl.warp(end)); if (!hp || (Math.abs((hp.x === undefined ? 92 : hp.x) - hx0) <= 4 && (hp.y === undefined || hp.y >= 124))) break; }
    end = Math.min(rd, end);
    var fxOnly = !!b && !stg;   // brief 310-A: a crew/fruit clip is built for the Warden (its target lifted to his chest, its figures where they stand): it plays whole   // against the Warden (270 art px away, not the 50 the clips were made for) only the clip's effect layer plays: its own captain is hidden, ours stays home and casts
    if (!fxOnly) { var oh2 = cl.hero; cl.heroRaw = oh2; cl.hero = function (g) { var hp = oh2.call(cl, g); if (!hp || !(S.clip && S.clip.c === cl && S.clip.self)) return hp; var q = {}; for (var kk in hp) q[kk] = hp[kk]; q.hide = true; q._raw = hp; return q; };   // brief 080: the clip's figures are drawn by the slice at whole STAGE px (1 px steps), not by the engine at art px
      plan.enemies.forEach(function (e, q) { var ov = e.foe.visible, lf = list[q]; e.foe.visRaw = ov; e.foe.visible = function (g) { if ((S.clip && S.clip.c === cl && S.clip.self) || (lf && lf.dead && lf.dead.ext)) return false; return ov.call(e.foe, g); }; }); }
    if (fxOnly) { var oh = cl.hero; cl.hero = function (g) { var hp = oh.call(cl, g); if (!hp) return hp; var q = {}; for (var kk in hp) q[kk] = hp[kk]; q.hide = true; return q; }; }
    if (c) { c.charge = 0; c.ready = false; c.queued = false; c.finish = false; }
    S.hero.act = null; S.waves = [];   // a wind-up that was running is not cancelled: it lands after the clip
    S.clip = { fxOnly: fxOnly, heroX0: HX(), plan: plan, c: cl, t: 0, end: end, dx: CX, pre: KN.clipDash, card: i, form: kill ? 'kill' : 'hit', fin: kill, boss: b, bossFin: bossFin, segDone: false, death: death, dieT: -1,
      list: plan.enemies.map(function (e, q) { return { e: e, f: list[q], idx: 0, dead: false }; }), wpn: !!d.wpn, ownMate: d.own && d.crew && clipKey === d.clip && /^cf\//.test(clipKey) ? d.crew : null, hx0: hx0, stg: stg };
    E.S.paused = true; E.S.list = [plan.key]; E.S.idx = 0; E.S.prev = null; E.S.clip = null; E.S.t = 0;
    takeTok('card', 'card ' + (c ? c.key : 'finisher')); if (S.holdEvery && S.boss) { S.held = true; S.heldWhy = 'card ' + (c ? c.key : 'fin'); }
    if (c) { emit('card', { i: i, form: kill ? 'kill' : 'hit' }); log('card', c.word + ' ' + (kill ? 'kill' : 'hit'));
      var lf = S.lastFire[c.key], again = lf !== undefined && S.g - lf < KN.band.again; S.lastFire[c.key] = S.g;   // THE SKILL BAND (the breather); the same card again within 12 s: the short form
      if (again) { S.band = { short: true, t: 0, dur: KN.band.shortMs, low: KN.band.shortSlow, inn: 40, out: 60 }; heroWord(c.name, kill ? '#FFD23C' : '#C8F4FF', 300, 1.7); log('band', 'short'); emit('band', { short: true, dur: S.band.dur, key: c.key }); }
      else { var bdur = c.d.ult ? KN.band.ult : KN.band.ms; if (fxOnly) { var g0 = 1e9; plan.enemies.forEach(function (e) { e.ev.forEach(function (v) { g0 = Math.min(g0, v.g); }); }); if (g0 < 1e9) bdur = Math.max(260, Math.min(bdur, KN.clipDash + cl.realOf(g0) - 100)); S.clip.underBand = true; }   // effect-only: the band ends 100 ms before the first contact
        S.band = { t: 0, dur: bdur, low: KN.band.slow, inn: KN.band.slowIn, out: KN.band.slowOut, ult: !!c.d.ult, name: c.name, key: c.key }; log('band', 'full'); emit('band', { short: false, dur: bdur, ult: !!c.d.ult, key: c.key }); }
      if (US) window.ULTSHOW.band(S, US);   // brief 082: a face cut-in takes the place of the name band
      if (S.holdOn === 'band' && !again) { S.held = true; S.holdOn = null; }
    } else log('special', 'captain_finisher');
    if (death) log('special', 'death_' + clipKey);
  }
  /* brief 080: a clip's figures at whole stage px. Poses as the engine works them out (dojo/engine.js drawFoe / drawPose / ghosts); during an invert/negative flash the engine draws them in ink */
  function reSprite(cl, plan) {   // brief 310-A: SPLIT builds the clip with stand-in sprites ('recruit'); the fight then swaps each foe's sprite. Deaths cut from a sprite (split halves, shatter blocks) are cut again from the live one
    try { plan.enemies.forEach(function (e) { var f = e.foe; if (!f.h || f.half) return;
      cl.fx.forEach(function (x) { if (x.type !== 'halves' && x.type !== 'shards') return; if (x._death ? x._death !== f : !(f.death && f.death.g === x.g0)) return; var p = f.posAt(x.g0);
        if (x.type === 'halves') x.img = E.spr(f.h, 'hit', 1, true, '', ''); else x.blocks = E.shatterBlocks(f.h, 'hit', 1, true, Math.round(p.x), E.GY, p.x - 14, E.GY - 30, x.g0 + 9, 1); x._death = f; }); }); }
    catch (e) { ERR.push('reSprite: ' + (e && e.message || e)); } }
  function clipBlack(k) { var cl = k.c; return (cl.flashes || []).some(function (fl) { var ra = k.t - cl.realOf(fl.g0); return ra >= 0 && ra < fl.dur && (fl.kind === 'invert' || fl.kind === 'neg'); }); }
  function clipShake(k) { var cl = k.c, ox = 0, oy = 0; (cl.shakes || []).forEach(function (s) { var ra = k.t - cl.realOf(s.g); if (ra < 0 || ra >= s.dur) return; var fall = 1 - ra / s.dur, idx = Math.floor(ra / 33); ox += Math.round(s.amp * fall * fall * (idx & 1 ? -1 : 1) * E.S.shake); if (s.dir === 'xy') oy += Math.round(s.amp * 0.6 * fall * fall * ((idx >> 1) & 1 ? 1 : -1) * E.S.shake); }); return [ox, oy]; }
  function clipFoePose(c, f, g, t) {
    if (!f.visRaw || !f.visRaw.call(f, g)) return null; if (f.old) return null;
    var p = f.posAt(g), anim = 'idle', tick = ((Math.floor(g / 100 + f.enter) % 8) + 8) % 8, sx = 1, sy = 1, mode = '', x = p.x, hitG = null, i, rot = p.rot, d = f.death, outl = null, clipY = null;
    var a = (g - f.enter) / f.slide; if (a < 1) { anim = 'walkin'; tick = Math.floor(g / 45) & 3; sx = 1.08; sy = 0.95; }
    else if (a < 1 + 80 / f.slide) { var q = (g - f.enter - f.slide) / 80; sx = 1 + 0.12 * (1 - q); sy = 1 - 0.1 * (1 - q); }
    if (f.pose) { var fp = f.pose(g); if (fp) { anim = fp.anim; tick = fp.tick; if (fp.dx) x += fp.dx; } }
    var wd = 50; for (i = 0; i < f.hits.length; i++) if (g >= f.hits[i].g) { hitG = f.hits[i].g; wd = f.hits[i].wd; }
    if (hitG !== null && t >= 0) { var ra = t - c.realOf(hitG), ha = g - hitG;
      if (ha < 200 && !(f.pose && f.pose(g) && f.pose(g).keep)) { anim = 'hit'; tick = ha < 100 ? 1 : 2; sx = 1 - 0.16 * Math.max(0, 1 - ha / 90); sy = 1 + 0.1 * Math.max(0, 1 - ha / 90); }
      if (ra >= 0 && ra < wd) { if (f.half) outl = '#FFFFFF'; else mode = 'fill:#FFFFFF'; }
      var st = c.stopAt(t); if (st && st.st.s === hitG) x += (Math.floor(st.age / 33) & 1) ? 1 : -1; }
    if (d && g >= d.g) { var da = g - d.g;
      if (d.kind === 'shatter' || d.kind === 'split') { var held = t >= 0 ? t - c.realOf(d.g) : 1e9; if (held >= (d.hold || 0)) return null; }
      else if (d.kind === 'pop') { if (da > 90) return null; var pu = da / 90; sx = 1 + pu * 0.5; sy = 1 - pu * 0.7; mode = 'fill:' + (pu > 0.5 ? COL.pale : COL.gold); }
      else { anim = f.half ? 'stagger' : (da < 120 ? 'hurt_air' : (d.kind === 'launch' || d.kind === 'star') ? 'tumble' : 'hurt_air'); tick = anim === 'tumble' ? Math.floor(da / 50) & 3 : da < 60 ? 0 : 2; rot = (anim === 'tumble' || d.kind === 'bounce') ? 0 : rot * 0.3;
        if (d.kind === 'bounce' && da > 280) { anim = 'defeated'; tick = Math.min(11, 6 + Math.floor((da - 280) / 60)); if (da > 520 && (Math.floor(da / 40) & 1)) return null; }
        if (d.kind === 'lab') { anim = 'hit'; tick = 2; rot = p.rot; }
        if (d.kind === 'sink') { var vis = 130 - Math.round(p.y - E.GY); if (vis <= 0) return null; return { anim: 'hurt_air', tick: 2, x: x, y: p.y, mode: d.tint || '', clipY: [0, vis] }; }
        if (d.kind === 'star') { var sc2 = Math.max(0.15, 1 - da / 420); sx = sc2; sy = sc2; if (da > 380) return null; }
        if (f.scorch !== null && g >= f.scorch && !mode) mode = 'tint:#2A1008:0.6';
        if (d.tint && !mode) mode = d.tint; } }
    return { anim: anim, tick: tick, x: x, y: p.y, sx: sx, sy: sy, rot: rot, mode: mode, outline: outl, clipY: clipY };
  }
  function clipFigs(k) {
    var cl = k.c, t = k.t, g = cl.warp(t), sh = clipShake(k), dx = k.dx + sh[0] / 1, dy = sh[1];
    try {
      k.list.forEach(function (it) { var f = it.e.foe, p = clipFoePose(cl, f, g, t); if (!p) return; sfig(f.h, { anim: p.anim, tick: p.tick, x: p.x + dx, y: p.y + dy, flip: true, sx: p.sx, sy: p.sy, rot: p.rot, mode: p.mode, outline: p.outline, clipY: p.clipY }); });
      var hp = cl.heroRaw ? cl.heroRaw.call(cl, g) : null; if (!hp || hp.hide) return; var h = hp.h || E.hero;
      if (hp.ghosts) { var lastX = hp.x; for (var i = 1; i <= 2; i++) { var gp = cl.heroRaw.call(cl, g - i * 28); if (!gp || Math.abs(gp.x - lastX) + Math.abs((gp.y || 126) - (hp.y || 126)) < 10) continue; lastX = gp.x; sfig(h, { anim: gp.anim, tick: gp.tick, x: gp.x + dx, y: (gp.y === undefined ? 126 : gp.y) + dy, flip: gp.flip, trail: gp.trail, sx: gp.sx, sy: gp.sy, rot: gp.rot, mode: 'ghost:' + (hp.ghostCol || COL.cyanD) + ':' + (i === 1 ? 0.5 : 0.25) }); } }
      sfig(h, { anim: hp.anim, tick: hp.tick, x: hp.x + dx, y: (hp.y === undefined ? 126 : hp.y) + dy, flip: hp.flip, trail: hp.trail, sx: hp.sx, sy: hp.sy, rot: hp.rot, nw: hp.nw, outline: hp.outline || null, mode: hp.mode || '' });
    } catch (e) { ERR.push('clipFigs: ' + (e && e.message || e)); k.self = false; S.clipSelfOff = true; }
  }
  function clipKillO(k, it, g) { var o = { fin: true, inClip: true, wpn: !!k.wpn, own: !!k.stg, blow: it.f.lastBlow || { d: it.f.max, hp0: it.f.max } };   /* brief 310-A: a crew/fruit clip keeps the death it was drawn with (salt slabs, split halves, the kraken's pull): no rare EXT death over it */
    if (k.self) { try { var pp = it.e.foe.posAt(g); if (pp && isFinite(pp.x)) o.clipX = Math.round(stX(pp.x + k.dx)); } catch (e) { /* no clip spot: the clip's own death plays */ } }
    return o; }
  function clipStep() {
    var k = S.clip, cl = k.c, g = cl.warp(k.t), fl = k.boss ? segFloor() : 0;
    k.list.forEach(function (it) { var e = it.e, f = it.f; if (!f) return;
      while (it.idx < e.ev.length && e.ev[it.idx].g <= g) { var v = e.ev[it.idx++], shown = v.shown || v.dmg; if (f.dead) continue;
        f.hp = k.boss && f === k.boss.foe ? Math.max(fl, v.after) : Math.max(e.dies ? 0 : 1, v.after); f.hitT = S.g; f.ghT = S.g;
        f.lastBlow = { d: shown, hp0: f.hp + shown, crit: false };
        var bop = f.tier === 'boss' && !!f.open; if (f.tier === 'boss') { S.cnt.oCard++; if (bop) S.cnt.oCardOpen++; }   // brief 087: card hits on the Warden, and how many land in his open window
        addNum(f, shown, { big: k.fin && e.i === 0, open: bop, lift: k.stg && f.tier !== 'boss' ? [0, 34, 12][k.list.indexOf(it) % 3] : undefined });   /* brief 310-A: three blows landing together read one by one: each enemy's number on its own height */ log('hit', shown); emit('hit', { amount: shown, by: 'card:' + (k.card >= 0 ? cards[k.card].key : 'finisher'), target: f.id, crit: false }); if (f.tier === 'boss') { bossHurt(f); k.bossHits = (k.bossHits || 0) + 1; }
        var cfl = feel(shown, f.max, { kill: v.after <= 0 && f.tier !== 'boss' }); f.flashMs = cfl.flash; if (!(f.tier === 'boss')) { f.kbA = cfl.kb / KK; f.kbT = S.g; } groupAdd(k, f, shown); }
      if (e.dies && !it.dead && g >= e.dieG) { it.dead = true; if (k.death) k.dieT = k.t;
        if (k.boss && f === k.boss.foe) { if (!k.segDone) { k.segDone = true; segFinish(true); } }
        else if (!f.dead) killFoe(f, clipKillO(k, it, g)); } });
    if (k.t >= k.end) clipDone();
  }
  function groupAdd(k, f, d) {   // a card that hits several enemies: ONE big total over the group ("2,608 x3") for 700 ms after its last blow
    if (f.tier === 'boss') return; var G = k.grp; if (!G) { G = k.grp = { tot: 0, who: [], born: S.g, last: S.g, n: 0 }; }
    G.tot += d; G.last = S.g; if (G.who.indexOf(f) < 0) G.who.push(f); G.n = G.who.length;
    if (G.n >= 2) { var xs = G.who.map(function (q) { return stX(q.x - (q.off || 0)); }), tops = G.who.map(function (q) { return barGeo(q).y; }); G.x = xs.reduce(function (s, v) { return s + v; }, 0) / xs.length; G.y = Math.max(120, Math.min.apply(null, tops) - 64 - (k.stg ? 56 : 0)); /* brief 310-A: over a crew/fruit move the staggered numbers rise higher: the total sits above them */ if (S.group !== G) { S.group = G; G.born = S.g; } }
  }
  function clipDone() {
    var k = S.clip, plan = k.plan, res = window.SPLIT.after(plan), gEnd = k.c.warp(k.end);
    k.list.forEach(function (it) { var f = it.f, r = res[it.e.i]; if (!f || f.dead) return;
      if (k.boss && f === k.boss.foe) return;
      if (r.dead) { killFoe(f, clipKillO(k, it, gEnd)); return; }
      f.hp = Math.max(1, Math.min(f.hp, r.hp)); var p = it.e.foe.posAt(gEnd); if (p && isFinite(p.x)) f.x = clamp(p.x + k.dx, HX() + 50, rightEdge() - 10); if (f.st !== 'wind') { f.st = 'idle'; f.age = 0; } });
    if (k.bossFin && !k.segDone && S.boss) { k.segDone = true; segFinish(true); }
    try { var uid = plan.key.split('/')[1]; if (E.DEFS.p6) delete E.DEFS.p6[uid]; delete window.SPLIT.plans[plan.key]; } catch (e) { /* the kit keeps its plan */ }
    S.hero.ret = k.fxOnly || (k.hx0 !== 92 && Math.abs(k.hx0 + k.dx - HX()) < 2) ? null : { t: S.g, x: k.hx0 + k.dx }; relTok('card');   // he comes back from the gap (200 ms, ease-out); against the Warden he never left
    if (k.fxOnly) log('clipcheck', JSON.stringify({ card: k.card, x0: Math.round(stX(k.heroX0)), x1: Math.round(stX(heroPose().x)), home: Math.round(stX(HX())), bossHits: k.bossHits || 0 }));
    E.S.clip = null; S.clip = null; S.hero.act = null; S.hero.cd = 350; S.atk = null;
  }

  /* ------------------------------------------------------------ one step of the game (dt in game ms, at most 33) */
  function bandScale(B2) { var t = B2.t, D = B2.dur; if (t < B2.inn) return 1 + (B2.low - 1) * eo(t / B2.inn); if (t > D - B2.out) return B2.low + (1 - B2.low) * eo((t - (D - B2.out)) / B2.out); return B2.low; }
  function step(dt) {
    if (S.band) { var B2 = S.band; B2.t += dt; dt *= bandScale(B2); if (B2.t >= B2.dur) S.band = null; }   // world time at 25% while the band crosses (band time is not slowed; 2x halves it)
    if (S.slow) { var SW = S.slow; SW.t += dt; dt *= bandScale(SW); if (SW.t >= SW.dur) S.slow = null; }
    if (S.sband && S.g - S.sband.t0 > KN.band.stageMs) S.sband = null;
    if (S.stop > 0) { S.stop -= dt; return; }
    S.g += dt;
    if (S.phase === 'promise') { if (!S.promise) S.phase = 'fight'; else { if (S.promise.wait) S.promise.t0 = S.g; else if (!S.promise.swung && W && S.g - S.promise.t0 >= KN.promise.swingAt) { S.promise.swung = true; W.play('wait', S.g, KN.promise.swingMs); }   /* [318-D] the rig's WAIT: a half step in, the anchor twirled round once, planted, the eye flares (held to the cut) */ S.storm = Math.min(0.6, S.storm + dt / 1500); if (S.g - S.promise.t0 >= KN.promise.ms) endPromise(false); } return; }   // [317-B5] nothing acts during the promise
    numStep(); guardStep();
    if (S.timers.length) { var due = S.timers.filter(function (t) { return t.at <= S.g; }); if (due.length) { S.timers = S.timers.filter(function (t) { return t.at > S.g; }); due.forEach(function (t) { t.fn(); }); } }
    if (S.clip && S.clip.pre > 0) { if (S.band && !S.clip.underBand) return; S.clip.pre -= dt; return; }   // he dashes into the gap first (the world holds its breath for 200 ms)
    if (S.clip) { var kc = S.clip; kc.t += dt * (kc.death && kc.dieT >= 0 && kc.t - kc.dieT < 100 ? 0.22 : 1); clipStep(); return; }   // the boss's last frame hangs in slow motion
    if (S.palSea !== S.sea) { S.palSea = S.sea; S.flash = { col: '255,244,216', born: S.g, ms: 400 }; }
    var wdt = dt;
    var stT = S.boss && !S.boss.foe.dead && S.phase !== 'defeat' ? 1 : 0; S.storm = S.storm < stT ? Math.min(stT, S.storm + dt / 1200) : Math.max(stT, S.storm - dt / 1500);   // the storm front comes with the boss and clears as he dies
    S.rageV += (S.rage - S.rageV) * Math.min(1, dt / 450);
    if (S.storm > 0.6 && S.rage >= 2 && S.g >= S.farNext) { S.farBolt = S.g; S.farX = 120 + Math.floor(Math.random() * 1040); emit('thunder', { near: false }); S.farNext = S.g + rnd(4000, 6000); }   // stage 2+: distant lightning every 4-6 s
    if (S.storm > 0.6 && S.rage >= 3 && S.g >= S.nearNext) { if (S.nearNext) strike(Math.random() < 0.5 ? rnd(160, 250) : rnd(385, 425)); S.nearNext = S.g + rnd(2000, 3000); }   // stage 3: a strike near us every 2-3 s
    if (S.shots.length && S.phase !== 'pushed') S.shots = S.shots.filter(function (q) { if (S.g - q.born >= q.dur) { q.hit(); return false; } return true; });
    if (S.phase === 'pushed') {
      S.foes.forEach(function (f) { foeUpdate(f, dt); }); S.foes = S.foes.filter(function (f) { return f.st === 'leave' ? f.x < rightEdge() + 40 : !f.dead || S.g - f.dead.t < 900; });
      if (S.g >= S.phaseEnd) { S.foes = []; S.hero.hp = S.hero.max; S.hero.gh = S.hero.max; S.phase = 'fight'; spawnWave(); }
      return;
    }
    if (S.phase === 'reward' && S.g >= S.phaseEnd) S.phase = S.boss ? 'boss' : 'fight';
    if (S.phase === 'sail' && (!S.sail || S.g >= S.sail.t0 + KN.sailMs)) { S.phase = 'fight'; S.sail = null; }
    if (S.phase === 'defeat') { S.foes.forEach(function (f) { foeUpdate(f, dt); }); return; }   // after the fall: the enemies idle, nobody acts
    chargeCards(wdt);
    var a = alive(), sl = slotsFor(a.filter(function (f) { return f.st !== 'leave'; }).length), mv = S.gapMoving, go = gapOff();
    a.forEach(function (f, i) { if (f.st !== 'leave') { var old = f.tx, nt = (f.tier === 'boss' ? KN.bossX : i < sl.length ? sl[i] : sl[sl.length - 1] + KN.gap * (i - sl.length + 1)) + go; f.tx = nt;
      if (mv && f.st !== 'walk' && Math.abs(f.x - old) < 0.5) f.x = nt;   // a gap preset change carries him with it (eased)
      var bk = DEPTH && f.tier !== 'boss' && sl.length === 3 && i === 1, ty = f.tier === 'boss' ? 0 : KN.feet[i % 3] + (bk ? KN.sp.dy : 0), ek = Math.min(1, wdt / KN.sp.ease); f.dy += (ty - f.dy) * ek; f.dsc = (f.dsc || 1) + ((bk ? KN.sp.sc : 1) - (f.dsc || 1)) * ek; f.back = bk; } });   // brief 083 depth: the middle man eases one row back
    S.crew.forEach(function (c, i) { c.x = c.bx = KN.crewX[i] - go; });
    heroUpdate(wdt); wavesUpdate(wdt); S.foes.forEach(function (f) { foeUpdate(f, wdt); }); crewUpdate(wdt); bossUpdate();
    S.foes = S.foes.filter(function (f) { return !f.dead || S.g - f.dead.t < (f.tier === 'boss' ? 2300 : f.dead.ext ? f.dead.ext.o.ms : 900); });
    a = alive();
    if (!a.length && S.waveLive && S.phase !== 'boss') { S.waveLive = false; S.best = Math.max(S.best, S.wave); emit('cleared', { n: S.wave }); emit('wavecleared', { n: S.wave, boss: false }); log('payoff', 'cleared'); log('wavemin', Math.round(S.waveMin * 1000) / 1000); coin(Math.round(KN.clearCoin * tm('coins')), KN.slots3[0], 126 - 30);   /* [317-6] wavecleared + TRAIN coins */
      var h = S.hero; h.hp = Math.min(h.max, h.hp + Math.round(h.max * KN.healWave)); S.nextAt = S.g + KN.calmMs;
      var dEnd = 0; S.foes.forEach(function (f) { if (f.dead && f.tier !== 'boss') dEnd = Math.max(dEnd, f.dead.t + (f.dead.ext ? f.dead.ext.o.ms : 900)); }); S.nextAt += clamp(dEnd - S.nextAt, 0, KN.sp.allWait); }   // brief 083: no landing into a body still dying; brief 087: the new wave starts only once the last body has finished dying (its whole arrival, not only the landing, is clear of it)
    if (S.nextAt && S.g >= S.nextAt) { S.nextAt = 0; S.wave++; spawnWave(); }
    xcall('crewsig', function (m) { if (m.tick) m.tick(wdt); });   // brief 118: crew signatures (crewsig.js, ?crew=a|b only) may take the free token before schedule()
    computeFinish(); cardFlags(); schedule(); S.goal = goalNow(); syncCrew();   // [317-F3] [317-F4]
  }

  /* ------------------------------------------------------------ drawing */
  function OPT(k) { var o = window.SLICE_OPTS; return !o || o[k] === undefined ? true : !!o[k]; }   // the frame's settings: SLICE_OPTS.shake / .numbers
  function shakeOff() { if (!OPT('shake')) return [0, 0]; var s = S.shake, a = S.g - s.t; if (!s.ms || a > s.ms) return [0, 0]; var fall = 1 - a / s.ms, i = Math.floor(a / 33), k = KK; return [Math.round(s.amp * fall * (i & 1 ? -1 : 1)) * k / 2, Math.round(s.amp * 0.5 * fall * ((i >> 1) & 1 ? 1 : -1)) * k / 2]; }
  function shadow(x, w, y) { var X0 = sx(x), Y0 = sy(y === undefined ? 126 : y); V.setTransform(1, 0, 0, 1, 0, 0); V.fillStyle = 'rgba(10,6,14,0.42)'; V.fillRect(X0 - w, Y0 + 1, 2 * w, 4); V.fillRect(X0 - w + 6, Y0 + 5, 2 * w - 12, 2); }
  /* a clip may darken or flash its whole frame (Skyfire's nightfall, Lantern Snuff's blackout). Two pixels of the drawn clip (sky, deck) against
     the plain palette give that veil's colour and strength; the same veil goes over the world around the clip, so no box shows. */
  function hex(h) { return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; }
  var LABX = null;
  function clipVeil() {
    try { LABX = LABX || document.getElementById('lab').getContext('2d'); var p = E.PAL[pal()], b1 = hex(p.sky), b2 = hex(p.under), sa = 0.45 * S.storm; b1 = [b1[0] * (1 - sa) + 8 * sa, b1[1] * (1 - sa) + 10 * sa, b1[2] * (1 - sa) + 28 * sa]; var d1 = LABX.getImageData(4, 50, 1, 1).data, d2 = LABX.getImageData(4, 561, 1, 1).data, num = 0, den = 0, q;
      for (q = 0; q < 3; q++) { num += (d1[q] - d2[q]) * (b1[q] - b2[q]); den += (b1[q] - b2[q]) * (b1[q] - b2[q]); }
      var keep = clamp(num / den, 0, 1), a = 1 - keep; if (a < 0.08) return null; var o = [];
      for (q = 0; q < 3; q++) o.push(Math.round(clamp(((d1[q] - b1[q] * keep) + (d2[q] - b2[q] * keep)) / 2 / a, 0, 255)));
      return 'rgba(' + o.join(',') + ',' + a.toFixed(2) + ')'; } catch (e) { return null; }
  }
  /* ------------------------------------------------------------ the backdrop (fix round): warm dusk, an enemy ship moored alongside, our own mast and sail,
     a wide warm deck. Drawn ONCE into art-px canvases (640 x 360 = the stage at x2); the animated bits (lanterns, flag, clouds, far ships, gulls) per frame.
     Stage landmarks: horizon y 310, enemy hull y 330 to the rail, rail y 400-440, feet y 500. The strip y 240-300 (bars, numbers) holds only sky, masts and thin rigging. */
  var BD = null, BDC = { sky: '#2A1E44', sky1: '#3E2652', sky2: '#5E3062', sky3: '#8A4468', sky4: '#B0606C', hor: '#C87A6A', sea: '#4A3058', seaL: '#9A5A68', glint: '#C88A6A',
    hull: '#3A2220', hullD: '#2A1818', hullL: '#5A3424', mast: '#2E1C18', sail: '#BFA88A', sailD: '#9A8468', sailR: '#8A3A34', rig: '#2A1A1A',
    rail: '#6A4228', railD: '#3E2616', post: '#54341E', deck: '#8E5E38', deckL: '#A06C42', deckD: '#70462A', seam: '#5E3A22', cloud: '#7A4468', cloud2: '#94566E', far: '#5A3654' };
  function bdCanvas() { var c = document.createElement('canvas'); c.width = 640; c.height = 360; var g = c.getContext('2d'); g.imageSmoothingEnabled = false; return { c: c, g: g }; }
  function rectsDither(g, col, x, y, w, h, lv) { g.fillStyle = col; for (var yy = y; yy < y + h; yy++) for (var xx = x; xx < x + w; xx++) if (lv >= 1 || ((xx + yy) & 1) === 0) g.fillRect(xx, yy, 1, 1); }
  function buildBackdrop() {
    var C = BDC, i, x, y, sky = bdCanvas(), g = sky.g;
    /* sky: purple top to an orange-pink horizon, in pixel bands with a dithered seam between them */
    var bands = [[0, C.sky], [52, C.sky1], [84, C.sky2], [112, C.sky3], [134, C.sky4], [148, C.hor]], prev = null;
    bands.forEach(function (b, k) { var y1 = k + 1 < bands.length ? bands[k + 1][0] : 156; g.fillStyle = b[1]; g.fillRect(0, b[0], 640, y1 - b[0]); if (prev) rectsDither(g, prev, 0, b[0], 640, 2, 0.5); prev = b[1]; });
    g.fillStyle = '#E8D0C0'; for (i = 0; i < 26; i++) g.fillRect((i * 97 + 31) % 640, 4 + (i * 23) % 40, 1, 1);                         // a few early stars
    g.fillStyle = C.sea; g.fillRect(0, 155, 640, 65); g.fillStyle = C.seaL; g.fillRect(0, 155, 640, 1);
    g.fillStyle = C.glint; for (i = 0; i < 40; i++) g.fillRect((i * 53) % 640, 158 + (i * 7) % 44, 4 + (i % 4) * 3, 1);                // sun glints on the water
    /* the enemy ship, moored alongside behind the rail: x 280-640 */
    var sh = bdCanvas(); g = sh.g;
    g.fillStyle = C.rig; [[380, 55], [540, 58]].forEach(function (m) { for (i = 0; i < 4; i++) { pl(g, m[0], m[1] + 4, 286 + i * 22 + (m[0] - 380) * 0.4, 166, 1); pl(g, m[0], m[1] + 4, m[0] + 60 + i * 18, 166, 1); } });   // rigging, thin
    g.fillStyle = C.mast; g.fillRect(378, 52, 5, 116); g.fillRect(538, 56, 5, 112); g.fillRect(376, 50, 9, 3); g.fillRect(536, 54, 9, 3);          // masts to stage y 110
    [[380, 68, 46], [380, 98, 40], [540, 72, 40], [540, 100, 34]].forEach(function (y) { g.fillStyle = C.mast; g.fillRect(y[0] - y[2], y[1], y[2] * 2 + 4, 2); });   // yards
    [[380, 68, 46], [540, 100, 34]].forEach(function (y) { g.fillStyle = C.sailD; g.fillRect(y[0] - y[2] + 2, y[1] + 2, y[2] * 2, 4); g.fillStyle = C.sail; for (x = y[0] - y[2] + 2; x < y[0] + y[2] + 2; x += 7) g.fillRect(x, y[1] + 2, 5, 3); });   // furled sails
    [[380, 98, 40, 112], [540, 72, 40, 114]].forEach(function (y, k) { for (var yy = y[1] + 2; yy < y[3]; yy++) { var w = y[2] - (yy - y[1]) * 0.12; g.fillStyle = yy > y[3] - 3 ? C.sailD : C.sail; g.fillRect(Math.round(y[0] - w + 2), yy, Math.round(w * 2), 1); }   // half-set sails (end above stage y 230)
      g.fillStyle = C.sailR; for (var yy2 = y[1] + 6; yy2 < y[3] - 2; yy2++) { var w2 = y[2] - (yy2 - y[1]) * 0.12; g.fillRect(Math.round(y[0] - w2 * 0.35 + 2), yy2, Math.round(w2 * 0.22), 1); g.fillRect(Math.round(y[0] + w2 * 0.2 + 2), yy2, Math.round(w2 * 0.22), 1); } });
    g.fillStyle = C.hullD; g.fillRect(286, 163, 354, 3); g.fillStyle = C.hull; g.fillRect(282, 165, 358, 48); g.fillStyle = C.hullL; g.fillRect(282, 166, 358, 2); g.fillRect(282, 182, 358, 1);   // the hull, from stage y 330 down to the rail
    g.fillStyle = C.hullD; for (y = 171; y < 205; y += 5) g.fillRect(282, y, 358, 1); for (i = 0; i < 6; i++) { g.fillRect(318 + i * 54, 186, 10, 8); }   // planks, gun ports (the lanterns glow in them)
    g.fillStyle = C.hullD; g.fillRect(276, 167, 8, 38); g.fillStyle = C.hullL; g.fillRect(278, 168, 2, 30);   // the bow
    /* our side x 0-260: a mast base, a big sail edge from the top-left corner, a rope ladder */
    var us = bdCanvas(); g = us.g;
    g.fillStyle = C.sailD; for (y = 46; y < 116; y++) { var ww = Math.round(170 * (1 - (y - 46) / 70)); g.fillRect(0, y, ww + 2, 1); }
    g.fillStyle = C.sail; for (y = 46; y < 114; y++) { var w3 = Math.round(166 * (1 - (y - 46) / 70)); g.fillRect(0, y, w3, 1); }
    g.fillStyle = C.sailD; for (y = 50; y < 110; y += 9) g.fillRect(0, y, Math.round(150 * (1 - (y - 46) / 70)), 1);
    g.fillStyle = C.mast; g.fillRect(56, 46, 9, 160); g.fillStyle = '#4A2E22'; g.fillRect(58, 46, 2, 160); g.fillStyle = C.mast; g.fillRect(48, 196, 25, 6);   // our mast base
    g.fillStyle = C.rig; g.fillRect(98, 46, 1, 156); g.fillRect(106, 46, 1, 156); for (y = 52; y < 200; y += 7) g.fillRect(98, y, 9, 1);   // a rope ladder
    pl(g, 65, 46, 250, 90, 1); g.fillRect(234, 90, 1, 6);   // a stay with a lantern hanging from it
    /* the rail across the whole stage, then the deck */
    var dk = bdCanvas(); g = dk.g;
    g.fillStyle = C.railD; g.fillRect(0, 199, 640, 3); g.fillStyle = C.rail; g.fillRect(0, 200, 640, 3);
    g.fillStyle = C.post; for (x = 4; x < 640; x += 22) { g.fillRect(x, 203, 4, 9); } g.fillStyle = C.railD; g.fillRect(0, 212, 640, 8); g.fillStyle = C.post; g.fillRect(0, 212, 640, 1);
    g.fillStyle = C.deck; g.fillRect(0, 220, 640, 140); g.fillStyle = C.railD; g.fillRect(0, 220, 640, 2);
    var rows = [222, 229, 237, 246, 256, 267, 279, 292, 306, 321, 337], r;   // wide planks, wider toward us
    for (r = 0; r < rows.length; r++) { var ry = rows[r], rh = (rows[r + 1] || 360) - ry; g.fillStyle = C.seam; g.fillRect(0, ry, 640, 1); g.fillStyle = C.deckL; g.fillRect(0, ry + 1, 640, 1);
      g.fillStyle = C.seam; for (x = (r * 37) % 60; x < 640; x += 60 + (r % 3) * 14) g.fillRect(x, ry + 1, 1, rh - 1);
      g.fillStyle = C.deckD; for (i = 0; i < 14; i++) g.fillRect((i * 47 + r * 19) % 640, ry + 2 + (i % Math.max(1, rh - 3)), 6 + (i % 3) * 4, 1); }   // grain
    props(g);
    BD = { sky: sky.c, ship: sh.c, us: us.c, deck: dk.c, gull: 0, gullAt: 6000 };
  }
  function pl(g, x0, y0, x1, y1, w) { var n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (var i = 0; i <= n; i++) g.fillRect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), w, w); }
  function props(g) {   // barrels, crates, a coil of rope: only at the far edges, never in the gap
    function barrel(x, y) { g.fillStyle = BDC.railD; g.fillRect(x - 1, y - 1, 16, 22); g.fillStyle = '#6E4428'; g.fillRect(x, y, 14, 20); g.fillStyle = '#86562F'; g.fillRect(x + 3, y, 4, 20); g.fillStyle = '#3A2416'; g.fillRect(x, y + 4, 14, 2); g.fillRect(x, y + 14, 14, 2); }
    function crate(x, y, s) { g.fillStyle = BDC.railD; g.fillRect(x - 1, y - 1, s + 2, s + 2); g.fillStyle = '#8A6236'; g.fillRect(x, y, s, s); g.fillStyle = '#5E3E20'; g.fillRect(x, y, s, 2); g.fillRect(x, y + s - 2, s, 2); pl(g, x + 1, y + 2, x + s - 2, y + s - 3, 1); pl(g, x + s - 2, y + 2, x + 1, y + s - 3, 1); }
    function rope(x, y) { g.fillStyle = BDC.railD; g.fillRect(x - 1, y - 1, 22, 8); g.fillStyle = '#B09468'; g.fillRect(x, y, 20, 6); g.fillStyle = '#8A7050'; for (var i = 0; i < 3; i++) g.fillRect(x + 2 + i * 6, y + 1, 4, 1); g.fillRect(x + 4, y + 4, 12, 1); }
    crate(2, 212, 20); barrel(6, 226); crate(24, 228, 16); rope(30, 246);
    crate(606, 210, 22); barrel(590, 226); barrel(620, 230); rope(596, 252);
  }
  function lanternGlow(x, y, k) {   // a warm light that flickers (stage px)
    var f = 0.75 + 0.25 * Math.sin(S.g / 90 + k * 1.7) * Math.sin(S.g / 37 + k), r = 10 + 3 * f;
    V.fillStyle = 'rgba(255,176,90,' + (0.18 * f).toFixed(3) + ')'; V.fillRect(x - r * 2, y - r * 2, r * 4, r * 4); V.fillStyle = 'rgba(255,196,110,' + (0.25 * f).toFixed(3) + ')'; V.fillRect(x - r, y - r, r * 2, r * 2);
    V.fillStyle = '#2A1810'; V.fillRect(x - 5, y - 7, 10, 14); V.fillStyle = f > 0.8 ? '#FFD890' : '#F0B060'; V.fillRect(x - 3, y - 5, 6, 10);
  }
  function drawBackdrop(inClip) {
    if (!BD) buildBackdrop(); var t = S.g, i, sx0 = so0[0], sy0 = so0[1];
    V.setTransform(1, 0, 0, 1, 0, 0); V.drawImage(BD.sky, 0, 0, 640, 360, sx0, sy0, 1280, 720);
    /* far layer: clouds and ships on the horizon drift slowly (1 px steps) */
    V.fillStyle = BDC.cloud; for (i = 0; i < 6; i++) { var cx = ((i * 260 + t * (0.006 + (i % 3) * 0.003)) % 1600) - 200, cy = 120 + (i * 37) % 90, cw = 90 + (i * 41) % 80; V.fillStyle = i % 2 ? BDC.cloud : BDC.cloud2; V.fillRect(Math.round(cx), cy, cw, 6); V.fillRect(Math.round(cx) + 14, cy - 6, cw - 34, 6); V.fillRect(Math.round(cx) + 8, cy + 6, cw - 22, 2); }
    V.fillStyle = BDC.far; [[180, 1], [430, 0.7], [70, 0.55]].forEach(function (d, k) { var bx = Math.round(d[0] + Math.sin(t / 4000 + k) * 6 + t * 0.0015 * (k + 1) % 40), s = d[1]; V.fillRect(bx, 310 - Math.round(8 * s), Math.round(44 * s), Math.round(8 * s)); V.fillRect(bx + Math.round(20 * s), 310 - Math.round(40 * s), 2, Math.round(32 * s)); V.fillRect(bx + Math.round(6 * s), 310 - Math.round(36 * s), Math.round(12 * s), Math.round(22 * s)); V.fillRect(bx + Math.round(24 * s), 310 - Math.round(32 * s), Math.round(12 * s), Math.round(18 * s)); });
    if (xmod('world')) BD.gull = 0; else if (t >= BD.gullAt) { BD.gull = t; BD.gullAt = t + rnd(8000, 12000); BD.gy = 150 + Math.random() * 70; BD.gd = Math.random() < 0.5 ? 1 : -1; }   // a gull crosses every 8-12 s
    var ga = t - BD.gull; if (BD.gull && ga < 7000) { var gx = BD.gd > 0 ? -40 + ga * 0.2 : 1320 - ga * 0.2, gy = BD.gy + Math.sin(ga / 500) * 8, up = Math.floor(ga / 140) & 1; V.fillStyle = '#E8D8D0'; V.fillRect(Math.round(gx) - 1, Math.round(gy), 4, 2); V.fillStyle = '#2A1E2A'; V.fillRect(Math.round(gx) - 8, Math.round(gy) + (up ? -4 : 2), 8, 2); V.fillRect(Math.round(gx) + 3, Math.round(gy) + (up ? -4 : 2), 8, 2); }
    /* the moored ship rocks a little; our mast and sail stand still */
    var bob = BOBQ ? 2 * Math.round(Math.sin(t / 1500)) : Math.round(Math.sin(t / 1500) * 2), st0 = S.storm, rv = S.rageV; BD.bobNow = bob;   // brief 246: whole art px while the reveal draws it
    if (st0 > 0.05 && S.g - S.farBolt < 110) { V.fillStyle = 'rgba(200,210,255,0.10)'; V.fillRect(0, 0, 1280, 320); V.fillStyle = '#C8D4FF'; var lx = S.farX, ly = 90; for (i = 0; i < 9; i++) { var nx = lx + ((i * 7 + S.farX) % 11) - 5; V.fillRect(Math.min(lx, nx), ly, Math.abs(nx - lx) + 2, 2); V.fillRect(nx, ly, 2, 24); lx = nx; ly += 24; } }   // distant lightning, behind the ships
    var sailing = S.phase === 'sail' && S.sail && xmod('world') && xmod('world').sail, WS = S.ws;
    var su = sailing ? clamp((S.g - S.sail.t0) / KN.sailMs, 0, 1) : 0, shipDX = sailing ? (su < 0.3 ? 780 * ei(su / 0.3) : su > 0.7 ? 780 * (1 - eo((su - 0.7) / 0.3)) : 2000) : 0;   // the sail: OUR moored ship (the same bitmap) slides out right in 900 ms; the next one slides in during the last 900 ms and is the one that stays
    if (sailing) xcall('world', function (m) { V.save(); m.sail(V, su, S.sail.from, S.sail.to); V.restore(); });   // EXT.world.sail: full frame, behind our own ship and our three
    if (shipDX < 1280) { var sx0s = sx0; sx0 = sx0s + Math.round(shipDX); V.drawImage(BD.ship, 0, 0, 640, 360, sx0, sy0 + bob, 1280, 720);
    if (st0 > 0.02) { var amp = st0 * (0.6 + 2.6 * clamp(rv - 1, 0, 2)); [[380, 112, 34], [540, 114, 30]].forEach(function (sl, k) { for (var xx = sl[0] - sl[2]; xx < sl[0] + sl[2]; xx += 5) { var hh = Math.max(0, Math.round((1 + Math.sin(t / (110 - 20 * rv) + xx * 0.35 + k)) * amp));   // the sails flap harder with his rage
        if (!hh) continue; V.fillStyle = BDC.sail; V.fillRect(sx0 + xx * 2 + 4, sy0 + bob + sl[1] * 2, 10, hh * 2); V.fillStyle = BDC.sailD; V.fillRect(sx0 + xx * 2 + 4, sy0 + bob + sl[1] * 2 + hh * 2 - 2, 10, 2); } }); }
    var fx0 = 760 + sx0, fy0 = 104 + sy0 + bob; for (i = 0; i < 18; i++) { var wv = Math.round(Math.sin(t / 160 - i * 0.6) * 3 * (i / 18)); V.fillStyle = (Math.floor(i / 3) & 1) ? '#7A2A28' : '#2A1A1A'; if (i < 16 || (i + Math.floor(t / 200)) % 3) V.fillRect(fx0 + 4 + i * 2, fy0 + wv, 2, 14 - (i > 13 ? (i - 13) * 2 : 0)); }   // a tattered flag that waves
    for (i = 0; i < 6; i++) lanternGlow(sx0 + 646 + i * 108, sy0 + bob + 380, i); sx0 = sx0s; }
    if (sailing) xcall('world', function (m) { if (m.sailOver) { V.save(); m.sailOver(V, su, S.sail.from, S.sail.to, shipDX, bob); V.restore(); } });   // the ship's sea look and the sky tint over it   // warm lights in the gun ports (below stage y 300)
    xcall('world', function (m) { if (m.back) { V.save(); m.back(V, S.g, WS); V.restore(); } }); V.setTransform(1, 0, 0, 1, 0, 0); V.globalAlpha = 1;   // EXT.world.back: over the sky and the moored ship, under our own mast, rail and deck
    V.drawImage(BD.us, 0, 0, 640, 360, sx0, sy0, 1280, 720);
    lanternGlow(sx0 + 136, sy0 + 200, 7); lanternGlow(sx0 + 469, sy0 + 196, 8);   // our two lanterns (above the calm strip)
    var wv = st0 * clamp(rv - 2, 0, 1); if (wv > 0.02) { for (i = 0; i < 9; i++) { var ph = Math.sin(t / 700 + i * 1.9), wxp = ((i * 137 + t * 0.04) % 640) - 40; if (ph < 0.2) continue; var hgt = Math.round((ph - 0.2) / 0.8 * 40 * wv);   // stage 3: waves come over the rail
        V.fillStyle = 'rgba(70,60,110,' + (0.9 * wv).toFixed(2) + ')'; V.fillRect(Math.round(wxp), 400 - hgt, 70, hgt); V.fillStyle = 'rgba(220,230,255,' + (0.85 * wv).toFixed(2) + ')'; V.fillRect(Math.round(wxp) + 6, 400 - hgt, 58, 4); V.fillRect(Math.round(wxp) + 14, 396 - hgt, 34, 4);
        for (var sp = 0; sp < 5; sp++) V.fillRect(Math.round(wxp) + 8 + sp * 12, 388 - hgt - ((sp * 7 + Math.floor(t / 90)) % 12), 4, 4); } }
    if (!inClip) drawWarden(bossFoe(), 'back');   // DEATH 2: what has gone over the rail is drawn behind it
    V.drawImage(BD.deck, 0, 0, 640, 360, sx0, sy0, 1280, 720);
    var st = S.storm; if (st > 0.01) { V.fillStyle = 'rgba(8,10,28,' + (0.45 * st).toFixed(3) + ')'; V.fillRect(0, 0, 1280, 400);   // the boss's storm front darkens the sky
      var r2 = clamp(rv - 1, 0, 1) * st, r3 = clamp(rv - 2, 0, 1) * st; if (r2 > 0.01) { V.fillStyle = 'rgba(0,0,0,' + (0.2 * r2).toFixed(3) + ')'; V.fillRect(0, 0, 1280, 400); }   // stage 2: 20% darker
      if (r3 > 0.01) { V.fillStyle = 'rgba(120,14,48,' + (0.34 * r3).toFixed(3) + ')'; V.fillRect(0, 0, 1280, 400); } }   // stage 3: deep red-purple
    /* marks on the deck (cracks, scorch) */
    S.cracks = S.cracks.filter(function (f) { return S.g - f.born < f.life; }); S.scorch = S.scorch.filter(function (q) { return S.g - q.born < 4000; });
    if (!inClip) { artT(); S.cracks.forEach(function (f) { var a = S.g - f.born; E.FXT.crack(V, f, a, a / f.life, S.g); });
      S.scorch.forEach(function (q) { var al = 0.6 * (1 - (S.g - q.born) / 4000); V.fillStyle = 'rgba(12,6,8,' + al.toFixed(2) + ')'; V.fillRect(q.x - 10, 127, 20, 2); V.fillRect(q.x - 7, 129, 14, 1); V.fillRect(q.x - 6, 126, 12, 1); }); V.setTransform(1, 0, 0, 1, 0, 0); }
    xcall('world', function (m) { if (m.deck) { V.save(); m.deck(V, S.g, WS); V.restore(); } }); V.setTransform(1, 0, 0, 1, 0, 0); V.globalAlpha = 1;   // EXT.world.deck: after the deck, before the fighters
  }
  /* the world module's view of the fight (stage px) */
  function worldS() { var b = S.boss, w = Math.max(1, S.wave), idx = (w - 1) % 5, hp = heroPose();
    return { wave: w, sea: S.c2next ? S.sea - 1 : S.sea /* brief 246: the beaten sea's look stays until the reveal is over and the sail starts */, phase: S.phase === 'defeat' ? 'defeat' : S.phase === 'sail' ? 'sail' : b ? 'boss' : 'wave', wavesToBoss: b ? 0 : Math.max(0, 4 - idx), bossStage: b && !b.foe.dead ? Math.min(3, b.seg + 1) : 0,
      foes: S.foes.map(function (f) { return { x: stX(f.x - (f.off || 0) + (f.kb || 0)), feetY: feetYOf(f), alive: !f.dead && f.st !== 'leave', tier: f.tier, id: f.id }; }),
      ours: [{ x: stX(hp.x), feetY: 500, alive: S.phase !== 'defeat', id: 'captain' }].concat(S.crew.map(function (c) { return { x: stX(c.x), feetY: OY0 + c.y * KK, alive: !c.down, id: c.id }; })) }; }
  /* a skill clip is painted over a key colour (magenta); here it is cut out so our backdrop shows through. A clip that darkens its whole frame
     leaves the key darkened: that veil is read from the corner pixel and laid over the whole stage, the clip's own copy of it is cut out with the key */
  function keyClip() {
    var im = CP.getImageData(0, 0, 256, 144), d = im.data, r0 = d[0], g0 = d[1], b0 = d[2], veil = null, i;
    (function () { var cnt = {}, best = null, bn = 0; [[0, 0], [255, 0], [0, 143], [255, 143], [128, 0], [0, 72], [255, 72], [64, 0], [192, 0]].forEach(function (q) { var o = (q[1] * 256 + q[0]) * 4, r = d[o], gg = d[o + 1], bb = d[o + 2]; if (Math.min(r, bb) - gg < 20) return; var key = r + ',' + gg + ',' + bb; cnt[key] = (cnt[key] || 0) + 1; if (cnt[key] > bn) { bn = cnt[key]; best = [r, gg, bb]; } });
      if (best) { r0 = best[0]; g0 = best[1]; b0 = best[2]; } })();   /* brief 310-A: the key (or the veil over it) is the colour most of the edge shows, not just the corner (an arm or a tentacle may cover the corner) */
    if (!(r0 === 255 && g0 === 0 && b0 === 255) && Math.min(r0, b0) - g0 >= 20) { var a = clamp(1 - (Math.min(r0, b0) - g0) / 255, 0, 1); if (a > 0.06) veil = 'rgba(' + Math.round(clamp((r0 - 255 * (1 - a)) / a, 0, 255)) + ',' + Math.round(clamp(g0 / a, 0, 255)) + ',' + Math.round(clamp((b0 - 255 * (1 - a)) / a, 0, 255)) + ',' + a.toFixed(2) + ')'; }
    for (i = 0; i < d.length; i += 4) { var r = d[i], g = d[i + 1], b = d[i + 2];
      if (r === r0 && g === g0 && b === b0) { d[i + 3] = 0; continue; }
      if (g + 80 <= Math.min(r, b)) { var al = clamp(1 - (Math.min(r, b) - g) / 255, 0, 1); if (al < 0.04) { d[i + 3] = 0; continue; } d[i] = clamp((r - 255 * (1 - al)) / al, 0, 255); d[i + 1] = clamp(g / al, 0, 255); d[i + 2] = clamp((b - 255 * (1 - al)) / al, 0, 255); d[i + 3] = Math.round(al * 255); } }   // a shadow or veil over the key
    CP.putImageData(im, 0, 0); return veil;
  }
  function marks() {   // ground marks: where a lob lands, the bell's mark, the slam's red zone
    artT(); var X = V, blink = Math.floor(S.g / 80) & 1;
    S.shots.forEach(function (q) { if (q.mark && blink) { X.fillStyle = '#E8402C'; X.fillRect(Math.round(q.x1 - 8), (q.gy1 || 126) + 1, 16, 1); X.fillRect(Math.round(q.x1 - 5), (q.gy1 || 126) + 3, 10, 1); } });
    var bf2 = S.boss && S.boss.foe; if (bf2 && bf2.st === 'atk' && bf2.marks) { var ab = S.g - bf2.mt0; V.setTransform(1, 0, 0, 1, OX - OX0, OY - OY0);   // the warning: a red ellipse on the deck UNDER each declared target, filling until its contact
      bf2.marks.forEach(function (mk) { if (mk.c.done) return; var u = clamp(ab / Math.max(1, mk.c.t), 0, 1), cx = feetX(mk.who), w = 45;
        V.fillStyle = 'rgba(232,40,44,' + (0.12 + 0.38 * u).toFixed(3) + ')'; V.beginPath(); V.ellipse(cx, 501, w, 7, 0, 0, Math.PI * 2); V.fill();
        V.fillStyle = 'rgba(255,90,70,' + (0.25 + 0.5 * u).toFixed(3) + ')'; V.beginPath(); V.ellipse(cx, 501, w * u, 7 * u, 0, 0, Math.PI * 2); V.fill();
        V.strokeStyle = blink ? '#FF4A3A' : '#7A1622'; V.lineWidth = 2; V.beginPath(); V.ellipse(cx, 501, w, 7, 0, 0, Math.PI * 2); V.stroke(); });
      artT(); }
    var wf = winder(); if (wf) { var big = wf.big, u = wf.u, w = big ? 44 + 30 * u : 30 + 10 * u;
      X.fillStyle = blink ? '#E8402C' : '#7A1622'; if (big) X.fillRect(Math.round(KN.crewX[1] - gapOff() - 12), 126, Math.round(HX() - KN.crewX[1] + gapOff() + 40), 3 + Math.round(3 * u)); else X.fillRect(Math.round(HX() - w / 2), 126, Math.round(w), 2 + Math.round(u)); }
    V.setTransform(1, 0, 0, 1, 0, 0);
  }
  function line(x0, y0, x1, y1, w, col) { V.setTransform(1, 0, 0, 1, 0, 0); V.strokeStyle = col; V.lineWidth = w; V.lineCap = 'butt'; V.beginPath(); V.moveTo(OX + x0 * KK, OY + y0 * KK); V.lineTo(OX + x1 * KK, OY + y1 * KK); V.stroke(); }
  function drawShots() {
    S.shots.forEach(function (q) { var u = clamp((S.g - q.born) / q.dur, 0, 1);
      if (q.kind === 'tracer') {   // a hot streak, head and tail both move
        var h = u, t0 = Math.max(0, u - 0.45); line(q.x0 + (q.x1 - q.x0) * t0, q.y0 + (q.y1 - q.y0) * t0, q.x0 + (q.x1 - q.x0) * h, q.y0 + (q.y1 - q.y0) * h, 4, 'rgba(20,12,28,0.7)');
        line(q.x0 + (q.x1 - q.x0) * t0, q.y0 + (q.y1 - q.y0) * t0, q.x0 + (q.x1 - q.x0) * h, q.y0 + (q.y1 - q.y0) * h, 2, q.col); return; }
      var x = q.x0 + (q.x1 - q.x0) * u, y = q.y0 + (q.y1 - q.y0) * u - Math.sin(u * Math.PI) * (q.arc || 0);
      if (q.kind === 'wave') { atArt(x + 12, 126 - 10, function (X) { E.FXT.arc(X, { x: 0, y: 0, r: 12, a0: 2.2, a1: 4.1, th: 4, life: 400, col: '#FF5A4A', edge: '#FFE0C0', deep: '#7A1622' }, 70, 0.2); }); return; }
      if (q.shadow) { var gy = q.gy0 + (q.gy1 - q.gy0) * u, hgt = gy - y, sw = Math.round(3 + 5 * clamp(1 - hgt / 70, 0, 1));   // the shadow on the deck runs to where it lands
        atArt(x, gy, function (X) { X.fillStyle = 'rgba(10,6,14,0.5)'; X.fillRect(-sw, 0, sw * 2, 2); X.fillRect(-sw + 2, 2, sw * 2 - 4, 1); }); }
      var spin = Math.floor(S.g / 60) & 1, pos = function (v) { return { x: q.x0 + (q.x1 - q.x0) * v, y: q.y0 + (q.y1 - q.y0) * v - Math.sin(v * Math.PI) * (q.arc || 0) }; };
      for (var k = 3; k >= 1; k--) { var pv = pos(Math.max(0, u - k * 0.06)); atArt(pv.x, pv.y, function (X) { X.fillStyle = 'rgba(200,190,210,' + (0.5 - k * 0.12).toFixed(2) + ')'; X.fillRect(-2, -2, 4, 4); }); }   // a smoke trail
      atArt(x, y, function (X) { X.fillStyle = COL.ink; X.fillRect(-5, -4, 10, 9); X.fillRect(-4, -5, 8, 11); X.fillStyle = q.foeSide ? '#5A4A30' : '#3A3448'; X.fillRect(-4, -4, 8, 8); X.fillStyle = q.foeSide ? COL.gold : '#6A6080'; X.fillRect(-3, -3, 3, 2); X.fillStyle = COL.woodL; X.fillRect(0, -7, 1, 3); X.fillStyle = spin ? '#FFF4A0' : COL.fire; X.fillRect(spin ? 0 : -1, -9, 2, 2); });   // a bomb with a lit fuse
    });
  }
  function drawAims() {   // GUN: a thin red sight line across the gap while he aims
    S.foes.forEach(function (f) { if (f.dead || f.st !== 'wind' || f.rg !== 'GUN') return; var p = tgtPos(f.tgt && !f.tgt.down ? f.tgt : null), al = 0.35 + 0.45 * clamp(f.age / f.tellMs, 0, 1) * ((Math.floor(S.g / 50) & 1) ? 1 : 0.6);
      line(f.x - 22, 126 - 34, p.x, p.y, 2, 'rgba(255,60,50,' + al.toFixed(2) + ')'); atArt(f.x - 22, 126 - 34, function (X) { X.fillStyle = '#FF5A4A'; X.fillRect(-1, -1, 2, 2); }); });
    S.crew.forEach(function (c) { if (!c.aim || KN.range[c.id] !== 'GUN' || S.clip) return; var p = tgtPos(c.aim.t), al = 0.3 + 0.4 * clamp((S.g - c.aim.born) / KN.gunAim, 0, 1); line(c.x + mzl(c)[0], c.y - mzl(c)[1], p.x, p.y, 1, 'rgba(255,230,140,' + al.toFixed(2) + ')'); });
    S.foes.forEach(function (f) { var ch = f.chain; if (!ch || f.dead) return;   // REACH: a chain (the boss: his weapon on a chain) stretched across the gap
      var top = ch.y0; S.foes.forEach(function (o) { if (o !== f && !o.dead && o.x < f.x && o.x > ch.x1) top = Math.min(top, 126 + (o.dy || 0) - headOf(o) - 10); });   // arc 20 px over his own allies' heads
      var cy = 2 * Math.min(top, ch.y0) - (ch.y0 + ch.y1) / 2, cx = (ch.x0 + ch.x1) / 2, B = function (v) { var w = 1 - v; return { x: w * w * ch.x0 + 2 * w * v * cx + v * v * ch.x1, y: w * w * ch.y0 + 2 * w * v * cy + v * v * ch.y1 }; };
      var tip = B(ch.u), x1 = tip.x, y1 = tip.y, n = Math.max(2, Math.round(Math.abs(x1 - ch.x0) / 2.5) + Math.round(Math.abs(cy - ch.y0) / 3));
      for (var i = 0; i <= n; i++) { var bp = B(ch.u * i / n), lx = bp.x, ly = bp.y;
        (function (odd) { atArt(lx, ly, function (X) { X.fillStyle = COL.ink; if (odd) X.fillRect(-3, -2, 6, 4); else X.fillRect(-2, -3, 4, 6); X.fillStyle = ch.boss ? COL.gold : '#C8D0E0'; if (odd) X.fillRect(-2, -1, 4, 2); else X.fillRect(-1, -2, 2, 4); }); })(i & 1); }
      atArt(x1, y1, function (X) { X.fillStyle = COL.ink; X.fillRect(-7, -6, 13, 12); X.fillStyle = ch.boss ? COL.gold : '#D8DCEA'; X.fillRect(-6, -5, 11, 10); X.fillStyle = COL.ink; X.fillRect(-3, -2, 5, 4); X.fillStyle = COL.pale; X.fillRect(-6, -5, 4, 2); if (ch.boss) { X.fillStyle = COL.ink; X.fillRect(-7, -1, 2, 2); } }); });
    S.foes.forEach(function (f) { if (f.dead || f.st !== 'wind' || f.rg !== 'MELEE') return; var u = f.age / f.tellMs; if (u < 0.35) return;   // the glint on his blade
      atArt(f.x + 4 * eo(u) - 18, 126 - 44 + (f.dy || 0), function (X) { E.FXT.star(X, { x: 0, y: 0, L: 6, col: COL.pale, life: 140 }, Math.floor(S.g) % 140); }); });
  }
  function drawCrew() {
    S.crew.forEach(function (m, i) { if (xcall('crewsig', function (x) { return x.owns ? x.owns(m) : false; })) return; /* brief 118: an acting mate is drawn by crewsig.js */ var h = E.mateH(m.id), sa = S.g - m.shot, ca = S.g - m.hurtT, md = ca >= 0 && ca < (m.flashMs || 60) ? 'fill:#FFFFFF' : S.g - (m.healT || -9999) < 220 ? 'tint:#7CFFB0:0.4' : '', rc = -hurtOff(ca, m.kbPx || 8), sq = ca >= (m.flashMs || 60) && ca < (m.flashMs || 60) + KN.hurtSquash ? 0.9 : 1;
      if (S.mate && S.mate.c === m) { var p = matePose(m); shadow(p.x, 14, KN.crewY); sfig(h, { anim: p.anim, tick: p.tick, x: p.x, y: p.y, rot: p.rot }); return; }
      if (m.down) { sfig(h, { anim: 'hit', tick: 2, x: m.x - 4, y: m.y, rot: -1.5 }); return; }
      if (m.guard) return;
      if (S.clip && S.clip.pre <= 0 && S.clip.ownMate === m.id) return;   // brief 307-A: the mate's OWN clip (cf/<id>) draws the mate doing the move
      if (m.dash && !S.clip) { var dp = dashPose(m); shadow(dp.x, 16, m.y); sfig(h, { anim: dp.anim, tick: Math.min(P.len(h, dp.anim) - 1, dp.tick), x: dp.x, y: dp.y, mode: md }); return; }   // brief 307-A: the dash-cut   // drawn in front of the captain (drawGuards)   // knocked flat until the next wave
      var pushedNow = S.phase === 'pushed', px = m.x + rc, hu = (S.g - m.hopT) / 320, py = m.y - (hu >= 0 && hu < 1 ? Math.sin(hu * Math.PI) * 7 : 0), braced = S.g < S.brace || S.g - S.gust < 600;
      if (pushedNow) { var u = clamp((S.g - S.pushT) / KN.pushedMs, 0, 1); px = m.x + (i ? 8 : 16) * Math.sin(u * Math.PI); }
      shadow(px, 16, m.y); var bob = Math.round(Math.sin(S.g / 560 + m.ph) * 1.5);
      if (m.aim && !S.clip) sfig(h, { anim: 'attack', tick: 1, x: px - 1, y: py, mode: md, sx: KN.range[m.id] === 'LOB' ? 0.97 : 1, sy: KN.range[m.id] === 'LOB' ? 1.03 : 1 });   // aiming / winding up
      else if (sa >= 0 && sa < 320 && !S.clip) sfig(h, { anim: 'attack', tick: Math.min(P.len(h, 'attack') - 1, 2 + Math.floor(sa / 45)), x: px - 2 * Math.sin(clamp(sa / 160, 0, 1) * Math.PI), y: py, mode: md });   // the kick of the shot / the throw
      else sfig(h, { anim: pushedNow ? 'walkin' : 'idle', tick: Math.floor(S.g / (pushedNow ? 70 : 110) + i * 3) % 8, x: px, y: py, sx: (braced ? 1.04 : 1) * sq, sy: braced ? 0.94 : 1, mode: md, bob: bob }); });
  }
  function bossFoe() { for (var i = 0; i < S.foes.length; i++) if (S.foes[i].tier === 'boss') return S.foes[i]; return null; }
  function drawWarden(f, layer) {   // the Warden rig on the full 1280x720 canvas at his feet (fractional positions; shake included)
    if (!W || !W.ready || !f) return; var X0 = OX + (f.x + (f.st === 'atk' ? 0 : f.kb || 0)) * KK, Y0 = OY + 126 * KK;
    if (f.st === 'leave') X0 = OX + f.x * KK;
    if (f.freezeT && S.stop <= 0) f.freezeT = 0; var T = f.freezeT && S.stop > 0 ? f.freezeT : S.g;   // in the hit-stop the rig shows the exact contact frame
    W.draw(V, X0, Y0, T, { layer: layer, white: !f.dead && S.g - f.hitT >= 0 && S.g - f.hitT < (f.flashMs || 60), open: !f.dead && f.st === 'atk' && !!f.open });   // brief 087: his open window (the guard drop and the rim are warden.js)
    V.setTransform(1, 0, 0, 1, 0, 0);
  }
  function drawFoe(f) {
    if (f.tier === 'boss') { if (!f.dead && !(f.st === 'enter' && S.g - f.mt0 < 700)) shadow(f.x + f.kb - f.off - 2, 46, 126); drawWarden(f, 'body'); return; }
    if (f.dead && f.dead.ext) return;   // drawn in its own layer (drawXDeaths)
    if (f.st === 'arrive' && f.arr) { drawArrive(f); if (f.arr) return; }
    var p = foePose(f), mode = '', ha = S.g - f.hitT, white = false;
    if (f.dead) { if (S.g - f.dead.t < 60) white = true; }   // dying: a white flash, then his death with no tint
    else if (ha >= 0 && ha < (f.flashMs || 60)) white = true;                // a hit: pure white for the ladder's flash ms (40/60/60/80),
    else if (ha >= (f.flashMs || 60) && ha < (f.flashMs || 60) + 90) { p.x += 1.5; p.sx = (p.sx || 1) * 0.94; }   // then 90 ms of recoil (3 px back, 94% wide)
    var outl = null;
    if (f.dead && !white) { mode = ''; outl = null; } if (white) { mode = 'fill:#FFFFFF'; outl = null; }
    if (!f.dead) shadow(f.x + f.kb - f.off - 2, 22, 126 + (f.dy || 0));
    var dim = !NODIM && S.tok && S.tok.who && S.tok.who.tier && S.tok.who !== f && !f.dead;    // the star holds the token: the others dim (KN.dimTo brightness, 60% saturation; brief 084: a cached dimmed sprite, no ctx.filter)
    var nw = !!(f.bh && f.bh.fuseMs && f.thrownT !== undefined && S.g - f.thrownT >= 0 && S.g - f.thrownT < KN.lobFly + KN.lobAfter + 250 && !f.dead);   // the Fuse Bosun's hand is empty once the bomb has left it
    sfig(f.h, { anim: p.anim, tick: p.tick, x: p.x, y: p.y, flip: p.flip === undefined ? true : p.flip, sx: (p.sx || 1) * (f.dsc || 1), sy: (p.sy || 1) * (f.dsc || 1), rot: p.rot, mode: mode, outline: outl, bob: p.bob, nw: nw, dim: dim });
    if (f.blockT !== undefined && S.g - f.blockT < 200) { var bf2 = c2fx(); if (bf2 && bf2.block) { try { bf2.block(V, OX + p.x * KK, OY + (p.y + (p.bob || 0) / KK) * KK, (S.g - f.blockT) / 200, -1, KK); } catch (e) { xfail('cast2', e); } } V.setTransform(1, 0, 0, 1, 0, 0); V.globalAlpha = 1; }
  }
  var GB = null;   // [318-B] the held weapon drawn once more as a white silhouette on a scratch canvas, turned gold (source-in), laid over the real one
  function goldBlade(wo) { try { if (!GB) { GB = document.createElement('canvas'); GB.width = V.canvas.width; GB.height = V.canvas.height; } var g = GB.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, GB.width, GB.height); g.imageSmoothingEnabled = false;
    var o = {}; for (var k in wo) o[k] = wo[k]; o.white = true; if (!WP.held(g, o)) return; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = KN.pow.col; g.fillRect(0, 0, GB.width, GB.height);
    V.setTransform(1, 0, 0, 1, 0, 0); V.globalAlpha = 0.85; V.drawImage(GB, 0, 0); V.globalAlpha = 1; } catch (e) { ERR.push('gold: ' + (e && e.message || e)); } }
  function powerUp(n) { S.pow = Math.max(S.pow || 0, n || KN.pow.hits); S.powT = S.g; fx({ type: 'ring', x: HX(), y: 126, r0: 6, r1: 56, th: 3, sq: 0.3, col: KN.pow.col, life: KN.pow.ring }); emit('powerup', { hits: S.pow }); log('special', 'powerup'); return S.pow; }   // [318-B] TRAIN DAMAGE bought (lever.js)
  function drawHero() {
    var hp = heroPose(), h = S.hero, nw = WP ? 1 : undefined; if (h.act && h.act.k === 'counter' && h.act.t < 300) sfig(E.hero, { anim: 'idle', tick: 0, x: HX(), y: 126, mode: 'fill:#9AA4B8', alpha: 0.55 * (1 - h.act.t / 300), nw: nw });   // the grey after-image where he stood
    if (hp.hide) return; shadow(hp.x, 22);
    if (hp.dodge) { var du = (S.g - h.dodgeT) / KN.dodgeMs; sfig(E.hero, { anim: 'idle', tick: 0, x: HX(), y: 126, mode: 'fill:#9AA4B8', alpha: 0.5 * (1 - du), nw: nw }); }   // the grey after-image where the blow fell
    var ha = S.g - h.hurtT, hfm = h.flashMs || 60, hm = ha >= 0 && ha < hfm ? 'fill:#FFFFFF' : S.g - h.healT < 200 ? 'tint:#7CFFB0:0.35' : '';
    hp.x -= hurtOff(ha); if (ha >= hfm && ha < hfm + KN.hurtSquash) hp.sx = (hp.sx || 1) * 0.9;   // knocked back 22 px (out 160 ms, back 240 ms), squashed to 90% for 90 ms
    var wo = null; if (WP) { try { var wa = h.act && h.act.k === 'atk' ? h.act : null, wt = wa && wa.tg && !wa.tg.dead && wa.tg.tier !== 'boss' ? wa.tg : null, wbb = wt ? bbox(wt.h, 'idle', 0, true) : null;   // brief 086b: the strike's timing and the foe's chest, so the held weapon swings AT him
        wo = { X0: sx(hp.x), Y0: sy(hp.y === undefined ? 126 : hp.y) + (hp.bob || 0), K: KK, sx: hp.sx, sy: hp.sy, rot: hp.rot, flip: hp.flip, anim: hp.anim, tick: hp.tick, white: hm === 'fill:#FFFFFF', g: S.g, OX: OX, OY: OY, layer: 'back',
          swing: wa ? { t: wa.t, D: wa.D || KN.dashMs, SL: KN.slashMs, hitAt: KN.slashHit, ret: KN.retMs, hit: wa.hit, id: wa } : null, aim: wt ? { x: sx(wt.x - (wt.off || 0) + (wt.kb || 0) + (wbb.l + wbb.r) / 2), y: sy(126 + (wt.dy || 0) - wbb.top * 0.55) } : null };
        var wr = WP.held(V, wo); } catch (e) { ERR.push('wpn: ' + (e && e.message || e)); wo = null; } }   // a hand behind his body: the weapon is drawn behind him (brief 086b)
    var pa = h.act && h.act.k === 'atk' && h.act.pow ? h.act : null, pf = pa && pa.t >= (pa.D || KN.dashMs) * KN.pow.win[0] && pa.t < (pa.D || KN.dashMs) + KN.slashMs * 2 * KN.pow.win[1], pr = S.g - (S.powT || -1e9);   // [318-B] the trained swing's gold window; pr: the buy's own ring
    if (!hm && (pf || pr < 300)) hm = 'tint:' + KN.pow.col + ':' + (pf ? '0.35' : pr < 100 ? '0.5' : pr < 200 ? '0.3' : '0.15');   // fixed steps: each mode string is a cached sprite
    sfig(E.hero, { anim: hp.anim, tick: hp.tick, x: hp.x, y: hp.y, rot: hp.rot, sx: hp.sx, sy: hp.sy, flip: hp.flip, trail: WP ? '#010101' : hp.trail || E.TRAIL, mode: hm, bob: hp.bob, nw: nw, outline: h.lastStand && (Math.floor(S.g / 160) & 1) ? '#FFD23C' : h.lastStand ? '#FF9A1F' : null });
    if (wo) { try { if (!wr) { wo.layer = 'front'; wr = WP.held(V, wo); } if (wr && pf) goldBlade(wo);   /* [318-B] */
        if (S.wpnTrace) { var nf = alive().filter(function (f) { return f.tier !== 'boss'; }).reduce(function (m, f) { return Math.min(m, sx(f.x - (f.off || 0))); }, 1e9); S.wpnTrace.push({ g: Math.round(S.g), anim: hp.anim, tick: hp.tick, err: wr ? wr.err : null, white: hm === 'fill:#FFFFFF', ang: wr ? Math.round(wr.ang) : null, act: h.act ? h.act.k : '', contact: wr ? wr.contact : null, aim: wr && wr.aim !== null ? Math.round(wr.aim) : null, tipX: wr ? Math.round(wr.tipX) : null, foeX: nf < 1e9 ? nf : null, back: wr ? !!wr.back : null }); } } catch (e) { ERR.push('wpn: ' + (e && e.message || e)); } }   // brief 086: the m4 weapon in his hand (trail '#010101' = m4's no-arc sprite)
  }
  function hurtOff(a, px) { if (a < 0 || a >= KN.hurtKbOut + KN.hurtKbBack) return 0; return (px || S.hero.kbPx || 22) / KK * (a < KN.hurtKbOut ? eo(a / KN.hurtKbOut) : 1 - eio((a - KN.hurtKbOut) / KN.hurtKbBack)); }
  function bounceOut(u) { var n = 7.5625, d = 2.75; if (u < 1 / d) return n * u * u; if (u < 2 / d) return n * (u -= 1.5 / d) * u + 0.75; if (u < 2.5 / d) return n * (u -= 2.25 / d) * u + 0.9375; return n * (u -= 2.625 / d) * u + 0.984375; }
  function drawChest() {   // the boss's reward: a chest drops, bounces, pops open, coins burst out of it
    var c = S.chest; if (!c) return; var a = S.g - c.born; if (a < 0) return; if (a > KN.chestMs) { S.chest = null; return; }
    var u = clamp(a / 420, 0, 1), y = 126 - 80 * (1 - bounceOut(u)), lu = clamp((a - 600) / 180, 0, 1), open = a >= 600, fade = clamp((KN.chestMs - a) / 400, 0, 1), ra = clamp((a - 600) / 1500, 0, 1);
    V.globalAlpha = fade; shadow(c.x, 22);
    atArt(c.x, y, function (X) {
      if (open) { X.fillStyle = 'rgba(255,226,122,' + (0.45 * (1 - ra)).toFixed(2) + ')'; X.fillRect(-7, -70, 14, 56); X.fillRect(-12, -40, 24, 26); X.fillStyle = 'rgba(255,244,200,' + (0.5 * (1 - ra)).toFixed(2) + ')'; X.fillRect(-3, -60, 6, 46); }
      X.fillStyle = COL.ink; X.fillRect(-12, -14, 24, 14); X.fillStyle = '#7A4A22'; X.fillRect(-11, -13, 22, 12); X.fillStyle = '#9A6430'; X.fillRect(-11, -13, 22, 2);
      X.fillStyle = COL.gold; X.fillRect(-11, -8, 22, 2); X.fillRect(-7, -13, 2, 12); X.fillRect(5, -13, 2, 12); X.fillStyle = COL.goldD; X.fillRect(-2, -11, 4, 5);
      if (open) { X.fillStyle = '#FFF4A0'; X.fillRect(-10, -15, 20, 2); var ly = -14 - 10 * eback(lu); X.fillStyle = COL.ink; X.fillRect(-12, ly - 8, 24, 8); X.fillStyle = '#9A6430'; X.fillRect(-11, ly - 7, 22, 6); X.fillStyle = COL.gold; X.fillRect(-11, ly - 2, 22, 1); X.fillRect(-7, ly - 7, 2, 6); X.fillRect(5, ly - 7, 2, 6); }
      else { X.fillStyle = COL.ink; X.fillRect(-12, -21, 24, 8); X.fillStyle = '#9A6430'; X.fillRect(-11, -20, 22, 6); X.fillStyle = COL.gold; X.fillRect(-11, -15, 22, 1); X.fillRect(-7, -20, 2, 6); X.fillRect(5, -20, 2, 6); X.fillRect(-2, -16, 4, 4); }
    }); V.globalAlpha = 1;
  }
  function weather() {
    artT(); var X = V, q, st = S.storm, c = cam();
    if (st > 0.05) { var rv = S.rageV, nR = Math.round(80 * clamp(rv, 1, 3)), deg = rv <= 1 ? 0 : rv <= 2 ? 30 * (rv - 1) : 30 + 10 * (rv - 2), sl = Math.tan(deg * Math.PI / 180), vy = 0.42 * (1 + 0.25 * (rv - 1));   // rain: x1 calm, x2 angry (wind 30 deg), x3 rage (40 deg)
      X.fillStyle = 'rgba(170,195,235,' + (0.34 * st).toFixed(2) + ')'; for (q = 0; q < nR; q++) { var fy = (q * 37 + S.g * vy) % c.lh, ry = c.wy0 + fy, rx = c.wx0 + (((q * 53 + q * q * 7) % (c.lw + 80)) - fy * sl - S.g * vy * sl * 0.2 % (c.lw + 80) + 2 * (c.lw + 80)) % (c.lw + 80) - 40;
        X.fillRect(rx, ry, 1, 3); X.fillRect(rx - sl * 3, ry + 3, 1, 2); X.fillRect(rx - sl * 5, ry + 5, 1, 1); } }
    S.bolts = S.bolts.filter(function (b) { return S.g - b.born < 170; });
    S.bolts.forEach(function (b) { var ly = c.wy0, lx = b.x + 14; while (ly < 126) { var nx = b.x + (((ly * 7 + b.x) % 9) - 4) * (126 - ly > 12 ? 1 : 0), ny = Math.min(126, ly + 9); X.fillStyle = '#FFF4A0'; X.fillRect(Math.min(lx, nx) - 1, ly, Math.abs(nx - lx) + 3, 2); X.fillRect(nx - 1, ly, 3, ny - ly); X.fillStyle = '#FFFFFF'; X.fillRect(nx, ly, 1, ny - ly); lx = nx; ly = ny; } X.fillStyle = '#FFFFFF'; X.fillRect(b.x - 5, 125, 11, 2); });   // lightning on the deck: only with his slam or a stage change
    var ga = S.g - S.gust; if (ga >= 0 && ga < 600) { X.fillStyle = 'rgba(255,244,216,0.55)'; for (q = 0; q < 12; q++) { var gx = 400 - ga * 0.55 - q * 19 + (q % 3) * 40, gy = 62 + (q * 23) % 60; X.fillRect(gx, gy, 16 + (q % 4) * 5, 1); } }   // his roar pushes a wind across the deck
    V.setTransform(1, 0, 0, 1, 0, 0);
  }
  function blade(x, y) {   // a tiny cutlass, 14 x 14 stage px, centred at x, y
    V.setTransform(1, 0, 0, 1, 0, 0); var i; V.fillStyle = '#140C1C'; for (i = 0; i < 6; i++) V.fillRect(x - 6 + i * 2 - 1, y - 6 + i * 2 - 1 - 0, 4, 4);
    V.fillRect(x - 4, y + 1, 8, 4); V.fillRect(x - 7, y + 4, 4, 4); V.fillStyle = '#E8ECF4'; for (i = 0; i < 5; i++) V.fillRect(x - 6 + i * 2, y - 6 + i * 2, 2, 2);
    V.fillStyle = '#D9A441'; V.fillRect(x - 3, y + 2, 6, 2); V.fillStyle = '#8A5A1C'; V.fillRect(x - 6, y + 5, 2, 2);
  }
  function txt(s, x, y, size, col, align) {
    V.setTransform(1, 0, 0, 1, 0, 0); V.font = Math.round(size) + "px 'Jersey 25', monospace"; V.textAlign = align || 'center'; V.textBaseline = 'middle';
    V.lineJoin = 'round'; V.lineWidth = Math.max(5, size / 6); V.strokeStyle = '#140C1C'; V.strokeText(s, x, y); V.fillStyle = col; V.fillText(s, x, y);
  }
  function bar(x, y, w, h, u, gu, col, back, edge) {
    V.setTransform(1, 0, 0, 1, 0, 0); V.fillStyle = '#140C1C'; V.fillRect(x - 3, y - 3, w + 6, h + 6); V.fillStyle = back; V.fillRect(x, y, w, h);
    V.fillStyle = '#FFF4D8'; V.fillRect(x, y, Math.round(w * clamp(gu, 0, 1)), h);
    V.fillStyle = col; V.fillRect(x, y, Math.round(w * clamp(u, 0, 1)), h); V.fillStyle = edge; V.fillRect(x, y, Math.round(w * clamp(u, 0, 1)), Math.max(2, Math.round(h / 4)));
  }
  function barGeo(f) { var w = 64, h = 10; if (f.tier === 'fodder') w = 50; if (f.tier === 'elite') { w = 84; h = 12; }
    if (f.tier === 'boss') { w = 130; h = 14; } var cx = sx(f.bx - 2), top = sy(126 - headOf(f)) - 20 - h;
    return { x: Math.round(cx - w / 2), y: Math.round(Math.max(100, top)), w: w, h: h, cx: cx }; }
  function heroBar() { var w = 64; return { x: sx(HX() - 1) - w / 2, y: sy(126 - bbox(E.hero, 'idle', 0, false).top) - 30, w: w, h: 10 }; }
  function overheads() {
    var re = rightEdge() - 6, blink = Math.floor(S.g / 130) & 1, b = S.boss;
    S.foes.forEach(function (f) { if (f.dead || f.st === 'leave' || f.st === 'arrive' || f.bx > re) return; var g = barGeo(f), low = f.finish, brk = f.tier === 'boss' && low;
      if (f.tier === 'elite') { V.fillStyle = '#FFD23C'; V.fillRect(g.x - 6, g.y - 6, g.w + 12, g.h + 12); V.fillStyle = '#7A3FD0'; V.fillRect(g.x - 4, g.y - 4, g.w + 8, g.h + 8); }   // the elite's plate: gold and violet
      bar(g.x, g.y, g.w, g.h, f.hp / f.max, f.gh / f.max, brk ? (blink ? '#FFD23C' : '#FFF4A0') : low ? (blink ? '#FF9A8A' : '#E8402C') : '#E8402C', '#3A0A12', brk ? '#FFFFFF' : low && blink ? '#FFFFFF' : '#FF8A70');
      if (f.tier === 'boss') { V.fillStyle = '#140C1C'; for (var q = 1; q < KN.bossSegs; q++) V.fillRect(g.x + Math.round(g.w * q / KN.bossSegs) - 2, g.y, 4, g.h); } });
    if (b && b.breakOpen && !S.clip && !b.foe.dead) { var bg = barGeo(b.foe); txt('BREAK', bg.cx, bg.y - 26, 36, blink ? '#FFFFFF' : '#FFD23C'); }
    S.crew.forEach(function (m) { if (m.down) return; var top = sy(m.y - (m.id === 'biscuit' ? 34 : 58)) - 24, cw = 50, cx = sx(m.x); bar(Math.round(cx - cw / 2), top, cw, 7, m.hp / m.max, (m.gh === undefined ? m.hp : m.gh) / m.max, '#4ADE6A', '#123A24', '#B8F07C'); });   // a bar over every head
    var h = S.hero, hb = heroBar();
    bar(hb.x, hb.y, hb.w, hb.h, h.hp / h.max, h.gh / h.max, h.lastStand ? '#FFD23C' : '#4ADE6A', '#123A24', h.lastStand ? '#FFF4A0' : '#B8F07C');
    var ha = S.g - h.healT; if (ha >= 0 && ha < 800) { var x0 = hb.x + Math.round(hb.w * h.healFrom / h.max), x1 = hb.x + Math.round(hb.w * h.healTo / h.max), al = 1 - ha / 800;   // the green tick along his bar
      V.fillStyle = 'rgba(200,255,216,' + al.toFixed(2) + ')'; V.fillRect(x0, hb.y - 2, Math.max(2, x1 - x0), hb.h + 4); V.fillStyle = 'rgba(255,255,255,' + al.toFixed(2) + ')'; V.fillRect(x0 + Math.round((x1 - x0) * eo(ha / 300)) - 1, hb.y - 4, 2, hb.h + 8); }
    if (!S.clip) S.foes.forEach(function (f) { var bt = f.tier === 'boss' && f.st === 'atk' && S.g - f.mt0 < f.c0; if (f.dead || !(f.st === 'wind' || bt)) return; var g = barGeo(f), a = bt ? S.g - f.mt0 : f.age, big = f.tier === 'boss' && f.move === 'slam';   // intent: a small "!" over the ATTACKER's head during his tell
      txt('!', g.cx, g.y - 18 - 4 * eo(a / 120), (big ? 52 : 34) * (a < 90 ? eback(a / 90) : 1), (Math.floor(S.g / 90) & 1) ? '#FF4A3A' : '#FFE0C0'); });
    S.foes.forEach(function (f) { if (!intentLive(f)) return; var g = barGeo(f), it = f.intent, a = S.g - it.t0, big = f.tier === 'boss' && f.move === 'slam', x0 = g.cx + (big ? 24 : 18), y0 = g.y - 20;   // INTENT: a small red number with a blade beside the "!"
      if (it.shat) { var sa = S.g - it.shat, u = sa / 360; V.globalAlpha = 1 - u; for (var q = 0; q < 7; q++) { var ang = -2.6 + q * 0.75, r = 6 + 46 * eo(u), px = x0 + 26 + Math.cos(ang) * r, py = y0 + Math.sin(ang) * r + 40 * u * u; V.fillStyle = '#140C1C'; V.fillRect(Math.round(px) - 4, Math.round(py) - 3, 8, 6); V.fillStyle = q & 1 ? '#FF4A3A' : '#FFB0A0'; V.fillRect(Math.round(px) - 3, Math.round(py) - 2, 6, 4); } V.globalAlpha = 1; return; }   // dodged: the number shatters
      var sc = a < 90 ? eback(a / 90) : 1; blade(x0, y0); txt(fmtN(it.v), x0 + 9, y0, 24 * sc, '#FF4A3A', 'left');
      if (Math.floor(S.g / 120) & 1) return;   // the part of each TARGET's bar that would be lost blinks
      it.hits.forEach(function (hh) { var w = hh.who, bg, cur, mx; if (w && w.down) return; if (!w) { bg = heroBar(); cur = S.hero.hp; mx = S.hero.max; } else { var cxm = sx(w.x); bg = { x: Math.round(cxm - 25), y: sy(w.y - 58) - 24, w: 50, h: 7 }; cur = w.hp; mx = w.max; }
        var x1 = bg.x + Math.round(bg.w * clamp(cur / mx, 0, 1)), xa = bg.x + Math.round(bg.w * clamp((cur - hh.d) / mx, 0, 1)); V.fillStyle = '#FFFFFF'; V.fillRect(xa, bg.y - 2, Math.max(2, x1 - xa), bg.h + 4); V.fillStyle = '#E8402C'; V.fillRect(xa, bg.y, Math.max(2, x1 - xa), 2); }); });
    var hw = S.hword; if (hw) { var a = S.g - hw.born; if (a >= hw.dur) S.hword = null; else if (!(a > hw.dur - 150 && (Math.floor(a / 45) & 1))) { var sc = a < 120 ? eback(a / 120) : 1; txt(hw.s, hb.x + hb.w / 2 + (hw.size > 1 ? 60 : 0), Math.max(110, hb.y - 60), 30 * (hw.size || 1) * Math.max(0.3, sc), hw.col); } }   // a skill's name, high over him
    var cw = h.cword; if (cw) { var ca = S.g - cw.born; if (ca >= 400) h.cword = null; else txt('COUNTER', sx(heroPose().x) + 4, hb.y - 26 - 8 * eo(ca / 400), 20 * (ca < 80 ? eback(ca / 80) : 1), '#FFD23C'); }   // small gold, over the captain, 400 ms
    S.foes.forEach(function (f) { if (f.blockT === undefined || f.dead) return; var ba = S.g - f.blockT; if (ba < 0 || ba > 600) return; var g = barGeo(f); V.globalAlpha = clamp((600 - ba) / 150, 0, 1); txt('BLOCK', g.cx, g.y - 16 - 8 * eo(ba / 600), 20 * (ba < 80 ? eback(ba / 80) : 1), '#D8E2F8'); V.globalAlpha = 1; });   // small, over his bar
    var w2 = h.word2; if (w2) { var a2 = S.g - w2.born; if (a2 > 650) h.word2 = null; else txt(w2.s, hb.x + hb.w / 2 - 6 * eo(a2 / 300), hb.y - 20 - 10 * eo(a2 / 650), 22 * (a2 < 100 ? eback(a2 / 100) : 1), w2.col); }   // DODGE, small, above him
  }
  var NCOL = { us: ['#FFF4D8', '#FFF4D8', '#FFE7A0', '#FFD23C'], them: ['#FF8070', '#FF6A5A', '#FF5A4A', '#FF3A2A'] };
  function numbers() {   // ONE NUMBER LADDER: one slot per target, born on the body, pops on birth, bumps and counts up on each blow, rises 28 px, fades; size by the TOTAL
    var cnt = 0; S.numBox = [];
    S.nums.forEach(function (n) { var a = S.g - n.born, ba = S.g - n.bump, st = n.gold ? 3 : n.step, px = (n.t && n.t.tier === 'boss' ? KN.num.bossPx : KN.num.px)[st], g = n.gold, gp = goldPos(n);
      var end = g ? g.t + g.hold + KN.num.goldFly : n.last + KN.num.life + (st === 3 ? 150 : 0), al = g ? 1 : clamp((end - S.g) / 150, 0, 1); if (al <= 0) return; cnt++;
      var sc = a < 60 ? 0.6 + 0.7 * eo(a / 60) : a < 160 ? 1.3 - 0.3 * eo((a - 60) / 100) : ba < 140 ? 1 + 0.22 * (1 - ba / 140) : 1;   // birth pop, then a bump on each blow
      if (g) { var ga = S.g - g.t; sc = ga < 80 ? 1 + 0.3 * eo(ga / 80) : ga < g.hold ? 1.3 - 0.3 * eo((ga - 80) / 120) : 1 - 0.55 * gp.u; }   // gold: a punch, a hold, then it shrinks as it flies
      var op = n.open && !g, size = px * sc * (op ? KN.num.openK : 1), x = gp.x, y = gp.y, col = n.col ? n.col /* brief 118 */ : g ? '#FFD23C' : n.pow ? KN.pow.col /* [318-B] */ : op ? KN.num.openCol : n.ours ? NCOL.them[st] : NCOL.us[st], s = (n.ours ? '-' : '') + fmtN(g ? n.v : numShown(n));   // brief 087: open = +30% and gold
      V.globalAlpha = al;
      var fa = S.g - n.flashT; if (st === 3 && fa >= 0 && fa < 110) { var fw = size * 0.3 * s.length + 14, fk = 1 - fa / 110; V.setTransform(1, 0, 0, 1, 0, 0); V.fillStyle = 'rgba(255,255,255,' + (0.6 * fk).toFixed(2) + ')'; V.beginPath(); V.ellipse(x, y, fw, size * 0.5, 0, 0, Math.PI * 2); V.fill(); }   // toned down: 110 ms, 60%   // a short white flash behind the top step
      if (n.pow && !g && st !== 2) { V.setTransform(1, 0, 0, 1, 0, 0); V.font = Math.round(size) + "px 'Jersey 25', monospace"; V.textAlign = 'center'; V.textBaseline = 'middle'; V.lineJoin = 'round'; V.lineWidth = Math.max(5, size / 6) + 4; V.strokeStyle = KN.pow.ink; V.strokeText(s, x, y); }   // [318-B] a trained blow: gold with a dark-gold rim
      if (st === 2 && !g) { V.setTransform(1, 0, 0, 1, 0, 0); V.font = Math.round(size) + "px 'Jersey 25', monospace"; V.textAlign = 'center'; V.textBaseline = 'middle'; V.lineJoin = 'round'; V.lineWidth = Math.max(5, size / 6) + 4; V.strokeStyle = n.ours ? '#FFB0A0' : n.pow ? KN.pow.ink : '#C8962C'; V.strokeText(s, x, y); }   // step 3: a 2 px outline round the ink
      txt(s, x, y, size, col); if (al > 0.5) { V.font = Math.round(size) + "px 'Jersey 25', monospace"; S.numBox.push({ x: Math.round(x), y: Math.round(y), w: Math.round(V.measureText(s).width), h: Math.round(size * 0.8), s: s, gold: !!g }); }   // brief 310-A robot: what is on screen
      if (n.crit && !g && st < 3) txt('CRIT', x, y - size * 0.72, 16, '#FFE27A'); else if (n.pow && !g) txt('TRAINED', x, y - size * 0.72, 16, KN.pow.col);   // [318-B]
      V.globalAlpha = 1; });
    var G = S.group; if (G && G.n >= 2) { var ga2 = S.g - G.born, gs = ga2 < 60 ? 0.6 + 0.7 * eo(ga2 / 60) : ga2 < 160 ? 1.3 - 0.3 * eo((ga2 - 60) / 100) : 1, gal = clamp((G.last + KN.num.group - S.g) / 150, 0, 1), gx = clamp(G.x, 160, 1120), gy = G.y;   // ONE big total over the group
      cnt++; V.globalAlpha = gal; var gt = fmtN(G.tot); txt(gt, gx, gy, 52 * gs, '#FFD23C'); V.font = Math.round(52 * gs) + "px 'Jersey 25', monospace"; var gw = V.measureText(gt).width; if (gal > 0.5) S.numBox.push({ x: Math.round(gx + 15), y: Math.round(gy), w: Math.round(gw + 46), h: Math.round(52 * gs * 0.8), s: gt + ' x' + G.n, group: true }); txt('x' + G.n, gx + gw / 2 + 8, gy + 8, 30 * gs, '#FFF4D8', 'left'); V.globalAlpha = 1; }
    if (cnt > S.cnt.numMax) { S.cnt.numMax = cnt; S.cnt.numMaxAt = Math.round(S.g); } S.cnt.numNow = cnt;
    var h = S.hero, hn = h.hnum; if (hn) { var ha = S.g - hn.born; if (ha > 900) h.hnum = null; else { var hx = OX0 + HX() * KK, hy = OY0 + (126 - 34) * KK - 34 * eo(ha / 700), hs = ha < 60 ? 0.6 + 0.7 * eo(ha / 60) : ha < 160 ? 1.3 - 0.3 * eo((ha - 60) / 100) : 1;   // +55 rising from his body, green, with small pluses
      V.globalAlpha = clamp((900 - ha) / 150, 0, 1); txt('+' + hn.v, hx, hy, 30 * hs, '#7CFFB0');
      V.fillStyle = '#7CFFB0'; for (var i = 0; i < 7; i++) { var pa = ha - i * 60; if (pa < 0 || pa > 650) continue; var px = sx(HX()) + ((i * 37) % 64) - 32, py = 492 - ((i * 23) % 50) - pa * 0.11; V.globalAlpha = 1 - pa / 650; V.fillRect(px - 4, py - 1, 8, 2); V.fillRect(px - 1, py - 4, 2, 8); } V.globalAlpha = 1; } }
  }
  function render() {
    var so = shakeOff(), bf = bossFoe(); if (bf && W && OPT('shake')) { var ws = W.shakeNow(S.g); so = [so[0] + ws[0], so[1] + ws[1]]; } OX = OX0 + so[0]; OY = OY0 + so[1]; so0 = so;
    V.setTransform(1, 0, 0, 1, 0, 0); V.imageSmoothingEnabled = false; S.ws = xmod('world') ? worldS() : null;
    var inClip = !!(S.clip && S.clip.pre <= 0);
    drawBackdrop(inClip);
    if (!inClip) {
      marks(); drawWarden(bf, 'under'); drawCrew();
      S.foes.slice().reverse().sort(function (a, b) { return (b.back ? 1 : 0) - (a.back ? 1 : 0); }).forEach(function (f) { if (f.dead && f.dead.inClip) return; drawFoe(f); }); drawXDeaths();   // brief 083: the depth row first
      drawHero(); drawGuards(); drawChest(); plg(function (m) { m.world(V, S.g, OX, OY, KK); });   // brief 090: the plunder chest and its light
      S.waves.forEach(function (w) { atArt(w.x - 12, 126 - 30, function (X) { E.FXT.arc(X, { x: 0, y: 0, r: w.crit ? 18 : 14, a0: -1.15, a1: 1.15, th: w.crit ? 7 : 5, life: 400, col: w.crit ? '#FFD23C' : '#5FD4FF', edge: '#FFFFFF', deep: w.crit ? '#7A1622' : '#2A6FB0' }, 70, 0.2); }); });
      drawAims(); drawShots();
      S.fx = S.fx.filter(function (f) { return S.g - f.born < f.life; }); artT(); S.fx.forEach(function (f) { var a = S.g - f.born, fn = E.FXT[f.type]; if (fn) fn(V, f, a, a / f.life, S.g); }); V.setTransform(1, 0, 0, 1, 0, 0);
      if (S.promise) promiseWorld();   /* [317-B5] */ drawWarden(bf, 'over');   // his thrown anchor and chain, dust, slashes: over our fighters
    } else {
      S.fx = S.fx.filter(function (f) { return S.g - f.born < f.life; });
      if (bf) { drawWarden(bf, 'under'); drawFoe(bf); drawWarden(bf, 'over'); }   // the live Warden stands in the clip's enemy spot (the clip draws no boss); the clip's effects go over him
      var k = S.clip; k.self = !k.fxOnly && !S.clipSelfOff && !clipBlack(k); E.S.t = k.t; E.S.clip = k.c; E.draw(); E.S.clip = null;
      CP.clearRect(0, 0, 256, 144); CP.drawImage(document.getElementById('lab'), 0, 0, 1280, 720, 0, 0, 256, 144); var veil = keyClip(); if (veil) { V.setTransform(1, 0, 0, 1, 0, 0); V.fillStyle = veil; V.fillRect(0, 0, 1280, 720); }   // the clip, read back at 1:1 art px (the engine draws it 5x), pasted at our whole scale
      if (k.self) clipFigs(k);   // under the clip's effects, as in the engine
      V.drawImage(cpc, 0, 0, 256, 144, OX + k.dx * KK, OY - (k.fxOnly ? KN.wClipLift : 0), 256 * KK, 144 * KK);   // on the Warden the clip's effects land on his chest (55% of his height)
      if (k.stg) [256, -256].forEach(function (sh) { S.cfShift = sh; try { E.S.clip = k.c; E.draw(); } finally { E.S.clip = null; S.cfShift = 0; if (S.cfX) { delete S.cfX.setTransform; S.cfX = null; } }   // brief 310-A: a cf clip is 768 art px wide: its left third (our deck, the captain's home, the mate on its spot) and its right third (the far enemy) are the same frame drawn moved 256 px
        CP.clearRect(0, 0, 256, 144); CP.drawImage(document.getElementById('lab'), 0, 0, 1280, 720, 0, 0, 256, 144); keyClip(); V.drawImage(cpc, 0, 0, 256, 144, OX + (k.dx - sh) * KK, OY - (k.fxOnly ? KN.wClipLift : 0), 256 * KK, 144 * KK); });
      var inC = k.list.map(function (it) { return it.f; });
      S.foes.slice().reverse().forEach(function (f) { if (f === bf || inC.indexOf(f) >= 0 || (f.dead && f.dead.inClip) || (f.x - k.dx < 250 && !k.stg)) return; drawFoe(f); });
      drawXDeaths(); drawCrew(); if (k.fxOnly) drawHero(); plg(function (m) { m.world(V, S.g, OX, OY, KK); });
    }
    xcall('crewsig', function (m) { if (m.world) { V.save(); m.world(V); V.restore(); } }); V.setTransform(1, 0, 0, 1, 0, 0); V.globalAlpha = 1;   // brief 118: the acting mate and her signature's effects, over the fighters
    xcall('world', function (m) { if (m.front) { V.save(); m.front(V, S.g, S.ws); V.restore(); } }); V.setTransform(1, 0, 0, 1, 0, 0); V.globalAlpha = 1;   // EXT.world.front: after the fighters, before the numbers
    weather();
    var fl = S.flash; if (fl) { var fa = S.g - fl.born; if (fa >= fl.ms) S.flash = null; else { V.fillStyle = 'rgba(' + fl.col + ',' + (fl.flat !== undefined ? fl.flat : 0.32 * (1 - fa / fl.ms)).toFixed(2) + ')'; V.fillRect(0, 0, 1280, 720); } }
    var wa = S.g - S.warmT; if (wa >= 0 && wa < 2600) { V.fillStyle = 'rgba(255,170,90,' + (0.16 * Math.sin(Math.PI * wa / 2600)).toFixed(3) + ')'; V.fillRect(0, 0, 1280, 500); }   // warm light returns after his death
    var ed = S.edge; if (ed) { var ea = S.g - ed.born; if (ea >= 380) S.edge = null; else { var al = ed.a * (1 - ea / 380); for (var q = 0; q < 4; q++) { V.fillStyle = 'rgba(232,40,30,' + (al * (1 - q / 4) * 0.5).toFixed(3) + ')'; var m = 14 + q * 14; V.fillRect(0, 92, m, 424); V.fillRect(1280 - m, 92, m, 424); V.fillRect(0, 92, 1280, m * 0.6); V.fillRect(0, 516 - m * 0.6, 1280, m * 0.6); } } }   // the red edge: how hard he was hit
    if (S.defeat) { var sat = 1 - 0.65 * clamp((performance.now() - S.defeat.r0) / 500, 0, 1); GREY.getContext('2d').drawImage(view, 0, 0); V.setTransform(1, 0, 0, 1, 0, 0); V.filter = 'saturate(' + Math.round(sat * 100) + '%)'; V.drawImage(GREY, 0, 0); V.filter = 'none'; }
    if (bf && W && W.greyNow(S.g)) { GREY.getContext('2d').drawImage(view, 0, 0); V.setTransform(1, 0, 0, 1, 0, 0); V.filter = 'saturate(40%)'; V.drawImage(GREY, 0, 0); V.filter = 'none'; }   // DEATH: the freeze drains the world to 40%
    plg(function (m) { m.post(V, S.g); }); V.setTransform(1, 0, 0, 1, 0, 0); V.globalAlpha = 1; V.globalCompositeOperation = 'source-over';   // brief 090: CALAMITY's ink pass
    if (!S.promise) overheads(); var U5 = window.ULTSHOW; if (U5) U5.post(V); if (OPT('numbers') && !(U5 && U5.zooming && U5.zooming())) numbers(); drawBand(); if (U5) U5.top(V); plg(function (m) { m.top(V, S.g); }); V.setTransform(1, 0, 0, 1, 0, 0); V.globalAlpha = 1;   // brief 090: the stamp, drops flying to the bag   // brief 082: push-in + ink frame (ultshow.js), then the numbers, the band, the face cut-in
    if (S.promise) promiseTop(); else { var ct = S.g - S.cutT; if (ct >= 0 && ct < KN.promise.cut) { V.setTransform(1, 0, 0, 1, 0, 0); V.fillStyle = 'rgba(255,255,255,' + (0.85 * (1 - ct / KN.promise.cut)).toFixed(3) + ')'; V.fillRect(0, 0, 1280, 720); } }   // [317-B5] the shot, then the white cut
    xcall('crewsig', function (m) { if (m.top) { V.save(); m.top(V); V.restore(); } }); V.setTransform(1, 0, 0, 1, 0, 0); V.globalAlpha = 1;   // brief 118: the name plate and the reaction face, over the numbers
  }
  var BANDCOL = { keel: '#FFB43C', smoke: '#B8B0D8', moon: '#7FD8FF', sky: '#FF6A3C', snuff: '#FFD27A', wire: '#7CE8FF', beacon: '#FFF0A0', forge: '#FF7A3C',
    'f-gulls': '#4AA0FF', 'f-salt': '#B060FF', 'f-undertow': '#FFD23C', 'f-lantern': '#FF2E63', 'f-moonfall': '#19D3C5' };
  if (CD) Object.keys(CD.MATE).forEach(function (id) { BANDCOL['c-' + id] = CD.col(id); });
  var CARDIMG = {}; function cardImg(k) { if (k === 'wpn' && WP) return WP.img || { complete: false }; if (CD && /^[cf]-/.test(k)) return CD.band(k) || { complete: false }; if (!CARDIMG[k]) { var im = new Image(); im.src = 'hud-card-' + k + '.png'; CARDIMG[k] = im; } return CARDIMG[k]; }
  function drawBand() {
    V.setTransform(1, 0, 0, 1, 0, 0); var B2 = S.band;
    if (B2 && !B2.short) { var y0 = B2.ult ? 130 : 150, h = B2.ult ? 104 : 64, t = B2.t, D = B2.dur, I = KN.band.in, O = KN.band.out, xo = t < I ? -1280 * (1 - eo(t / I)) : t > D - O ? 1280 * ei((t - (D - O)) / O) : 0, col = BANDCOL[B2.key] || '#FFD23C';
      V.save(); V.beginPath(); V.rect(0, y0 - 6, 1280, h + 12); V.clip();
      V.fillStyle = 'rgba(14,10,24,0.94)'; V.fillRect(xo, y0, 1280, h);
      var hu = clamp((t - I) / Math.max(1, D - I - O), 0, 1); V.globalAlpha = 0.55; V.fillStyle = col; for (var q = 0; q < 3; q++) { var sx0 = xo + 120 + hu * 900 + q * 46 - 200; V.beginPath(); V.moveTo(sx0, y0 + h); V.lineTo(sx0 + 26 - q * 6, y0 + h); V.lineTo(sx0 + 26 - q * 6 + h * 0.8, y0); V.lineTo(sx0 + h * 0.8, y0); V.fill(); } V.globalAlpha = 1;   // a streak in the skill's colour sweeps behind the letters
      V.fillStyle = '#FFD23C'; V.fillRect(xo, y0, 1280, 4); V.fillRect(xo, y0 + h - 4, 1280, 4); V.fillStyle = '#8A5A1C'; V.fillRect(xo, y0 + 4, 1280, 1); V.fillRect(xo, y0 + h - 5, 1280, 1);   // gold edges
      if (B2.key === 'wpn' && WP) col = WP.col;   // brief 086: the band in the weapon's rarity colour
      var im = cardImg(B2.key); if (im.complete && im.naturalWidth) { var iw = h * im.naturalWidth / im.naturalHeight, xo0 = xo; xo = Math.max(0, xo);   /* the picture is in place from the first frame */ V.fillStyle = '#140C1C'; V.fillRect(xo + 28, y0, iw + 8, h); V.drawImage(im, xo + 32, y0 + 4, iw, h - 8); V.fillStyle = '#FFD23C'; V.fillRect(xo + 28, y0, 2, h); V.fillRect(xo + 34 + iw, y0, 2, h); xo = xo0; }   // the card's picture, full band height
      V.font = (B2.ult ? 60 : 46) + "px 'Jersey 25', monospace"; V.textAlign = 'center'; V.textBaseline = 'middle'; V.lineJoin = 'round'; V.lineWidth = 4; V.strokeStyle = '#140C1C'; V.strokeText(B2.name, xo + 680, y0 + h / 2 + 2); V.fillStyle = '#FFF4D8'; V.fillText(B2.name, xo + 680, y0 + h / 2 + 2);
      if (B2.ult) { var fl = clamp((t - I) / 200, 0, 1); V.fillStyle = 'rgba(255,255,255,' + (0.95 * (1 - Math.max(0, (t - D + O) / O))).toFixed(2) + ')'; V.fillRect(xo + 680 - 330 * fl, y0 + h / 2 + 34, 660 * fl, 3); }
      V.restore(); }
    var SB = S.sband; if (SB) { var a = S.g - SB.t0, D2 = KN.band.stageMs, xo2 = a < 120 ? -1280 * (1 - eo(a / 120)) : a > D2 - 120 ? 1280 * ei((a - (D2 - 120)) / 120) : 0;
      V.fillStyle = 'rgba(60,6,14,0.93)'; V.fillRect(xo2, 150, 1280, 64); V.fillStyle = '#FF3A2A'; V.fillRect(xo2, 150, 1280, 3); V.fillRect(xo2, 211, 1280, 3); txt(SB.txt, xo2 + 640, 184, 50, '#FFE0C0'); }
  }
  var GREY = document.createElement('canvas'); GREY.width = 1280; GREY.height = 720;
  /* the measured rest gap: the captain's front pixel to the nearest enemy's front pixel (idle frames), stage px */
  function measureGap() { var a = alive().filter(function (f) { return f.tier !== 'boss'; }); if (!a.length) return null; var f = a.reduce(function (m, o) { return o.x < m.x ? o : m; });
    var hr = sx(HX()) + bbox(E.hero, 'idle', 0, false).r * KK + KK, fl = sx(f.x) + bbox(f.h, 'idle', 0, true).l * KK; return { gap: fl - hr, heroFront: hr, foeFront: fl, foe: f.id, heroFeet: sx(HX()), foeFeet: sx(f.x) }; }

  /* ------------------------------------------------------------ the contract */
  /* 2026-12-16 (Opus 5.5, mission 167, sweep fault): after the boss is down (reward + sail) the plate read BOSS NEXT!; the next boss is 5 waves away */
  function bossInNow() { var bi = (5 - (Math.max(1, S.wave) % 5)) % 5; return (bi === 0 && !S.boss) ? 5 : bi; }
  function state() {
    var h = S.hero, b = S.boss;
    return { t: Math.round(S.g) / 1000, phase: S.phase, sea: S.sea, wave: Math.max(1, S.wave), bossIn: bossInNow(), best: S.best, coins: S.coins, lv: S.lv, xp: S.xp, xpMax: S.xpMax,
      hero: { hp: Math.round(h.hp), max: h.max, lastStand: !!h.lastStand }, auto: S.auto, speed: S.speed, gap: S.gapName, waveMode: S.waveMode,
      cards: cards.map(function (c) { return { slot: c.slot, name: c.name, word: c.word, key: c.key, charge: c.charge, ready: c.ready, finish: !!c.finish, queued: c.queued, isNew: c.isNew, pic: c.key === 'wpn' && WP ? WP.pic : (CD && (c.d.crew || c.d.fruit !== undefined) ? CD.pic(c.key) || undefined : undefined), locked: !!c.locked,
        own: c.d.crew || c.d.fruit !== undefined ? !!c.d.own : undefined, clip: c.d.clip || null, mate: c.d.crew || undefined, fruit: c.d.fruit || undefined }; }),
      boss: b ? { name: b.name, hp: Math.round(b.foe.hp), max: b.foe.max, segs: KN.bossSegs, seg: b.seg, breakOpen: b.breakOpen,
        next: b.next && !b.breakOpen ? { move: ({ swing: 'SWING', throw: 'THROW', reach: 'REACH', slam: 'SLAM' })[b.next.mv], inMs: Math.max(0, Math.round(b.next.at - S.g)), total: Math.round(b.next.at - b.next.t0), target: b.next.mv === 'slam' ? 'all' : b.next.tg ? b.next.tg.id : 'captain' } : null } : null,
      crew: S.crew.map(function (c) { return { id: c.id, name: c.id.toUpperCase(), hp: Math.round(c.hp), max: c.max, down: !!c.down, role: KN.range[c.id], healer: !!c.healer, job: c.healer ? 'HEAL' : CD && CD.job(c.id) !== 'HEAL' ? CD.job(c.id) : c.lob ? 'BOMBS' : 'GUNNER' }; }),
      goal: S.goal, clip: S.clip && S.clip.card >= 0 ? { card: S.clip.card } : null, autoLocked: !S.autoOK, taps: S.taps, pow: S.pow || 0, promise: S.promise ? Math.round(S.g - S.promise.t0) : null };   /* [317-B2] [317-B5] */
  }
  function setGap(n) { if (!KN.gaps[n]) return false; var cur = gapOff(); S.gap = { from: cur, to: gapOffOf(n), t: S.g }; S.gapName = n; S.gapMoving = true; log('special', 'gap_' + n); return true; }
  var SL = window.SLICE = {
    ready: false, insets: { top: 92, bottom: 204 }, knobs: KN,
    state: state, tap: tap, setGap: setGap,
    powerUp: function (n) { return powerUp(n); },   /* [318-B] lever.js calls it on a DAMAGE buy */
    spots: function () { var h = toS(HX(), 126); return { hero: { x: Math.round(h.x), y: Math.round(h.y) }, crew: S.crew.map(function (m) { var p = toS(m.x, m.y); return { id: m.id, x: Math.round(p.x), y: Math.round(p.y), down: !!m.down }; }) }; },   /* [318-C] where the captain and each mate stand (stage px, feet) for the buy pops */
    setAuto: function (b) { if (b && !S.autoOK) { emit('autolocked', {}); return false; } S.auto = !!b; if (PROG) PROG.save(); return S.auto; },   /* [317-B2] locked until the first boss is beaten; then his choice, saved */
    hopBackIn: function () { return hopBackIn(); },
    pause: function (b) { S.paused = !!b; emit('pause', { on: S.paused }); return S.paused; },   // truly freezes world time, timers and clips; resumes at the earlier speed
    addCoins: function (n, fromX, fromY) { n = Math.round(n) || 0; S.coins += n; emit('coin', { n: n, x: Math.round(fromX || 640), y: Math.round(fromY || 300) }); log('coins', n); return S.coins; }, setSpeed: function (n) { S.speed = n === 2 ? 2 : 1; }, setWaveMode: function (s) { S.waveMode = s === 'drip' ? 'drip' : 'together'; },
    on: function (n, f) { (LIS[n] = LIS[n] || []).push(f); }, log: function () { return LOG.slice(); },
    /* brief 281 P3 (ONE GAME): the loadout chosen on the SKILLS page. setCard(i, key) puts the CARD table's skill 'key' in slot i (false when the fight has no clip for it, or the slot
       is the held weapon's own card); hold(w) = setWpn (a chest weapon put back in the hand on arrival). Charge is kept. */
    setCard: function (i, key) { var o = cards[i]; if (!o || !CARD[key] || key === 'wpn' || o.key === 'wpn') return false; if (o.key === key) return true; if (!!CARD[key].ult !== !!o.d.ult) return false;
      var c = cards[i] = mkCard(o.slot, key); c.charge = o.charge; c.ready = o.ready; c.readyAt = o.readyAt; return true; },
    cardKeys: function () { return Object.keys(CARD); }, hold: function (w) { return setWpn(w); }, seen: function () { cards.forEach(function (c) { c.isNew = false; c.newT = 0; }); },   /* seen(): a weapon put back in the hand on arrival is not NEW */
    secondsLeft: function (i) { var c = cards[i]; return c ? Math.max(0, (1 - c.charge) * c.d.sec) : 0; },
    test: {
      hurt: function (n) { hurtHero(n, {}); },
      secondwind: function () { S.swUsed = false; hurtHero(Math.max(1, S.hero.hp - Math.round(S.hero.max * 0.1)), {}); },
      pushed: function () { S.swUsed = true; S.hero.hp = 0; pushed(); },
      coins: function (n) { coin(n, KN.slots3[0], 126 - 40); }, fast: function (k) { FAST = Math.max(0.1, k); },
      boss: function () { var b = S.boss; return b ? { st: b.foe.st, move: b.foe.move, seg: b.seg, brk: b.breakOpen, hp: b.foe.hp } : null; }, crew: function () { return S.crew.map(function (c) { return { hp: c.hp, down: c.down }; }); }, clipInfo: function () { return S.clip ? { death: S.clip.death, t: S.clip.t, dieT: S.clip.dieT, end: S.clip.end } : null; },
      autoUnlock: function () { S.autoPend = true; unlockAuto(); return S.autoOK; }, promiseSkip: function () { return skipPromise(); },   /* [317-B2] [317-B5] tests */
      jump: function (w) { if (S.clip) return false; if (S.promise) { S.promise = null; docCls(false); W.reset(); } S.foes = []; S.boss = null; S.atk = null; S.phase = 'fight'; S.wave = Math.max(0, w - 1); S.sea = 1 + Math.floor((w - 1) / 5); S.waveLive = false; S.nextAt = S.g + 1; return true; },
      effects: function () { var c = S.cnt; return { meleeCap: c.meleeCap || 0, counter: c.counter, guard: c.guard, guardGo: c.guardGo || 0, guardTry: c.guardTry, fincut: c.fincut, dodge: c.dodge, feel: c.feel, feelStep: c.feelStep.slice(), ladder: c.ladder.slice(), goldOut: c.goldOut, goldIn: c.goldIn, shatter: c.shatter, intent: c.intent, numMax: c.numMax, numMaxAt: c.numMaxAt / 1000, numNow: c.numNow || 0, group: S.group ? S.group.n : 0,
        live: S.nums.map(function (n) { return { step: n.gold ? 4 : n.step + 1, ours: n.ours, gold: !!n.gold, v: n.v }; }), intents: S.foes.filter(function (f) { return intentLive(f); }).map(function (f) { return { id: f.id, v: f.intent.v, st: f.st, shat: !!f.intent.shat }; }) }; },   // brief 078 counters
      death: function (n) { var X2 = xmod('death'); if (!X2 || !X2.list) return false; var d = X2.list[(n | 0) - 1]; if (!d) return false; var f = inReach().filter(function (q) { return q.tier !== 'boss'; })[0]; if (!f) return false; S.forceDeath = d.key; f.blocked = true; dmgFoe(f, f.hp + 1, { crit: true }); var ok = !!(f.dead && f.dead.ext); S.forceDeath = null; return ok ? d.key : false; },   // brief 080: kill the front enemy with rare death n (1-8)
      bossKill: function () { if (!S.boss || S.clip) return false; S.boss.seg = KN.bossSegs - 1; S.boss.breakOpen = false; segFinish(false); return true; },   // brief 090 strips: the Warden dies now (his death, then the chest)
      afk: function () { return PROG ? { rate: Math.round(PROG.rate()), sums: PROG.sums(), perHour: window.PLAYER ? PLAYER.afkPerHour : null } : null; },   // brief 310-A: the measured AFK rate
      hpFront: function (fr) { var a = alive(); if (!a[0] || a[0].tier === 'boss') return false; a[0].hp = Math.max(1, Math.round(a[0].max * fr)); return true; },   // brief 310-A robot: the front enemy low, so a card plays its KILL form
      cf: function () { var k = S.clip, in2 = !!(k && k.pre <= 0), g = k ? k.c.warp(k.t) : 0, ids = S.crew.map(function (m) { return m.id; }), clipM = [];   // brief 310-A robot: the clip now (real ms, end), its foes vs the live ones, who of the crew is drawn where
        if (in2 && k.c.paintsMate) clipM.push(k.c.paintsMate);   /* a mate the clip paints itself (Biscuit) */
        if (in2) k.c.more.forEach(function (fn) { var p = null; try { p = fn(g); } catch (e) { } if (p && p.h && ids.indexOf(p.h.id) >= 0 && !(p.mode && /edge|ghost/.test(p.mode))) clipM.push(p.h.id); });
        return { on: !!k, pre: k ? Math.max(0, k.pre) : 0, t: k ? Math.round(k.t) : 0, end: k ? Math.round(k.end) : 0, band: S.band ? Math.round(S.band.dur - S.band.t) : 0, key: k && k.plan ? k.plan.src : null, form: k ? k.form : null,
          clipFoes: k ? k.list.length : 0, unmapped: k ? k.list.filter(function (it) { return !it.f; }).length : 0, alive: alive().length, inClip: in2, hx0: k ? k.hx0 : null, stg: k ? k.stg : null,
          stale: k ? k.c.fx.filter(function (x) { return (x.type === 'halves' || x.type === 'shards') && x._death && k.list.every(function (it) { return it.e.foe !== x._death; }); }).length : 0,
          deck: S.crew.filter(function (m) { return !(k && k.pre <= 0 && k.ownMate === m.id); }).map(function (m) { return m.id; }), clipMates: clipM, nums: (S.numBox || []).slice() }; },
      extErrors: function () { return XERR.slice(); }, charge: function (i) { var c = cards[i]; if (!c || c.locked) return false; c.charge = 1; c.ready = true; c.readyAt = S.g; return true; },   // brief 307-A robot: fill one card now
      fireWpn: function (kill) { var c = cards[0]; if (!c || c.key !== 'wpn') return false; S.wpnKillNext = !!kill; c.charge = 1; c.ready = true; c.readyAt = S.g; c.queued = true; return true; },   // brief 086 strips: the weapon card fires at the next gap (kill: as a finisher)
      wpnTrace: function (on) { if (on) S.wpnTrace = []; var t = S.wpnTrace || []; if (on === false) S.wpnTrace = null; return t; },
      lineup: function (ids) { ids = ids || c2keys(); if (!ids.length) return false; S.foes = S.foes.filter(function (f) { return f.tier === 'boss'; }); S.tok = null; var sl = slotsFor(ids.length);   // a still: these types standing on their spots (pictures only)
        ids.forEach(function (id, i) { var f = new Foe(id, 'regular', sl[Math.min(i, sl.length - 1)] + gapOff()); f.st = 'idle'; f.x0 = undefined; S.foes.push(f); }); S.waveLive = true; step(0.01); render(); return S.foes.map(function (f) { return f.id; }); },
      errors: function () { return ERR.slice(); }, gap: function () { return measureGap(); }, counts: function () { return { heal: S.cnt.heal, dodge: S.cnt.dodge, crit: S.cnt.crit }; },
      gapNow: function (n) { if (!KN.gaps[n]) return null; var to = gapOffOf(n); S.gap = { from: to, to: to, t: S.g - KN.gapMs - 1 }; S.gapName = n; S.gapMoving = true; S.stop = 0; step(0.01); S.gapMoving = false; render(); return measureGap(); },   // a preset at once (pictures only)
      hold: function (b) { S.held = !!b; if (!b) S.solo = null; },   /* while a strip is taken, only its actor starts a move (S.solo) */ held: function () { return S.held; }, holdOn: function (k) { S.holdOn = k; S.held = false; },   // freeze the game the moment a wind-up of that range starts ('MELEE', 'GUN', 'LOB', 'REACH', 'captain', 'crewGUN', 'crewLOB')
      adv: function (ms) { var n = Math.round(ms / (50 / 3)), i; for (i = 0; i < n; i++) step(ms / n); render(); return S.g; },   // step the frozen game by exactly ms (for frame strips)
      rest: function () { var a = alive(); return !S.clip && a.length >= 3 && a.every(function (f) { return f.st === 'idle' && atSlot(f) && f.tier !== 'boss'; }) && !S.gapMoving; },
      calm: function () { var h = S.hero; h.act = null; h.ret = null; h.dodgeT = -9999; h.hurtT = -9999; S.stop = 0; S.hword = null; h.word2 = null; h.hnum = null; S.foes.forEach(function (f) { f.hitT = -9999; f.chain = null; }); S.shots = []; S.waves = []; S.fx = []; S.nums = []; S.group = null; S.crew.forEach(function (c) { c.aim = null; c.shot = -9999; }); S.foes.forEach(function (f) { f.kbT = -9999; f.kb = 0; }); render(); },   // a picture at rest: in-flight shots, sparks and numbers are cleared (positions are the live ones)
      cardBoss: function (i) { var c = cards[i]; if (!c || !S.boss || !canFire()) return false; c.charge = 1; c.ready = true; fire(i); return true; },   // fire one card at the Warden now (clip check)
      bossIdle: function (seg) { var b = S.boss; return !!(b && b.seg === seg && b.foe.st === 'idle' && b.foe.landed && !S.clip && !b.breakOpen && Math.abs(S.rageV - S.rage) < 0.05 && W && !W.busy(S.g) && S.g - b.foe.hitT > 90 && S.g - S.hero.hurtT > 160); },
      land: function () { return S.land.slice(); }, rage: function () { return { rage: S.rage, v: S.rageV, storm: S.storm }; },
      holdEvery: function (on) { S.holdEvery = !!on; }, heldWhy: function () { return S.held ? S.heldWhy || '' : ''; }, busyNow: function () { var b = S.boss; return !!(S.clip || S.band || (b && b.foe.st === 'roar')); },
      lose: function () { S.hero.hp = 1; S.swUsed = true; S.loseNext = true; log('special', 'test_lose'); return true; },   // the next hit shows the DEFEAT screen
      run: function () { return S.run ? { t0: S.run.t0 / 1000, kills: S.run.kills, bosses: S.run.bosses, dealt: S.run.dealt, big: S.run.big, skills: S.run.skills } : null; }, phase: function () { return S.phase; },
      bossNext: function (mv) { if (S.boss) { S.boss.force = mv; if (S.boss.next) { S.boss.next.mv = mv; S.boss.next.tg = undefined; } } },   // the Warden's next move (strips only)
      warden: function () { var f = bossFoe(); return { move: W && W.move(S.g), st: f && f.st, x: f ? wX(f) : null, pieces: W ? W.deathPieces() : 0, errors: W ? W.errors() : [] }; },
      bossRest: function () { var b = S.boss; return !!(b && !S.clip && !S.hero.act && !S.hero.ret && b.foe.st === 'idle' && atSlot(b.foe) && b.foe.landed && !S.shots.length && !S.foes.some(function (f) { return f !== b.foe && !f.dead; })); },
      atkState: function () { return S.foes.filter(function (f) { return !f.dead; }).map(function (f) { return { id: f.id, rg: rangeOf(f), st: f.st, age: Math.round(f.age) }; }); }, stats: function () { return { minFight: S.stat.minFight, minBoss: S.stat.minBoss, fps: fps(), frameMax: FT.length ? Math.max.apply(null, FT) : 0 }; },
      openStats: function () { var c = S.cnt; return { cardHits: c.oCard, cardHitsOpen: c.oCardOpen, pct: c.oCard ? Math.round(100 * c.oCardOpen / c.oCard) : 0, cardsFired: c.oCardsFired, cardsFiredOpen: c.oCardsFiredOpen }; },   // brief 087
      open: function () { var f = bossFoe(); return !!(f && f.open && f.st === 'atk'); }, whyNot: function () { return whyNot(); },
      resetStats: function () { S.stat = { minFight: 1, minBoss: 1 }; FT = []; }, foes: function () { return S.foes.map(function (f) { return { id: f.id, tier: f.tier, hp: f.hp, max: f.max, x: f.x, st: f.st, dead: !!f.dead, finish: f.finish }; }); }
    }
  };
  function fps() { if (FT.length < 5) return 0; var s = 0; FT.forEach(function (v) { s += v; }); return Math.round(10000 / (s / FT.length)) / 10; }

  /* ------------------------------------------------------------ boot: the fight runs as soon as the sprites exist; no stand-in scene */
  var last = 0;
  function frame(now) {
    var dtR = last ? now - last : 16; last = now; FT.push(dtR); if (FT.length > 600) FT.shift(); dtR = Math.min(120, dtR);
    try { if (C2 && C2.busy()) { S.g += dtR; C2.frame(V, dtR); }   // brief 246: the reveal owns the canvas; the fight's clock runs on (the sea, the clouds, the lanterns live), nothing else steps
      else { var total = S.held || S.paused ? 0 : dtR * S.speed * FAST, n = 0; if (PROG && !S.held && !S.paused && S.phase !== 'defeat' && !document.hidden) PROG.tick(dtR * S.speed * FAST); /* brief 310-A: active fight time for the AFK rate */ while (total > 0.01 && n++ < 40 && !S.held) { var st = Math.min(33, total); step(st); total -= st; } render(); } }
    catch (e) { ERR.push(String(e && e.stack || e)); if (ERR.length <= 3) console.error(e); S.stop = 0; S.tok = null; S.band = null; if (S.clip) { try { E.S.clip = null; S.clip = null; } catch (e2) { /* keep running */ } } }
    requestAnimationFrame(frame);
  }
  document.addEventListener('visibilitychange', function () { last = 0; });
  function warm() {
    var jobs = [], ids = [];
    ['fodder', 'regular', 'elite'].forEach(function (t) { KN.tier[t].ids.forEach(function (id) { ids.push(E.foeH(id)); }); }); 
    ids.forEach(function (h) { ['walkin', 'idle', 'hit', 'windup', 'attack', 'stagger'].forEach(function (an) { for (var i = 0; i < P.len(h, an); i++) jobs.push([h, an, i, true]); }); });
    S.crew.forEach(function (m) { var h = E.mateH(m.id); ['idle', 'attack'].forEach(function (an) { for (var i = 0; i < P.len(h, an); i++) jobs.push([h, an, i, false]); }); });
    var i = 0; (function go() { var t0 = performance.now(); try { while (i < jobs.length && performance.now() - t0 < 6) { var j = jobs[i++]; E.spr(j[0], j[1], j[2], j[3], undefined, ''); } } catch (e) { i = jobs.length; } if (i < jobs.length) setTimeout(go, 40); })();
  }
  addEventListener('keydown', function (e) { var n = { '1': 'NEAR', '2': 'MID', '3': 'FAR' }[e.key]; if (n) setGap(n); if (e.key === 'l' || e.key === 'L') SL.test.lose(); });   // L = TEST DEFEAT   // the gap presets (test control)
  function start() {
    COL = E.COL; E.PAL.slicedawn = DAWN; cast2Install(); S.started = true; S.wave = 1; ['keel', 'smoke', 'moon', 'sky'].forEach(cardImg);   // the band's card pictures are loaded before the first band
    if (BOSSONLY) { S.wave = 5; addXp(KN.xpMax0); }   // ?boss=1: straight to the boss wave, with the level a normal run has there (2)
    if (PROG) { var rw = PROG.load(); if (rw > 1) { S.wave = rw; S.sea = S.palSea = 1 + Math.floor((rw - 1) / 5); }   // owner 307: back on the wave it was left on, same level
      ['wave', 'levelup', 'cleared', 'boss_dead', 'reward', 'sail', 'hopback'].forEach(function (n) { (LIS[n] = LIS[n] || []).push(PROG.save); }); (LIS.kill = LIS.kill || []).push(PROG.snap); }
    var NEWP = !!(PROG && !PROG.had() && !(window.PLAYER.level > 1)), PQ = /[?&]promise=([01])(&|$)/.exec(location.search);   // [317-B2] a NEW player: AUTO is locked until the first boss falls
    if (NEWP) { S.autoOK = false; S.auto = false; } S.goal = goalNow(); syncCrew();   // [317-F3] [317-F4]
    if ((PQ ? PQ[1] === '1' : NEWP) && !BOSSONLY && W && W.ready) startPromise();   // [317-B5] the promise, once, before wave 1
    else { try { spawnWave(); } catch (e) { ERR.push('spawn: ' + (e && e.stack || e)); console.error(e); } } SL.ready = true;
    if (document.fonts && document.fonts.load) { try { document.fonts.load("40px 'Jersey 25'"); } catch (e) { /* the fallback font draws */ } }
    plg(function (m) { m.init({ shake: shake, toS: toS, heroX: function () { return HX(); }, setWeapon: setWpn, held: function () { return WP; }, log: log, g: function () { return S.g; }, knobs: KN, phase: function () { return S.phase; } }); });   // brief 090
    var DFR = !/[?&]dfr=0(&|$)/.test(location.search);   // [317-5c] the first load: what only the boss's chest needs starts after the load event (?dfr=0 = as before)
    function afterLoad(fn) { if (!DFR || document.readyState === 'complete') { if (DFR) setTimeout(fn, 0); else fn(); } else addEventListener('load', function () { setTimeout(fn, 0); }); }
    afterLoad(function () { c2g(function (m) { m.init({ slow: function (ms, k) { S.slow = { t: 0, dur: ms, low: k, inn: 40, out: 120 }; }, shake: shake, toS: toS, heroX: function () { return HX(); }, setWeapon: setWpn, held: function () { return WP; }, log: log, g: function () { return S.g; }, knobs: KN, phase: function () { return S.phase; }, view: view, bossOnly: BOSSONLY,
      backdrop: c2back, layers: function () { if (!BD) buildBackdrop(); return BD; }, post: c2post, resume: c2resume, best: function () { return S.best; }, sea: function () { return S.sea; }, wave: function () { return S.wave; },
      spots: function () { var h = toS(HX(), 126); return { hero: { x: h.x, y: h.y }, crew: S.crew.map(function (m) { var p = toS(m.x, m.y); return { id: m.id, x: p.x, y: p.y, down: !!m.down }; }) }; } }); }); });   // brief 246 ([317-5c] after the load event)
    xcall('crewsig', function (m) { if (m.init) m.init({ S: S, KN: KN, E: E, P: P, COL: COL, cards: cards, takeTok: takeTok, relTok: relTok, tokFree: tokFree, dmgFoe: dmgFoe, sfig: sfig, shadow: shadow, txt: txt, sx: sx, sy: sy, atArt: atArt, fx: fx, HX: HX, alive: alive, atSlot: atSlot, tgtPos: tgtPos, shake: shake, log: log, emit: emit, on: SL.on }); });   // brief 118: crewsig.js gets the fight's internals (only with ?crew=a|b)
    requestAnimationFrame(frame); afterLoad(function () { setTimeout(warm, 300); if (WP) WP.warm(); });   // [317-5c] the sprite and weapon warm-ups after the load event   // brief 086: grips, no-arc sprites, weapon rasters
  }
  window.PEOPLE.ready(function () { P = window.PEOPLE; try { if (window.M1CAST) window.M1CAST.install(); } catch (e) { ERR.push('m1: ' + e); } E.boot(function () {}); start(); });
})();
