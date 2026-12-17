# CLIMB SIMULATOR (2026-12-16 16:05 UTC, Opus 5.5; owner entry 172: "the chest etc going from your weapon common - mythical or the level beyond is the most important part").
# The rarity is told as a CLIMB of pulses. Each pulse asks "does it go up one more?" with the exact chance
#   P(up from k) = P(final > k) / P(final >= k)   (the hazard of the chain-sim table at the current LUCK)
# A climb of such pulses gives EXACTLY the same final odds as one roll of the table, so showing "next: EPIC 1 in N"
# before each pulse is the truth, and an event that hits the chest BETWEEN pulses honestly changes the next pulse's odds
# (the weapon is not decided until the chest stops climbing).
# python3 tools/climb-sim.py
import contextlib, io, random, math
G = {}
with contextlib.redirect_stdout(io.StringIO()):
    exec(open('tools/chain-sim.py').read(), G)
RAR, table_for_luck, ANCH = G['RAR'], G['table_for_luck'], G['ANCH']
def hazards(L):
    t = table_for_luck(L); out = []
    for k in range(len(t) - 1):
        ge = sum(t[k:]); gt = sum(t[k + 1:])
        out.append(gt / ge if ge > 0 else 0.0)
    return t, out
def floor(t): return next(i for i, q in enumerate(t) if q > 1e-12)
def oneIn(p): return 'never' if p <= 0 else ('1 in %s' % format(round(1 / p), ',') if p < 0.5 else '%d%%' % round(p * 100))
print('PER CHEST: where the climb starts, and the chance of each step (luck = the chest alone)')
for name, L in ANCH:
    t, h = hazards(L); f = floor(t)
    steps = '  '.join('%s->%s %s' % (RAR[k][:3], RAR[k + 1][:3], oneIn(h[k])) for k in range(f, len(h)))
    print('  %-9s LUCK x%-6s starts %-9s %s' % (name, format(L, ','), RAR[f], steps))
print('\nHOW MANY STEPS A CLIMB HAS (share of chests), by chest, 200,000 climbs each')
random.seed(7)
for name, L in ANCH:
    t, h = hazards(L); f = floor(t); cnt = {}
    for _ in range(200000):
        k = f
        while k < len(h) and random.random() < h[k]: k += 1
        cnt[k - f] = cnt.get(k - f, 0) + 1
    print('  %-9s ' % name + '  '.join('%d steps %.1f%%' % (s, 100 * c / 200000) for s, c in sorted(cnt.items()) if c >= 20))
print('\nAN EVENT BETWEEN PULSES (THUNDERSTRUCK x3 after the chest reached EPIC): the next step\'s odds')
for name, L in [ANCH[0], ANCH[1], ANCH[3]]:
    _, h0 = hazards(L); _, h1 = hazards(L * 3)
    print('  %-9s EPIC->LEGENDARY %s  ->  struck x3: %s' % (name, oneIn(h0[3]), oneIn(h1[3])))
