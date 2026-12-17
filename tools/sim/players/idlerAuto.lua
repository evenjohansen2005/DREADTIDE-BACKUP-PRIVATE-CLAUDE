-- Profile "idlerAuto" (phase 4, P4.6): the idler that holds every credit until it can buy AutoUpgrade (400), then follows
-- Model.shopBuy; it tests phase 2's "AutoUpgrade is worth 0" ruling.
return {typeName = "idler", horizonDays = 42, dungeonRunsPerSession = 0, rebirthStuckMin = 30, rolls = true, gemPolicy = "value",
	saveForAutoUpgrade = true}
