# Checks the roll-moment board without a browser: drives its own timer through single rolls, a roll of ten and every rarity.
import io, re, json, subprocess, sys
s = io.open('../project/RollMoment.dc.html', encoding='utf-8').read()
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
const mk = (props) => { const c = new Component(); c.props = Object.assign({ sound: false, nextRoll: "by the odds", speed: "full show" }, props || {}); c.state = { t: 0 }; c.forceUpdate = () => {}; c.setState = function (o) { Object.assign(this.state, o); }; return c; };
const c = mk();
const bad = (x) => x === undefined || x === null || (typeof x === "string" && /NaN|undefined|Infinity/.test(x)) || (typeof x === "number" && !isFinite(x));
function check(tag, comp) { const v = (comp || c).renderVals(); for (const k of Object.keys(v)) { const x = v[k]; if (bad(x)) throw new Error(tag + ": bad " + k + " = " + x); if (Array.isArray(x)) for (const it of x) for (const kk of Object.keys(it)) if (bad(it[kk])) throw new Error(tag + ": bad " + k + "." + kk + " = " + it[kk]); } return v; }
let v = check("before mount"); const keys = Object.keys(v), NEEDK = __NEED__, SUB = __SUBS__;
console.log("missing holes:", NEEDK.filter(k => !keys.includes(k)), "| unused keys:", keys.filter(k => !NEEDK.includes(k)));
for (const lst of Object.keys(SUB)) { const one = v[lst] && v[lst][0]; if (one) { const miss = SUB[lst].filter(k => !(k in one)); if (miss.length) throw new Error("list " + lst + " lacks " + miss); } }
c.componentDidMount(); const T = TICK;
const step = (comp, tick) => { NOW += 16; tick(); };
function until(cond, max, comp, tick) { let i = 0; while (!cond() && i++ < (max || 4000)) { step(comp || c, tick || T); if (i % 4 === 0) check("until", comp || c); } return i * 0.016; }
until(() => false, 60);
const seen = [];
for (let n = 0; n < 3; n++) {
  c.onRoll(); const levels = []; let last = -2;
  const tc = until(() => { if (c.L !== last) { last = c.L; levels.push(c.L); } return c.stage === "show" || c.stage === "pop"; });
  v = check("after roll"); for (const lst of Object.keys(SUB)) { const one = v[lst] && v[lst][0]; if (one) { const miss = SUB[lst].filter(k => !(k in one)); if (miss.length) throw new Error("list " + lst + " lacks " + miss); } }
  seen.push("single " + c.res.name + " (" + c.R[c.res.r][0] + ") in " + tc.toFixed(2) + "s -> " + c.stage + " | levels " + levels.join(">") + " | beaten " + (c.beatenAt > 0));
  if (c.stage === "show") { until(() => c.renderVals().btnStyle === "opacity:1"); v = check("show"); seen.push("   moves: " + v.moves.map(m => m.name + " " + m.pct).join(", ") + " | " + v.oldDmg + " > " + v.newDmg + " " + v.deltaPct + " | " + v.verdict); (c.better ? c.onEat : c.onToss)(); }
  until(() => c.stage === "idle");
}
console.log(seen.join("\n")); v = check("x"); console.log("you now:", v.myName, v.myDmg, "| stash:", v.stashText, "| tokens", c.tokens, "| hanging", v.hang.length);
c.onRoll10(); let maxUp = 0, sizes = []; const tb = until(() => { const up = c.lots.filter(l => !l.open).length; if (c.stage === "climb" && sizes[sizes.length - 1] !== up) sizes.push(up); return c.stage === "show" || c.stage === "pop"; });
v = check("ten"); console.log("roll 10:", tb.toFixed(2) + "s, still climbing per beat:", sizes.join(">"), "| best", c.res.name, "| tally", c.tally.join(","), "| rungs tally", v.rungs.map(r => r.tally || "-").join(" "), "| stage", c.stage);
if (c.stage === "show") { until(() => c.renderVals().btnStyle === "opacity:1"); c.onStash(); } until(() => c.stage === "idle"); console.log("after ten: tokens", c.tokens, "stash", check("y").stashText);
for (const fate of ["Common", "Uncommon", "Rare", "Epic", "Legendary", "Mythical", "Secret"]) {
  c.props.nextRoll = fate; c.onRoll(); const t1 = until(() => c.stage === "show" || c.stage === "pop"); const stg = c.stage, nm = c.res.name, fxn = c.fxList.length; if (stg === "show") { until(() => c.renderVals().btnStyle === "opacity:1"); v = check(fate); c.onToss(); } until(() => c.stage === "idle");
  console.log(fate.padEnd(10), t1.toFixed(2) + "s ->", stg.padEnd(5), nm.padEnd(22), "particles", fxn, stg === "show" ? "| passive: " + (v.hasPassive ? v.passive : "-") : "");
}
c.props.nextRoll = "Secret"; c.onRoll10(); const ts = until(() => c.stage === "show"); console.log("ten with a Secret:", ts.toFixed(2) + "s, best", c.res.name); c.onEat(); until(() => c.stage === "idle");
c.props.nextRoll = "by the odds"; c.props.speed = "quick"; c.onRoll(); c.onSkip(); const tq = until(() => c.stage === "show" || c.stage === "pop"); console.log("quick + skip:", tq.toFixed(2) + "s", c.res.name); if (c.stage === "show") { until(() => c.renderVals().btnStyle === "opacity:1"); c.onToss(); } until(() => c.stage === "idle");
let g = 0; while (c.tokens > 0 && g++ < 30) { c.onRoll10(); until(() => c.stage === "show" || c.stage === "pop"); if (c.stage === "show") { until(() => c.renderVals().btnStyle === "opacity:1"); c.onToss(); } until(() => c.stage === "idle"); }
v = check("empty"); console.log("empty:", v.showEmpty, "tokens", c.tokens, "lots", v.lots.length); c.onMore(); console.log("after refill:", c.tokens);
'''.replace('__NEED__', json.dumps(top)).replace('__SUBS__', json.dumps(subs))
io.open('_check.js', 'w', encoding='utf-8').write('class DCLogic{}\n' + js + test)
print(len(s), 'chars;', ' '.join('%s %d/%d' % (t, len(re.findall('<' + t + r'[\s>]', tpl)), tpl.count('</' + t + '>')) for t in ['sc-if', 'sc-for', 'div', 'span', 'button', 'img', 'nav']))
sys.stdout.flush()
sys.exit(subprocess.call(['node', '_check.js']))
