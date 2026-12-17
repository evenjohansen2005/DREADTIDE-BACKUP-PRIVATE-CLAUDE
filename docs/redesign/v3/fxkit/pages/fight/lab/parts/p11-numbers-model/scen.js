/* P11 NUMBERS MODEL: the 18 saved scenarios (the lane's "items") and the three tuned sets CALM / TENSE / BRUTAL.
   Each scenario = a patch on NM.BASE + what question it answers + where the live preview starts (show = wave) + its telling moment (best).
   Works in the browser (window.P11S) and in node (require). Needs sim.js. */
(function (root) {
  'use strict';
  var NM = root.NM || (typeof require !== 'undefined' ? require('./sim.js') : null);
  /* cards tuned so a card HURTS a regular (260 HP) instead of deleting it (owner entry 93: "they're all just dead after one skill");
     the ULT only fires as a FINISHER (the slice's rule) and AUTO holds it for one (finish.mode 1) */
  var CARDS = [ { name: 'WEAPON', cd: 6, min: 150, max: 250, splash: 0.35, start: 0.6 },
                { name: 'STYLE', cd: 10, min: 180, max: 260, splash: 0.7, start: 0.3 },
                { name: 'FRUIT', cd: 14, min: 300, max: 450, splash: 0.3, start: 0.1 },
                { name: 'ULT', cd: 24, min: 900, max: 1100, splash: 1, start: 0.4, finishOnly: 1 } ];
  /* THE THREE TUNED SETS (all numbers knobs). Hero growth for minute ten / hour ten is stated as power and HP multipliers that keep pace
     with the enemy curve (hp x1.08, dmg x1.05 per wave): power = 1.08^(w-1) x m, HP = 1.05^(w-1) x m. */
  var CALM = { hero: { cards: CARDS }, foe: { regular: { hp: 260 }, elite: { dmg: 45 }, boss: { dmg: 12, int: 2.0, big: 160, bigEvery: 14 } },
    wave: { waves: 5, healBetween: 0.3, hpScale: 1.08, dmgScale: 1.05 }, finish: { mode: 1 } };
  var TENSE = { hero: { cards: CARDS, power: 9.1, hpX: 4.45 }, foe: { regular: { hp: 260, dmg: 28 }, elite: { dmg: 55 }, boss: { dmg: 18, int: 1.8, big: 230, bigEvery: 12 } },
    wave: { start: 21, waves: 10, healBetween: 0.2, hpScale: 1.08, dmgScale: 1.05, growth: 0.3 }, finish: { mode: 1 } };
  var BRUTAL = { hero: { cards: CARDS, power: 234, hpX: 43.2 }, foe: { regular: { hp: 260, dmg: 30, int: 1.4 }, elite: { dmg: 65 }, boss: { dmg: 22, int: 1.6, big: 280, bigEvery: 10, enrageAt: 45 } },
    wave: { start: 61, waves: 10, healBetween: 0.1, hpScale: 1.08, dmgScale: 1.05, growth: 0.05, front: 4 }, finish: { mode: 1 } };
  function on(base, patch) { return NM.merge(NM.merge(NM.BASE, base), patch || {}); }
  var BOSSONLY = { wave: { waves: 1, start: 5, bossEvery: 5 } };

  var L = [
    { id: 'base', name: 'BRAINSTORM 31 AS WRITTEN', cfg: NM.merge(NM.BASE, { wave: { waves: 5 } }), show: 5, best: { e: 'windup', v: 'big', add: 1.3 },
      idea: 'the starting numbers exactly as written, waves 1-5', ask: 'is the boss at wave 5 fair to an unupgraded captain?' },
    { id: 'calm', name: 'CALM . minute one', cfg: on(CALM), show: 5, best: { e: 'finish', add: 0.12 },
      idea: 'tuned set 1: waves end ~89%, boss leaves ~30%, 0 deaths', ask: 'first minute: danger you SEE, death you never meet' },
    { id: 'tense', name: 'TENSE . minute ten', cfg: on(TENSE), show: 25, best: { e: 'windup', v: 'big', add: 1.2 },
      idea: 'tuned set 2: waves 21-30, ~8 deaths in 100, all at the boss', ask: 'minute ten: the boss is a real check' },
    { id: 'brutal', name: 'BRUTAL . hour ten', cfg: on(BRUTAL), show: 70, best: { e: 'hurt', big: true, add: 0.1 },
      idea: 'tuned set 3: waves 61-70 at the frontier, ~20 deaths in 100', ask: 'hour ten: the wall that sends him to UPGRADES' },
    { id: 'slice', name: "THE SLICE'S KNOBS", cfg: NM.merge(NM.BASE, { hero: { autoDelay: 1.2, cards: [ { name: 'WEAPON', cd: 4, min: 180, max: 260, splash: 0.6, start: 0.4 }, { name: 'STYLE', cd: 7, min: 220, max: 320, splash: 1, start: 0.4 }, { name: 'FRUIT', cd: 10, min: 300, max: 420, splash: 1, start: 0.4 }, { name: 'ULT', cd: 25, min: 1000, max: 1200, splash: 1, start: 0.4, finishOnly: 1 } ] },
        def: { secondWind: 1, swHp: 0.5 }, foe: { regular: { int: 1.3, wu: 0.5 }, boss: { hp: 4200, segs: 3, big: 350, bigWu: 1.5 } }, wave: { waves: 5, healBetween: 0.15 }, finish: { mode: 1 } }), show: 5, best: { e: 'second', add: 0.15 },
      idea: 'the numbers in fight/lab/slice/SPEC.md (boss 4,200 in 3, blow 350)', ask: 'does the owner\'s next slice play fair?' },
    { id: 'glass', name: 'GLASS CANNON', cfg: on(CALM, { hero: { crit: 0.45, critX: 2.5, hpX: 0.6 } }), show: 5, best: { e: 'crit', add: 0.1 },
      idea: 'crit 45% x2.5, 600 HP', ask: 'does a fast kill pay for a thin bar?' },
    { id: 'turtle', name: 'TURTLE WALL', cfg: on(CALM, { hero: { power: 0.65 }, def: { block: 0.5, armour: 8, armourPct: 0.3 } }), show: 5, best: { e: 'hurt', how: 'BLOCK', add: 0.1 },
      idea: 'block 50% (cap), armour 8 + 30%, 65% damage', ask: 'is a defence build boring to watch?' },
    { id: 'dodge', name: 'DODGE AT CAP', cfg: on(TENSE, { def: { dodge: 0.4 }, hero: { hpX: 3.4 } }), show: 25, best: { e: 'proc', v: 'DODGE', add: 0.12 },
      idea: 'dodge 40% (cap) with less HP', ask: 'how swingy is luck-based defence?' },
    { id: 'leech', name: 'LIFESTEAL HORDE', cfg: on(CALM, { def: { lifesteal: 0.15 }, wave: { fodder: 8, growth: 1, front: 5 } }), show: 3, best: { e: 'proc', v: 'LIFESTEAL', add: 0.1 },
      idea: 'lifesteal 15% (cap) against 8-12 fodder', ask: 'does healing on hit make crowds harmless?' },
    { id: 'thorns', name: 'THORNS VS SWARM', cfg: on(CALM, { def: { thorns: 0.6 }, hero: { power: 0.5 }, wave: { fodder: 10, growth: 1, front: 6, maxFoes: 14 } }), show: 2, best: { e: 'proc', v: 'THORNS', add: 0.1 },
      idea: 'thorns 60%, half damage, 10+ fodder, 6 at once', ask: 'can enemies kill themselves on him?' },
    { id: 'elite', name: 'THE ELITE WALL', cfg: on(CALM, { foe: { elite: { guard: 0.4, hp: 1100 } }, wave: { eliteEvery: 1, eliteFrom: 1, fodder: 1, regular: 1, waves: 4, bossEvery: 0 } }), show: 2, best: { e: 'break', add: 0.15 },
      idea: 'an elite every wave, guard 40%: BREAK then FINISH', ask: 'do elites give two payoffs (break + finish)?' },
    { id: 'needcard', name: 'FINISH NEEDS A CARD', cfg: on(CALM, NM.merge(BOSSONLY, { finish: { mode: 0 }, hero: { cards: CARDS.map(function (c) { var o = NM.copy(c); o.finishOnly = 0; return o; }) } })), show: 5, best: { e: 'missed', add: 0.05 },
      idea: 'AUTO fires every card at once: the FINISH window finds none', ask: 'how many windows are wasted?' },
    { id: 'holdult', name: 'AUTO HOLDS THE ULT', cfg: on(CALM, BOSSONLY), show: 5, best: { e: 'finish', add: 0.12 },
      idea: 'the ULT only fires as a finisher (slice rule)', ask: 'every boss segment ends in a finisher?' },
    { id: 'enrage', name: 'ENRAGE CLOCK', cfg: on(CALM, NM.merge(BOSSONLY, { hero: { power: 0.6 }, foe: { boss: { enrageAt: 30, enrageX: 2 } } })), show: 5, best: { e: 'proc', v: 'ENRAGE', add: 0.3 },
      idea: 'a weak captain vs a boss that doubles at 30 s', ask: 'does a clock turn slow into lost?' },
    { id: 'crew', name: 'CREW FALLS FIRST', cfg: on(TENSE, { crew: { n: 3, hp: 900, aggro: 0.5 }, hero: { hpX: 3.6 } }), show: 25, best: { e: 'crewhurt', add: 0.12 },
      idea: 'owner entry 97: three mates take half the blows and fall first', ask: 'does the captain outlast his crew in a boss fight?' },
    { id: 'together', name: 'DIE TOGETHER', cfg: on(CALM, { hero: { cleave: 4, bmin: 18, bmax: 26, cards: CARDS.map(function (c) { var o = NM.copy(c); o.splash = 1; o.min *= 0.6; o.max *= 0.6; return o; }) }, foe: { regular: { hp: 420 } }, wave: { fodder: 0, growth: 0, regular: 4, front: 4, bossEvery: 0, eliteEvery: 0, waves: 4 } }), show: 1, best: { e: 'kill', add: 0.05 },
      idea: 'owner entry 97: 4 enemies whose bars fall together (cleave 4, all cards hit all)', ask: 'seconds between first and last kill of a wave?' },
    { id: 'wall', name: 'THE WALL (no upgrades)', cfg: NM.merge(on(CALM), { wave: { waves: 30, hpScale: 1.10, dmgScale: 1.06 } }), show: 9, best: { e: 'down', add: 0.3 },
      idea: 'an unupgraded captain walks on, enemies grow 10% a wave', ask: 'on which wave does he stop? (the door to UPGRADES)' },
    { id: 'saved', name: 'SECOND WIND + CREW SAVE', cfg: on(TENSE, { def: { secondWind: 1, swHp: 0.3, crewSave: 0.2 } }), show: 25, best: { e: 'proc', v: 'SAVED', add: 0.12 },
      idea: 'TENSE with the two near-death saves', ask: 'how many deaths do the saves erase?' }
  ];
  var SETS = { CALM: CALM, TENSE: TENSE, BRUTAL: BRUTAL, CARDS: CARDS };
  var out = { list: L, SETS: SETS, byId: function (id) { return L.filter(function (s) { return s.id === id; })[0]; } };
  if (typeof module !== 'undefined' && module.exports) module.exports = out; else root.P11S = out;
})(typeof window !== 'undefined' ? window : this);
