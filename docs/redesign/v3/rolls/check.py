# Checks the Rolls board without a browser and drives its own timer loop through rolls and choices.
import io, re, json, subprocess, sys
name = sys.argv[1] if len(sys.argv) > 1 else 'RollsShrine.dc.html'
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
const c = new Component(); c.props = { sound: false, nextRoll: "by the odds", player: "returning" }; c.state = { t: 0 }; c.forceUpdate = () => {}; c.setState = function (o) { Object.assign(this.state, o); };
const bad = (x) => x === undefined || x === null || (typeof x === "string" && /NaN|undefined|Infinity/.test(x)) || (typeof x === "number" && !isFinite(x));
function check(tag) { const v = c.renderVals(); for (const k of Object.keys(v)) { const x = v[k]; if (bad(x)) throw new Error(tag + ": bad " + k + " = " + x); if (Array.isArray(x)) for (const it of x) { for (const kk of Object.keys(it)) if (bad(it[kk])) throw new Error(tag + ": bad " + k + "." + kk + " = " + it[kk]); for (const need of (SUBS[k] || [])) if (!(need in it)) throw new Error(tag + ": missing " + k + "." + need); } } return v; }
let v = check("before mount"); const keys = Object.keys(v);
console.log("missing holes:", NEED.filter(k => !keys.includes(k)), "| unused keys:", keys.filter(k => !NEED.includes(k)));
c.componentDidMount();
function run(sec, tag) { for (let i = 0; i < sec * 30; i++) { NOW += 33; TICK(); if (i % 3 === 0) check(tag); } }
function until(cond, max) { let i = 0; while (!cond() && i++ < (max || 3000)) { NOW += 33; TICK(); check("until"); } return i * 0.033; }
run(1, "idle");
const seen = [];
for (let n = 0; n < 5; n++) { c.onRoll(); const tc = until(() => c.stage === "reveal"); v = check("reveal"); seen.push(v.cardRar + " " + v.cardName + " (" + tc.toFixed(1) + "s) " + v.verdict + (v.isNew ? " NEW" : "") + " | " + v.compare); (c.better ? c.onChoice.equip : c.onChoice.go)(); until(() => c.stage === "idle"); run(0.4, "after"); }
console.log(seen.join("\n")); v = check("x"); console.log("slots:", v.slots.map(s => s.tag + ": " + s.name).join(" | "), "| found", v.foundText, "| pity", v.pityLeft, "| prizes:", v.prizes.map(p => p.name + " " + p.odds).join(", "));
console.log("chances:", v.rates.map(r => r.name + " " + r.pct).join(", "));
c.onRoll(); let taps = 0; const tt = until(() => { if (c.stage === "charge" && taps < 40) { c.tapChest(); taps++; } return c.stage === "reveal"; }); console.log("tapping: opened in", tt.toFixed(1), "s with", taps, "taps"); c.onChoice.go(); until(() => c.stage === "idle");
c.onDaily(); v = check("daily"); console.log("daily:", v.dailyText, "| tokens", c.tokens.fruit);
for (const sp of ["quick", "instant"]) { c.pickOpt[sp](); const t0 = c.tokens.fruit; c.onRollMany(); const ta = until(() => c.stage === "reveal" || c.stage === "summary", 9000); v = check("run"); console.log("roll all (" + sp + "): used", t0 - c.tokens.fruit, "in", ta.toFixed(1), "s ->", c.stage, c.stage === "reveal" ? v.cardRar + " " + v.cardName + " " + v.verdict : v.sumTitle + " | " + v.sumText, "| tally", v.tally.map(q => q.n).join("/")); if (c.stage === "reveal") { c.onChoice.equip(); until(() => c.stage === "idle"); } else c.onSumOk(); run(0.3, "x"); }
let guard = 0; while (c.tokens.fruit > 0 && guard++ < 12) { c.onRollMany(); until(() => c.stage === "reveal" || c.stage === "summary", 9000); if (c.stage === "reveal") { c.onChoice.equip(); until(() => c.stage === "idle"); } else c.onSumOk(); }
v = check("empty"); console.log("empty:", v.showEmpty, "|", v.moreText, "|", v.emptyNote, "| using", v.slots[0].name); c.onMore(); console.log("after buying:", c.tokens.fruit);
for (const k of ["style", "weapon", "blood"]) { c.pickKind[k](); run(0.6, k); c.props.nextRoll = k === "blood" ? "Secret" : k === "weapon" ? "Legendary" : "Mythical"; c.onRoll(); let hush = false, sky = false; const tr = until(() => { if (c.stage === "hush") hush = true; if (c.renderVals().skyStyle === "opacity:1") sky = true; return c.stage === "reveal"; }); v = check(k); console.log(k, "->", v.cardRar, v.cardName, "(" + tr.toFixed(1) + "s)", "| hush", hush, "| sky", sky, "|", v.verdict); c.onChoice.equip(); until(() => c.stage === "idle"); }
// a first-time player
const d = new Component(); d.props = { sound: false, player: "first time" }; d.state = { t: 0 }; d.forceUpdate = () => {}; d.setState = function (o) { Object.assign(this.state, o); }; d.componentDidMount(); const DT = TICK;
const drun = (cond) => { let i = 0; while (!cond() && i++ < 3000) { NOW += 33; DT(); const q = d.renderVals(); for (const kk of Object.keys(q)) if (bad(q[kk])) throw new Error("first: bad " + kk); } };
let q = d.renderVals(); console.log("first time:", q.showCoach, "|", q.coachText, "| tokens", d.tokens.fruit); d.tapChest(); drun(() => d.stage === "reveal"); q = d.renderVals(); console.log(" ->", q.cardRar, q.cardName, q.verdict, "|", q.coachText); d.onChoice.equip(); drun(() => d.stage === "idle"); q = d.renderVals(); console.log(" ->", q.coachText, "| tokens", d.tokens.fruit, "| using", q.slots[0].name);
'''.replace('NEED', json.dumps(top)).replace('SUBS', json.dumps(subs))
io.open('_check.js', 'w', encoding='utf-8').write('class DCLogic{}\n' + js + test)
print(name, len(s), 'chars;', ' '.join('%s %d/%d' % (t, len(re.findall('<' + t + r'[\s>]', tpl)), tpl.count('</' + t + '>')) for t in ['sc-if', 'sc-for', 'div', 'span', 'button', 'img', 'nav']))
sys.stdout.flush()
sys.exit(subprocess.call(['node', '_check.js']))
