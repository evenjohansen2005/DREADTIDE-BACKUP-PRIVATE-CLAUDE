/* THE FORGE: every cost and chance in one knob table (brief 293). Source: docs/atlas/ECONOMY-B.md section 3a (UPGRADE) and 3b (ENCHANT), DECISIONS 'THE ECONOMY CALLS' 2, 5, 6, 9, 10.
   ALL NUMBERS ARE KNOBS for the friends test. window.FORGE_DATA is read by forge.js and armory.js (power). Nothing else reads it. */
(function () {
  'use strict';
  var D = {};
  /* B 3a: the table is the price of a RARE weapon; every rarity multiplies it (COMMON .. CALAMITY). Economy call 10 anchors the forge on MYTHICAL (x8, the sim's RARITY_COST_MULT). */
  D.RARITY_MULT = [0.25, 0.5, 1, 2, 4, 8, 16];
  /* one row per target level (+1 .. +10), RARE prices. chance = the printed success chance before HEAT. sure = SURE HAMMER price in gems when you own no hammer item.
     heart = the breakthrough needs one boss HEART (items.heart_<bossId>, any boss); it is used only when the level is reached. */
  D.UP = [
    null,
    { doubloons: 600, iron: 4, chance: 1 },
    { doubloons: 2400, iron: 8, chance: 1 },
    { doubloons: 5400, iron: 12, chance: 1 },
    { doubloons: 9600, iron: 16, chance: 1 },
    { doubloons: 15000, iron: 20, chance: 1, heart: 1 },
    { doubloons: 21600, iron: 24, chance: 0.80, sure: 60 },
    { doubloons: 29400, iron: 28, chance: 0.65, sure: 100 },
    { doubloons: 38400, iron: 32, chance: 0.50, sure: 160 },
    { doubloons: 48600, iron: 36, chance: 0.40, sure: 240 },
    { doubloons: 60000, iron: 40, chance: 0.30, sure: 400, heart: 1 }];
  D.MAX = 10;
  D.HEAT = 0.10;            /* each fail adds +10% to the next try of the same level; a success resets it (B 3a) */
  D.PLUS_POWER = 0.06;      /* B 3a: damage per level +6% of base */
  /* POWER (B's formula): round(MODEL4.DMG[rarity] x MODEL4.GMUL[grade] x (1 + 0.06 x plus)). With plus 0 it is the old armory number. */
  D.power = function (rarity, gradeIndex, plus) { var M = window.MODEL4; return Math.round(M.DMG[rarity] * M.GMUL[gradeIndex] * (1 + D.PLUS_POWER * (plus || 0))); };
  D.cost = function (level, rarity) { var u = D.UP[level], m = D.RARITY_MULT[rarity] || 1; return u ? { doubloons: Math.round(u.doubloons * m), iron: Math.round(u.iron * m), chance: u.chance, sure: u.sure || 0, heart: u.heart || 0 } : null; };
  D.chance = function (level, heat) { var u = D.UP[level]; return u ? Math.min(1, u.chance + D.HEAT * (heat || 0)) : 0; };
  /* the try on which the chance reaches 100% (1 = this one) */
  D.sureBy = function (level, heat) { var u = D.UP[level]; if (!u || u.chance >= 1) return 1; var n = 1; while (Math.min(1, u.chance + D.HEAT * ((heat || 0) + n - 1)) < 1 - 1e-9) n++; return n; };
  /* notches on the anvil: the number of fails that make this level certain */
  D.notches = function (level) { var u = D.UP[level]; return u && u.chance < 1 ? Math.ceil((1 - u.chance) / D.HEAT - 1e-9) : 0; };

  /* B 3b: ENCHANT, chosen not rolled. Material = items.iron for now (the boss's own material later), plus one BLACK PEARL per rank (DECISIONS call 4). No rarity multiplier. */
  D.ENCH = [null,
    { iron: 40, black_pearl: 1, doubloons: 20000, word: 'GLOW' },
    { iron: 150, black_pearl: 1, doubloons: 80000, word: 'TRAIL' },
    { iron: 400, black_pearl: 1, doubloons: 250000, word: 'THE HAUNT' }];
  D.ENCH_SWAP = 'REPLACES';   /* a new boss replaces the old enchant and starts at rank I (B 3b: no refund) */
  /* the bosses an enchant can come from (names: ECONOMY-A 3b; the bosses the game has). col = [main, light, dark]. head = the ghost THE HAUNT sends out. */
  D.BOSSES = [
    { id: 'warden', name: 'HARBOUR WARDEN', ench: 'SHACKLE', col: ['#8CA8E0', '#E8F0FF', '#3A4A86'], head: 'helm' },
    { id: 'maw', name: 'LANTERN MAW', ench: 'GHOST-FIRE', col: ['#5CE06A', '#D6FFE2', '#1E8A4A'], head: 'jaw' },
    { id: 'narwhal', name: 'NARWHAL', ench: 'FROST LANCE', col: ['#7CD0FF', '#FFFFFF', '#2A70C0'], head: 'horn' }];
  /* TEST SEED (brief 293): ONLY with ?dev=1 (SHELL.dev) or ?forgeseed=1, once (items.forge293). A NEW GAME never gets it.
     Raised from the brief's 400 iron / 2 black pearls: B's MYTHICAL prices (x8) need ~1,700 iron and 3 black pearls for +7 and an enchant to III. */
  D.SEED = { hammer: 3, black_pearl: 3, heart_warden: 1, iron: 2000, doubloons: 2000000 };
  window.FORGE_DATA = D;
})();
