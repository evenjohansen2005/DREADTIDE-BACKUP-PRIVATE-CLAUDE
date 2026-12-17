#!/usr/bin/env python3
"""luck-scale.py (Opus 5.5, 2026-12-16, owner 193: "we should have BIGGER luck numbers ... up to the millions, or like tens of millions
... the rarest, like 633.284.000 ... so the lower has to be scaled to be a bit higher aswell, like plan it out ... Who wants to sit through
1 minute for 1 in 2000?").

HONEST big numbers: LUCK = "1 in N" of your EXACT drop = the product of every layer that was rolled for it:
  chest type x each rarity step (1/p) x WHICH weapon of that rarity's pool (x pool size) x the VARIANT (Normal / Shiny / Gilded / Abyssal).
Nothing is invented: every factor is a real roll with that real chance. (The endless stage bonus, 191, raises the odds, so it is NOT a rarity
factor; it shows as the starting LUCK multiplier on top.) The GRADE (F-S) stays separate (his 190).
Run: python3 tools/luck-scale.py  -> the ladder per rarity, what a player sees per hour / day / week, the rarest possible number.
"""
import random, math

CHESTS = [("REGULAR", .62), ("GOLD", .25), ("DIAMOND", .09), ("RUBY", .03), ("DEEP-SEA", .009), ("KRAKEN'S", .001)]
# step odds COM->UNC, UNC->RAR, RAR->EPI, EPI->LEG, LEG->MYT, MYT->CAL (atlas/CLIMB.md 3b)
STEPS = {"REGULAR": [.45, .33, .13, .055, .095, .048], "GOLD": [.80, .56, .33, .20, .095, .007], "DIAMOND": [1, .85, .53, .27, .16, .005],
         "RUBY": [1, 1, .75, .40, .20, .009], "DEEP-SEA": [1, 1, 1, .60, .24, .034], "KRAKEN'S": [1, 1, 1, 1, .50, .10]}
TIERS = ["COMMON", "UNCOMMON", "RARE", "EPIC", "LEGENDARY", "MYTHICAL", "CALAMITY"]
# PROPOSAL: weapons per rarity (the pool; each equally likely) and the variant layer (rolled on every drop)
POOL = {"COMMON": 12, "UNCOMMON": 12, "RARE": 10, "EPIC": 10, "LEGENDARY": 8, "MYTHICAL": 6, "CALAMITY": 4}
VARIANTS = [("NORMAL", None), ("SHINY", 1/40), ("GILDED", 1/400), ("ABYSSAL", 1/25000)]  # chances of the special ones

def roll(rng):
    r = rng.random(); acc = 0
    for name, p in CHESTS:
        acc += p
        if r < acc: chest, pc = name, p; break
    luck = 1 / pc; tier = 0
    for p in STEPS[chest]:
        if rng.random() < p: luck /= p; tier += 1
        else: break
    t = TIERS[tier]; luck *= POOL[t]
    v, pv = "NORMAL", 1.0
    r = rng.random(); acc = 0
    for name, p in VARIANTS[1:]:
        acc += p
        if r < acc: v, pv = name, p; break
    if v != "NORMAL": luck /= pv
    return chest, t, v, luck

K = 1.5  # LUCK points = (true 1 in N) ** K: a monotonic score scale (owner 193: big numbers); the TRUE "1 in N" is shown beside it

def main():
    rng = random.Random(7); N = 2_000_000
    by_tier = {t: [] for t in TIERS}; allv = []
    for _ in range(N):
        c, t, v, l = roll(rng); by_tier[t].append(l); allv.append(l)
    print("LUCK = the real '1 in N' of your exact drop (chest x steps x which weapon x variant). %d simulated chests.\n" % N)
    print("%-10s %8s %14s %16s %16s" % ("RARITY", "share", "median 1 in N", "median LUCK pts", "90th pct LUCK"))
    for t in TIERS:
        a = sorted(by_tier[t])
        if not a: continue
        q = lambda f: a[min(len(a) - 1, int(f * len(a)))]
        print("%-10s %7.3f%% %14s %16s %16s" % (t, 100 * len(a) / N, f"1 in {q(.5):,.0f}", f"x{q(.5)**K:,.0f}", f"x{q(.9)**K:,.0f}"))
    allv.sort()
    for label, n in [("best of an HOUR (36 chests)", 36), ("best of a DAY of play (6 h, 216)", 216), ("best of a WEEK (42 h, 1,512)", 1512), ("best of a MONTH (180 h, 6,480)", 6480)]:
        bests = []
        for _ in range(400):
            bests.append(max(allv[rng.randrange(N)] for _ in range(n)))
        bests.sort(); b = bests[len(bests)//2]; print("%-34s median best: 1 in %s = LUCK x%s" % (label, f"{b:,.0f}", f"{b**K:,.0f}"))
    # rarest possible: a REGULAR chest climbing all the way, the CALAMITY pool, ABYSSAL
    l = 1 / .62
    for p in STEPS["REGULAR"]: l /= p
    l *= POOL["CALAMITY"] * 25000
    print("\nRAREST NORMAL-VARIANT CALAMITY from a REGULAR chest (one of %d): 1 in %s = LUCK x%s" % (POOL["CALAMITY"], f"{l/25000:,.0f}", f"{(l/25000)**K:,.0f}"))
    print("RAREST POSSIBLE: REGULAR -> CALAMITY, one of %d CALAMITY weapons, ABYSSAL: 1 in %s = LUCK x%s" % (POOL["CALAMITY"], f"{l:,.0f}", f"{l**K:,.0f}"))

if __name__ == "__main__":
    main()
