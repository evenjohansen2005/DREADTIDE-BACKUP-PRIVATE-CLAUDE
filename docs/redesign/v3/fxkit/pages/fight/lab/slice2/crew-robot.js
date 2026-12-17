/* CREW ROBOT (brief 307-A): the fight shows YOUR crew and YOUR fruit.
   Run from the repo root:  node docs/redesign/v3/fxkit/pages/fight/lab/slice2/crew-robot.js [outdir] [base]
   For 4 deck pairs x 3 fruit states: PLAYER.crew.deck / PLAYER.fruit are set through the page and saved (SHELL.save), the fight is reloaded with ?chest=2&game=1,
   a screenshot at 4 s, then the CREW card and the FRUIT card are filled (SLICE.test.charge) and tapped (SLICE.tap); 'card' events are logged.
   Prints per case: deck ids drawn (state().crew), card names, own clip / stand-in, page errors. Writes crew-sheet.png (the 4 deck shots) and crew-strip.png
   (16 frames at 50 ms of ONE STROKE firing, Kuroshio in front) into outdir (default: the scratchpad folder below). Exit 1 on a page error. */
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path'); const { execFileSync } = require('child_process');
const OUT = process.argv[2] || '/tmp/claude-0/s/221222728680/scratchpad/cr', BASE = process.argv[3] || 'http://127.0.0.1:8765/';
const FIGHT = BASE + 'fxkit/pages/fight/lab/slice2/index.html?chest=2&game=1';
const DECKS = [['wren', 'sorrel'], ['kuroshio', 'biscuit'], ['knox', 'nettle'], ['marrow', 'barnaby']], FRUITS = [null, { id: 'gulls', stars: 1 }, { id: 'moonfall', stars: 1 }];
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); const b = await chromium.launch(), rows = []; let bad = 0;
  const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } }), p = await ctx.newPage(); let errs = [];
  p.on('pageerror', e => errs.push('pageerror ' + String(e).slice(0, 200))); p.on('console', m => { if (m.type() === 'error') errs.push('console ' + m.text().slice(0, 160)); });
  p.on('response', r => { if (r.status() >= 400) errs.push(r.status() + ' ' + r.url().split('/').slice(-2).join('/')); });
  const ready = () => p.waitForFunction(() => window.SLICE && SLICE.ready && window.HUD && HUD.ready && window.SHELL_FIGHT && SHELL_FIGHT.ready, null, { timeout: 40000 });
  await p.goto(FIGHT); await ready();
  const set = async (deck, fruit) => { await p.evaluate(([d, f]) => { const own = {}; d.forEach(id => own[id] = { stars: 0, copies: 1 }); PLAYER.crew = { owned: own, deck: d }; PLAYER.fruit = f; PLAYER.fight = null;   /* every case starts on wave 1 (the saved progress is reset) */ PLAYER.changed('crew'); SHELL.save(); }, [deck, fruit]);
    errs = []; await p.reload(); await ready(); };
  for (const deck of DECKS) for (const fruit of FRUITS) {
    await set(deck, fruit); await p.evaluate(() => SLICE.on('card', d => (window.__cards = window.__cards || []).push(d)));
    await p.waitForTimeout(4000); const tag = deck.join('+') + '_' + (fruit ? fruit.id : 'none');
    if (fruit === null) await p.screenshot({ path: path.join(OUT, 'deck-' + deck.join('+') + '.png') });
    const st = await p.evaluate(() => { const s = SLICE.state(); return { crew: s.crew.map(c => c.id + ':' + c.role + (c.healer ? '+heal' : '')), cards: s.cards.map(c => ({ slot: c.slot, key: c.key, name: c.name, own: c.own, clip: c.clip, locked: c.locked, pic: !!c.pic })) }; });
    const fired = {}; for (const i of [1, 2]) { fired[i] = await p.evaluate(i => { SLICE.test.charge(i); return SLICE.tap(i); }, i); await p.waitForTimeout(3500); }
    const ev = await p.evaluate(() => ({ cards: (window.__cards || []).map(d => d.i + ':' + d.form), log: SLICE.log().filter(l => l.e === 'card' || l.e === 'crew_cut').map(l => l.e + ' ' + l.v).slice(-8), err: SLICE.test.errors().slice(0, 3), cd: window.CREWDECK ? CREWDECK.test.errors() : 'no CREWDECK', ppl: (PEOPLE.errors || []).slice(0, 3) }));
    const row = { tag, drawn: st.crew, card2: st.cards[1].name + ' [' + st.cards[1].slot + '] ' + (st.cards[1].own ? 'OWN ' : 'stand-in ') + st.cards[1].clip, card3: st.cards[2].name + ' [' + st.cards[2].slot + '] ' + (st.cards[2].locked ? 'LOCKED' : (st.cards[2].own ? 'OWN ' : 'stand-in ') + st.cards[2].clip), pics: st.cards.map(c => c.pic ? 1 : 0).join(''), tap: fired, events: ev.cards, log: ev.log, sliceErr: ev.err, deckErr: ev.cd, peopleErr: ev.ppl, pageErr: errs.slice(0, 4) };
    rows.push(row); console.log(JSON.stringify(row)); if (errs.filter(e => !/crewfruit/.test(e) && !/Failed to load resource/.test(e)).length || ev.err.length) bad++;   /* crewfruit.js (brief 307-C) may not exist yet: its 404 is listed, not counted */
  }
  /* the strip: ONE STROKE (Kuroshio in front), 16 frames at 50 ms of world time from the band */
  await set(['kuroshio', 'biscuit'], { id: 'moonfall', stars: 1 }); await p.waitForTimeout(2500);
  await p.evaluate(() => { SLICE.setAuto(false); SLICE.test.charge(1); SLICE.test.holdOn('band'); SLICE.tap(1); });
  await p.waitForFunction(() => SLICE.test.held(), null, { timeout: 25000, polling: 20 }).catch(() => console.log('strip: the band never held'));
  await p.evaluate(ms => SLICE.test.adv(ms), 300);   /* the strip starts 300 ms into the band (frame 0 = band + 300 ms) */
  const fr = []; for (let i = 0; i < 16; i++) { const f = path.join(OUT, 'strip-' + String(i).padStart(2, '0') + '.png'); await p.screenshot({ path: f, clip: { x: 0, y: 92, width: 1280, height: 424 } }); fr.push(f); await p.evaluate(ms => SLICE.test.adv(ms), 50); }
  await p.evaluate(() => { SLICE.test.hold(false); SLICE.setAuto(true); });
  await b.close();
  fs.writeFileSync(path.join(OUT, 'crew-robot.json'), JSON.stringify(rows, null, 1));
  /* the sheets (Python PIL: 2 x 2 deck shots at half size; 4 x 4 strip frames at half size with the ms printed) */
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
  console.log('cases', rows.length, 'with errors', bad, '->', path.join(OUT, 'crew-sheet.png'), path.join(OUT, 'crew-strip.png')); process.exit(bad ? 1 : 0);
})();
