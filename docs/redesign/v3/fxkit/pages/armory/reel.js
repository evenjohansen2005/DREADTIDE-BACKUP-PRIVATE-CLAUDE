/* THE FORGE reel (brief 293): real clicks, 1280x720, ~20 s -> shots/forge-reel.mp4 (+ an 8-frame contact sheet shots/forge-reel-sheet.png).
   Run (server on 8765): node docs/redesign/v3/fxkit/pages/armory/reel.js . A new game with ?forgeseed=1; the fight's boss chest is simulated (a MYTHICAL at +3).
   The FAIL and the success at +6 are forced (AR_FORGE.test.force) so the film always shows both. */
let PW; try { PW = require('playwright'); } catch (e) { PW = require('/opt/node-tools/node_modules/playwright'); }
const path = require('path'), fs = require('fs'), cp = require('child_process'), OUT = path.join(__dirname, 'shots'), VD = path.join(OUT, 'reelvid');
(async () => {
  fs.rmSync(VD, { recursive: true, force: true }); const b = await PW.chromium.launch(), errors = [];
  const U = 'http://127.0.0.1:' + (process.env.PORT || 8765) + '/fxkit/pages/armory/index.html?game=1&fresh=1&forgeseed=1&sel=starforge';
  /* set up the save without filming */
  const c0 = await b.newContext({ viewport: { width: 1280, height: 720 } }), p0 = await c0.newPage(); await p0.goto(U); await p0.waitForFunction(() => window.READY);
  await p0.evaluate(() => { PLAYER.weapons.push({ id: 'starforge', name: 'STARFORGE BLADE', rarity: 5, grade: 'C', plus: 3, stars: 0, power: 3190, from: 'boss' }); PLAYER.changed('weapons'); SHELL.save(); });
  const state = await c0.storageState(); await c0.close();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 720 }, storageState: state, recordVideo: { dir: VD, size: { width: 1280, height: 720 } } }), p = await ctx.newPage();
  p.on('pageerror', e => errors.push('PAGE ' + e.message)); p.on('console', m => { if (m.type() === 'error') errors.push('CON ' + m.text()); });
  await p.goto(U); await p.waitForFunction(() => window.READY && PAGE_ARMORY.test.state().c2ready === 7); await p.evaluate(() => { SHELL.test.noNav = true; });
  const T0 = Date.now(); await p.waitForTimeout(900);
  async function click(id, wait) { const r = await p.evaluate(() => PAGE_ARMORY.test.rects()); if (!r[id]) { errors.push('no hit box ' + id); return; } await p.mouse.move(r[id][0], r[id][1], { steps: 6 }); await p.mouse.click(r[id][0], r[id][1]); await p.waitForTimeout(wait || 300); }
  const done = () => p.waitForFunction(() => !AR_FORGE.state().anim && !AR_FORGE.state().ench, null, { timeout: 8000 });
  await click('forge', 700);
  await click('upgrade', 750); await click('fstage'); await done(); await p.waitForTimeout(300);   // +4, certain (a tap skips to the result after 0.6 s)
  await click('upgrade', 750); await click('fstage'); await done(); await p.waitForTimeout(300);   // +5, certain (the heart)
  await p.evaluate(() => { AR_FORGE.test.force = 0.99; }); await click('upgrade'); await done(); await p.waitForTimeout(500);   // +6 FAILS: up a third, hold, back down
  await p.evaluate(() => { AR_FORGE.test.force = 0.0; }); await click('upgrade'); await done(); await p.waitForTimeout(300);    // +6 lands (90%)
  await click('sure'); await done(); await p.waitForTimeout(300);              // SURE HAMMER: +7
  await click('ftab_en', 300); await click('boss_maw', 300);
  for (let r = 0; r < 3; r++) { await click('enchant', r < 2 ? 900 : 300); if (r < 2) await click('fstage'); await done(); await p.waitForTimeout(r < 2 ? 200 : 2400); }   // GHOST-FIRE I, II, III + THE HAUNT
  await click('forge_close', 2200);                                             // the big weapon wears it
  const secs = (Date.now() - T0) / 1000; const st = await p.evaluate(() => AR_FORGE.state());
  await ctx.close(); await b.close();
  const vid = fs.readdirSync(VD).filter(f => /\.webm$/.test(f))[0], src = path.join(VD, vid), mp4 = path.join(OUT, 'forge-reel.mp4');
  cp.execSync(`ffmpeg -y -loglevel error -ss 1.0 -i "${src}" -vf "scale=1280:720:flags=neighbor,fps=30" -c:v libx264 -pix_fmt yuv420p -crf 18 "${mp4}"`);
  const dur = parseFloat(cp.execSync(`ffprobe -v error -show_entries format=duration -of csv=p=0 "${mp4}"`).toString());
  const sheet = path.join(OUT, 'forge-reel-sheet.png'); cp.execSync(`ffmpeg -y -loglevel error -i "${mp4}" -vf "fps=${(8 / dur).toFixed(4)},scale=640:360:flags=neighbor,tile=4x2" -frames:v 1 "${sheet}"`);
  fs.rmSync(VD, { recursive: true, force: true });
  console.log('reel', mp4, 'duration', dur.toFixed(1), 's; clicks span', secs.toFixed(1), 's; end state plus', st.plus, 'enchant', JSON.stringify(st.enchant)); console.log('errors', JSON.stringify(errors));
})();
