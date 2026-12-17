-- Profile "minmaxer" (phase 4, P4.6; spec §8 "single-activity and exploit strategies"): the regular, played as one of five
-- strategies. Each strategy is its own profile key ("minmaxer:<strategy>") with its own seeds; Progression.profile merges the
-- strategy's overrides into the base.
--   fishOnly        no dungeon runs
--   dungeonFirst    once a dungeon is unlocked, a dungeon run replaces every fishing block (the frontier fight still comes first)
--   instantRebirth  rebirth as soon as the gate allows it
--   neverRoll       no rolls (reroll packs are worth 0 to its gem rule); the tutorial's one required roll still happens
--   repeatFarm      §10 exploit, closed server-side (phase 5): the server ignores Repeat, so this plays like the base minmaxer
return {
	typeName = "regular", horizonDays = 42, dungeonRunsPerSession = 1, rebirthStuckMin = 30, rolls = true, gemPolicy = "value",
	strategies = {
		fishOnly = {dungeonRunsPerSession = 0},
		dungeonFirst = {dungeonFirst = true},
		instantRebirth = {rebirthStuckMin = 0},
		neverRoll = {rolls = false},
		repeatFarm = {repeatFarm = true},
	},
}
