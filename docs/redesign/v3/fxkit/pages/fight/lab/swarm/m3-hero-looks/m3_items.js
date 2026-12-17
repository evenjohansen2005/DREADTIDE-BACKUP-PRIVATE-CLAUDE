/* M3 HERO LOOKS: the outfit recipes. Each is ONE line of gear added to the builder's item table AT RUN TIME (no builder file is touched),
   plus the hero handle that wears it. The living parts (sail, lantern, ghosts, gears...) are painted by m3kit / m3_outfits on top, at the hero's real anchors.
   RULE OF THIS LANE: every look keeps HIS two marks visible (the copper crest of hair, the teal scarf) so a stranger finds him in a still; no hat hides the crest. */
(function () {
  'use strict';
  var ADDED = false, HERO = {};
  var COATS = {
    m3sail:    { slot: 'coat', name: 'Sailcloth Rig', r: 'rare', k: 'coat', c: '#D8C8A0', in: '#A8946C', tails: 10, collar: 1, cuff: 'rope', belt: 'rope', legs: { c: 'indigo', len: 1 } },
    m3lamp:    { slot: 'coat', name: "Lamplighter's Oilskin", r: 'epic', k: 'coat', c: '#2E4A3A', in: 'mustard', tails: 12, collar: 2, cuff: 'mustard', belt: 'leather', legs: { c: 'charcoal', len: 1 } },
    m3bounty:  { slot: 'coat', name: 'Bounty Coat', r: 'legendary', k: 'coat', c: '#5A1A22', in: '#E8D8A8', tails: 12, collar: 2, cuff: '#E8D8A8', belt: 'leather', buttons: 2, trim: 'brass', legs: { c: 'charcoal', len: 1 } },
    m3chart:   { slot: 'coat', name: "Chartmaker's Jacket", r: 'rare', k: 'jacket', c: '#1E2E5A', buttons: 2, trim: 'brass', collar: 1, cuff: '#E8D8A8', legs: { c: 'sand', len: 1 } },
    m3clock:   { slot: 'coat', name: 'Clockwork Harness', r: 'epic', k: 'vest', c: '#6B4630', belt: 'brass', legs: { c: 'brown', len: 1 } },
    m3ghost:   { slot: 'coat', name: 'Shroud of the Lost Crew', r: 'legendary', k: 'coat', c: '#3A4656', in: '#8C9AA8', tails: 12, collar: 2, cuff: '#8C9AA8', belt: 'charcoal', legs: { c: 'black', len: 1 } },
    m3shark:   { slot: 'coat', name: 'Fin-Back Divesuit', r: 'epic', k: 'shirt', c: '#2E4A6A', sl: 2, belt: 'iron', legs: { c: '#2E4A6A', len: 1 } },
    m3prism:   { slot: 'coat', name: 'Admiral of Prisms', r: 'mythical', k: 'coat', c: '#F0ECE0', in: '#1E2660', tails: 13, collar: 2, cuff: 'brass', ep: 1, belt: 'navy', buttons: 2, trim: 'brass', legs: { c: 'navy', len: 1 } },
    m3coral:   { slot: 'coat', name: 'Reefgrown Plate', r: 'epic', k: 'plate', c: '#4A6A7A', trim: 'charcoal', pads: 2, padc: '#4A6A7A', sl: 2, legs: { c: 'charcoal', len: 1 } },
    m3storm:   { slot: 'coat', name: "Squall Captain's Coat", r: 'mythical', k: 'coat', c: '#26304E', in: '#5FD4FF', tails: 12, collar: 2, cuff: '#5FD4FF', belt: 'charcoal', legs: { c: 'black', len: 1 } },
    m3mirror:  { slot: 'coat', name: 'Mirrorscale Mail', r: 'legendary', k: 'plate', c: 'steel', trim: 'brass', pads: 2, padc: 'steel', sl: 1, legs: { c: 'indigo', len: 1 } },
    m3bottle:  { slot: 'coat', name: 'Bottle-Garden Pack', r: 'rare', k: 'vest', c: '#2A6A6A', belt: 'rope', legs: { c: 'indigo', len: 1 } },
    m3smith:   { slot: 'coat', name: "Forge-Apron", r: 'rare', k: 'shirt', c: '#C9B48A', sl: 1, apron: 'leather', belt: 'leather', legs: { c: 'brown', len: 1 } }
  };
  // the forge apron's blade climbs through four heats: the weapon is SWAPPED (one pre-made sprite per heat), never tinted per pixel
  var HEAT = [['iron', '#5c6676'], ['m3hot1', '#b8322a'], ['m3hot2', '#ff8a2c'], ['m3hot3', '#fff0a8']];
  function add() { if (ADDED) return; ADDED = true; var I = window.RIG.ITEMS, M = window.MAKER;
    M.mat('m3hot1', '#b8322a', { glow: 1 }); M.mat('m3hot2', '#ff8a2c', { glow: 1 }); M.mat('m3hot3', '#fff0a8', { glow: 1 });
    for (var k in COATS) { COATS[k].id = k; I[k] = COATS[k]; }
    HEAT.forEach(function (h, i) { var id = 'm3heat' + i; I[id] = { id: id, slot: 'weapon', sh: 'cutlass', name: 'Forge Cutlass ' + i, r: 'rare', k: 'blade', len: 25, w: 5, curve: 5, belly: 1, guard: 'cup', g: 'brass', m: h[0], glow: i > 0 ? 1 : 0 }; });
  }
  /* the hero wearing outfit `coat` (and optional extra gear: { weapon, boots, trinket, hat }) */
  function hero(coat, extra) { add(); var key = coat + JSON.stringify(extra || {}); if (HERO[key]) return HERO[key];
    var g = { hat: null, coat: coat || 'salvager', boots: 'deckboots', trinket: null, weapon: 'brasscut', aura: null }, k; if (extra) for (k in extra) g[k] = extra[k];
    var h = window.PEOPLE.avatar(window.PLAYER.look, g); h.id = 'm3_' + key.replace(/[^a-z0-9]/gi, ''); HERO[key] = h; return h; }
  window.M3I = { COATS: COATS, add: add, hero: hero, HEAT: HEAT };
})();
