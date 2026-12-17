// gen-el.js (brief 080, lane D): the same sounds made by ElevenLabs sound-generation, one take each, saved raw to snd/v2/raw-el/<name>.mp3.
// The API key is added by the network proxy (header value is a placeholder). Only the sound prompts are sent.  Run: node gen-el.js [name ...]  (existing takes are kept)
const fs = require('fs'), path = require('path'), https = require('https');
const OUT = path.join(__dirname, 'v2', 'raw-el'); fs.mkdirSync(OUT, { recursive: true });
const PRE = 'cartoon game sound effect, stylised, clean, no reverb tail: ';
const P = {   // name: [prompt, seconds]
  cutlass_1: ['a punchy toy sword thwack hitting a target, pitched woody body, very short', 0.5],
  cutlass_2: ['a snappy cartoon whack, bright click and a pitched thump, very short', 0.5],
  cutlass_3: ['a quick arcade melee hit, a bonk-like thwack with a low pitched body', 0.5],
  gun_1: ['a small toy pistol pop, like a cork popping, short and punchy', 0.5],
  gun_2: ['a cartoon cap gun pop with a tiny puff, short', 0.5],
  enemyhit_1: ['a goofy bonk on the head, wooden toy knock, short', 0.5],
  enemyhit_2: ['a comic punch hit, soft rubbery thump with a little squeak, short', 0.5],
  enemyhit_3: ['an arcade player-damage hit, short bonk with a low thud', 0.5],
  enemydeath_1: ['a quick poof of smoke as a cartoon character vanishes, a pop then a puff', 0.5],
  enemydeath_2: ['a short falling whistle ending in a little pop, cartoon defeat', 0.5],
  enemydeath_3: ['a tiny descending bloop bloop then a soft poof, video game enemy defeated', 0.5],
  crit: ['a big critical hit, a heavy thwack with a bright sparkling ting on top', 0.5],
  dodge: ['a quick swish of a character dodging, airy whoosh, short', 0.5],
  counter: ['a toy sword parry tink immediately followed by a punchy counter thwack', 0.5],
  heal: ['a soft magical healing sparkle, rising chime arpeggio', 0.7],
  coin: ['a bright two-note coin pickup ding, arcade', 0.5],
  fincut: ['a clean sword shing finishing slash with a metallic ring and a low pop', 0.5],
  band_sweep: ['a rising synth sweep that ends in a chunky impact, special move start', 0.5],
  sig_keel: ['a power move: a quick rising synth sweep then a heavy low hull thump with a metal ring', 1.2],
  sig_smoke: ['a power move: a rising synth sweep, a chunky hit, then a big puff of smoke', 1.2],
  sig_moon: ['a power move: a shimmering rising sweep, a punchy hit, then a sparkle of little bells', 1.2],
  sig_sky: ['an ultimate move: a long rising synth sweep, then a huge comic heavy boom with crackling energy', 1.6],
  boss_land: ['a giant cartoon character lands with a deep heavy BWOMP, comic and bouncy', 0.8],
  boss_swing_1: ['a big heavy cartoon whoosh of a giant anchor swinging', 0.6],
  boss_swing_2: ['a deep cartoon swoosh of a huge weapon swing', 0.6],
  boss_impact_1: ['a heavy comic impact, giant bonk with a deep thump', 0.6],
  boss_impact_2: ['a huge cartoon whack, chunky low thud', 0.6],
  boss_chainthrow_1: ['a toy chain rattling as it is thrown, light jingling clinks', 0.6],
  boss_chainthrow_2: ['a cartoon chain flying out with a whoosh and rattling links', 0.6],
  boss_yank_1: ['a comic rubbery boing as a chain is yanked tight', 0.5],
  boss_yank_2: ['a cartoon yank, springy boing with a clink', 0.5],
  boss_drag_1: ['a cartoon scraping drag along a wooden deck with chain clinks', 0.9],
  boss_drag_2: ['a comic dragging scrape with jingling chain links', 0.9],
  boss_slamcharge: ['a cartoon power charge-up, a rising buzzing whine that builds fast', 1.0],
  boss_slamimpact: ['a gigantic comic ground slam, deep BWOMP with a crash and a wobble', 1.2],
  boss_roar2: ['a big cartoon monster roar, goofy and buzzy, not an animal recording', 1.2],
  boss_roar3: ['a huge deep cartoon villain roar, growly and comic, not an animal recording', 1.5],
  death_cut: ['a big sword shing slicing a giant, a bright ring with a heavy thump', 0.5],
  death_pieces: ['cartoon pieces of armor bouncing and clattering down, bonks getting faster', 1.5],
  death_splash: ['a big cartoon splash into water with a few bubbly bloops', 1.2],
  thunder1: ['a cartoon thunder crack, a sharp krak then a short low rumble', 2.0],
  thunder2: ['a distant soft cartoon thunder rumble, short', 1.8],
  cleared: ['a happy three-note victory jingle, chiptune, short', 0.7],
  levelup: ['a level up, four quick rising notes and a sparkle, chiptune', 0.9],
  defeat: ['a comic sad trombone, wah wah wah waaah', 1.7],
  click: ['a tiny soft UI button click, toy-like tick', 0.5]
};
const { execFile } = require('child_process');
function req(name) {   // through curl: curl uses the session's HTTPS proxy, which adds the key (node's https does not use the proxy)
  return new Promise((res) => {
    const [txt, sec] = P[name], body = JSON.stringify({ text: PRE + txt, duration_seconds: Math.max(0.5, sec), prompt_influence: 0.6 }), f = path.join(OUT, name + '.mp3'), tmp = f + '.part';
    execFile('curl', ['-s', '-m', '90', '-o', tmp, '-w', '%{http_code}', '-X', 'POST', 'https://api.elevenlabs.io/v1/sound-generation', '-H', 'xi-api-key: proxy-injected', '-H', 'Content-Type: application/json', '--data-binary', body], (e, out) => {
      const code = +String(out || '0').trim(); if (code === 200) fs.renameSync(tmp, f); else { try { fs.unlinkSync(tmp); } catch (x) { } } res(code); });
  });
}
(async () => {
  const want = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(P), st = {};
  const todo = want.filter(n => !fs.existsSync(path.join(OUT, n + '.mp3')));
  for (let i = 0; i < todo.length; i += 4) { const part = todo.slice(i, i + 4); const r = await Promise.all(part.map(req)); part.forEach((n, k) => st[n] = r[k]); console.log(part.map((n, k) => n + ':' + r[k]).join(' ')); }
  fs.writeFileSync(path.join(OUT, 'status.json'), JSON.stringify({ when: new Date().toISOString(), status: st, prompts: Object.fromEntries(Object.keys(P).map(k => [k, [PRE + P[k][0], P[k][1]]])) }, null, 1));
})();
module.exports = { P };
