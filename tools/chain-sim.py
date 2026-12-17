# CHAIN SIMULATOR (Opus 5.5, 2026-12-15; his entry 155): BOSS DEFEATED -> CHEST TIER -> RARITY -> GRADE F-S. All odds are PROPOSALS.
# python3 tools/chain-sim.py [chests_per_hour]
import sys
CPH = float(sys.argv[1]) if len(sys.argv) > 1 else 36.0
TIERS = ['REGULAR', 'GOLD', 'DIAMOND', 'RUBY', 'DEEP-SEA', "KRAKEN'S"]
TIER_P = [62, 25, 9, 3, 0.9, 0.1]                       # % per boss
RAR = ['COMMON', 'UNCOMMON', 'RARE', 'EPIC', 'LEGENDARY', 'MYTHICAL', 'CALAMITY']
RAR_BY_TIER = {                                         # % per chest tier (each row sums to ~100)
  'REGULAR':  [55, 30, 13, 1.9, 0.1, 0.01, 0.0005],   # mythical was 0 while calamity was not (fixed 2026-12-15 22:0x, Opus)
  'GOLD':     [20, 35, 30, 12, 2.7, 0.28, 0.002],
  'DIAMOND':  [0, 15, 40, 33, 10, 1.9, 0.01],
  'RUBY':     [0, 0, 25, 45, 24, 5.8, 0.05],
  'DEEP-SEA': [0, 0, 0, 40, 45, 14, 0.5],
  "KRAKEN'S": [0, 0, 0, 0, 50, 45, 5],
}
GRADES = ['F', 'E', 'D', 'C', 'B', 'A', 'S']
GRADE_P = [15, 20, 22, 20, 13, 7.5, 2.5]                # independent of chest and rarity (honest, simple)
n = lambda v: [x / sum(v) for x in v]
tp = n(TIER_P); gp = n(GRADE_P)
per = {r: 0.0 for r in RAR}
for t, p in zip(TIERS, tp):
    for r, q in zip(RAR, n(RAR_BY_TIER[t])): per[r] += p * q
def every(p):
    if p <= 0: return 'never'
    h = 1 / (p * CPH)
    return f'{h*60:.0f} min' if h < 1 else (f'{h:.1f} h' if h < 48 else f'{h/24:.0f} days')
print(f'CHAIN at {CPH:.0f} chests/hour (a boss every {60/CPH:.1f} min). Odds are PROPOSALS.\n')
print('CHEST TIER   share    one every (playing)')
for t, p in zip(TIERS, tp): print(f'  {t:10} {p*100:6.2f}%  {every(p)}')
print('\nRARITY (all chests)  share     one every')
for r in RAR: print(f'  {r:10} {per[r]*100:8.4f}%  {every(per[r])}')
print('\nGRADE                share    one every')
for g, p in zip(GRADES, gp): print(f'  {g}          {p*100:6.2f}%  {every(p)}')
combos = [("a LEGENDARY on S", per['LEGENDARY'] * gp[6]), ("a MYTHICAL on A or S", per['MYTHICAL'] * (gp[5] + gp[6])),
          ("a KRAKEN'S chest with a MYTHICAL on A or S", tp[5] * n(RAR_BY_TIER["KRAKEN'S"])[5] * (gp[5] + gp[6])),
          ("any CALAMITY", per['CALAMITY']), ("a CALAMITY on S", per['CALAMITY'] * gp[6])]
print('\nSTORIES PEOPLE TELL           one every (playing)    for a server of 30 players')
for name, p in combos: print(f'  {name:44} {every(p):>10}    {every(p*30)}')

# ---- LUCK (brainstorm 59 section 5; added 2026-12-15 by Opus 5.5) ----
# ONE honest number: LUCK = how many times likelier a CALAMITY is than from a REGULAR chest.
# The tier tables are the anchors (their calamity % already scales x1, x4, x20, x100, x1000, x10000);
# any luck in between (a chest hit by a storm) gets a table interpolated between the two anchors on a log scale.
import math
sig2 = lambda v: float(f'{v:.2g}')
ANCH = [(TIERS[i], sig2(n(RAR_BY_TIER[TIERS[i]])[6] / n(RAR_BY_TIER['REGULAR'])[6])) for i in range(len(TIERS))]
def table_for_luck(L):
    xs = [a[1] for a in ANCH]
    if L <= xs[0]: return n(RAR_BY_TIER[ANCH[0][0]])
    if L >= xs[-1]:                       # beyond the Kraken: calamity grows, capped at 50%, the rest keeps the Kraken's shape
        k = n(RAR_BY_TIER[ANCH[-1][0]]); cal = min(0.5, k[6] * L / xs[-1]); rest = sum(k[:6])
        return [q * (1 - cal) / rest for q in k[:6]] + [cal]
    for i in range(len(xs) - 1):
        if xs[i] <= L <= xs[i + 1]:
            w = (math.log(L) - math.log(xs[i])) / (math.log(xs[i + 1]) - math.log(xs[i]))
            a, b = n(RAR_BY_TIER[ANCH[i][0]]), n(RAR_BY_TIER[ANCH[i + 1][0]])
            # geometric where both anchors are > 0 (so CALAMITY is exactly LUCK x the regular chance), linear where one is 0
            return n([x ** (1 - w) * y ** w if x > 0 and y > 0 else (1 - w) * x + w * y for x, y in zip(a, b)])
STORM_P = 1 / 15                                   # chests struck by THUNDERSTRUCK (proposal)
STRIKES = {2: (35, 3), 3: (25, 5), 4: (18, 8), 5: (12, 12), 6: (7, 20), 7: (3, 30)}   # strikes: (% of storms, luck multiplier)
sp = {k: v[0] / sum(x[0] for x in STRIKES.values()) for k, v in STRIKES.items()}
print('\nLUCK PILL per chest (x = how many times likelier a CALAMITY than from a REGULAR chest)')
for t, L in ANCH: print(f'  {t:10} LUCK x{L:,.0f}')
print('\nTHUNDERSTRUCK examples (chest luck x storm)            CALAMITY   MYTHICAL+  LEGENDARY+')
for t, L in [ANCH[0], ANCH[1], ANCH[3], ANCH[5]]:
    for s in (2, 4, 7):
        m = STRIKES[s][1]; tb = table_for_luck(L * m)
        print(f'  {t:10} x{L:<6,.0f} {s} strikes x{m:<3} = x{L*m:<9,.0f}  {tb[6]*100:7.3f}%  {(tb[5]+tb[6])*100:7.2f}%  {(tb[4]+tb[5]+tb[6])*100:7.2f}%')
cal_no, cal_st = 0.0, 0.0
for t, (name, L) in zip(TIERS, ANCH):
    p = tp[TIERS.index(t)]
    cal_no += p * table_for_luck(L)[6]
    cal_st += p * ((1 - STORM_P) * table_for_luck(L)[6] + STORM_P * sum(sp[s] * table_for_luck(L * STRIKES[s][1])[6] for s in sp))
print(f'\nStorms: {STORM_P*CPH:.1f} THUNDERSTRUCK chests an hour. CALAMITY one every {every(cal_no)} without storms, {every(cal_st)} with storms.')
print(f"A KRAKEN'S chest that is THUNDERSTRUCK: one every {every(tp[5] * STORM_P)} of play ({every(tp[5] * STORM_P * 30)} on a 30-player server).")
