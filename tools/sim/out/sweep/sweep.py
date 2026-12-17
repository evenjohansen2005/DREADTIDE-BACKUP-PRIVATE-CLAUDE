import json, sys
def num(v):
    return v if isinstance(v, (int, float)) else float('inf')
def fmt(v):
    return 'never' if v == float('inf') else f'{v:.2f}'
rows = []
for p in (5, 3):
    for m in (1, 4, 6, 8):
        d = json.load(open(f'tools/sim/out/model-week-m{m}-p{p}.json'))
        pr = {r['id']: r for r in d['predictions']}
        fails = sum(1 for r in d['predictions'] if r['status'] == 'FAIL')
        cells = []
        for t in ('regular', 'active'):
            fr, a13, fin = (num(pr[f'{x}.{t}'].get('predicted', 'never')) for x in ('first_rebirth', 'arc13_cleared', 'final_arc'))
            rr = [num(v) for v in d['rebirth'][t]['replay']['byRebirth'].values()] if isinstance(d['rebirth'][t]['replay']['byRebirth'], dict) else [num(v) for v in d['rebirth'][t]['replay']['byRebirth']]
            cells += [fmt(fr), fmt(a13), fmt(fin), fmt(max(rr) if rr else float('inf'))]
        flags = sum(1 for f in d['flags'] if f['severity'] in ('conflict', 'impossible'))
        rows.append(f"| {m} | {p} | " + " | ".join(cells) + f" | {fails} | {d['knobs']['training']['k']:.4f} |")
print('| M | prestige | reg first rebirth | reg arc 13 | reg final | reg max replay | act first rebirth | act arc 13 | act final | act max replay | FAIL rows | k |')
print('|---|---|---|---|---|---|---|---|---|---|---|---|')
print('\n'.join(rows))
