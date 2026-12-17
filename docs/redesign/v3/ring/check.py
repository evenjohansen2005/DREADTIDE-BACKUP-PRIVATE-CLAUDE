# Checks the board without a browser: every placeholder in the markup has a value, nothing is NaN/undefined,
# then plays a session and dumps frames (the values the page would draw) for draw.py.
import io, re, json, subprocess, sys
s = io.open('../project/Training.dc.html', encoding='utf-8').read()
js = re.search(r'<script type="text/x-dc"[^>]*>(.*?)</script>', s, re.S).group(1)
tpl = s.split('<script type="text/x-dc"')[0]
holes = sorted(set(re.findall(r'\{\{\s*([a-zA-Z$][\w$]*)(?:\.[\w$.]+)?\s*\}\}', tpl)))
loopvars = set(re.findall(r'as="(\w+)"', tpl))
top = [h for h in holes if h not in loopvars and h not in ('true', 'false')]
subs = {}
for var in loopvars:
    lst = re.search(r'list="\{\{(\w+)\}\}" as="%s"' % var, tpl).group(1)
    subs[lst] = sorted(set(re.findall(r'\{\{\s*%s\.(\w+)\s*\}\}' % var, tpl)))
test = r'''
let NOW = 1000; globalThis.performance = { now: () => NOW }; const fs = require("fs");
const c = new Component(); c.props = { sound: false }; c.state = { t: 0 }; c.forceUpdate = () => {}; c.setState = function (o) { Object.assign(this.state, o); };
const bad = (x) => x === undefined || x === null || (typeof x === "string" && /NaN|undefined|Infinity/.test(x)) || (typeof x === "number" && !isFinite(x));
function check(tag) { c.state.t = c.now(); const v = c.renderVals(); for (const k of Object.keys(v)) { const x = v[k]; if (bad(x)) throw new Error(tag + ": bad " + k + " = " + x); if (Array.isArray(x)) for (const it of x) { for (const kk of Object.keys(it)) if (bad(it[kk])) throw new Error(tag + ": bad " + k + "." + kk + " = " + it[kk]); for (const need of (SUBS[k] || [])) if (!(need in it)) throw new Error(tag + ": missing " + k + "." + need); } } return v; }
c.setup(); c.t0 = 1000; c.last = 0; let v = check("start"); const keys = Object.keys(v);
console.log("missing holes:", NEED.filter(k => !keys.includes(k)), "| unused keys:", keys.filter(k => !NEED.includes(k)));
const frames = {}; const snap = (name) => { frames[name] = JSON.parse(JSON.stringify(check(name), (k, x) => typeof x === "function" ? undefined : x)); };
// the same loop the page runs, 33 ms a step; press(p) presses when the ring is at phase p
let log = [];
function step(pressAt) { NOW += 33; const t = c.now(), dt = 0.033; c.pop *= 0.9; c.pulse *= 0.88; c.shakeAmp *= 0.82; for (let j = 0; j < 4; j++) c.rowPop[j] *= 0.88;
  if (pressAt != null && !c.used && c.phase >= pressAt) c.pressNow();
  if (t >= c.freeze) c.phase += dt / 1.7 * (c.away > 0 ? 5.5 : 1);
  if (c.phase >= 1) { c.phase -= 1; c.strike(); }
  if (c.revealAt && t >= c.revealAt) { c.revealAt = 0; c.shown = { hit: c.hit, hp: c.hp, crit: c.crit, dodge: c.dodge }; c.rows(c.cur()).forEach((on, q) => { if (on) c.rowPop[q] = 1; }); }
  c.toastList = c.toastList.filter(b => t - b.t < 1100); c.cometList = c.cometList.filter(k => t - k.t0 < 620); }
function run(seconds, pressAt, tag) { const l0 = c.cur().level; for (let i = 0; i < seconds * 30; i++) { step(pressAt); if (i % 7 === 0) check(tag); } return c.cur().level - l0; }
function until(cond, pressAt, max) { let i = 0; while (!cond() && i++ < (max || 3000)) step(pressAt); return i; }
snap("open");
until(() => c.away === 0, null); console.log("flurry done at", (c.now() / 1000).toFixed(1), "s, hits", c.cur().reps, "/", c.need(c.cur()));
until(() => c.phase > 0.45 && c.phase < 0.5, null); snap("phy_mid");
until(() => c.phase > 0.9, null); snap("phy_close");
until(() => c.now() - c.lastHit < 50 && c.now() - c.lastHit > 20, null); snap("phy_hit");
const lv0 = c.list[0].level; until(() => c.list[0].level > lv0, 0.85); step(0.85); step(0.85); snap("boom0"); for (let i = 0; i < 6; i++) step(0.85); snap("boom1"); for (let i = 0; i < 9; i++) step(0.85); snap("boom2"); for (let i = 0; i < 16; i++) step(0.85); snap("after");
console.log("first break at", (c.now() / 1000).toFixed(1), "s ->", frames.after.headText, "|", frames.after.featText);
console.log("idle 60 s: +" + run(60, null, "idle") + " levels");
console.log("perfect 60 s: +" + run(60, 0.85, "perfect") + " levels | streak", c.streak, "worth", c.worth(), "| body", c.list[0].level, "| king open", c.list[3].open);
until(() => c.phase > 0.5 && c.phase < 0.55, 0.85); snap("storm");
console.log("late press grace:", (() => { until(() => c.now() - c.lastHit < 40, null); const s0 = c.streak; step(null); c.pressNow(); return s0 + " -> " + c.streak; })());
console.log("early press:", (() => { until(() => c.phase > 0.3 && c.phase < 0.4, null); c.pressNow(); return "streak " + c.streak; })());
c.pick.arm(); until(() => c.phase > 0.9, null); snap("arm_close"); until(() => c.now() - c.lastHit < 60 && c.now() - c.lastHit > 20, null); snap("arm_hit"); console.log(frames.arm_hit.headText, "|", frames.arm_hit.featText, "|", frames.arm_hit.objLabel, "|", frames.arm_hit.leftText);
c.pick.obs(); run(4, null, "obs"); until(() => c.phase > 0.2 && c.phase < 0.25, null); snap("obs_far"); until(() => c.phase > 0.7 && c.phase < 0.74, null); snap("obs_near"); until(() => c.now() - c.lastHit < 120 && c.now() - c.lastHit > 80, null); snap("obs_dodge"); console.log(frames.obs_near.headText, "|", frames.obs_near.featText, "|", frames.obs_near.objLabel, "|", frames.obs_near.sightText);
c.pick.con(); run(6, null, "con"); until(() => c.phase > 0.9, null); snap("con_close"); until(() => c.now() - c.lastHit < 200 && c.now() - c.lastHit > 150, null); snap("con_roar"); console.log(frames.con_roar.headText, "|", frames.con_roar.featText, "|", frames.con_roar.objLabel, "|", frames.con_roar.leftText);
console.log("king +levels in 40 s perfect:", run(40, 0.85, "con2"));
c.list[0].level = 19; c.list[3].open = false; c.pick.phy(); c.toastList = []; c.pick.con(); v = check("locked"); console.log("locked click keeps:", c.sel, "| toast:", v.toasts.map(t => t.text).join(","), "| rack:", v.rack.map(r => r.lv + " [" + r.sub + "]").join(" | "));
console.log("scale:", v.scale.map(x => x.name + " " + x.lv).join(", "), "| goals:", v.goals.map(g => g.at + " " + g.text).join("; "));
fs.writeFileSync("frames.json", JSON.stringify(frames));
'''.replace('NEED', json.dumps(top)).replace('SUBS', json.dumps(subs))
io.open('_check.js', 'w', encoding='utf-8').write('class DCLogic{}\n' + js + test)
print(len(s), 'chars;', ' '.join('%s %d/%d' % (t, len(re.findall('<' + t + r'[\s>]', tpl)), tpl.count('</' + t + '>')) for t in ['sc-if', 'sc-for', 'div', 'span', 'button', 'svg', 'path', 'nav']))
sys.stdout.flush()
sys.exit(subprocess.call(['node', '_check.js']))
