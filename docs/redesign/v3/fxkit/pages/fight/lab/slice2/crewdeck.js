/* CREWDECK (brief 307-A, 2026-12-17): the fight shows YOUR crew and YOUR fruit. Loaded after the crew page's art files (crew/art/pix.js, rigs.js, busts.js, mates.js)
   and ../crewfruit/crewfruit.js (brief 307-C), BEFORE slice.js. slice.js asks window.CREWDECK; without this file the fight is as it was.
   What it does:
   1. reads the DATA CONTRACT with defaults: PLAYER.crew.deck = [front, behind] (missing, a lab page or ?noshell -> ['wren', 'sorrel']); PLAYER.fruit = { id, stars } | null
      (null = no fruit yet -> card 3 is a locked socket that says ROLL; undefined = a lab page / old save -> card 3 stays today's MOONWELL);
   2. ONE IDENTITY (owner 294): a mate on deck is drawn as the CREW page draws it. The 7 new mates' rigs are pushed into RIG.CREW once (as crew/art/mates.js does), and
      PEOPLE.draw is wrapped so a crew page mate also gets its props (Fathom's helmet, Kuroshio's oar, Nettle's jellyfish, ...) on every pose the fight draws: the props
      are cut out of the crew page's own drawing (C276.drawMate minus the bare figure) and follow the head. BISCUIT (no rig: a baby kraken in a bucket) is the crew page's
      own sprite on every pose. Wren and Sorrel are not touched (no props): they look exactly as before;
   3. the CREW card (the FRONT mate's move) and the FRUIT card rows for slice.js's CARD table, their pictures (busts.js faces / rolls.js fruits, whole pixel scale) and
      ONE CLIP TABLE (CLIPMAP): a move plays its own clip `cf/<id>` (brief 307-C) when DJ.DEFS has it, else a STAND-IN from today's card clips chosen by reach.
   window.CREWDECK = { deck, fruit, role, job, col, rows(CARD), crewKey(), fruitKey(), pic(key), band(key), face(id), installed, test } */
(function () {
  'use strict';
  var SHELLON = !!(window.SHELL && window.SHELL.el);
  /* ---- ONE CLIP TABLE: move or fruit id -> the clip key it plays when that clip exists (brief 307-C registers them in fight/lab/crewfruit/crewfruit.js) */
  var CLIPMAP = { gulls: 'cf/gulls', salt: 'cf/salt', undertow: 'cf/undertow', lantern: 'cf/lantern', moonfall: 'cf/moonfall',
    knox: 'cf/knox', vesper: 'cf/vesper', nettle: 'cf/nettle', fathom: 'cf/fathom', kuroshio: 'cf/kuroshio', marrow: 'cf/marrow', barnaby: 'cf/barnaby', biscuit: 'cf/biscuit' };
  /* ---- STAND-INS (today's 8 card clips), chosen by reach: ONE/FRONT -> keel, ROW/PIERCE -> wire, ALL/EVERYTHING -> moon, a heal -> the heal + band only */
  var STAND = { keel: { clip: 's1/keelS', fx: 142 }, wire: { clip: 's3/wireS', fx: 166 }, moon: { clip: 's1/moonwellS', fx: 142 }, smoke: { clip: 's2/smokefan_s', fx: 142 } };
  /* ---- POWER TABLE (scaled into the fight's own card table; every number a knob):
       STARTER  = today's numbers (Wren: SMOKE FAN's 130 chain; Sorrel: a heal)
       RARE     ~ KEEL BREAKER  150
       EPIC     ~ MOONWELL      120
       LEGENDARY~ 1.5 x MOONWELL 180
       MYTHICAL ~ SKYFIRE       600
       CALAMITY (MOONFALL, above mythical) = 1.25 x SKYFIRE 750
     spread/pct by reach: ONE -> single, FRONT -> splash 0.5, ROW -> all 1.0, PIERCE -> pierce 0.8, ALL/EACH -> all 0.8-1.0, 3 MARKS -> chain 0.7.
     recharge sec: the crew rows of skills/skills.js ('c-<mate>'); fruits have none there yet: 10/12/14/16/20 s by rarity (knobs). */
  var POW = { STARTER: 130, RARE: 150, EPIC: 120, LEGENDARY: 180, MYTHICAL: 600, CALAMITY: 750 };
  var MATE = {
    wren: { rar: 'STARTER', name: 'FULL BROADSIDE', word: 'BROADSIDE', sec: 20, reach: 'EACH', stand: 'smoke', spread: 'chain', pct: 0.6, role: 'GUN', job: 'GUNNER', col: '#7FD8FF' },
    sorrel: { rar: 'STARTER', name: 'LAST BOTTLE', word: 'LAST BOTTLE', sec: 20, reach: 'CREW', heal: 0.18, role: 'LOB', healer: 1, job: 'HEAL', col: '#7CFFB0' },
    knox: { rar: 'RARE', name: 'ANCHOR UPPERCUT', word: 'UPPERCUT', sec: 9, reach: 'FRONT', stand: 'keel', spread: 'splash', pct: 0.5, role: 'MELEE', job: 'BRAWLER', col: '#FF8A70' },
    vesper: { rar: 'EPIC', name: 'CHECKMATE', word: 'CHECKMATE', sec: 12, reach: '3 MARKS', stand: 'wire', spread: 'chain', pct: 0.7, role: 'GUN', job: 'GUNNER', col: '#6F8CE8' },
    nettle: { rar: 'EPIC', name: 'STING OPERATION', word: 'STING', sec: 14, reach: 'ALL', stand: 'moon', spread: 'all', pct: 0.8, heal: 0.15, role: 'LOB', healer: 1, job: 'HEAL', col: '#FF8FC6' },
    fathom: { rar: 'EPIC', name: 'ECHO', word: 'ECHO', sec: 16, reach: 'COPY', stand: 'keel', spread: 'single', pct: 0, echo: 0.7, role: 'GUN', job: 'GUNNER', col: '#19D3C5' },
    kuroshio: { rar: 'LEGENDARY', name: 'ONE STROKE', word: 'ONE STROKE', sec: 18, reach: 'ROW', stand: 'wire', spread: 'all', pct: 1, role: 'MELEE', job: 'SWORD', col: '#FFD23C' },
    marrow: { rar: 'LEGENDARY', name: 'UNSEAL', word: 'UNSEAL', sec: 22, reach: 'ONE', stand: 'keel', spread: 'single', pct: 0, role: 'GUN', job: 'GUNNER', col: '#19D3C5' },
    barnaby: { rar: 'LEGENDARY', name: 'STILL GOT IT', word: 'STILL GOT IT', sec: 15, reach: 'PIERCE', stand: 'wire', spread: 'pierce', pct: 0.8, role: 'GUN', job: 'GUNNER', col: '#DDE8F4' },
    biscuit: { rar: 'MYTHICAL', name: 'SNACK TIME', word: 'SNACK TIME', sec: 40, reach: 'ALL', stand: 'moon', spread: 'all', pct: 1, role: 'GUN', job: 'INK', col: '#FF2E63' }
  };
  var FRUIT = {   /* rolls/rolls.js FR: t = the rarity ladder index (2 RARE .. 6 CALAMITY) */
    gulls: { rar: 'RARE', t: 2, name: 'GULLS', word: 'GULLS', sec: 10, reach: 'ONE', stand: 'keel', spread: 'single', pct: 0 },
    salt: { rar: 'EPIC', t: 3, name: 'SALT STATUES', word: 'SALT', sec: 12, reach: 'ROW', stand: 'wire', spread: 'all', pct: 1 },
    undertow: { rar: 'LEGENDARY', t: 4, name: 'UNDERTOW', word: 'UNDERTOW', sec: 14, reach: 'ALL', stand: 'moon', spread: 'all', pct: 0.8 },
    lantern: { rar: 'MYTHICAL', t: 5, name: 'LANTERN', word: 'LANTERN', sec: 16, reach: 'ALL', stand: 'moon', spread: 'all', pct: 0.9 },
    moonfall: { rar: 'CALAMITY', t: 6, name: 'MOONFALL', word: 'MOONFALL', sec: 20, reach: 'ALL', stand: 'moon', spread: 'all', pct: 1 }
  };
  /* rolls.js T (the rarity ladder colours) */
  var TCOL = [['#C8D0DC', '#7E88A0', '#F4F8FF'], ['#5CE06A', '#2A9A44', '#C8FFC8'], ['#4AA0FF', '#1D4F9E', '#BFE0FF'], ['#B060FF', '#5A2A9E', '#E4C8FF'], ['#FFD23C', '#A8741A', '#FFF6C8'], ['#FF2E63', '#8A1038', '#FFC0D0'], ['#19D3C5', '#0B1026', '#E8FFF9']];
  var RART = { STARTER: 0, RARE: 2, EPIC: 3, LEGENDARY: 4, MYTHICAL: 5, CALAMITY: 6 }, INK = '#0A1226';

  /* ---- the contract, read with defaults */
  function deck() { var P = window.PLAYER, d = SHELLON && P && P.crew && P.crew.deck, out = [];
    if (d && d.length) d.forEach(function (id) { if (MATE[id] && out.indexOf(id) < 0 && out.length < 2) out.push(id); });
    if (!out.length) out = ['wren', 'sorrel']; if (out.length < 2) out.push(out[0] === 'sorrel' ? 'wren' : 'sorrel'); return out; }
  function fruit() { var P = window.PLAYER; if (!SHELLON || !P || P.fruit === undefined) return undefined; var f = P.fruit; return f && FRUIT[f.id] ? { id: f.id, stars: f.stars | 0 } : null; }
  function role(id) { return (MATE[id] || {}).role || 'GUN'; }

  /* ---- clip of a move: its own (cf/<id>) when it exists, else the stand-in */
  function meta(key) { var M = window.CREWFRUIT && window.CREWFRUIT.meta; if (!M) return {}; if (M.filter) return M.filter(function (q) { return q && q.key === key; })[0] || {}; return M[key] || M[key.replace(/^cf\//, '')] || {}; }
  function has(key) { var D = window.DJ && window.DJ.DEFS, k = key.split('/'); return !!(D && ((D[k[0]] && D[k[0]][k[1]]) || D[key])); }   /* DJ.def(clip, variant) stores DEFS[clip][variant] */
  function clipOf(id, m) { var key = CLIPMAP[id], st = m.stand ? STAND[m.stand] : null;
    if (key && has(key)) return { clip: key, fx: meta(key).fx || 142, own: true, stand: st };
    return st ? { clip: st.clip, fx: st.fx, own: false, stand: null } : { clip: null, fx: 142, own: false, stand: null }; }
  function row(kind, id, m) { var c = clipOf(id, m), r = { range: kind === 'crew' ? role(id) : 'REACH', name: m.name, word: m.word, clip: c.clip, fx: c.fx, own: c.own, stand: c.stand, spread: m.spread || 'single', pct: m.pct || 0,
      power: m.heal && !m.stand ? 0 : (POW[m.rar] || 120), sec: m.sec, rar: m.rar, reach: m.reach, heal: m.heal || 0, echo: m.echo || 0 };
    r[kind] = id; if (kind === 'crew' && id === 'wren') r.power = 130;   /* Wren's move keeps today's SMOKE FAN numbers (130, chain 0.6) */
    return r; }
  function rows(CARD) { Object.keys(MATE).forEach(function (id) { CARD['c-' + id] = row('crew', id, MATE[id]); }); Object.keys(FRUIT).forEach(function (id) { CARD['f-' + id] = row('fruit', id, FRUIT[id]); });
    CARD['f-none'] = { range: 'REACH', name: 'ROLL', word: 'ROLL', clip: null, fx: 142, spread: 'single', pct: 0, power: 0, sec: 1e9, locked: 1, fruit: null, own: false }; return CARD; }
  function crewKey() { return 'c-' + deck()[0]; }
  function fruitKey() { var f = fruit(); return f === undefined ? null : f ? 'f-' + f.id : 'f-none'; }

  /* ---- ONE IDENTITY on deck: rigs, props and Biscuit inside PEOPLE */
  var installed = false, INNER = 0, OV = {}, origDraw = null, origMate = null, ERR = [];
  function c276() { return window.C276 && window.C276.drawMate ? window.C276 : null; }
  function propsId(id) { return MATE[id] && id !== 'wren' && id !== 'sorrel'; }
  function canvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').imageSmoothingEnabled = false; return c; }
  function install() { if (installed) return; var P = window.PEOPLE, R = window.RIG; if (!P || !P.loaded || !R) return;
    try { var C = c276(); if (C && C.setup) C.setup(); else if (window.C276_RIGS) window.C276_RIGS.forEach(function (r) { if (!R.CREW.some(function (x) { return x.id === r.id; })) R.CREW.push(r); }); } catch (e) { ERR.push('rigs ' + e.message); }
    var base = R.CREW.filter(function (x) { return x.id === 'nettle'; })[0] || R.CREW[0];
    origMate = P.crewmate; origDraw = P.draw;
    P.crewmate = function (id) { if (id === 'biscuit') return { rc: base, kind: 'crew', id: 'biscuit', name: 'Biscuit', biscuit: true }; return origMate.apply(P, arguments); };   /* no rig: the lengths of a rig, the drawing of the crew page */
    P.draw = function (ctx, h, x, y, o) { o = o || {}; if (INNER || !h || h.kind !== 'crew' || !propsId(h.id) || !c276()) return origDraw.apply(P, arguments);
      try { return drawMate(ctx, h, x, y, o); } catch (e) { if (ERR.length < 5) ERR.push(h.id + ' ' + (e && e.message || e)); return origDraw.apply(P, arguments); } };
    installed = true; }
  function raw(ctx, h, x, y, o) { INNER++; try { return origDraw.call(window.PEOPLE, ctx, h, x, y, o); } finally { INNER--; } }
  /* the props of a mate = the crew page's drawing minus the bare figure (idle, tick 0), with the head position of that bare figure */
  function overlay(id) { if (OV[id]) return OV[id]; var C = c276(), h = origMate.call(window.PEOPLE, id), a = canvas(96, 96), b = canvas(96, 96), f = raw(a.getContext('2d'), h, 48, 90, { size: 'stage', anim: 'idle', tick: 0 });
    INNER++; try { C.drawMate(b.getContext('2d'), id, 48, 90, 1, { plain: true, noShadow: true }); } finally { INNER--; }
    var da = a.getContext('2d').getImageData(0, 0, 96, 96), db = b.getContext('2d').getImageData(0, 0, 96, 96), i, A = da.data, B = db.data;
    for (i = 0; i < B.length; i += 4) if (A[i] === B[i] && A[i + 1] === B[i + 1] && A[i + 2] === B[i + 2] && A[i + 3] === B[i + 3]) B[i + 3] = 0;
    var o = canvas(96, 96); o.getContext('2d').putImageData(db, 0, 0); var hd = f && f.fr && f.fr.info && f.fr.info.head;
    return (OV[id] = { c: o, full: b, head: hd ? [hd[0], hd[1]] : null }); }
  function biscuit(ctx, x, y, o) { var an = o.anim || 'idle', tk = o.tick || 0, k = o.k || 1, dy = 0, red = false;
    if (an === 'idle') dy = (tk % 8) < 4 ? 0 : -1; else if (an === 'attack' || an === 'cast' || an === 'windup') { red = true; dy = tk >= 2 && tk < 5 ? -3 : -1; } else if (an === 'jump' || an === 'dash') dy = -4; else if (an === 'walkin') dy = tk & 1 ? -1 : 0;
    var C = c276(); INNER++; try { C.drawMate(ctx, 'biscuit', x, y + dy * k, k, { plain: true, noShadow: true, red: red, flip: o.flip }); } finally { INNER--; } return null; }
  function drawMate(ctx, h, x, y, o) { var k = o.k || 1;
    if (h.biscuit || h.id === 'biscuit') { if (o.size === 'bust') return bust(ctx, 'biscuit', x, y, k); if (o.size === 'small') return null; return biscuit(ctx, x, y, o); }
    if (o.size === 'bust') return bust(ctx, h.id, x, y, k); if (o.size === 'small') return raw(ctx, h, x, y, o);
    var f = raw(ctx, h, x, y, o), ov = overlay(h.id), hd = f && f.fr && f.fr.info && f.fr.info.head, dx = 0, dy = 0;
    if (hd && ov.head) { dx = Math.round(o.flip ? -hd[0] - ov.head[0] : hd[0] - ov.head[0]); dy = Math.round(hd[1] - ov.head[1]); }
    ctx.save(); ctx.imageSmoothingEnabled = false;
    if (o.flip) { ctx.translate(Math.round(x), 0); ctx.scale(-1, 1); ctx.drawImage(ov.c, Math.round((-48 - dx) * k), Math.round(y + (dy - 90) * k), 96 * k, 96 * k); }
    else ctx.drawImage(ov.c, Math.round(x + (dx - 48) * k), Math.round(y + (dy - 90) * k), 96 * k, 96 * k);
    ctx.restore(); return f; }
  /* the 28 x 28 bust crop (as PEOPLE's 'bust': 14 px left and 17 px up from the head), from the crew page's own drawing */
  function bust(ctx, id, x, y, k) { var src, hx, hy;
    if (id === 'biscuit') { src = canvas(96, 96); biscuit(src.getContext('2d'), 48, 90, { anim: 'idle', tick: 0 }); hx = 48; hy = 73; }
    else { var ov = overlay(id); src = ov.full; hx = 48 + (ov.head ? Math.round(ov.head[0]) : 0); hy = 90 + (ov.head ? Math.round(ov.head[1]) : -40); if (id === 'fathom') hy -= 4; }
    ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(src, hx - 14, hy - 17, 28, 28, x, y, 28 * k, 28 * k); ctx.restore(); return null; }
  function face(id) { var c = canvas(28, 28); try { if (propsId(id) && installed) bust(c.getContext('2d'), id, 0, 0, 1); else if (window.PEOPLE && PEOPLE.loaded) PEOPLE.draw(c.getContext('2d'), PEOPLE.crewmate(id), 0, 0, { size: 'bust' }); } catch (e) { ERR.push('face ' + e.message); } return c; }
  if (window.PEOPLE && window.PEOPLE.ready) window.PEOPLE.ready(function () { try { install(); } catch (e) { ERR.push('install ' + (e && e.message || e)); } });

  /* ---- the card pictures, whole pixel scale. HUD card: 214 x 110 (the card shows rows 19-91 at 1 stage px = the fight's 2 px art grid at k 2).
         The skill band: 28 px high (the band draws it 56 high: exactly x2). */
  var PICS = {}, BANDS = {}, FR = null;
  function bakeFruits() { if (FR) return FR; var X = window.PIX; if (!X) return null; FR = {}; var L = function () { return X.L(32, 32); }, a, b, c, i;
    /* COPIED from rolls/rolls.js bakeFruits (brief 280 JOB 3) so the fruit is the SAME drawing on both pages; rolls.js keeps it private. If rolls.js changes a fruit, copy it again. */
    a = L(); a.poly([[9, 17], [1, 8], [5, 8], [7, 11], [9, 10], [12, 14]], '#F4F8FF'); a.poly([[23, 17], [31, 8], [27, 8], [25, 11], [23, 10], [20, 14]], '#F4F8FF');
    a.atop(function () { a.poly([[1, 8], [5, 8], [4, 11]], '#9AA8C4'); a.poly([[31, 8], [27, 8], [28, 11]], '#9AA8C4'); a.rect(6, 12, 3, 1, '#C4D0E4'); a.rect(23, 12, 3, 1, '#C4D0E4'); });
    b = L(); b.ell(16, 19, 9.5, 9.5, '#4AA0FF'); b.atop(function () { b.ell(19, 23, 9, 8, '#2A6ACC'); b.ell(15, 18, 8.5, 8, '#4AA0FF'); b.rect(10, 13, 4, 2, '#BFE0FF'); b.rect(9, 15, 2, 2, '#BFE0FF'); b.ell(16, 24, 5, 3, '#EAF4FF');
      b.rect(11, 18, 3, 3, INK); b.rect(18, 18, 3, 3, INK); b.px(11, 18, '#FFFFFF'); b.px(18, 18, '#FFFFFF'); b.poly([[14, 21], [18, 21], [16, 25]], '#FFB02A'); b.rect(15, 21, 2, 1, '#FFE08A'); });
    c = L(); c.rect(15, 6, 2, 4, '#6A4A2A'); c.poly([[17, 7], [22, 4], [23, 7], [19, 9]], '#5CE06A'); c.atop(function () { c.rect(19, 7, 3, 1, '#2A9A44'); });
    FR.gulls = fin([a, c, b]);
    b = L(); b.poly([[9, 11], [23, 11], [27, 17], [24, 29], [8, 29], [5, 17]], '#B060FF'); b.atop(function () { b.poly([[18, 11], [23, 11], [27, 17], [24, 29], [19, 29], [21, 18]], '#7A3ACC'); b.poly([[9, 11], [13, 11], [9, 18], [5, 17]], '#E4C8FF');
      b.rect(10, 18, 4, 2, '#3A1A70'); b.rect(18, 18, 4, 2, '#3A1A70'); b.rect(15, 17, 2, 6, '#D8B0FF'); b.rect(14, 22, 4, 1, '#5A2A9E'); b.rect(12, 25, 8, 1, '#3A1A70'); b.rect(13, 26, 6, 1, '#5A2A9E'); });
    c = L(); c.rect(10, 5, 7, 7, '#FFFFFF'); c.rect(17, 7, 6, 5, '#FFFFFF'); c.rect(6, 9, 4, 4, '#FFFFFF'); c.rect(23, 20, 4, 4, '#FFFFFF'); c.rect(4, 23, 4, 4, '#FFFFFF');
    c.atop(function () { c.rect(15, 5, 2, 7, '#B8C4E0'); c.rect(21, 7, 2, 5, '#B8C4E0'); c.rect(9, 9, 1, 4, '#B8C4E0'); c.rect(10, 11, 7, 1, '#B8C4E0'); c.rect(26, 20, 1, 4, '#B8C4E0'); c.rect(7, 23, 1, 4, '#B8C4E0'); });
    FR.salt = fin([b, c]);
    b = L(); b.ell(16, 18, 11, 11, '#FFD23C'); b.atop(function () { b.ell(19, 21, 10, 10, '#C8901E'); b.ell(15, 17, 10, 10, '#FFD23C'); b.ring(16, 18, 8.5, 8.5, 2, '#A8741A'); b.rect(14, 8, 8, 4, '#FFD23C'); b.ring(16, 18, 5, 5, 1.6, '#A8741A'); b.rect(9, 19, 5, 4, '#FFD23C');
      b.ell(16, 18, 3, 3, '#0B1026'); b.px(15, 17, '#19D3C5').px(16, 17, '#19D3C5'); b.rect(8, 11, 4, 2, '#FFF6C8'); b.rect(7, 13, 2, 3, '#FFF6C8'); b.px(22, 10, '#FFFFFF').px(25, 16, '#FFFFFF').px(11, 26, '#FFFFFF'); });
    c = L(); c.rect(15, 4, 2, 4, '#6A4A2A'); c.poly([[16, 5], [9, 2], [7, 5], [12, 7]], '#4AA0FF'); c.atop(function () { c.rect(9, 4, 4, 1, '#BFE0FF'); });
    FR.undertow = fin([c, b]);
    b = L(); b.poly([[16, 7], [24, 11], [27, 19], [22, 28], [10, 28], [5, 19], [8, 11]], '#FF2E63'); b.atop(function () { b.poly([[21, 9], [24, 11], [27, 19], [22, 28], [19, 28], [23, 19]], '#B8163F'); b.ell(15, 18, 6, 8, '#FFD23C'); b.ell(15, 18, 4, 6, '#FFF6C8'); b.ell(15, 18, 2, 3, '#FFFFFF');
      b.rect(10, 10, 1, 18, '#8A1038'); b.rect(15, 8, 1, 20, '#8A1038'); b.rect(20, 10, 1, 18, '#8A1038'); b.rect(6, 18, 20, 1, '#8A1038'); b.rect(8, 12, 2, 3, '#FFC0D0'); });
    c = L(); c.rect(12, 5, 8, 3, '#8A1038'); c.rect(14, 28, 4, 2, '#8A1038'); c.rect(15, 30, 2, 2, '#FFD23C'); c.curve([16, 5], [17, 0], [24, 2], '#6A4A2A', 2); c.rect(24, 2, 2, 3, '#6A4A2A'); c.atop(function () { c.rect(12, 5, 8, 1, '#FF7A9A'); });
    FR.lantern = fin([b, c]);
    a = L(); a.line(22, 9, 29, 2, '#19D3C5', 2); a.line(26, 13, 31, 8, '#19D3C5', 2); a.line(17, 6, 22, 1, '#19D3C5', 2); a.px(30, 2, '#E8FFF9').px(23, 1, '#E8FFF9');
    b = L(); b.ell(15, 18, 11, 11, '#16306A'); b.atop(function () { b.ell(18, 15, 9, 9, '#0B1026'); b.ell(21, 12, 3, 3, '#16306A'); });
    c = L(); c.ell(15, 18, 11, 11, '#E8FFF9'); for (i = 0; i < c.d.length; i++) { var x = i % 32, y = (i / 32) | 0, ddx = (x + 0.5 - 19.5) / 9.5, ddy = (y + 0.5 - 15) / 9.5; if (ddx * ddx + ddy * ddy <= 1) c.d[i] = 0; }
    c.atop(function () { c.rect(4, 16, 2, 6, '#19D3C5'); c.rect(6, 22, 2, 4, '#19D3C5'); c.rect(8, 26, 4, 2, '#19D3C5'); c.rect(12, 28, 5, 1, '#19D3C5'); c.px(7, 14, '#8AF0E4').px(9, 23, '#8AF0E4'); });
    var o = X.L(32, 32); a.outline(INK); a.onto(o); b.onto(o); c.onto(o); o.outline(INK); FR.moonfall = o;
    function fin(list) { var o2 = X.L(32, 32); list.forEach(function (l) { l.onto(o2); }); o2.outline(INK); return o2; }
    return FR; }
  function fruitLayer(id) { var R2 = window.PAGE_ROLLS, ext = R2 && R2.FRUIT && R2.FRUIT[id]; if (ext && ext.canvas) return ext; var f = bakeFruits(); return f && f[id]; }
  /* rarity bands behind a picture (solid bands, no gradient) */
  function bands(g, w, h, t) { var c = t === 6 ? ['#19D3C5', '#1E7A86', '#E8FFF9'] : TCOL[t];   /* CALAMITY: the ladder's navy would swallow MOONFALL's dark moon: its teal, deep */ g.fillStyle = '#05070F'; g.fillRect(0, 0, w, h); g.fillStyle = c[1]; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(5,7,15,0.45)'; g.fillRect(0, 0, w, h);
    g.fillStyle = c[1]; for (var y = 0; y < h; y += 12) g.fillRect(0, y, w, 6); g.fillStyle = 'rgba(5,7,15,0.35)'; g.fillRect(0, 0, w, h); }
  /* each bust is 80 x 84 art px; TOP = the first bust row shown in the card window (36 rows at k 2 = 72 px) and in the band (28 rows at k 1) */
  var TOP = { wren: 24, sorrel: 22, knox: 22, vesper: 22, nettle: 20, fathom: 14, kuroshio: 22, marrow: 22, barnaby: 22, biscuit: 26 };
  function bustLayer(id) { var B = window.C276_BUST; if (!B) return null; try { return { b: B.bust(id), bg: B.bg(id) }; } catch (e) { ERR.push('bust ' + id + ' ' + e.message); return null; } }
  function crewPic(id) { var m = MATE[id], L2 = bustLayer(id), c = canvas(214, 110), g = c.getContext('2d'), t = RART[m.rar] || 0, top = TOP[id] || 22;
    bands(g, 214, 110, t); if (!L2) { g.drawImage(face(id), 79, 19, 56, 56); return c; }
    var x0 = 107 - 80, y0 = 19 - top * 2; L2.bg.draw(g, x0, y0, 2); L2.b.draw(g, x0, y0, 2);
    g.fillStyle = TCOL[t][0]; g.fillRect(x0 - 2, 0, 2, 110); g.fillRect(x0 + 160, 0, 2, 110); return c; }
  function fruitPic(id) { var f = FRUIT[id], l = fruitLayer(id), c = canvas(214, 110), g = c.getContext('2d'); bands(g, 214, 110, f.t);
    g.fillStyle = 'rgba(5,7,15,0.5)'; g.fillRect(75, 83, 64, 6); if (l) l.draw(g, 107 - 32, 19 + 4, 2); return c; }
  function socketPic() { var c = canvas(214, 110), g = c.getContext('2d'); g.fillStyle = '#0B1026'; g.fillRect(0, 0, 214, 110); g.fillStyle = '#141C3A'; for (var y = 0; y < 110; y += 12) g.fillRect(0, y, 214, 6);
    var X = window.PIX; if (X) { var l = X.L(32, 32); l.ring(16, 18, 12, 12, 3, '#2A3358'); l.atop(function () { l.rect(4, 22, 24, 8, '#1C2446'); }); l.rect(15, 3, 2, 5, '#2A3358'); l.outline(INK); l.draw(g, 107 - 32, 19 + 4, 2); } return c; }
  function bandPic(key) { var c, g; if (/^c-/.test(key)) { var id = key.slice(2), L2 = bustLayer(id); c = canvas(56, 28); g = c.getContext('2d'); bands(g, 56, 28, RART[MATE[id].rar] || 0);
      if (L2) { L2.bg.draw(g, -12, -(TOP[id] || 22) - 2, 1); L2.b.draw(g, -12, -(TOP[id] || 22) - 2, 1); } else g.drawImage(face(id), 14, 0); return c; }
    if (/^f-/.test(key) && FRUIT[key.slice(2)]) { var l = fruitLayer(key.slice(2)); c = canvas(36, 28); g = c.getContext('2d'); bands(g, 36, 28, FRUIT[key.slice(2)].t); if (l) l.draw(g, 2, -3, 1); return c; } return null; }
  function pic(key) { if (PICS[key] !== undefined) return PICS[key]; var c = null; try { c = /^c-/.test(key) && MATE[key.slice(2)] ? crewPic(key.slice(2)) : /^f-none$/.test(key) ? socketPic() : /^f-/.test(key) && FRUIT[key.slice(2)] ? fruitPic(key.slice(2)) : null; } catch (e) { ERR.push('pic ' + key + ' ' + e.message); }
    return (PICS[key] = c ? c.toDataURL() : null); }
  function band(key) { if (BANDS[key]) return BANDS[key]; var c = null; try { c = bandPic(key); } catch (e) { ERR.push('band ' + key + ' ' + e.message); } if (!c) return null; var im = new Image(); im.src = c.toDataURL(); return (BANDS[key] = im); }

  window.CREWDECK = { CLIPMAP: CLIPMAP, MATE: MATE, FRUIT: FRUIT, deck: deck, fruit: fruit, role: role, job: function (id) { return (MATE[id] || {}).job || 'GUNNER'; }, col: function (id) { return (MATE[id] || {}).col || '#7FD8FF'; },
    healer: function (id) { return !!(MATE[id] || {}).healer; }, rows: rows, crewKey: crewKey, fruitKey: fruitKey, pic: pic, band: band, face: face, install: install,
    installed: function () { return installed; }, test: { errors: function () { return ERR.slice(); }, overlay: function (id) { return overlay(id); } } };
})();
