# Checks a board without a browser: every placeholder has a value, nothing is NaN/undefined, tags balance,
# then drives the page's OWN timer loop through a session (idle, perfect presses, switching trainings).
# usage: python check3d.py [board file name]
import io, re, json, subprocess, sys
name = sys.argv[1] if len(sys.argv) > 1 else 'TrainingGround.dc.html'
s = io.open('../project/' + name, encoding='utf-8').read()
js = re.search(r'<script type="text/x-dc"[^>]*>(.*?)</script>', s, re.S).group(1)
tpl = s.split('<script type="text/x-dc"')[0]
loops = re.findall(r'list="\{\{(\w+)\}\}" as="(\w+)"', tpl)
assert len(set(v for _, v in loops)) == len(loops), 'a loop variable is used twice: ' + str(loops)
loopvars = set(v for _, v in loops)
holes = sorted(set(re.findall(r'\{\{\s*([a-zA-Z$][\w$]*)(?:\.[\w$.]+)?\s*\}\}', tpl)))
top = [h for h in holes if h not in loopvars and h not in ('true', 'false')]
subs = {lst: sorted(set(re.findall(r'\{\{\s*%s\.(\w+)\s*\}\}' % var, tpl))) for lst, var in loops}
test = r'''
let NOW = 1000, TICK = null; globalThis.performance = { now: () => NOW }; globalThis.setInterval = (fn) => { TICK = fn; return 1; }; globalThis.clearInterval = () => {};
const c = new Component(); c.props = { sound: false }; c.state = { t: 0 }; c.forceUpdate = () => {}; c.setState = function (o) { Object.assign(this.state, o); };
const bad = (x) => x === undefined || x === null || (typeof x === "string" && /NaN|undefined|Infinity/.test(x)) || (typeof x === "number" && !isFinite(x));
function check(tag) { const v = c.renderVals(); for (const k of Object.keys(v)) { const x = v[k]; if (bad(x)) throw new Error(tag + ": bad " + k + " = " + x); if (Array.isArray(x)) for (const it of x) { for (const kk of Object.keys(it)) if (bad(it[kk])) throw new Error(tag + ": bad " + k + "." + kk + " = " + it[kk]); for (const need of (SUBS[k] || [])) if (!(need in it)) throw new Error(tag + ": missing " + k + "." + need); } } return v; }
let v = check("before mount"); const keys = Object.keys(v);
console.log("missing holes:", NEED.filter(k => !keys.includes(k)), "| unused keys:", keys.filter(k => !NEED.includes(k)));
c.componentDidMount();
function step(pressAt) { NOW += 33; if (pressAt != null && !c.used && c.phase >= pressAt) c.pressNow(); TICK(); }
function run(seconds, pressAt, tag) { const l0 = c.cur().level; for (let i = 0; i < seconds * 30; i++) { step(pressAt); if (i % 5 === 0) check(tag); } return c.cur().level - l0; }
function until(cond, pressAt, max) { let i = 0; while (!cond() && i++ < (max || 4000)) { step(pressAt); check("until"); } return i; }
until(() => c.away === 0, null); console.log("flurry done at", (c.now() / 1000).toFixed(1), "s, hits", c.cur().reps, "/", c.need(c.cur()));
const lv0 = c.list[0].level; until(() => c.list[0].level > lv0, 0.85); console.log("first break at", (c.now() / 1000).toFixed(1), "s"); run(2, 0.85, "after break"); v = check("x"); console.log(v.headText, "|", v.featText, "|", v.objLabel, "|", v.leftText);
console.log("idle 60 s: +" + run(60, null, "idle") + " levels");
console.log("perfect 60 s: +" + run(60, 0.85, "perfect") + " levels | streak", c.streak, "worth", c.worth(), "| body", c.list[0].level, "| king open", c.list[3].open);
for (const id of ["arm", "obs", "con", "phy"]) { c.pick[id](); const up = run(30, 0.85, id); v = check(id); console.log(id, "+" + up, "|", v.headText, "|", v.featText, "|", v.objLabel, "|", v.leftText, "| scale:", v.scale.map(x => x.name + " " + x.lv).join(", ")); }
c.list[0].level = 19; c.list[3].open = false; c.pick.phy(); c.toastList = []; c.pick.con(); v = check("locked"); console.log("locked click keeps:", c.sel, "| toast:", v.toasts.map(t => t.text).join(","));
console.log("goals:", v.goals.map(g => g.at + " " + g.text).join("; "));
'''.replace('NEED', json.dumps(top)).replace('SUBS', json.dumps(subs))
io.open('_check.js', 'w', encoding='utf-8').write('class DCLogic{}\n' + js + test)
print(name, len(s), 'chars;', ' '.join('%s %d/%d' % (t, len(re.findall('<' + t + r'[\s>]', tpl)), tpl.count('</' + t + '>')) for t in ['sc-if', 'sc-for', 'div', 'span', 'button', 'svg', 'path', 'nav']))
sys.stdout.flush()
sys.exit(subprocess.call(['node', '_check.js']))
