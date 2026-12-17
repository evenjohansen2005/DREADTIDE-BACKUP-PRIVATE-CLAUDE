# SEAL SIMULATOR (2026-12-16 17:19 UTC, Opus 5.5; brainstorm BS-182-2 question 29, his 182 "why should it tell?").
# The chest arrives bound with K SEALS (the visible budget of chances, Starr Drops' orbs made diegetic). Each seal breaks;
# from tier k it climbs +1 with chance u_k, +2 with chance d_k (a "double break", rare, exciting), else stays.
# Question: can a fixed number of seals per chest reproduce the chain-sim rarity tables EXACTLY (honest odds)?
# Method: exact dynamic programming over seals; fit u_k, d_k per chest by coordinate search (no scipy needed).
# python3 tools/seal-sim.py
import contextlib, io, itertools, math, random
G = {}
with contextlib.redirect_stdout(io.StringIO()):
    exec(open('tools/chain-sim.py').read(), G)
RAR, TIERS, RAR_BY_TIER, n = G['RAR'], G['TIERS'], G['RAR_BY_TIER'], G['n']
SEALS = {'REGULAR': 3, 'GOLD': 4, 'DIAMOND': 4, 'RUBY': 5, 'DEEP-SEA': 5, "KRAKEN'S": 6}
def dist(u, d, K):
    p = [1.0] + [0.0] * 6
    for _ in range(K):
        q = [0.0] * 7
        for k, pk in enumerate(p):
            if pk == 0: continue
            up = u[k] if k < 6 else 0; dd = d[k] if k < 5 else 0
            q[k] += pk * (1 - up - dd); q[min(6, k + 1)] += pk * up; q[min(6, k + 2)] += pk * dd
        p = q
    return p
def err(p, t):   # log-ratio error, weighted to care about rare tiers too
    return sum((math.log((max(a, 0) + 1e-9) / (b + 1e-9))) ** 2 * (1 if b > 1e-7 else 0) + (a if b <= 1e-7 else 0) * 50 for a, b in zip(p, t))
random.seed(3)
for name in TIERS:
    t = n(RAR_BY_TIER[name]); K = SEALS[name]
    u = [0.3] * 6; d = [0.01] * 5
    best = err(dist(u, d, K), t)
    step = 0.2
    for it in range(4000):
        arr, i = (u, random.randrange(6)) if random.random() < 0.75 else (d, random.randrange(5))
        old = arr[i]; arr[i] = min(0.999, max(0.0, old + random.uniform(-step, step)))
        if any(u[k] + (d[k] if k < 5 else 0) > 0.999 for k in range(6)): arr[i] = old; continue
        e = err(dist(u, d, K), t)
        if e < best: best = e
        else: arr[i] = old
        if it % 800 == 799: step *= 0.5
    p = dist(u, d, K)
    print('%-9s %d seals  fit error %.4f' % (name, K, best))
    print('   table : ' + '  '.join('%s %.4g%%' % (r[:3], x * 100) for r, x in zip(RAR, t)))
    print('   seals : ' + '  '.join('%s %.4g%%' % (r[:3], x * 100) for r, x in zip(RAR, p)))
    print('   climb +1 per seal by tier: ' + ' '.join('%.3f' % x for x in u) + ' | double: ' + ' '.join('%.4f' % x for x in d))
