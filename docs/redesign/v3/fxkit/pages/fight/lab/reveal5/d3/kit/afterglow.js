/* REVEALKIT AFTERGLOW (d3): the world stays changed after a big result ("the win changes the room, and that is the trophy").
   After the end screen hands back to the deck: coin piles stay on the planks (LEGENDARY+), golden lanterns hang from the rigging (LEGENDARY),
   red embers drift and the moon stays rose (MYTHICAL), the sea stays TEAL and calm with a teal ring round the moon (CALAMITY).
   It fades in 3 hard steps over o.life ms (minutes in the game; 24 s on the lab page so it can be seen), never over the deck's readability.
   Also remembers which tiers the player has SEEN (for the "NEW!" sticker and the first-time rules), in localStorage.
   RK.AFTERGLOW.draw(g, tier, age, o)   on the 640x360 world, after the deck layer; o = { life, floor }
   RK.AFTERGLOW.zone(tier)              the zone the deck keeps afterwards ('teal' after CALAMITY, 'gold' briefly after LEGENDARY)
   RK.AFTERGLOW.seen(tier) / mark(tier) / reset() */
(function () {
  'use strict';
  var RK = window.RK, U = RK.U, P = RK.P, R = Math.round, KEY = 'rk_d3_seen';
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; } }
  function seen(t) { return load().indexOf(t) >= 0; }
  function mark(t) { var s = load(); if (s.indexOf(t) < 0) { s.push(t); try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { } } }
  function reset() { try { localStorage.removeItem(KEY); } catch (e) { } }
  function zone(tier) { return tier >= 6 ? 'teal' : tier === 4 ? 'gold' : 'dusk'; }
  function draw(g, tier, age, o) {
    o = o || {}; var life = o.life || 24000, floor = o.floor || 300; if (tier < 4 || age > life) return;
    var a = 1 - U.step(age / life, 4);
    g.save(); g.globalAlpha = a;
    /* coin piles on the deck */
    var piles = tier >= 6 ? 5 : tier >= 5 ? 4 : 3;
    for (var i = 0; i < piles; i++) { var x = [196, 450, 252, 520, 150][i], s = [3, 4, 2, 3, 2][i];
      for (var r = 0; r < s; r++) for (var c = 0; c <= s - r; c++) RK.FX.coin(g, x + (c - (s - r) / 2) * 7 + (r % 2) * 3, floor - 2 - r * 5, (c + r) % 2 ? 0 : 1, 1); }
    if (tier === 4) {   /* golden lanterns in the rigging, swaying */
      [[150, 92], [262, 70], [540, 96]].forEach(function (q, j) { var sw = R(Math.sin(age / 700 + j) * 2); P.line(g, q[0], q[1] - 14, q[0] + sw, q[1] - 2, 1, '#3A2414'); P.rect(g, q[0] - 4 + sw, q[1] - 2, 8, 10, '#3A1C02'); P.rect(g, q[0] - 3 + sw, q[1] - 1, 6, 8, (Math.floor(age / 300) + j) % 5 ? '#FFD23C' : '#FFF6C8'); P.disc(g, q[0] + sw, q[1] + 3, 14, 'rgba(255,210,60,0.12)', 2); });
    }
    if (tier === 5) {   /* embers drifting up, the moon stays rose */
      P.disc(g, 560, 46, 16, 'rgba(255,46,99,0.35)', 2); for (var e = 0; e < 16; e++) { var ph = ((age * 0.04 + e * 37) % 200); P.rect(g, 40 + e * 37 % 600, floor - ph, 1, 1, e % 2 ? '#FF6A8A' : '#FFD23C'); }
    }
    if (tier >= 6) {   /* teal moon ring and calm teal glints on the sea */
      P.ring(g, 560, 46, 22, 1, 1, '#19D3C5', 1); for (var s2 = 0; s2 < 20; s2++) { var gx = (s2 * 53 + age * 0.01) % 640; if ((Math.floor(age / 400) + s2) % 3) P.rect(g, R(gx), 160 + (s2 * 7) % 34, 4, 1, s2 % 2 ? '#19D3C5' : '#E8FFF9'); }
    }
    g.restore();
  }
  RK.AFTERGLOW = { draw: draw, zone: zone, seen: seen, mark: mark, reset: reset };
})();
