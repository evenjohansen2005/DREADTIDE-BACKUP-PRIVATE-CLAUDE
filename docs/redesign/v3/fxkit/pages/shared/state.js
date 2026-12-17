/* ONE DEMO PLAYER for every new pixel page (docs/pages/ORDER.md fact 5). Placeholder numbers (owner entry 39: economy is not being added yet).
   Pages read and write window.PLAYER and call PLAYER.changed() after a change; PLAYER.on(fn) listens. Add fields you need HERE, with a comment naming your page. */
(function () {
  var L = [];
  /* THE GAME or a lab page? (brief 281 P3) In the game (?game=1, sticky for the tab like the shell's flag, or window.SHELL_GAME) a player with no save is a REAL NEW
     GAME: 0 doubloons, 50 gems, level 1, the starter cutlass. Outside the game every page and every page robot still gets the old rich demo player. */
  var GAME = window.SHELL_GAME === true;
  try { var m = /[?&]game=([01])(&|$)/.exec(location.search); GAME = GAME || (m ? m[1] === '1' : sessionStorage.getItem('shell_game') === '1'); } catch (e) { }
  window.PLAYER = {
    name: 'K0RSAIR', level: GAME ? 1 : 12, doubloons: GAME ? 0 : 2.5e6, gems: GAME ? 50 : 40, pearls: GAME ? 0 : 60, rebirths: 0, bossesBeaten: GAME ? 0 : 3,
    gear: { hat: null, top: 'vest_red', weapon: 'cutlass', off: null, trinket: null },      /* what is worn: the avatar (shared/people.js) draws from this */
    look: { skin: 1, hair: 'spiky', hairCol: 'black' },
    on: function (fn) { L.push(fn); }, changed: function (what) { L.forEach(function (f) { try { f(what); } catch (e) { } }); }
  };
  /* THE COIN IS THE DOUBLOON (DECISIONS 2026-12-17 "THE ECONOMY CALLS" 1). PLAYER.doubloons is the field; PLAYER.beli is the same number under its old name, so pages
     written before the rename keep working (read, +=, -=). It is not saved twice. */
  Object.defineProperty(window.PLAYER, 'beli', { enumerable: false, configurable: true, get: function () { return this.doubloons; }, set: function (v) { this.doubloons = v; } });
  window.PLAYER.isNewGame = GAME;   /* true = this player started from nothing (the pages must not seed their mock riches over it) */
  /* THE DATA CONTRACT (fxkit/game/DATA-CONTRACT.md): what the pages write and the fight reads. A new game owns the starter cutlass and nothing else.
     gemsBought = the BOUGHT bucket inside gems (gems - gemsBought = EARNED; random things spend EARNED first). */
  window.PLAYER.weapons = GAME ? [{ id: 'rustcut', name: 'RUSTED CUTLASS', rarity: 0, grade: 'F', plus: 0, stars: 0, power: 48, from: 'start' }] : undefined;
  window.PLAYER.equipped = GAME ? { weapon: 'rustcut' } : undefined;
  window.PLAYER.items = GAME ? {} : undefined; window.PLAYER.gemsBought = 0;
  /* THE FIRST-SESSION SCRIPT (docs/atlas/economy/PACE-292.md section C, owner 292): only a NEW GAME has it. chest / boss = how many of each this player has had; the fight's
     chest (chest2.js roll) gives the first chest as a DIAMOND and the first boss chest as a DEEP-SEA, each with its type's own honest odds, then never again. */
  window.PLAYER.hook = GAME ? { chest: 0, boss: 0 } : undefined;
  /* AFK RATE (DECISIONS 'ECONOMY CALLS' 10: one AFK hour = 15% of the real fight rate). The fight writes PLAYER.afkPerHour as you play (brief 310-A); a NEW GAME starts at
     2,900 = 15% of 19,300 doubloons per active hour, MEASURED 2026-12-17 by brief 310-C: a fresh ?game=1 fight left alone at SLICE.test.fast(6), doubloons vs game time
     (SLICE.state().t) from wave 1 to the first boss's paid reward at wave 5: 419 at 76.7 s and 405 at 77.0 s in two runs (19,666 and 18,935 an hour). Robot:
     the scratchpad afk.js of 310-C, same method as game/p3-pace.js. pages/daily and pages/pass use the same 2,900 when the field is missing. */
  window.PLAYER.afkPerHour = GAME ? 2900 : undefined;
  /* ONE CREW, ONE FRUIT (brief 307-B, DATA-CONTRACT.md): a NEW GAME owns WREN and SORREL (0 stars, 1 copy each: the first copy is the mate, every repeat from a crew roll
     is +1 copy and +1 star, up to 5), both on deck (deck[0] = IN FRONT), and NO fruit. ROLLS keeps its free roll per tab, its "for sure" counters and the one free storage
     slot here, so a reload does not hand out a new free roll. Outside the game these stay undefined and every page keeps its own demo data. */
  window.PLAYER.crew = GAME ? { owned: { wren: { stars: 0, copies: 1 }, sorrel: { stars: 0, copies: 1 } }, deck: ['wren', 'sorrel'] } : undefined;
  window.PLAYER.fruit = GAME ? null : undefined;
  window.PLAYER.fruitStore = GAME ? [null] : undefined;
  window.PLAYER.rollsFree = GAME ? { fruit: 1, crew: 1 } : undefined;
  window.PLAYER.rollsPity = GAME ? { fruit: 300, crew: 200 } : undefined;
  /* THE SAVE (brief 281, shell v2): the shell keeps every field of PLAYER that is not a function, in sessionStorage and localStorage (key 'shellPlayer'), when a page mounts
     with persist:true or the game runs with ?game=1. BUMP saveVersion when the SHAPE of a saved field changes: a save with another number is dropped, never half-loaded.
     NEW GAME (Settings) drops the save, and this file hands out the fresh player again. Backup of the file before 281: state.js.bak-281. */
  window.PLAYER.saveVersion = 2;   /* 2 = doubloons (was beli), weapons / equipped / items */
  window.PLAYER_GAME = GAME;
  /* the two gem buckets (DATA-CONTRACT request 2): after any change the BOUGHT part can never be more than the total, so EARNED gems are always spent first */
  window.PLAYER.on(function () { var P = window.PLAYER; if (P.gemsBought > P.gems) P.gemsBought = Math.max(0, +P.gems || 0); });
})();
/* DAILY page (pages/daily/daily.js). rolls: the four roll kinds of the real game. daily: streak = claims in the current run; total = claims ever (the road to 30, never reset);
   last = time of the last claim in ms (0 = never); waited = the one kind "your streak waited for you" is used; dayOff = test offset of the week day; tasks = today's five
   challenges (from docs/game/08-income.md 8.6, demo progress; 281: the JOBS and DUNGEON ones replaced, those pages are gone); playMin = minutes online today; playGot = playtime tiers claimed; crabDay = the day the crab's coin was found. */
window.PLAYER.rolls = window.PLAYER.rolls || (window.PLAYER_GAME ? { bloodline: 0, fruit: 0, style: 0, weapon: 0 } : { bloodline: 3, fruit: 3, style: 3, weapon: 3 });
window.PLAYER.daily = window.PLAYER.daily || { streak: 2, total: 2, last: 0, waited: false, dayOff: 0, crabDay: -1, playMin: 52, playGot: [true, false, false, false], titles: [],
  tasks: [ { label: 'WIN 2 FIGHTS', need: 2, have: 2, rolls: 1, go: 'fight', got: false }, { label: 'FISH 15 TIMES', need: 15, have: 9, rolls: 2, go: 'fishing', got: false },
    { label: 'SELL 10 FISH', need: 10, have: 10, rolls: 2, go: 'fishing', got: false }, { label: 'BEAT 1 BOSS', need: 1, have: 0, rolls: 3, go: 'fight', got: false },   /* 281: JOBS and DUNGEON are not in the game; these two are placeholders in their slots */
    { label: 'SEND 2 CREW MISSIONS', need: 2, have: 1, rolls: 3, go: 'crew', got: false } ] };
/* UPGRADES page (pages/upgrades): the level of every real upgrade by its real name (Progression.Upgrades), the flag the ship flies (INVENTED: war / trade / lore / null) and how often it was changed. */
window.PLAYER.upgrades = { 'Combat Manual': 8, 'Iron Will': 14, 'Evasion Steps': 3, 'Precision Training': 6, 'Sprint Practice': 9, 'Defense Training': 4, 'Pushup Routine': 5, 'Training Manual': 7, 'Haki Focus': 2, 'Dock Ledger': 11, 'Lucky Hook': 4, "Fisherman's Eye": 2, 'Quick Reel': 1, 'Bounty Poster Printer': 0, 'Skill Scroll I': 0 };
window.PLAYER.shipFlag = null; window.PLAYER.flagChanges = 0;
/* PEOPLE (shared/people.js): how the ONE base hero looks on this player. Names from PEOPLE.LOOK (hair 8, hairColor 8, skin 5, face 7, colorA = scarf and sash 8, colorB = trousers 8).
   PEOPLE.avatar() reads PLAYER.look and PLAYER.gear ({ hat, coat (or top), boots, trinket, weapon, aura }: item ids of PEOPLE.ITEMS or null; older ids such as 'vest_red' are mapped). */
window.PLAYER.look = { hair: 'gale', hairColor: 'hcopper', skin: 'skin2', face: 'keen', colorA: 'seateal', colorB: 'indigo' };

/* a NEW GAME (brief 281 P3): nothing claimed, nothing done yet */
if (window.PLAYER_GAME) { (function (D) { D.streak = 0; D.total = 0; D.playMin = 0; D.playGot = [false, false, false, false]; D.tasks.forEach(function (t) { t.have = 0; t.got = false; }); })(window.PLAYER.daily); Object.keys(window.PLAYER.upgrades).forEach(function (k) { window.PLAYER.upgrades[k] = 0; }); }
