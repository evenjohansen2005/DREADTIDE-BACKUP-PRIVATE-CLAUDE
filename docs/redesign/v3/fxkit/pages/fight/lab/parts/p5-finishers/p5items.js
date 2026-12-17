/* P5 FINISHERS: the 16 single-enemy finishers. Each takes ONE judged TOP or KEEP swarm skill (kill clip unchanged) and gives it a different
   FINISH MARK, TRIGGER and PAYOUT (see p5kit.js). Numbers: regular 220 HP, elite 900 HP + 200 guard, FINISH at 25 %, captain 1,000 HP. */
(function () {
  'use strict';
  var E = DJ, K5 = window.P5K, GY = E.GY, COL = E.COL, eo = E.eo, clamp = E.clamp, R = E.R;
  function cards(i, ic) { var c = [['sword', K5.RAR.rare, 0.62], ['flame', K5.RAR.epic, 0.35], ['wave', K5.RAR.rare, 0.8], ['star', K5.RAR.legendary, 0.2]]; c[i] = [ic, c[i][1], 0]; return c; }
  var I = K5.item;

  I({ id: 'keel', name: 'KEEL BREAKER', src: 's1/keelF', from: 'S1 #6 TOP 3/3', rarity: 'legendary', slot: 0, icon: 'sword', cards: cards(0, 'sword'),
    mark: 'gold', trig: 'auto', pay: 'coins', pay0: 120, lead: { hits: [52, 46, 58, 44] },
    idea: 'THE STANDARD: bar turns gold and cracks, FINISH over his head; the full card fires itself; coins x2 burst to the counter.',
    cost: 'low: one bar colour swap, one word, coin pool already exists' });

  I({ id: 'lantern', name: 'LANTERN SNUFF', src: 's1/lanternF', from: 'S1 #2 TOP 3/3', rarity: 'legendary', slot: 0, icon: 'sword', cards: cards(0, 'sword'),
    mark: 'line', trig: 'basic', trigLen: 120, pay: 'refund', pay0: 60, lead: { hits: [54, 49, 47, 51] }, fill0: 0.9,
    idea: 'EXECUTION LINE: a red notch on the bar at 25 %; the basic hit that passes it SNAPS the notch and the cut happens at once, no card spent; the orb refills the card.',
    cost: 'low: one notch sprite, one orb; the trigger is a rule (hp < 25 % on a basic hit)' });

  I({ id: 'moonwell', name: 'MOONWELL', src: 's1/moonwellF', from: 'S1 #16 TOP 3/3', rarity: 'mythical', slot: 3, icon: 'moon', cards: cards(3, 'moon'),
    mark: 'spot', trig: 'auto', pay: 'drop', pay0: 90, lead: { hits: [55, 50, 61, 40] }, fill0: 0.7,
    idea: 'SPOTLIGHT: the deck dims to a pool of light on the low enemy; the mythical card fires; a gem in the card\'s rarity colour bounces out and flies to the bag.',
    cost: 'medium: one dark overlay with a hole (pre-made sprite), gem sprite' });

  I({ id: 'smokefan', name: 'SMOKE FAN', src: 's2/smokefan_f', from: 'S2 #9 TOP 3/3', rarity: 'epic', slot: 1, icon: 'fist', cards: cards(1, 'fist'),
    mark: 'skull', trig: 'tap', trigLen: 640, pay: 'heal', heal: 60, pay0: 80, lead: { hits: [48, 57, 52, 45] }, fill0: 0.75,
    idea: 'SKULL SIGN + TAP: a skull hangs over him and swings; the ready card shows a hand and TAP (manual mode; AUTO presses it); green threads heal the captain +60.',
    cost: 'low: skull sprite, hand sprite, 5 thread dots' });

  I({ id: 'skyfire', name: 'SKYFIRE SALUTE', src: 's2/skyfire_f', from: 'S2 #17 TOP 3/3', rarity: 'legendary', slot: 3, icon: 'star', cards: cards(3, 'star'),
    mark: 'bounty', trig: 'auto', pay: 'bounty', bounty: 150, pay0: 150, lead: { hits: [58, 52, 46, 50] }, fill0: 0.8,
    idea: 'BOUNTY POSTER: when he is low a WANTED poster with the exact pay (+150) hangs over him; the finisher pays exactly that, the poster flies to the counter.',
    cost: 'low: poster sprite + number; the pay is shown BEFORE the kill (anticipation)' });

  I({ id: 'kegkick', name: 'KEG KICK', src: 's2/kegkick_f', from: 'S2 #1 TOP 2/3', rarity: 'rare', slot: 1, icon: 'fist', cards: cards(1, 'fist'),
    mark: 'kneel', trig: 'combo', trigLen: 160, pay: 'combo', pay0: 90, lead: { hits: [55, 60, 57], foeAtk: true, atkAt: 1 }, fill0: 0.5,
    foeLow: function (a) { return { anim: 'stagger', tick: Math.min(3, Math.floor(a / 90)), keep: 1 }; },
    leadExtra: function (c, f, it) { c.fx.push({ type: 'dizzy', g0: it.markG + 150, x: f.x - 6, y: GY - 50, life: it.inEnd - it.markG }); },
    idea: 'COMBO STRING: no word; his BODY says it (he drops into a stagger with stars); the third basic of the string IS the finisher: 1 HIT, 2 HITS, 3 HITS, x4 KICK, combo x1.5 pay.',
    cost: 'low: stagger frames exist; a counter; the rule "3rd hit on a low enemy becomes the finisher"' });

  I({ id: 'hourglass', name: 'HOURGLASS', src: 's3/hourglassS', from: 'S3 #9 TOP 3/3', rarity: 'epic', slot: 2, icon: 'wave', tier: 'elite', foeName: 'ELITE', cards: cards(2, 'wave'),
    mark: 'ring', window: 2000, trig: 'window', pay: 'time', pay0: 200, lead: { hits: [52, 58, 122, 48], crit: 2, hp0: 380, guard0: 60, max: 900 }, fill0: 0.7,
    idea: 'ELITE WINDOW: guard layer breaks (GUARD BREAK), then at 25 % a ring of 12 pips empties over 2 s; fire inside it = IN TIME x2 pay (two coin streams).',
    cost: 'medium: guard layer on the bar, 12 pip sprites, a 2 s timer' });

  I({ id: 'lighthouse', name: 'LIGHTHOUSE', src: 's3/lighthouseF', from: 'S3 #14 TOP 2/3', rarity: 'legendary', slot: 3, icon: 'bolt', cards: cards(3, 'bolt'),
    mark: 'reticle', trig: 'lock', pay: 'xp', pay0: 100, lead: { hits: [50, 51, 60, 49] }, fill0: 0.8,
    idea: 'LOCK-ON: four gold corners close in on the low enemy and say LOCK; the beam fires along the lock; XP stars fly into a level bar under the plate: LEVEL UP.',
    cost: 'low: 4 corner sprites; XP bar is one more bar' });

  I({ id: 'quake', name: 'ROLLING DECK', src: 's3/quakeF', from: 'S3 #16 TOP 2/3', rarity: 'epic', slot: 1, icon: 'fist', cards: cards(1, 'fist'),
    mark: 'crack', trig: 'auto', pay: 'planks', pay0: 140, lead: { hits: [56, 44, 53, 49] },
    idea: 'MARKED GROUND: the deck under his feet cracks and glows (the place, not the head); after the kill coins spring out of the planks, bounce, and are sucked up together.',
    cost: 'medium: crack sprite; 14 bouncing coins (tween arcs)' });

  I({ id: 'shade', name: 'LANTERN SHADE', src: 's4/shadeF', from: 'S4 #14 TOP 3/3', rarity: 'legendary', slot: 2, icon: 'moon', cards: cards(2, 'moon'),
    mark: 'soul', trig: 'auto', pay: 'soul', pay0: 80, lead: { hits: [51, 55, 48, 52] },
    leadExtra: function (c, f, it) { c.more.push(function (g) { if (it.markG === undefined || g < it.markG + 100) return null; var a = g - it.markG - 100, p = f.posAt(g); return { h: f.h, anim: 'idle', tick: 0, x: p.x + R(Math.sin(a / 90) * 2), y: GY - R(18 * eo(clamp(a / 300, 0, 1))), flip: true, mode: 'edge:' + ((Math.floor(a / 140) & 1) ? '#5FD4FF' : '#C8F4FF') }; }); },
    idea: 'SOUL PEEK: his soul is half out of his body (a pale flickering copy lifted above him); after the kill the soul flies into the ULTIMATE card: ULT +40 %.',
    cost: 'medium: one pre-made pale copy of the enemy frame (no runtime tint)' });

  I({ id: 'spring', name: 'BACKSPRING', src: 's4/springS', from: 'S4 #21 TOP 3/3', rarity: 'epic', slot: 1, icon: 'star', cards: cards(1, 'star'),
    mark: 'meter', trig: 'meter', pay: 'perfect', pay0: 110, lead: { hits: [44, 42, 40, 41, 38] }, fill0: 0.4,
    idea: 'FINISH METER: a 5-pip meter by the captain\'s bar fills one pip per basic hit; full + enemy low = the finisher is free (no card): PERFECT pay.',
    cost: 'low: 5 pips; rule "meter full and target < 25 %"' });

  I({ id: 'kraken', name: 'KRAKEN GRIP', src: 's5/krakenF', from: 'S5 #2 TOP 3/3', rarity: 'legendary', slot: 3, icon: 'claw', cards: cards(3, 'claw'),
    mark: 'chains', trig: 'auto', pay: 'perhit', pay0: 160, lead: { hits: [53, 47, 55, 50] },
    idea: 'CHAINED: chains snap around his bar with a padlock (he cannot run or heal); the multi-hit grip drops coins on every hit, one number counts it all.',
    cost: 'low: 9 link sprites + lock' });

  I({ id: 'chimera', name: 'CHIMERA SHIFT', src: 's5/chimeraF', from: 'S5 #22 TOP 3/3', rarity: 'mythical', slot: 3, icon: 'claw', tier: 'elite', foeName: 'ELITE', cards: cards(3, 'claw'),
    mark: 'elite', trig: 'ult', pay: 'chest', pay0: 260, lead: { hits: [60, 52, 130, 57], crit: 2, hp0: 360, guard0: 40, max: 900 }, fill0: 0.85, trigLen: 700,
    idea: 'ELITE ULTIMATE: the elite\'s guard breaks, the screen darkens red as the ultimate card fires; a chest drops, bursts, ELITE DOWN.',
    cost: 'medium: chest 2 frames, dark overlay' });

  I({ id: 'angler', name: 'ANGLER LURE', src: 's5/anglerF', from: 'S5 #18 KEEP', rarity: 'epic', slot: 2, icon: 'wave', cards: cards(2, 'wave'),
    mark: 'flee', trig: 'lure', pay: 'thief', pay0: 180, lead: { hits: [52, 58, 54, 48], fx: 150 },
    foeLow: function (a) { var it = K5.byId.angler; return { anim: 'walkin', tick: Math.floor(a / 60) & 3, dx: R((it.srcX - 150) * eo(clamp(a / 700, 0, 1))) }; },
    idea: 'HE RUNS: at 25 % he grabs a coin sack and backs off toward the rail (RUNNING!); the lure reels him back; stolen coins x2.',
    cost: 'medium: needs a retreat move per enemy kind; urgency without a fail (he never escapes in AUTO)' });

  I({ id: 'glass', name: 'FOURTH WALL', src: 's6/glassS', from: 'S6 #5 TOP 3/3', rarity: 'mythical', slot: 3, icon: 'star', cards: cards(3, 'star'),
    mark: 'glass', trig: 'auto', pay: 'shards', pay0: 130, lead: { hits: [49, 56, 51, 47] },
    idea: 'THE HUD CRACKS: his bar turns to glass and fractures (the skill that breaks the screen breaks the UI first); the shards turn into coins.',
    cost: 'medium: glass bar + 5 crack lines + 12 shard sprites' });

  I({ id: 'orbit', name: 'ORBIT', src: 's6/orbitS', from: 'S6 #13 TOP 2/3', rarity: 'legendary', slot: 3, icon: 'moon', cards: cards(3, 'moon'),
    mark: 'overkill', trig: 'auto', pay: 'overkill', pay0: 99, lead: { hits: [57, 48, 53, 46] },
    idea: 'OVERKILL PAYS: no mark, just a red LOW; the 9,999 hit past zero counts up as OVERKILL and converts into coins (1 per 100).',
    cost: 'low: one counting number; rule overkill / 100 = coins' });
})();
