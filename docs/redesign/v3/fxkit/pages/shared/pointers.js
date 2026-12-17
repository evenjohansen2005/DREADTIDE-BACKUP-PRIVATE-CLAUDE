/* POINTERS (brief 312-A, 2026-12-17): the dock POINTS at what to do next. One rule table, read from PLAYER; the shell's badges show it (SHELL.badge).
   The LEAVE LOG run 1 (docs/playtest/2026-12-17-leave/LEAVE-LOG.md): 5,561 doubloons, 2 free rolls, nothing on the fight screen ever pointed at a page in 30 minutes.
   HOW IT WORKS
   - Each rule gives the page's NEWS as a list of keys ('w:c2_legendary', 'free_fruit', ...). The badge = the keys the player has not SEEN on that page.
   - A page is SEEN while the player is on it: its keys are copied into PLAYER.pointers.seen[page] (on arrival and on every PLAYER.changed there), so the badge clears
     on a visit and comes back only for something NEW (a free roll used and earned again, a new weapon, the next upgrade level). Nothing flashes all the time.
   - Only in THE GAME (SHELL.game). Lab pages keep their own badges.
   - The first run seeds ARMORY and SKILLS as seen (the starting cutlass and the four starting moves are not news).
   Loaded by shell.js (a script tag beside it). Reads PLAYER; writes only PLAYER.pointers. The upgrade price is the forge's own table (armory/forge-data.js, loaded here if missing). */
(function () {
  'use strict';
  if (window.POINTERS) return;
  var me = document.currentScript, HERE = me && me.src ? me.src.replace(/[^\/]*$/, '') : '';
  var TEMPER = 10;   /* SCRAP for one sure grade-B temper: the same knob as chest2.js KB.temper */
  function P() { return window.PLAYER || {}; }
  function n(x) { return +x || 0; }
  function utcDay(ms) { return Math.floor(ms / 864e5); }
  function entry(id) { var L = P().weapons || [], i; for (i = 0; i < L.length; i++) if (L[i] && L[i].id === id) return L[i]; return null; }
  function rarIdx(w) { return typeof w.rarity === 'number' ? w.rarity : 0; }

  /* ---------------------------------------------------------------- THE RULE TABLE (page id = the shell's id; each returns the keys of real news there) */
  var RULES = {
    /* ARMORY: a weapon from a chest he has not looked at; the next UPGRADE of the weapon in his hand when he has the doubloons AND the iron; a sure TEMPER (enough SCRAP) */
    armory: function (p) { var k = [], it = p.items || {};
      (p.weapons || []).forEach(function (w) { if (w && w.id && w.from && w.from !== 'start') k.push('w:' + w.id); });
      var FD = window.FORGE_DATA, e = p.equipped && p.equipped.weapon && entry(p.equipped.weapon);
      if (FD && FD.cost && e) { var lv = Math.max(0, Math.min(FD.MAX || 10, n(e.plus))) + 1, c = lv <= (FD.MAX || 10) ? FD.cost(lv, rarIdx(e)) : null;
        if (c && n(p.doubloons) >= c.doubloons && n(it.iron) >= c.iron && (!c.heart || hearts(it) > 0)) k.push('up:' + e.id + ':' + lv); }
      if (n(it.scrap) >= TEMPER) k.push('temper:' + Math.floor(n(it.scrap) / TEMPER));
      return k; },
    /* ROLLS: a free roll, or roll items, of either kind */
    rerolls: function (p) { var k = [], f = p.rollsFree || {}, it = p.items || {};
      if (n(f.fruit) > 0) k.push('free_fruit'); if (n(f.crew) > 0) k.push('free_crew');
      if (n(it.roll_fruit) > 0) k.push('item_fruit'); if (n(it.roll_crew) > 0) k.push('item_crew');
      return k; },
    /* SKILLS: a move he owns and has not seen on the skills page */
    skills: function (p) { var o = (p.skills && p.skills.own) || {}; return Object.keys(o).filter(function (id) { return o[id] !== undefined && o[id] !== null; }).map(function (id) { return 's:' + id; }); },
    /* DAILY: today's gift is not claimed yet (daily.js: PLAYER.daily.last = the claim time, a UTC day) */
    daily: function (p) { var d = p.daily, now = Date.now(); if (d && d.last && utcDay(d.last) === utcDay(now)) return []; return ['claim:' + utcDay(now)]; }
  };
  function hearts(it) { var h = 0; Object.keys(it).forEach(function (k) { if (/^heart_/.test(k)) h += n(it[k]); }); return h; }

  /* ---------------------------------------------------------------- THE BADGES */
  var last = {}, busy = false, runs = 0;
  function seenOf(p) { p.pointers = p.pointers && typeof p.pointers === 'object' ? p.pointers : {}; p.pointers.seen = p.pointers.seen || {}; return p.pointers.seen; }
  function keysOf(id, p) { try { return RULES[id](p) || []; } catch (e) { return []; } }
  function run() { var S = window.SHELL; if (!S || !S.el || !S.game || busy) return null; busy = true; runs++;
    try { var p = P(), seen, first = !(p.pointers && p.pointers.seen), here = S.page ? S.page() : null, out = {};
      seen = seenOf(p);
      if (first) ['armory', 'skills'].forEach(function (id) { seen[id] = keysOf(id, p); });   /* the starting kit is not news */
      Object.keys(RULES).forEach(function (id) { var k = keysOf(id, p);
        if (id === here) seen[id] = k.slice();                                       /* he is here: everything on this page is seen */
        var s = {}; (seen[id] || []).forEach(function (x) { s[x] = 1; }); var c = k.filter(function (x) { return !s[x]; }).length;
        out[id] = c; if (last[id] !== c) { last[id] = c; S.badge(id, c); } });
      return out; } catch (e) { return null; } finally { busy = false; } }
  function hook() { var p = window.PLAYER; if (!p || !p.on || hook.on) return; hook.on = true; p.on(function (w) { if (w === 'pointers') return; run(); }); }

  window.POINTERS = { rules: RULES, run: function () { hook(); return run(); }, temper: TEMPER,
    /* test hook: what every rule says now, what is seen, and the badge counts */
    state: function () { var p = P(), r = {}; Object.keys(RULES).forEach(function (id) { r[id] = keysOf(id, p); }); return { keys: r, seen: p.pointers && p.pointers.seen ? JSON.parse(JSON.stringify(p.pointers.seen)) : null, badges: JSON.parse(JSON.stringify(last)), forge: !!window.FORGE_DATA, runs: runs }; } };

  /* the upgrade price lives in the forge's table; a page without the ARMORY loads it here (it only defines window.FORGE_DATA) */
  if (!window.FORGE_DATA && HERE) { try { var s = document.createElement('script'); s.src = HERE + '../armory/forge-data.js'; s.onload = function () { run(); }; (document.head || document.documentElement).appendChild(s); } catch (e) { } }
  hook(); run();
})();
