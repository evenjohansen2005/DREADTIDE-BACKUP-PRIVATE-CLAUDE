/* ONE DEMO PLAYER for every new pixel page (docs/pages/ORDER.md fact 5). Placeholder numbers (owner entry 39: economy is not being added yet).
   Pages read and write window.PLAYER and call PLAYER.changed() after a change; PLAYER.on(fn) listens. Add fields you need HERE, with a comment naming your page. */
(function () {
  var L = [];
  window.PLAYER = {
    name: 'K0RSAIR', level: 12, beli: 2.5e6, gems: 40, pearls: 60, rebirths: 0, bossesBeaten: 3,
    gear: { hat: 'straw', top: 'vest_red', weapon: 'cutlass', off: null, trinket: null },      /* what is worn: the avatar (shared/people.js) draws from this */
    look: { skin: 1, hair: 'spiky', hairCol: 'black' },
    on: function (fn) { L.push(fn); }, changed: function (what) { L.forEach(function (f) { try { f(what); } catch (e) { } }); }
  };
})();
/* DAILY page (pages/daily/daily.js). rolls: the four roll kinds of the real game. daily: streak = claims in the current run; total = claims ever (the road to 30, never reset);
   last = time of the last claim in ms (0 = never); waited = the one kind "your streak waited for you" is used; dayOff = test offset of the week day; tasks = today's five
   challenges (real ones from docs/game/08-income.md 8.6, demo progress); playMin = minutes online today; playGot = playtime tiers claimed; crabDay = the day the crab's coin was found. */
window.PLAYER.rolls = window.PLAYER.rolls || { bloodline: 3, fruit: 3, style: 3, weapon: 3 };
window.PLAYER.daily = window.PLAYER.daily || { streak: 2, total: 2, last: 0, waited: false, dayOff: 0, crabDay: -1, playMin: 52, playGot: [true, false, false, false], titles: [],
  tasks: [ { label: 'WIN 2 FIGHTS', need: 2, have: 2, rolls: 1, go: 'fight', got: false }, { label: 'FISH 15 TIMES', need: 15, have: 9, rolls: 2, go: 'fishing', got: false },
    { label: 'COMPLETE 10 JOBS', need: 10, have: 10, rolls: 2, go: 'jobs', got: false }, { label: 'CLEAR 2 DUNGEON FLOORS', need: 2, have: 0, rolls: 3, go: 'dungeon', got: false },
    { label: 'SEND 2 CREW MISSIONS', need: 2, have: 1, rolls: 3, go: 'crew', got: false } ] };
/* UPGRADES page (pages/upgrades): the level of every real upgrade by its real name (Progression.Upgrades), the flag the ship flies (INVENTED: war / trade / lore / null) and how often it was changed. */
window.PLAYER.upgrades = { 'Combat Manual': 8, 'Iron Will': 14, 'Evasion Steps': 3, 'Precision Training': 6, 'Sprint Practice': 9, 'Defense Training': 4, 'Pushup Routine': 5, 'Training Manual': 7, 'Haki Focus': 2, 'Dock Ledger': 11, 'Lucky Hook': 4, "Fisherman's Eye": 2, 'Quick Reel': 1, 'Bounty Poster Printer': 0, 'Skill Scroll I': 0 };
window.PLAYER.shipFlag = null; window.PLAYER.flagChanges = 0;
