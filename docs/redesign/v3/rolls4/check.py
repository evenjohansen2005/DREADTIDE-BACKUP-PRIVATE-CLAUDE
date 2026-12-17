# Checks the Rolls board without a browser: every hole filled, nothing NaN, and a play-through of every path.
import io, re, json, subprocess, sys
s = io.open('../project/Rolls.dc.html', encoding='utf-8').read()
js = re.search(r'<script type="text/x-dc"[^>]*>(.*?)</script>', s, re.S).group(1)
tpl = s.split('<script type="text/x-dc"')[0]
loops = re.findall(r'list="\{\{(\w+)\}\}" as="(\w+)"', tpl)
assert len(set(v for _, v in loops)) == len(loops), 'a loop variable is used twice: ' + str(loops)
loopvars = set(v for _, v in loops)
holes = sorted(set(re.findall(r'\{\{\s*([a-zA-Z$][\w$]*)(?:\.[\w$.]+)?\s*\}\}', tpl)))
top = [h for h in holes if h not in loopvars and h not in ('true', 'false')]
subs = {lst: sorted(set(re.findall(r'\{\{\s*%s\.(\w+)\s*\}\}' % var, tpl))) for lst, var in loops}
test = r'''
let NOW = 1000, TICK = null; globalThis.performance = { now: () => NOW }; globalThis.setInterval = (fn) => { TICK = fn; return 1; }; globalThis.clearInterval = () => {}; globalThis.setTimeout = (fn) => 0;
const mk = (props) => { const c = new Component(); c.props = Object.assign({ sound: false, nextRoll: "by the odds" }, props || {}); c.state = { t: 0 }; c.forceUpdate = () => {}; c.setState = (x) => { c.state = x; }; return c; };
const bad = (x) => x === undefined || x === null || (typeof x === "string" && /NaN|undefined|Infinity/.test(x)) || (typeof x === "number" && !isFinite(x));
const NEEDK = __NEED__, SUB = __SUBS__;
function check(tag, c) { const v = c.renderVals(); for (const k of Object.keys(v)) { const x = v[k]; if (bad(x)) throw new Error(tag + ": bad " + k + " = " + x); if (Array.isArray(x)) for (const o of x) for (const kk of Object.keys(o)) if (bad(o[kk])) throw new Error(tag + ": bad " + k + "." + kk + " = " + o[kk]); }
  for (const lst of Object.keys(SUB)) { const one = v[lst] && v[lst][0]; if (one) { const miss = SUB[lst].filter(k => !(k in one)); if (miss.length) throw new Error(tag + ": list " + lst + " lacks " + miss); } }
  return v; }
function run(props) { const c = mk(props); let v = check("before mount", c); c.componentDidMount(); const T = TICK;
  const until = (cond, max) => { let i = 0; while (!cond() && i++ < (max || 6000)) { NOW += 16; T(); if (i % 5 === 0) check("until " + c.stage, c); } if (!max && i >= 6000) throw new Error("stuck in " + c.stage); return i * 0.016; };
  return { c, until, v }; }
let { c, until, v } = run();
const keys = Object.keys(v); console.log("missing holes:", NEEDK.filter(k => !keys.includes(k)), "| unused keys:", keys.filter(k => !NEEDK.includes(k)));
until(() => false, 60);
const names = () => c.slots.map(i => i < 0 ? "-" : c.items[i].name).join(" | ");
console.log("start:", names(), "| tokens", c.tokens, "| luck", c.luck(), "| rates", c.rates().map(x => x.toFixed(2)).join(" "));
// three single rolls: Epic (use it, replacing a Rare: needs two taps), Common (weak: goes by itself), Legendary (stash it)
c.onRoll(); let t1 = until(() => c.stage === "show"); until(() => c.live()); v = check("show", c);
console.log("1) " + c.res.name + " in " + t1.toFixed(2) + "s | new:", v.showNew, "| moves", v.moves.length, "| hit", v.oldDmg, v.newDmg, v.delta, "|", v.verdict, "| use:", v.useText, "/", v.useSub);
c.onTap[0](); v = check("armed", c); console.log("   first tap arms:", v.useText, "/", v.useSub, "| stage", c.stage); c.onTap[0](); console.log("   second tap places:", c.stage); until(() => c.stage === "idle"); console.log("   now:", names(), "| undo:", check("u", c).showUndo, check("u", c).undoText);
c.onUndo(); console.log("   after TAKE IT BACK: stage", c.stage, "|", names()); until(() => c.live()); c.onTap[0](); c.onTap[0](); until(() => c.stage === "idle");
c.onRoll(); t1 = until(() => c.stage === "pop" || c.stage === "show"); console.log("2) " + c.res.name + " in " + t1.toFixed(2) + "s ->", c.stage, "|", check("pop", c).popNote); until(() => c.stage === "idle");
c.onRoll(); t1 = until(() => c.stage === "show"); until(() => c.live()); v = check("show3", c); console.log("3) " + c.res.name + " in " + t1.toFixed(2) + "s | stash:", v.stashText, "/", v.stashSub); c.onStash(); console.log("   stash tap:", c.stage, check("s", c).stashSub); if (c.stage === "show") c.onStash(); until(() => c.stage === "idle"); console.log("   now:", names());
// look at the stash, swap, let one go, take it back
c.onTap[1](); v = check("sel", c); console.log("look at stash 1:", v.nameText, "| swap shown:", v.showSwap, "|", v.c1_hint); c.onUseSel(); console.log("   after USE THIS ONE:", names());
c.onTap[1](); c.onDropSel(); v = check("drop", c); console.log("   let go (first tap):", v.dropSelText, "|", names()); c.onDropSel(); console.log("   second tap:", names(), "| undo:", check("d", c).undoText); c.onUndo(); console.log("   took it back:", names());
c.onTap[2](); console.log("stash 2 locked:", check("l", c).tipText); c.onTap[2](); console.log("   again:", check("l", c).tipText, "| pass2", c.pass2);
// ten at once
c.onN[3](); c.onRoll(); let sizes = []; const tb = until(() => { const up = c.lots.filter(l => !l.open).length; if (c.stage === "climb" && sizes[sizes.length - 1] !== up) sizes.push(up); return c.stage === "show" || c.stage === "pop"; });
v = check("ten", c); console.log("roll 10:", tb.toFixed(2) + "s, still climbing:", sizes.join(">"), "| best", c.res.name, "| minis", v.minis.length, "| stage", c.stage); if (c.stage === "show") { until(() => c.live()); c.onGo(); c.onGo(); } until(() => c.stage === "idle");
// every rarity, forced
c.onN[0]();
for (const fate of ["Common", "Uncommon", "Rare", "Epic", "Legendary", "Mythical", "Secret"]) {
  c.props.nextRoll = fate; c.onRoll(); const tt = until(() => c.stage === "show" || c.stage === "pop"); const stg = c.stage; v = check(fate, c);
  let line = fate.padEnd(10) + tt.toFixed(2) + "s -> " + stg.padEnd(5) + c.res.name.padEnd(28) + "particles " + c.fxList.length + " back " + v.fxBack.length + " front " + v.fxFront.length;
  if (stg === "show") { until(() => c.live()); v = check(fate + " live", c); line += " | passive " + v.hasPassive + " | shout " + (v.shout !== "display:none"); c.onGo(); if (c.stage === "show") c.onGo(); }
  until(() => c.stage === "idle"); console.log(line);
}
c.props.nextRoll = "by the odds"; c.onSpeed(); c.onSpeed(); c.onRoll(); const tq = until(() => c.stage === "show" || c.stage === "pop"); console.log("instant:", tq.toFixed(2) + "s", c.res.name); if (c.stage === "show") { until(() => c.live()); c.onGo(); c.onGo(); } until(() => c.stage === "idle");
c.onOdds(); v = check("odds", c); console.log("odds view:", v.showOdds, v.pities.map(p => p.name + " " + p.left).join(", "), "|", v.rates.map(r => r.odds).join(" / "), "|", v.pityLine);
// spend down to nothing
c.onPower(); c.onN[3](); c.tokens = 12; let g = 0; while (c.tokens > 0 && g++ < 5) { c.onRoll(); until(() => c.stage === "show" || c.stage === "pop"); if (c.stage === "show") { until(() => c.live()); c.onGo(); if (c.stage === "show") c.onGo(); } until(() => c.stage === "idle"); }
v = check("empty", c); console.log("empty:", v.rollText, "/", v.rollSub, "| tokens", c.tokens); c.onRoll(); console.log("after the button:", c.tokens);
// a new player
({ c, until, v } = run({ newPlayer: true })); console.log("new player:", v.c0_name, "/", v.c0_hint, "| panel power:", v.showPower, "odds:", v.showOdds, "| roll:", v.rollText, v.rollSub);
c.onRoll(); until(() => c.stage === "show"); until(() => c.live()); v = check("np", c); console.log("   first roll:", c.res.name, "| use:", v.useText, "/", v.useSub, "| new:", v.showNew); c.onTap[0](); until(() => c.stage === "idle"); console.log("   now uses:", c.items[c.slots[0]].name, "| undo:", check("np2", c).showUndo);
'''.replace('__NEED__', json.dumps(top)).replace('__SUBS__', json.dumps(subs))
io.open('_check.js', 'w', encoding='utf-8').write('class DCLogic{}\n' + js + test)
print(len(s), 'chars;', ' '.join('%s %d/%d' % (t, len(re.findall('<' + t + r'[\s>]', tpl)), tpl.count('</' + t + '>')) for t in ['sc-if', 'sc-for', 'div', 'span', 'button', 'img', 'nav']))
sys.stdout.flush()
sys.exit(subprocess.call(['node', '_check.js']))
