/* brief 281 P2 (ONE GAME): the fight page inside the game shell. Loaded last. The shell is mounted in index.html (before slice.js, so the save is loaded first).
   What this file does, and nothing else:
   1. the shell is lifted above the HUD only while the MORE map, Settings or the page wipe shows (see shellbridge.css), and the fight is PAUSED under the map and Settings;
   2. the gear button of the fight's top row opens the SHELL's Settings (one Settings); its SOUND switch mutes the fight;
   3. the dock leaves and returns with the HUD during the chest reveal; the FIGHT tab hides while CLAIM stands on it;
   4. the old fishing layer is not opened any more: HUD.openFishing goes to the fishing PAGE.
   The wallet is not here: slice.js makes S.coins the shared PLAYER.beli. Reads SLICE, HUD, SHELL; changes no fight rule. */
/* brief 317-F2: THE LEVER and THE POPS. index.html belongs to brief 317-F1, so lever.css, lever.js (TRAINING, window.TRAIN) and pops.js (the small crates) are loaded
   from here, in order, after everything else. Until lever.js has run, window.TRAIN is a stub that multiplies by 1 (the fight reads TRAIN.mul at the moment of use). */
(function () {
  if (!window.TRAIN) window.TRAIN = { mul: function () { return 1; }, stub: true };
  if (!window.SLICE || document.querySelector('script[data-317f2]')) return;
  var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'lever.css'; document.head.appendChild(l);
  ['lever.js', 'pops.js'].forEach(function (f) { var s = document.createElement('script'); s.src = f; s.async = false; s.setAttribute('data-317f2', f); document.body.appendChild(s); });
})();
(function () {
  'use strict';
  var SH = window.SHELL, SL = window.SLICE, H = window.HUD, B = window.SHELL_FIGHT, P = window.PLAYER;
  if (!SH || !SH.el || !B) return;
  var root = SH.el, hud = document.getElementById('hud'), pausedByUs = false, upT = 0;
  function up(on) { clearTimeout(upT); root.classList.toggle('sf-up', !!on); }
  /* 1. arrival wipe: up for its 330 ms, then down under the HUD */
  up(true); upT = setTimeout(function () { if (!overlayOn) up(false); }, 700);
  var overlayOn = false;
  B.overlay = function (on) { overlayOn = !!on; if (on) up(true); else upT = setTimeout(function () { if (!overlayOn) up(false); }, 260);   /* the map slides out in 200 ms */
    try { var userPaused = H && H.extra && H.extra.paused && H.extra.paused();
      if (on && SL && SL.pause && !userPaused && !pausedByUs) { SL.pause(true); pausedByUs = true; }
      else if (!on && pausedByUs) { pausedByUs = false; if (SL && SL.pause) SL.pause(false); } } catch (e) { } };
  B.leave = function () { up(true); };                                       /* the wipe out covers the HUD too */
  (B.q || []).forEach(function (on) { B.overlay(on); }); B.q = [];
  /* 2. ONE Settings */
  if (hud) hud.addEventListener('pointerdown', function (e) { var t = e.target && e.target.closest ? e.target.closest('[data-k="settings"]') : null; if (!t) return; e.preventDefault(); e.stopPropagation(); SH.settings(true); }, true);
  function sound() { var off = !!(P && P.settings && P.settings.sound === false); if (window.SLICE_MUTED === off) return; window.SLICE_MUTED = off; try { window.dispatchEvent(new CustomEvent('slice-mute', { detail: { muted: off } })); } catch (e) { } }
  sound(); if (P && P.on) P.on(function (w) { if (w === 'settings') sound(); });
  /* 3. the chest reveal moves the dock with the HUD */
  /* brief 317-F2: CLAIM stands by the chest now (chest2.css), not on the FIGHT tab, so the tab is no longer hidden (sf-claim is not set) */
  function sync() { if (!hud) return; root.classList.toggle('sf-out', hud.classList.contains('c2-out')); }
  if (hud && window.MutationObserver) { new MutationObserver(sync).observe(hud, { attributes: true, attributeFilter: ['class'] }); sync(); }
  /* 4. fishing is a page */
  if (H) H.openFishing = function () { SH.go('fishing'); };
  B.state = function () { return { up: root.classList.contains('sf-up'), out: root.classList.contains('sf-out'), claim: !!(hud && hud.classList.contains('c2-claimon')), pausedByUs: pausedByUs, muted: !!window.SLICE_MUTED }; };
  /* 5. brief 281 P3: THE DATA CONTRACT (fxkit/game/DATA-CONTRACT.md). The fight READS PLAYER.equipped.weapon and PLAYER.loadout, and WRITES the boss-chest weapon.
     - an m4 weapon id (the armory's) is held by wpn.js before the fight starts (index.html sets SHELL_WPN);
     - THE GAP: the chest reveal shows one of its OWN seven weapons (chest2/, e.g. THE BILGE CUTLASS), the armory knows only the 27 m4 weapons and drops any other id.
       B.chestIds = 'm4' (default): the chest pays an m4 weapon of the SAME rarity, grade and power (first one of that rarity not owned yet), so the armory shows it and the
       collection grows; its name and drawing there differ from the reveal's. B.chestIds = 'c2': the entry keeps the reveal's own name under the id 'c2_<key>' (the armory
       then does not show it). The owner has to choose which side changes;
     - one entry per id: the same weapon again is +1 star (never above 5) and keeps the better power and grade. */
  var C2 = window.CHEST2, GR = ['F', 'E', 'D', 'C', 'B', 'A', 'S'], rep = { weapon: null, cards: {}, got: 0 };
  function ch(w) { try { P.changed(w); } catch (e) { } }
  B.chestIds = 'c2';   /* owner 294: THE WEAPON YOU PULL IS THE WEAPON YOU OWN, everywhere. The entry is 'c2_<key>' with the reveal's own name and drawing ('m4' was the first try: he saw another, poorer weapon in the armory and then in the fight) */
  function m4For(w) { var M = window.MODEL4, pool = M && M.POOL && M.POOL[w.rarity], own = {}; if (!pool || !pool.length) return null; (P.weapons || []).forEach(function (x) { if (x) own[x.id] = 1; });
    var free = pool.filter(function (id) { return !own[id]; }), id = free.length ? free[0] : pool[Math.floor(Math.random() * pool.length)]; return { id: id, name: (M.NAMES && M.NAMES[id]) || w.name }; }
  B.onWeapon = function (w, hit) { if (!P || !w) return; var m = B.chestIds === 'm4' ? m4For(w) : null, id = m ? m.id : 'c2_' + w.key, L = P.weapons = P.weapons || [], e = null, i; if (m) w = { key: w.key, name: m.name, power: w.power, rarity: w.rarity, grade: w.grade };
    for (i = 0; i < L.length; i++) if (L[i] && L[i].id === id) e = L[i];
    if (e) { e.stars = Math.min(5, (e.stars || 0) + 1); if (w.power > (e.power || 0)) { e.power = w.power; e.grade = w.grade; } }
    else L.push(e = { id: id, name: w.name, rarity: w.rarity, grade: w.grade, plus: 0, stars: 0, power: w.power, from: 'boss' });
    if (hit === 'equip') { P.equipped = P.equipped || {}; P.equipped.weapon = id; }
    rep.got++; rep.last = id; ch('weapons'); if (SH.save) SH.save(); };
  function holdOwned() { var id = P && P.equipped && P.equipped.weapon; if (!id) return; var m4 = !!(window.WPN && window.WPN.id === id); if (m4) rep.weapon = id;
    if ((!m4 && !/^c2_/.test(id)) || !C2 || !C2.hold) return; var e = (P.weapons || []).filter(function (x) { return x && x.id === id; })[0]; if (!e) return; var n = 0;
    (function go() { if (C2.state && C2.state().ready) { if (C2.hold({ id: id, key: m4 ? '' : id.slice(3), name: e.name, power: e.power, rarity: e.rarity, grade: Math.max(0, GR.indexOf(e.grade)) })) { rep.weapon = id; rep.power = e.power; if (SL && SL.seen) SL.seen(); } return; } if (n++ < 100) setTimeout(go, 100); })(); }
  /* the loadout: weapon -> card 1, fruit -> card 3, ultimate -> card 4. Card 2 (STYLE) has no slot on the skills page and the fight has no CREW card, so they stay. The fight can
     only play the skills it has a clip for (SLICE.cardKeys()); any other pick leaves that slot's card as it is, and state().cards says so with false. */
  /* brief 307-A: card 2 is now CREW (the front mate's move) and card 3 is FRUIT = PLAYER.fruit (the rolled fruit, slice.js + crewdeck.js); the skills page's loadout.fruit is no longer read here */
  function loadout() { var L = P && P.loadout; if (!L || !SL || !SL.setCard) return; [['weapon', 0], ['ultimate', 3]].forEach(function (a) { if (L[a[0]]) rep.cards[a[0]] = L[a[0]] + ':' + !!SL.setCard(a[1], L[a[0]]); }); }
  try { loadout(); holdOwned(); } catch (e) { rep.err = String(e && e.message || e); }
  B.state = (function (f) { return function () { var s = f(); s.weapon = rep.weapon; s.cards = rep.cards; s.got = rep.got; s.last = rep.last; s.power = rep.power; s.err = rep.err; return s; }; })(B.state);
  /* 6. brief 317-F2 (ECONOMY-B 2, IRON: every boss kill 1): the boss pays 1 IRON into PLAYER.items.iron, shown at the kill (pops.js ingot + "+1 IRON") and on the
     SEA CLEARED plate of the chest reveal (chest2.js reads B.lastIron). Saved at once. */
  var IRON_PER_BOSS = 1, bossAt = null;
  B.iron = { got: 0 };
  if (SL && SL.on) { SL.on('kill', function (d) { if (d && !d.id && d.finisher) bossAt = { x: d.x, y: d.y }; });
    SL.on('boss_dead', function () { try { P.items = P.items || {}; P.items.iron = (+P.items.iron || 0) + IRON_PER_BOSS; B.iron.got += IRON_PER_BOSS; B.lastIron = { n: IRON_PER_BOSS, t: performance.now() }; ch('items'); if (SH.save) SH.save();
      var at = bossAt || { x: 900, y: 400 }; setTimeout(function () { if (window.POPS && POPS.showIron) POPS.showIron(IRON_PER_BOSS, at.x, Math.min(470, at.y + 40)); }, 300); } catch (e) { rep.err = String(e && e.message || e); } }); }
  B.state = (function (f) { return function () { var s = f(); s.iron = P && P.items ? (+P.items.iron || 0) : 0; s.ironGot = B.iron.got; return s; }; })(B.state);
  B.ready = true;
})();
