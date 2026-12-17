/* THE FORGE inside the ARMORY (brief 293). window.AR_FORGE. armory.js builds the page and hands this file an api (PAGE_ARMORY's own helpers);
   this file builds the forge panel over the rack: UPGRADE (+0..+10, the anvil), ENCHANT (I-III on one boss, THE HAUNT), GRADE (the armory's REROLL GRADE + LOCK, moved here).
   Numbers: forge-data.js (window.FORGE_DATA). Drawings: forge-art.js (window.FART). One art px = 2 screen px everywhere; text is the game font cut to hard pixels.
   Saved in PLAYER.weapons[i]: plus (0-10), heat (fails at the current level), enchant {boss, rank}. Items: PLAYER.items.iron, black_pearl, hammer, heart_<boss>. */
(function () {
  'use strict';
  var F = window.FART, FD = window.FORGE_DATA, R = Math.round, api = null, host = null, D = {}, ERR = [];
  var SW = 354, SH = 164;   /* the stage, in art px (708 x 328 on screen) */
  var V = { tab: 'up', open: false, anim: null, ench: null, enchBoss: null, said: '' };
  var T = { fast: false, last: null };
  function clock() { return window.__FT !== undefined ? window.__FT : performance.now(); }
  function el(tag, cls, par, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; if (par) par.appendChild(e); return e; }
  function fmt(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function boss(id) { for (var i = 0; i < FD.BOSSES.length; i++) if (FD.BOSSES[i].id === id) return FD.BOSSES[i]; return null; }
  function items() { var P = window.PLAYER; P.items = P.items || {}; return P.items; }
  function hearts() { var it = items(), n = 0; Object.keys(it).forEach(function (k) { if (/^heart_/.test(k)) n += +it[k] || 0; }); return n; }
  function useHeart() { var it = items(), ks = Object.keys(it).filter(function (k) { return /^heart_/.test(k) && it[k] > 0; }).sort(); if (!ks.length) return null; it[ks[0]]--; return ks[0]; }
  function say(s) { V.said = s; api.say(s); }
  function changed(w) { try { window.PLAYER.changed(w); } catch (e) { } try { if (window.SHELL && SHELL.refresh) SHELL.refresh(); } catch (e) { } }

  /* ================= the weapon entry ================= */
  function W() { return api.entry(api.sel()); }
  function plusOf(w) { return Math.max(0, Math.min(FD.MAX, +(w && w.plus) || 0)); }
  function enchOf(w) { var e = w && w.enchant; return e && boss(e.boss) && e.rank >= 1 ? { boss: e.boss, rank: Math.min(3, e.rank | 0) } : null; }

  /* ================= the enchant's look, shared by the forge stage and the armory's big weapon =================
     behind(): the rim and flames (rank I+), drawn before the weapon. front(): rank II's trail when it swings, rank III's ghost (THE HAUNT). t in s, looping every 3.4 s. */
  var CYC = 3.4;
  function topPx(ws) { for (var y = 0; y < ws.h; y++) for (var x = 0; x < ws.w; x++) if (ws.d[y * ws.w + x]) return [x, y]; return [ws.w >> 1, 0]; }
  function behind(b, ws, ox, oy, t, e) { if (!e) return; F.glow(b, ws, ox, oy, t, boss(e.boss).col, true); }
  function jolt(t, e) { if (!e || e.rank < 2) return 0; var p = t % CYC; return p < 0.12 ? -R(2 * p / 0.12) * 2 : p < 0.3 ? R(F.lerp(-4, 6, F.seg(p, 0.12, 0.3))) : R(F.lerp(6, 0, F.eo(F.seg(p, 0.3, 0.6)))); }
  function front(b, ws, ox, oy, t, e, tx, ty) { if (!e || e.rank < 2) return; var c = boss(e.boss).col, p = t % CYC, cx = ox + ws.w / 2, cy = oy + ws.h / 2, rr = Math.max(ws.w, ws.h) * 0.56;
    /* II: a filled crescent the swing leaves behind, closing from its tail (econ2's trail) */
    if (p >= 0.1 && p < 0.62) { var a1 = F.lerp(-160, 20, F.eo(F.seg(p, 0.1, 0.3))), a0 = F.lerp(-160, 20, F.eo(F.seg(p, 0.2, 0.62))); if (a1 - a0 > 4) { var o = [], inn = [], mid = [], D2 = Math.PI / 180;
        for (var a = a0; a <= a1 + 0.01; a += 5) { var co = Math.cos(a * D2), si = Math.sin(a * D2), w = (a - a0) / (a1 - a0 + 0.01); o.push([cx + co * rr, cy + si * rr]); inn.unshift([cx + co * (rr - 6 - 24 * w), cy + si * (rr - 6 - 24 * w)]); mid.unshift([cx + co * (rr - 3 - 11 * w), cy + si * (rr - 3 - 11 * w)]); }
        b.poly(o.concat(inn), c[2]); b.poly(o.concat(mid), c[0]); } }
    /* III: THE HAUNT: the boss's ghost leaves the blade for one bite */
    if (e.rank >= 3 && p >= 0.45 && p < 2.2) { var tp = topPx(ws), sx = ox + tp[0], sy = oy + tp[1] + 4, lunge = p < 0.95 ? F.ei(F.seg(p, 0.45, 0.95)) : 1, hx = F.lerp(sx + 6, tx, lunge), hy = F.lerp(sy - 4, ty, lunge),
        open = p < 0.95 ? F.lerp(0.25, 0.8, F.seg(p, 0.45, 0.85)) : 0.05, grow = p < 1.7 ? F.lerp(0.55, 1.15, F.seg(p, 0.45, 0.9)) : F.lerp(1.15, 0.2, F.seg(p, 1.7, 2.2)), B = boss(e.boss);
      F.ghost(b, sx, sy, hx, hy, open, grow, t, c, B.head); F.burst(b, tx + 6, ty, p - 0.95, c); } }
  function boarder(b, x, y, t) { var p = t % CYC; if (p > 1.6 && p < CYC - 0.4) { if (p < 2.6) for (var i = 0; i < 4; i++) { var u = F.seg(p, 1.6, 2.6), wy = y + 30 - u * (40 + i * 10); b.ell(x + Math.sin(u * 6 + i * 2) * (4 + i * 3), wy, 4 - u * 2, 4 - u * 2, '#8CA8C4'); } return; }
    var hit = p >= 0.95 && p < 1.6, dx = hit ? R(Math.sin(p * 60) * 2) + 4 : 0, s = new F.Spr(b.w, b.h); x += dx;
    s.rect(x - 8, y + 15, 15, 24, '#2C3C62'); s.rect(x - 8, y + 39, 6, 12, '#1E2A48').rect(x + 1, y + 39, 6, 12, '#1E2A48'); s.rect(x - 12, y + 18, 5, 16, '#2C3C62').rect(x + 7, y + 18, 5, 16, '#2C3C62');
    s.ell(x, y + 7, 8, 8, '#3A4C78'); s.rect(x - 8, y, 15, 4, '#A01838'); s.rect(x - 4, y + 6, 3, 3, hit ? '#FFFFFF' : '#FFD23C').rect(x + 2, y + 6, 3, 3, hit ? '#FFFFFF' : '#FFD23C'); s.outline(); b.blit(s, 0, 0); b.rect(x - 12, y + 51, 24, 2, '#241408'); }
  function hauntAt(t) { var p = t % CYC; return p >= 0.45 && p < 2.2; }

  /* ================= build ================= */
  function mount(h, a) { api = a; host = h; h.innerHTML = ''; var root = el('div', 'fg', h); D.root = root;
    var tabs = el('div', 'fg-tabs', root); D.tabs = {};
    [['up', 'UPGRADE'], ['en', 'ENCHANT'], ['gr', 'GRADE']].forEach(function (q) { var t = el('div', 'fg-tab b', tabs, q[1]); t.dataset.id = 'ftab_' + q[0]; t.onclick = function () { tab(q[0]); }; D.tabs[q[0]] = t; });
    var x = el('div', 'fg-x b', tabs, 'RACK &#10005;'); x.dataset.id = 'forge_close'; x.onclick = function () { if (!V.anim && !V.ench) api.closeForge(); };
    var st = el('div', 'fg-stage b', root); st.dataset.id = 'fstage'; D.cv = document.createElement('canvas'); D.cv.width = SW; D.cv.height = SH; st.appendChild(D.cv); st.onclick = tapStage;
    D.buf = new F.Spr(SW, SH);
    D.up = el('div', 'fg-pane', root); D.en = el('div', 'fg-pane', root); D.gr = el('div', 'fg-pane', root);
    /* UPGRADE */
    D.ucost = el('div', 'fg-cost', D.up); D.urow = el('div', 'fg-row', D.up);
    D.ubtn = el('div', 'fg-go b', D.urow); D.ubtn.dataset.id = 'upgrade'; D.ubtn.onclick = function () { upgrade(false); };
    D.sbtn = el('div', 'fg-sure b', D.urow); D.sbtn.dataset.id = 'sure'; D.sbtn.onclick = function () { upgrade(true); };
    D.fight = el('div', 'fg-fight b', D.urow); D.fight.dataset.id = 'go_fight'; D.fight.onclick = function () { say('THE BOSS KEEPS HIS HEART: BEAT HIM'); try { if (window.SHELL && SHELL.go) SHELL.go('fight'); } catch (e) { } };
    D.uline = el('div', 'fg-line', D.up, 'A FAIL NEVER DROPS A LEVEL. EACH FAIL HEATS THE NEXT TRY +10%.');
    /* ENCHANT */
    D.cards = el('div', 'fg-cards', D.en); D.card = {};
    FD.BOSSES.forEach(function (B) { var c = el('div', 'fg-card b', D.cards); c.dataset.id = 'boss_' + B.id; c.onclick = function () { if (V.ench) return; V.enchBoss = B.id; draw(); paint(); };
      var hc = document.createElement('canvas'); hc.className = 'fg-head'; var s = new F.Spr(30, 26); F.ghost(s, -6, 14, 16, 14, 0.45, 0.62, 0.3, B.col, B.head); F.toCanvas(s, hc); hc.style.width = '60px'; hc.style.height = '52px'; c.appendChild(hc);
      el('div', 'fg-cn', c, B.ench); el('div', 'fg-cb', c, B.name); D.card[B.id] = { el: c, pips: el('div', 'fg-pips', c) }; });
    D.erow = el('div', 'fg-row', D.en); D.ebtn = el('div', 'fg-go en b', D.erow); D.ebtn.dataset.id = 'enchant'; D.ebtn.onclick = enchant; D.ecost = el('div', 'fg-ecost', D.erow);
    /* GRADE: the armory's own reroll box, moved here unchanged */
    if (a.rrBox) D.gr.appendChild(a.rrBox);
    el('div', 'fg-line gr', D.gr, 'THE TIDE: A NEW GRADE REPLACES THE OLD ONE. A LOCK CHARM KEEPS IT IF THE ROLL IS WORSE.');
    tab('up'); }
  function tab(t) { if (V.anim || V.ench) return; V.tab = t; Object.keys(D.tabs).forEach(function (k) { D.tabs[k].className = 'fg-tab b' + (k === t ? ' on' : ''); });
    D.up.style.display = t === 'up' ? 'block' : 'none'; D.en.style.display = t === 'en' ? 'block' : 'none'; D.gr.style.display = t === 'gr' ? 'block' : 'none';
    if (t === 'en') { var e = enchOf(W()); V.enchBoss = V.enchBoss || (e ? e.boss : FD.BOSSES[0].id); } paint(); draw(); }
  function show(t) { V.open = true; host.style.display = 'block'; V.enchBoss = null; tab(t || V.tab || 'up'); }
  function hide() { V.open = false; host.style.display = 'none'; }

  /* ================= the HTML rows ================= */
  function chip(par, icon, need, have, word) { var c = el('div', 'fg-chip' + (have < need ? ' short' : ''), par); c.appendChild(F.iconCanvas(icon)); el('b', '', c, fmt(need)); el('i', '', c, (word || 'HAVE') + ' ' + fmt(have)); return c; }
  function paint() { if (!D.root) return; var w = W(), P = window.PLAYER, it = items(), r = api.rarOf(api.sel());
    if (!w) return;
    /* UPGRADE */
    var pl = plusOf(w), nx = pl + 1, heat = +w.heat || 0; D.ucost.innerHTML = ''; D.fight.style.display = 'none'; D.ubtn.style.display = 'block'; D.sbtn.style.display = 'block';
    if (pl >= FD.MAX) { D.ucost.innerHTML = '<span class="fg-max">THIS WEAPON IS +10: THE TOP OF THE FORGE</span>'; D.ubtn.className = 'fg-go off'; D.ubtn.innerHTML = '+10 MAX'; D.sbtn.style.display = 'none'; }
    else { var c = FD.cost(nx, r), ch = FD.chance(nx, heat), heartNeed = c.heart && hearts() < 1;
      chip(D.ucost, 'coin', c.doubloons, P.doubloons || 0); chip(D.ucost, 'iron', c.iron, +it.iron || 0); if (c.heart) chip(D.ucost, 'heart', 1, hearts(), 'HEARTS');
      if (heartNeed) { D.ubtn.style.display = 'none'; D.sbtn.style.display = 'none'; D.fight.style.display = 'block'; D.fight.innerHTML = '<u>+' + nx + ' NEEDS A BOSS HEART</u>BEAT A BOSS FOR HIS HEART <b>FIGHT</b>'; }
      else { var poor = (P.doubloons || 0) < c.doubloons || (+it.iron || 0) < c.iron;
        D.ubtn.className = 'fg-go b' + (poor ? ' poor' : ''); D.ubtn.innerHTML = '<u>UPGRADE TO +' + nx + '</u><b>' + (c.chance >= 1 ? 'SURE' : R(ch * 100) + '%') + '</b>';
        if (c.chance >= 1) { D.sbtn.className = 'fg-sure off'; D.sbtn.innerHTML = '<u>SURE HAMMER</u>+1 TO +5 ALWAYS LAND'; }
        else { var hm = +it.hammer || 0; D.sbtn.className = 'fg-sure b' + (!hm && (P.gems || 0) < c.sure ? ' poor' : ''); D.sbtn.innerHTML = '<u>SURE HAMMER</u>'; D.sbtn.appendChild(F.iconCanvas('sure'));
          D.sbtn.appendChild(document.createTextNode(hm ? ' x' + hm + ' : 100%' : ' ')); if (!hm) { var g = el('span', 'fg-gem', D.sbtn); g.appendChild(api.icon('gem')); g.appendChild(document.createTextNode(c.sure)); } } } }
    /* ENCHANT */
    var e = enchOf(w), sel = V.enchBoss || (e ? e.boss : FD.BOSSES[0].id), B = boss(sel), cur = e && e.boss === sel ? e.rank : 0, swap = e && e.boss !== sel;
    FD.BOSSES.forEach(function (b2) { var o = D.card[b2.id], rk = e && e.boss === b2.id ? e.rank : 0; o.el.className = 'fg-card b' + (b2.id === sel ? ' on' : ''); o.pips.innerHTML = [1, 2, 3].map(function (i) { return '<i style="background:' + (i <= rk ? b2.col[0] : '#22325C') + '"></i>'; }).join(''); });
    D.ecost.innerHTML = '';
    if (cur >= 3) { D.ebtn.className = 'fg-go en off'; D.ebtn.innerHTML = '<u>' + B.ench + ' III</u><b>THE HAUNT</b>'; D.ecost.innerHTML = '<span class="fg-max">ALL THREE RANKS</span>'; }
    else { var nr = swap ? 1 : cur + 1, ec = FD.ENCH[nr], poor2 = (+it.iron || 0) < ec.iron || (+it.black_pearl || 0) < ec.black_pearl || (P.doubloons || 0) < ec.doubloons;
      D.ebtn.className = 'fg-go en b' + (poor2 ? ' poor' : ''); D.ebtn.innerHTML = '<u>' + (swap ? 'REPLACE ' + boss(e.boss).ench + ' WITH' : 'ENCHANT ' + ['', 'I', 'II', 'III'][nr]) + '</u><b>' + (swap ? B.ench + ' I' : ec.word) + '</b>';
      chip(D.ecost, 'iron', ec.iron, +it.iron || 0); chip(D.ecost, 'bpearl', ec.black_pearl, +it.black_pearl || 0, 'BLACK PEARLS'); chip(D.ecost, 'coin', ec.doubloons, P.doubloons || 0); } }

  /* ================= UPGRADE ================= */
  var HIT = 0.47, END_OK = 1.8, END_FAIL = 1.9;
  function upgrade(sure) { var id = api.sel(), w = W(), P = window.PLAYER, it = items(); if (!w || V.anim || V.ench || api.busy()) return;
    var pl = plusOf(w), nx = pl + 1; if (pl >= FD.MAX) { say('+10 IS THE TOP'); return; }
    var c = FD.cost(nx, api.rarOf(id)), heat = +w.heat || 0;
    if (c.heart && hearts() < 1) { say('BEAT A BOSS FOR HIS HEART'); return; }
    if (sure && c.chance >= 1) { say('+1 TO +5 ALWAYS LAND: NO HAMMER NEEDED'); return; }
    if ((P.doubloons || 0) < c.doubloons) { say('NOT ENOUGH DOUBLOONS: ' + fmt(c.doubloons)); return; }
    if ((+it.iron || 0) < c.iron) { say('NOT ENOUGH IRON: ' + c.iron + ' (BOSSES DROP IT)'); return; }
    var how = '';
    if (sure) { if ((+it.hammer || 0) > 0) { it.hammer--; how = 'hammer'; } else if ((P.gems || 0) >= c.sure) { P.gems -= c.sure; how = 'gems'; changed('gems'); } else { say('A SURE HAMMER: ' + c.sure + ' GEMS'); return; } }
    P.doubloons -= c.doubloons; it.iron -= c.iron;
    var ch = sure ? 1 : FD.chance(nx, heat), roll = T.force !== undefined && T.force !== null ? T.force : Math.random(); T.force = null;
    var ok = sure || ch >= 1 || roll < ch, usedHeart = null;
    if (ok) { if (c.heart) usedHeart = useHeart(); w.plus = nx; w.heat = 0; } else { w.heat = heat + 1; }
    api.commit(); changed('doubloons');
    T.last = { ok: ok, sure: !!sure, how: how, from: pl, to: ok ? nx : pl, chance: ch, heatBefore: heat, heart: usedHeart, cost: c };
    V.anim = { kind: sure ? 'sure' : ok ? 'ok' : 'fail', from: pl, heat: heat, t0: clock(), end: ok ? END_OK : END_FAIL, ch: ch };
    if (T.fast) finish(); else { paintBusy(); } }
  function paintBusy() { D.ubtn.className += ' busy'; D.sbtn.className += ' busy'; }
  function finish() { if (!V.anim) return; var a = V.anim; V.anim = null; var w = W();
    say(a.kind === 'fail' ? '+' + a.from + ' HOLDS. HEAT +' + R((+w.heat || 0) * FD.HEAT * 100) + '%' : 'NOW +' + plusOf(w) + (a.kind === 'sure' ? ': THE SURE HAMMER' : ''));
    api.render(); paint(); }
  function tapStage() { var now = clock(); if (V.anim) { if ((now - V.anim.t0) / 1000 >= 0.6) V.anim.t0 = now - V.anim.end * 1000; return; } if (V.ench) { if ((now - V.ench.t0) / 1000 >= 0.6) V.ench.t0 = now - V.ench.end * 1000; return; }
    if (V.tab === 'en') { var e = enchOf(W()); say(e ? boss(e.boss).ench + ' ' + ['', 'I', 'II', 'III'][e.rank] + ': ' + FD.ENCH[e.rank].word : 'NO ENCHANT YET: CHOOSE A BOSS'); } else if (V.tab === 'up') say('+' + plusOf(W()) + ' ON THE ANVIL'); }

  /* ================= ENCHANT ================= */
  function enchant() { var w = W(), P = window.PLAYER, it = items(); if (!w || V.anim || V.ench || api.busy()) return; var e = enchOf(w), sel = V.enchBoss || FD.BOSSES[0].id, swap = e && e.boss !== sel, cur = e && !swap ? e.rank : 0;
    if (cur >= 3) { say('ALL THREE RANKS: THE HAUNT'); return; }
    var nr = cur + 1, c = FD.ENCH[nr];
    if ((+it.iron || 0) < c.iron) { say('NOT ENOUGH IRON: ' + c.iron); return; } if ((+it.black_pearl || 0) < c.black_pearl) { say('A BLACK PEARL IS NEEDED (PRESS PEARLS AT THE FORGE)'); return; } if ((P.doubloons || 0) < c.doubloons) { say('NOT ENOUGH DOUBLOONS: ' + fmt(c.doubloons)); return; }
    it.iron -= c.iron; it.black_pearl -= c.black_pearl; P.doubloons -= c.doubloons; w.enchant = { boss: sel, rank: nr }; api.commit(); changed('doubloons');
    T.last = { enchant: w.enchant, swapped: swap ? e.boss : null, cost: c };
    V.ench = { rank: nr, boss: sel, t0: clock(), end: nr >= 3 ? 3.4 : 2.4 }; if (T.fast) endEnch(); else paintBusy(); }
  function endEnch() { if (!V.ench) return; var r = V.ench.rank; V.ench = null; say(boss(W().enchant.boss).ench + ' ' + ['', 'I', 'II', 'III'][r] + ': ' + FD.ENCH[r].word); V.loop0 = clock(); api.render(); paint(); }

  /* ================= the stage, every frame ================= */
  var PT = function (g, s, size, col, dark, cx, cy) { return api.ptc(g, s, size, col, dark, cx, cy); };
  function draw() { if (T.loop0 !== undefined) { V.loop0 = T.loop0; delete T.loop0; } if (!V.open || !D.cv) return; try { var now = clock(), b = D.buf, g; b.clear(); var texts = [];
      if (V.tab === 'up') upStage(b, now, texts); else if (V.tab === 'en') enStage(b, now, texts); else grStage(b, now, texts);
      g = F.toCanvas(b, D.cv); texts.forEach(function (q) { PT(g, q[0], q[1], q[2], q[3], q[4], q[5]); });
      if (V.anim && (now - V.anim.t0) / 1000 >= V.anim.end) finish(); if (V.ench && (now - V.ench.t0) / 1000 >= V.ench.end) endEnch(); } catch (e) { if (ERR.length < 6) ERR.push('draw ' + e.message); } }

  function upStage(b, now, texts) { var w = W(), id = api.sel(), a = V.anim, t = a ? (now - a.t0) / 1000 : 99, pl = a ? a.from : plusOf(w), nx = pl + 1, heat = a ? a.heat : (+w.heat || 0), maxed = !a && pl >= FD.MAX;
    var kind = a ? a.kind : null, hot = heat > 0 && !(a && kind !== 'fail' && t > HIT);
    F.room(b, hot ? 1 : 0);
    var sh = 0; if (a && t >= HIT && t < HIT + 0.3) sh = R(Math.sin((t - HIT) * 70) * (kind === 'fail' ? 2 : 3) * (1 - (t - HIT) / 0.3));
    /* the anvil and the weapon on it */
    var ax = 150, at = 103; F.anvil(b, ax, at + sh);
    var ws = api.wspr(id, 'anvil'), wx = R(ax - ws.w / 2 + 4), wy = at + sh - ws.h + 3, e = enchOf(w);
    if (e) F.glow(b, ws, wx, wy, now / 1000, boss(e.boss).col, false);
    /* heat: while the level is hot the steel wears a hot orange rim */
    if (hot) { b.tint(ws, wx - 1, wy, '#E0502C'); b.tint(ws, wx + 1, wy, '#E0502C'); b.tint(ws, wx, wy - 1, '#FF8A3C'); b.tint(ws, wx, wy + 1, '#B8401C'); }
    b.blit(ws, wx, wy);
    var hp = [ax + 44, at - 4];   /* where the hammer lands */
    /* the hammer */
    var sure = kind === 'sure', ang;
    if (!a) ang = -122; else if (t < 0.36) ang = F.lerp(-122, -92, F.eo(F.seg(t, 0, 0.36))); else if (t < HIT) ang = F.lerp(-92, -174, F.ei(F.seg(t, 0.36, HIT))); else if (t < 0.9) ang = F.lerp(-174, -150, F.eo(F.seg(t, HIT + 0.08, 0.9))); else ang = F.lerp(-150, -122, F.eo(F.seg(t, 0.9, 1.4)));
    var drop = sure ? R((1 - F.eo(F.seg(t, 0, 0.3))) * -80) : 0;
    F.hammer(b, 252, 114 + sh + drop, ang * Math.PI / 180, sure);
    if (a) { F.sparks(b, hp[0], hp[1], t - HIT, kind === 'fail' ? 10 : 22, kind === 'fail' ? ['#FF8A3C', '#FFD23C'] : sure ? ['#FFD23C', '#FFF3B0', '#5CD8FF'] : ['#FFD23C', '#FFF3B0'], kind === 'fail' ? 0.7 : 1.1, pl * 7);
      if (kind === 'fail' && t > 1.08) F.steam(b, ax + 10, at - 6, t - 1.08, 10); }
    /* the bar from +N toward +N+1 (THE TIDE grammar on a fail: up a third, hold, back down) */
    var bx = 76, by = 16, bw = 200, bh = 14, f = 0, gold = false;
    if (a) { if (kind === 'fail') { if (t < HIT) f = 0; else if (t < 0.8) f = 0.33 * F.eo(F.seg(t, HIT, 0.8)); else if (t < 1.1) f = 0.33 + (Math.floor(t * 20) % 2 ? 0.01 : 0); else { var fu = F.seg(t, 1.1, 1.42); f = 0.33 * (1 - fu * fu * (3 - 2 * fu)); } }
      else { f = t < HIT ? 0 : F.eo(F.seg(t, HIT, 0.87)); gold = t >= 0.87; } }
    if (maxed) { f = 1; gold = true; }
    b.rect(bx - 2, by - 2, bw + 4, bh + 4, F.OUT); b.rect(bx, by, bw, bh, '#1B2A52'); b.rect(bx, by + bh - 4, bw, 4, '#142040');
    var fw = R(bw * f); if (fw > 0) { b.rect(bx, by, fw, bh, gold ? '#FFD23C' : kind === 'fail' ? '#FF8A3C' : '#E0A52C'); b.rect(bx, by, fw, 4, '#FFF3B0'); b.rect(bx, by + bh - 4, fw, 4, gold ? '#E0A52C' : '#B8741A'); if (fw < bw) b.rect(bx + fw - 2, by, 2, bh, '#FFF3B0'); }
    b.rect(bx + R(bw * 0.33), by, 2, bh, '#4A5A86');
    /* the flash ring when the number slams in */
    if (a && kind !== 'fail' && t >= 0.87 && t < 1.25) { var u = F.seg(t, 0.87, 1.25), r0 = 10 + u * 40; b.ring(316, 23, r0, r0 + 6 * (1 - u) + 2, u < 0.5 ? '#FFF3B0' : '#FFD23C'); }
    /* heat notches + SURE BY TRY N (only where the level can fail) */
    var nn = maxed ? 0 : FD.notches(nx), lit = a && kind === 'fail' && t >= 1.42 ? heat + 1 : heat;
    for (var i = 0; i < nn; i++) { var on = i < lit, x = bx + i * 16, y = by + bh + 8; b.rect(x, y, 13, 13, F.OUT); b.rect(x + 2, y + 2, 9, 9, on ? '#FF8A3C' : '#15203F'); if (on) { b.rect(x + 4, y + 3, 5, 5, '#FFD23C'); b.rect(x + 5, y + 4, 3, 2, '#FFF3B0'); } }
    /* words (cut to hard pixels; art px sizes) */
    var slam = a && kind !== 'fail' && t >= 0.87, pu = slam ? 1 + 0.25 * (1 - F.seg(t, 0.87, 1.05)) : 1;
    if (maxed) { texts.push(['+10', 40, '#FFD23C', '#E0A52C', 316, 24]); texts.push(['MAX', 22, '#FFF3B0', null, 40, 24]); }
    else { texts.push(['+' + pl, slam ? 22 : 36, slam ? '#6E7CA8' : '#F4F8FF', slam ? null : '#9FB0DC', 40, 23]); texts.push(['+' + nx, R(36 * pu), slam ? '#FFD23C' : '#6E7CA8', slam ? '#E0A52C' : null, 316, 23]); }
    if (nn) { var sb = a && kind === 'fail' && t >= 1.42 ? FD.sureBy(nx, heat + 1) : FD.sureBy(nx, heat), hx = bx + nn * 16 + 6; texts.push(['SURE BY TRY ' + sb, 14, '#FFB870', null, hx + 40, by + bh + 15]); }
    /* the words sit in the two clear columns: under +N (left) and under +N+1 (right) */
    if (a && kind === 'fail' && t >= 1.15) texts.push(['HOLDS', 24, '#F4F8FF', '#9FB0DC', 40, 58]);
    if (a && kind === 'fail' && t >= 1.42) texts.push(['HEAT +' + R((heat + 1) * FD.HEAT * 100) + '%', 14, '#FF8A3C', null, 40, 78]);
    if (slam && t >= 0.95) texts.push([kind === 'sure' ? 'SURE HIT' : 'UPGRADED', R(18 * pu), '#FFD23C', '#E0A52C', 316, 58]);
    if (!a && !maxed && FD.UP[nx].chance < 1) texts.push([R(FD.chance(nx, heat) * 100) + '%', 26, heat ? '#FFB870' : '#C9D6F0', heat ? '#FF8A3C' : null, 316, 60]);
    if (!a && !maxed && FD.UP[nx].heart) { texts.push(['NEEDS', 14, '#FF6A8A', null, 316, 52]); texts.push(['A HEART', 14, '#FF6A8A', null, 316, 66]); }
  }

  function enStage(b, now, texts) { var w = W(), id = api.sel(), en = V.ench, t = en ? (now - en.t0) / 1000 : 0, e = enchOf(w), shown = e;
    var sel = V.enchBoss || (e ? e.boss : FD.BOSSES[0].id), B = boss(sel);
    if (en) shown = t < 0.7 ? (en.rank > 1 ? { boss: en.boss, rank: en.rank - 1 } : null) : { boss: en.boss, rank: en.rank };
    F.room(b, 0);
    var ws = api.wspr(id, 'stand'), ox = R(118 - ws.w / 2), oy = R(SH - 26 - ws.h), lt = en ? (t >= 0.7 ? t - 0.7 : 0) : (now - (V.loop0 || 0)) / 1000;
    /* the boss's light behind the blade when a rank is on */
    if (shown) { var c0 = boss(shown.boss).col; b.ell(118, oy + ws.h / 2, 44, ws.h * 0.55, F.shade(c0[2], -0.55)); b.ell(118, oy + ws.h / 2, 30, ws.h * 0.42, F.shade(c0[2], -0.35)); }
    var jx = jolt(lt, shown); if (shown && shown.rank >= 3) boarder(b, 288, 89, lt); behind(b, ws, ox + jx, oy, lt, shown); b.blit(ws, ox + jx, oy); front(b, ws, ox + jx, oy, lt, shown, 270, 100);
    /* applying: the iron and the black pearl fly into the steel, sparks of the boss colour */
    if (en && t < 0.75) { var u = F.ei(F.seg(t, 0.05, 0.6)), mx = ox + ws.w / 2, my = oy + ws.h * 0.4; b.blit(F.icon('iron'), F.lerp(300, mx - 6, u), F.lerp(20, my, u)); b.blit(F.icon('bpearl'), F.lerp(250, mx - 5, u), F.lerp(8, my - 6, u)); }
    if (en) F.sparks(b, ox + ws.w / 2, oy + ws.h * 0.4, t - 0.62, 24, boss(en.boss).col, 1.1, 3);
    if (en && t >= 0.62 && t < 0.95) { var uu = F.seg(t, 0.62, 0.95), r0 = 8 + uu * 50; b.ring(ox + ws.w / 2, oy + ws.h * 0.4, r0, r0 + 6 * (1 - uu) + 2, boss(en.boss).col[1]); }
    /* the rank: three lamps and one word, right side */
    var rk = shown ? shown.rank : 0, cc = shown ? boss(shown.boss).col : B.col;
    for (var p = 0; p < 3; p++) { var on = p < rk, lx = 300 + p * 18, ly = 12; b.poly([[lx, ly - 9], [lx + 9, ly], [lx, ly + 9], [lx - 9, ly]], F.OUT); b.poly([[lx, ly - 6], [lx + 6, ly], [lx, ly + 6], [lx - 6, ly]], on ? cc[0] : '#22325C'); if (on) b.rect(lx - 2, ly - 4, 3, 3, cc[1]); }
    var since = en ? t - 0.7 : 9, pu = since >= 0 && since < 0.2 ? 1 + 0.25 * (1 - since / 0.2) : 1;
    texts.push([shown ? boss(shown.boss).ench : B.ench, 16, shown ? cc[0] : '#9FB0DC', null, 250, 12]);
    texts.push([rk ? ['', 'I  GLOW', 'II  TRAIL', 'III  THE HAUNT'][rk] : 'NO ENCHANT', R((rk === 3 ? 26 : 22) * pu), rk ? cc[1] : '#6E7CA8', rk ? cc[2] : null, 262, 36]);
    if (!en && (!e || e.boss !== sel)) texts.push(['YOU CHOOSE IT. NO ROLL.', 14, '#C9D6F0', null, 262, 58]);
    else if (!en && e && e.rank < 3) texts.push(['NEXT: ' + ['', '', 'II  TRAIL', 'III  THE HAUNT'][e.rank + 1], 14, '#C9D6F0', null, 262, 58]);
  }

  function grStage(b, now, texts) { var w = W(), id = api.sel(), gi = api.gradeIdx(id); F.room(b, 0); var ws = api.wspr(id, 'stand'), ox = R(118 - ws.w / 2), oy = R(SH - 26 - ws.h), e = enchOf(w), lt = (now - (V.loop0 || 0)) / 1000;
    behind(b, ws, ox, oy, lt, e); b.blit(ws, ox, oy);
    var GL = ['F', 'E', 'D', 'C', 'B', 'A', 'S'], GC = api.gcol();
    for (var i = 0; i < 7; i++) { var y = 132 - i * 17, me = i === gi; b.rect(196, y, me ? 16 : 8, 4, me ? GC[i] : '#3A4A76'); texts.push([GL[i], me ? 18 : 14, me ? GC[i] : '#6E7CA8', null, 224, y + 2]); }
    texts.push(['GRADE', 18, '#F4F8FF', null, 296, 22]); texts.push([GL[gi], 80, GC[gi], api.gdk()[gi], 296, 86]); }

  /* ================= THE ARMORY's big weapon wears the enchant ================= */
  /* draws into a Spr the size of the armory scene; ws/ox/oy = the big weapon as drawn there; returns the x jolt for the weapon itself */
  function sceneFx(b, ws, ox, oy, t, e, layer) { if (!e) return 0; if (layer === 'behind') { var c = boss(e.boss).col, cx = ox + ws.w / 2, cy = oy + ws.h / 2; b.ell(cx, cy, ws.w * 0.5, ws.h * 0.5, F.shade(c[2], -0.62)); behind(b, ws, ox, oy, t, e); return jolt(t, e); } front(b, ws, ox, oy, t, e, 208, 34); return 0; }

  window.AR_FORGE = { mount: mount, show: show, hide: hide, draw: draw, paint: paint, sceneFx: sceneFx, enchOf: enchOf, plusOf: plusOf, hauntAt: hauntAt, CYC: CYC, test: T,
    state: function () { var w = W(); return { open: V.open, tab: V.tab, anim: V.anim ? V.anim.kind : null, ench: !!V.ench, enchBoss: V.enchBoss, said: V.said, plus: plusOf(w), heat: w ? +w.heat || 0 : 0, enchant: w && w.enchant ? { boss: w.enchant.boss, rank: w.enchant.rank } : null,
      items: JSON.parse(JSON.stringify(items())), doubloons: window.PLAYER.doubloons, gems: window.PLAYER.gems, last: T.last, errors: ERR.slice() }; },
    setFast: function (f) { T.fast = !!f; }, isBusy: function () { return !!(V.anim || V.ench); } };
})();
