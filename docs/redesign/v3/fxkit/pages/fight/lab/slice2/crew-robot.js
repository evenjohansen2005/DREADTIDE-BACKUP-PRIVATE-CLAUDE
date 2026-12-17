/* CREW ROBOT (brief 307-A, extended by brief 310-A): the fight shows YOUR crew and YOUR fruit, and every crew/fruit MOVE looks right IN THE REAL FIGHT.
   Run from the repo root:  node docs/redesign/v3/fxkit/pages/fight/lab/slice2/crew-robot.js [outdir] [base] [moves|decks|all]   (default all; outdir default: scratchpad below)
   PART 1 "decks" (307-A): for 4 deck pairs x 3 fruit states: PLAYER.crew.deck / PLAYER.fruit are set through the page and saved (SHELL.save), the fight is reloaded with
     ?chest=2&game=1, a screenshot at 4 s, then the CREW card and the FRUIT card are filled (SLICE.test.charge) and tapped (SLICE.tap); 'card' events are logged.
     Writes crew-sheet.png (the 4 deck shots) and crew-strip.png (16 frames at 50 ms of ONE STROKE, Kuroshio in front).
   PART 2 "moves" (310-A): each of the 13 moves (5 fruits by the captain, 8 crew moves by the front mate) in the real fight, wave 2 (three regulars at rest), in its HIT form
     and its KILL form (the front enemy set to 20% first), plus the Warden (wave 5) once with a fruit (UNDERTOW) and once with a mate (ONE STROKE).
     The game is held at the band (SLICE.test.holdOn('band')) and stepped 33 ms of world time per frame (SLICE.test.adv) until the clip is over + 300 ms.
     Per frame (SLICE.test.cf()): enemies alive vs the clip's foes (unmapped = a clip foe with no live enemy = an extra figure: must be 0), stale sprite deaths
     (a split/shatter cut from a foe that is not in the fight: must be 0), every crew id drawn exactly once (deck figure + the clip's own copy), number boxes on screen
     (two numbers overlapping by > 25% of the smaller, or side by side on one line less than 12 px apart = a pile).
     Writes mv-<id>-<form>.png (16 frames evenly over the WHOLE move, band start to clip end, real ms printed), mv-sheet.png (one key frame each),
     reel.mp4 (the 13 HIT forms + the 2 Warden cases at 30 fps, labelled, from the real fight frames) and crew-robot-moves.json.
   Exit 1 on a page error or a failed check. */
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path'); const { execFileSync } = require('child_process');
const OUT = process.argv[2] || '/tmp/claude-0/s/221222728680/scratchpad/cr', BASE = process.argv[3] || 'http://127.0.0.1:8765/', MODE = process.argv[4] || 'all';
const FIGHT = BASE + 'fxkit/pages/fight/lab/slice2/index.html?chest=2&game=1';
const DECKS = [['wren', 'sorrel'], ['kuroshio', 'biscuit'], ['knox', 'nettle'], ['marrow', 'barnaby']], FRUITS = [null, { id: 'gulls', stars: 1 }, { id: 'moonfall', stars: 1 }];
const MOVES = [['gulls', 'fruit', 'GULLS'], ['salt', 'fruit', 'SALT STATUES'], ['undertow', 'fruit', 'UNDERTOW'], ['lantern', 'fruit', 'LANTERN'], ['moonfall', 'fruit', 'MOONFALL'],
  ['knox', 'crew', 'ANCHOR UPPERCUT'], ['vesper', 'crew', 'CHECKMATE'], ['nettle', 'crew', 'STING OPERATION'], ['fathom', 'crew', 'ECHO'], ['kuroshio', 'crew', 'ONE STROKE'],
  ['marrow', 'crew', 'UNSEAL'], ['barnaby', 'crew', 'STILL GOT IT'], ['biscuit', 'crew', 'SNACK TIME']];
// Pillow resolves font names in the system font directories, including Windows Fonts.
const FONT = process.platform === 'win32' ? 'arialbd.ttf' : 'DejaVuSans-Bold.ttf';
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); const b = await chromium.launch(), rows = []; let bad = 0;
  const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } }), p = await ctx.newPage(); let errs = [];
  p.on('pageerror', e => errs.push('pageerror ' + String(e).slice(0, 200))); p.on('console', m => { if (m.type() === 'error') errs.push('console ' + m.text().slice(0, 160)); });
  p.on('response', r => { if (r.status() >= 400) errs.push(r.status() + ' ' + r.url().split('/').slice(-2).join('/')); });
  const ready = () => p.waitForFunction(() => window.SLICE && SLICE.ready && window.HUD && HUD.ready && window.SHELL_FIGHT && SHELL_FIGHT.ready, null, { timeout: 40000 });
  await p.goto(FIGHT); await ready();
  const set = async (deck, fruit, fight) => { await p.evaluate(([d, f, fg]) => { const own = {}; d.forEach(id => own[id] = { stars: 0, copies: 1 }); PLAYER.crew = { owned: own, deck: d }; PLAYER.fruit = f; PLAYER.fight = fg;   /* null = wave 1 (the saved progress is reset) */ PLAYER.changed('crew'); SHELL.save(); }, [deck, fruit, fight || null]);
    errs = []; await p.reload(); await ready(); };
  if (MODE === 'all' || MODE === 'decks') {
    for (const deck of DECKS) for (const fruit of FRUITS) {
      await set(deck, fruit); await p.evaluate(() => SLICE.on('card', d => (window.__cards = window.__cards || []).push(d)));
      await p.waitForTimeout(4000); const tag = deck.join('+') + '_' + (fruit ? fruit.id : 'none');
      if (fruit === null) await p.screenshot({ path: path.join(OUT, 'deck-' + deck.join('+') + '.png') });
      const st = await p.evaluate(() => { const s = SLICE.state(); return { crew: s.crew.map(c => c.id + ':' + c.role + (c.healer ? '+heal' : '')), cards: s.cards.map(c => ({ slot: c.slot, key: c.key, name: c.name, own: c.own, clip: c.clip, locked: c.locked, pic: !!c.pic })) }; });
      const fired = {}; for (const i of [1, 2]) { fired[i] = await p.evaluate(i => { SLICE.test.charge(i); return SLICE.tap(i); }, i); await p.waitForTimeout(3500); }
      const ev = await p.evaluate(() => ({ cards: (window.__cards || []).map(d => d.i + ':' + d.form), log: SLICE.log().filter(l => l.e === 'card' || l.e === 'crew_cut').map(l => l.e + ' ' + l.v).slice(-8), err: SLICE.test.errors().slice(0, 3), cd: window.CREWDECK ? CREWDECK.test.errors() : 'no CREWDECK', ppl: (PEOPLE.errors || []).slice(0, 3) }));
      const row = { tag, drawn: st.crew, card2: st.cards[1].name + ' [' + st.cards[1].slot + '] ' + (st.cards[1].own ? 'OWN ' : 'stand-in ') + st.cards[1].clip, card3: st.cards[2].name + ' [' + st.cards[2].slot + '] ' + (st.cards[2].locked ? 'LOCKED' : (st.cards[2].own ? 'OWN ' : 'stand-in ') + st.cards[2].clip), pics: st.cards.map(c => c.pic ? 1 : 0).join(''), tap: fired, events: ev.cards, log: ev.log, sliceErr: ev.err, deckErr: ev.cd, peopleErr: ev.ppl, pageErr: errs.slice(0, 4) };
      rows.push(row); console.log(JSON.stringify(row)); if (errs.filter(e => !/Failed to load resource/.test(e)).length || ev.err.length) bad++;
    }
    /* the strip: ONE STROKE (Kuroshio in front), 16 frames at 50 ms of world time from the band */
    await set(['kuroshio', 'biscuit'], { id: 'moonfall', stars: 1 }); await p.waitForTimeout(2500);
    await p.evaluate(() => { SLICE.setAuto(false); SLICE.test.charge(1); SLICE.test.holdOn('band'); SLICE.tap(1); });
    await p.waitForFunction(() => SLICE.test.held(), null, { timeout: 25000, polling: 20 }).catch(() => console.log('strip: the band never held'));
    await p.evaluate(ms => SLICE.test.adv(ms), 300);
    for (let i = 0; i < 16; i++) { await p.screenshot({ path: path.join(OUT, 'strip-' + String(i).padStart(2, '0') + '.png'), clip: { x: 0, y: 92, width: 1280, height: 424 } }); await p.evaluate(ms => SLICE.test.adv(ms), 50); }
    await p.evaluate(() => { SLICE.test.hold(false); SLICE.setAuto(true); });
    fs.writeFileSync(path.join(OUT, 'crew-robot.json'), JSON.stringify(rows, null, 1));
    const py = `import sys,os
from PIL import Image, ImageDraw
o=sys.argv[1]
d=[os.path.join(o,'deck-'+n+'.png') for n in sys.argv[2].split(',')]
W=Image.new('RGB',(1280,720))
for i,f in enumerate(d):
  im=Image.open(f).convert('RGB').resize((640,360),Image.NEAREST); W.paste(im,((i%2)*640,(i//2)*360)); ImageDraw.Draw(W).text(((i%2)*640+8,(i//2)*360+4),os.path.basename(f)[5:-4].upper(),fill=(255,255,0))
W.save(os.path.join(o,'crew-sheet.png'))
S=Image.new('RGB',(2560,848))
for i in range(16):
  im=Image.open(os.path.join(o,'strip-%02d.png'%i)).convert('RGB').resize((640,212),Image.NEAREST); x,y=(i%4)*640,(i//4)*212; S.paste(im,(x,y)); ImageDraw.Draw(S).text((x+6,y+4),'band +%d ms'%(300+i*50),fill=(255,255,0))
S.save(os.path.join(o,'crew-strip.png'))`;
    fs.writeFileSync(path.join(OUT, 'sheet.py'), py); execFileSync('python3', ['-I', path.join(OUT, 'sheet.py'), OUT, DECKS.map(d => d.join('+')).join(',')], { stdio: 'inherit' });
    console.log('decks: cases', rows.length, 'with errors', bad, '->', path.join(OUT, 'crew-sheet.png'), path.join(OUT, 'crew-strip.png'));
  }
  if (MODE === 'all' || MODE === 'moves') {
    const FR = path.join(OUT, 'frames'); fs.mkdirSync(FR, { recursive: true }); const res = [], reel = [], sheet = [];
    const cases = []; MOVES.forEach(m => ['hit', 'kill'].forEach(form => cases.push({ id: m[0], kind: m[1], name: m[2], form, boss: false })));
    cases.push({ id: 'undertow', kind: 'fruit', name: 'UNDERTOW', form: 'boss', boss: true }); cases.push({ id: 'kuroshio', kind: 'crew', name: 'ONE STROKE', form: 'boss', boss: true });
    const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null; if (ONLY) for (let i = cases.length - 1; i >= 0; i--) if (!ONLY.includes(cases[i].id) && !ONLY.includes(cases[i].id + '-' + cases[i].form)) cases.splice(i, 1);   // ONLY=kuroshio,salt-kill (a quick look)
    for (const cs of cases) {
      const deck = cs.kind === 'crew' ? [cs.id, cs.id === 'wren' ? 'sorrel' : 'wren'] : ['wren', 'sorrel'], fruit = cs.kind === 'fruit' ? { id: cs.id, stars: 1 } : { id: 'gulls', stars: 1 };
      await set(deck, fruit, { lv: 4, xp: 0, xpMax: 100, wave: cs.boss ? 5 : 2, best: cs.boss ? 5 : 2 });
      const slot = cs.kind === 'crew' ? 1 : 2, tag = cs.id + '-' + cs.form, row = { tag, name: cs.name, frames: 0 };
      await p.evaluate(() => { SLICE.setAuto(false); });
      const okRest = await p.waitForFunction(boss => boss ? !!(SLICE.state().phase === 'boss' && SLICE.test.boss() && SLICE.test.boss().st !== 'enter') : SLICE.test.rest(), cs.boss, { timeout: 30000, polling: 50 }).then(() => true).catch(() => false);
      if (!okRest) { row.fail = 'never at rest'; res.push(row); console.log(JSON.stringify(row)); bad++; continue; }
      if (cs.boss) await p.waitForTimeout(1500);
      row.aliveBefore = await p.evaluate(f => { if (f === 'kill') SLICE.test.hpFront(0.2); return SLICE.test.cf().alive; }, cs.form);
      await p.evaluate(i => { SLICE.test.charge(i); SLICE.test.holdOn('band'); SLICE.tap(i); }, slot);
      const held = await p.waitForFunction(() => SLICE.test.held(), null, { timeout: 25000, polling: 10 }).then(() => true).catch(() => false);
      if (!held) { row.fail = 'band never held'; res.push(row); console.log(JSON.stringify(row)); bad++; continue; }
      let ms = 0, seen = false, after = 0; const fr = [], info = []; row.maxUnmapped = 0; row.maxStale = 0; row.drawBad = 0; row.pile = 0; row.pileEx = null; row.minAlive = 99; row.clipFoes = 0;
      while (ms < 9000) {
        const ci = await p.evaluate(() => SLICE.test.cf());
        if (ci.on) { if (!seen) row.aliveAtFire = ci.alive; seen = true; row.key = ci.key; row.formSeen = ci.form; row.end = ci.end; row.clipFoes = Math.max(row.clipFoes, ci.clipFoes); row.maxUnmapped = Math.max(row.maxUnmapped, ci.unmapped); row.maxStale = Math.max(row.maxStale, ci.stale); row.hx0 = ci.hx0; if (ci.stg) row.stg = ci.stg; }
        if (ci.on && ci.inClip) { row.minAlive = Math.min(row.minAlive, ci.alive);
          const ids = deck; ids.forEach(id => { const n = ci.deck.filter(x => x === id).length + ci.clipMates.filter(x => x === id).length; if (n !== 1) { row.drawBad++; if (!row.drawEx) row.drawEx = { ms, id, deck: ci.deck, clip: ci.clipMates }; } }); }
        const B = ci.nums.filter(n => !n.gold); for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) { const a = B[i], c = B[j], ix = Math.min(a.x + a.w / 2, c.x + c.w / 2) - Math.max(a.x - a.w / 2, c.x - c.w / 2), iy = Math.min(a.y + a.h / 2, c.y + c.h / 2) - Math.max(a.y - a.h / 2, c.y - c.h / 2);
          if ((ix > 0 && iy > 0 && ix * iy > 0.25 * Math.min(a.w * a.h, c.w * c.h)) || (ix > -12 && iy > 0.6 * Math.min(a.h, c.h))) {   /* overlap, or side by side on one line (reads as one long number) */ row.pile++; if (!row.pileEx) row.pileEx = { ms, a: a.s, b: c.s }; } }
        const f = path.join(FR, tag + '-' + String(fr.length).padStart(4, '0') + '.jpg'); await p.screenshot({ path: f, type: 'jpeg', quality: 82 }); fr.push(f); info.push(ms);
        if (seen && !ci.on) { after += 33; if (after > 300) break; }
        await p.evaluate(d => SLICE.test.adv(d), 33); ms += 33;
      }
      row.frames = fr.length; row.realMs = ms; row.aliveAfterStart = row.minAlive === 99 ? null : row.minAlive;
      const st = await p.evaluate(() => ({ err: SLICE.test.errors().slice(-3), cd: window.CREWDECK ? CREWDECK.test.errors() : [] }));
      row.sliceErr = st.err; row.deckErr = st.cd; row.pageErr = errs.slice(0, 3);
      /* aliveAtFire: enemies alive when the clip is built (one may die to a basic between the tap and the band) */ row.countOk = cs.boss ? row.maxUnmapped === 0 : (row.clipFoes === Math.min(3, row.aliveAtFire) && row.maxUnmapped === 0);   // the clip has exactly the fight's enemies
      row.ok = !!(seen && row.countOk && row.maxStale === 0 && row.drawBad === 0 && !row.pageErr.length && !row.sliceErr.length);
      if (!row.ok) bad++; res.push(row); console.log(JSON.stringify(row));
      await p.evaluate(() => { SLICE.test.hold(false); });
      /* the strip: 16 frames evenly over the whole move (band start .. clip end) */
      const pick = []; for (let i = 0; i < 16; i++) pick.push(Math.round(i * (fr.length - 1) / 15));
      execFileSync('python3', ['-I', '-c', `import sys,json
from PIL import Image, ImageDraw, ImageFont
out, items, title = sys.argv[1], json.loads(sys.argv[2]), sys.argv[3]; F = ImageFont.truetype('${FONT}', 18); T = ImageFont.truetype('${FONT}', 26)
w2, h2 = 640, 212; S = Image.new('RGB', (4 * w2, 4 * h2 + 40), (12, 10, 20)); d = ImageDraw.Draw(S); d.text((10, 6), title, fill=(255, 210, 60), font=T)
for i, (f, lab) in enumerate(items):
    im = Image.open(f).convert('RGB').crop((0, 92, 1280, 516)).resize((w2, h2), Image.NEAREST); x, y = (i % 4) * w2, 40 + (i // 4) * h2; S.paste(im, (x, y)); d.text((x + 6, y + 4), lab, fill=(255, 255, 0), font=F)
S.save(out)`, path.join(OUT, 'mv-' + tag + '.png'), JSON.stringify(pick.map(k => [fr[k], '+' + info[k] + ' ms'])), cs.name + '  (' + cs.form.toUpperCase() + ')  real fight, ' + ms + ' ms from the band'], { stdio: 'inherit' });
      if (cs.form !== 'kill') { reel.push({ frames: fr, label: cs.name + (cs.boss ? '  vs THE WARDEN' : '') }); sheet.push({ f: fr[Math.round(fr.length * (cs.kind === 'crew' ? 0.55 : 0.5))], label: cs.name + ' (' + cs.form + ')' }); }
    }
    fs.writeFileSync(path.join(OUT, 'crew-robot-moves.json'), JSON.stringify(res, null, 1));
    execFileSync('python3', ['-I', '-c', `import sys,json
from PIL import Image, ImageDraw, ImageFont
out, items = sys.argv[1], json.loads(sys.argv[2]); F = ImageFont.truetype('${FONT}', 22)
w2, h2, cols = 640, 360, 3; rows = (len(items) + cols - 1) // cols; S = Image.new('RGB', (cols * w2, rows * (h2 + 30)), (12, 10, 20)); d = ImageDraw.Draw(S)
for i, it in enumerate(items):
    im = Image.open(it['f']).convert('RGB').resize((w2, h2), Image.LANCZOS); x, y = (i % cols) * w2, (i // cols) * (h2 + 30); S.paste(im, (x, y + 30)); d.text((x + 6, y + 3), it['label'], fill=(255, 210, 60), font=F)
S.save(out)`, path.join(OUT, 'mv-sheet.png'), JSON.stringify(sheet)], { stdio: 'inherit' });
    /* the reel: every HIT form + the Warden, labelled, 30 fps */
    const RD = path.join(OUT, 'reel'); fs.rmSync(RD, { recursive: true, force: true }); fs.mkdirSync(RD); let k = 0; const list = [];
    reel.forEach(r => r.frames.forEach(f => list.push([f, r.label, path.join(RD, String(k++).padStart(5, '0') + '.jpg')])));
    fs.writeFileSync(path.join(OUT, 'reel.json'), JSON.stringify(list));
    execFileSync('python3', ['-I', '-c', `import sys,json
from PIL import Image, ImageDraw, ImageFont
F = ImageFont.truetype('${FONT}', 30)
for src, lab, dst in json.load(open(sys.argv[1])):
    im = Image.open(src).convert('RGB'); d = ImageDraw.Draw(im); d.rectangle([0, 0, 1280, 44], fill=(10, 14, 32)); d.text((16, 6), lab, fill=(255, 210, 60), font=F); im.save(dst, quality=88)`, path.join(OUT, 'reel.json')], { stdio: 'inherit' });
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '30', '-i', path.join(RD, '%05d.jpg'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', path.join(OUT, 'reel.mp4')]);
    console.log('moves: cases', res.length, 'failed', res.filter(r => !r.ok).length, 'reel frames', list.length, '(' + (list.length / 30).toFixed(1) + ' s) ->', path.join(OUT, 'reel.mp4'), path.join(OUT, 'mv-sheet.png'));
  }
  if (MODE === 'all' || MODE === 'afk') {   /* brief 310-A: the AFK rate (ECONOMY CALLS 10): AUTO on, 4x test speed, from wave 1 (sea 1) and from wave 6 (sea 2), the sums reset; read after ~130 s of game time (the decayed active-time sum >= 120 s) */
    const out = [];
    for (const st of [{ wave: 1, lv: 1 }, { wave: 6, lv: 9 }]) {
      await set(['wren', 'sorrel'], { id: 'gulls', stars: 1 }, { lv: st.lv, xp: 0, xpMax: 100, wave: st.wave, best: st.wave });
      await p.evaluate(() => { SLICE.setAuto(true); SLICE.test.fast(4); });
      let r = null; for (let k = 0; k < 60; k++) { await p.waitForTimeout(1000); r = await p.evaluate(() => ({ afk: SLICE.test.afk(), s: SLICE.state() })); if (r.afk && r.afk.sums.t >= 120000) break; }
      // A boss can pause at a chest. Reapply AUTO to request a normal PROG save after sampling.
      // Compare the stored rate against its own window. The live counter may have advanced.
      const previous = await p.evaluate(() => {
        SLICE.test.fast(1);
        const saved = PLAYER.afkPerHour;
        SLICE.setAuto(true);
        return saved;
      });
      await p.waitForTimeout(400);
      const w = await p.evaluate(() => ({ afk: SLICE.test.afk(), saved: PLAYER.afkPerHour, snap: PLAYER.fight.afk }));
      const expected = w.snap && w.snap.t >= 60000 ? Math.round(.15 * 3600000 * w.snap.c / w.snap.t) : null;
      // The snapshot rounds coins to two decimals and time to whole ms.
      const ok = expected !== null && Number.isFinite(w.saved) && Math.abs(w.saved - expected) <= 1;
      const row = { from: 'wave ' + st.wave, nowWave: r && r.s.wave, activeMin: +(w.afk.sums.t / 60000).toFixed(2), doubloons: Math.round(w.afk.sums.c), perHourActive: w.afk.rate, previous, snapshot: w.snap, afkPerHour: w.saved, expected, ok, errs: errs.slice(0, 3) };
      out.push(row); console.log('afk', JSON.stringify(row)); if (!ok || errs.length) bad++;
    }
    fs.writeFileSync(path.join(OUT, 'crew-robot-afk.json'), JSON.stringify(out, null, 1));
  }
  await b.close(); process.exit(bad ? 1 : 0);
})();
