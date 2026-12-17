/* Makes lab/fight12/stills.png (4 x 3 cells of 288 x 162) and lab/pics/fight12.png (the LAB tile picture, 192 x 108, a crop of C COMBO's still)
   from the twelve core2 pages, each page played about 8 s after CORE2.ready at 1280 x 720 (server on 8765 serving docs/redesign/v3).
   Still = the 1152 x 648 middle of the 1280 x 720 page (x 64, y 36), every 4 x 4 block averaged (box filter).
   cd "/home/user/Ny mappe" && node docs/redesign/v3/fxkit/pages/lab/fight12/stills.js [tile]     (tile: only remake pics/fight12.png from stills.png)
   The pages are live and random: a re-shoot gives other frames, so look at both pictures afterwards (the tile crop is fixed, see TILE). */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const L = 'abcdefghijkl', MS = 8000, ONLY_TILE = process.argv[2] === 'tile';
(async () => {
  const b = await chromium.launch(), shots = [];
  if (!ONLY_TILE) for (const x of L) {
    const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
    await p.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/core2/' + x + '/index.html', { timeout: 90000 });
    await p.waitForFunction(() => window.CORE2 && CORE2.ready, null, { timeout: 90000 }); await p.waitForTimeout(MS);
    shots.push((await p.screenshot()).toString('base64')); console.log('shot', x); await p.close();
  }
  const p = await b.newPage(), old = ONLY_TILE ? fs.readFileSync(path.join(__dirname, 'stills.png')).toString('base64') : null;
  const out = await p.evaluate(async ([shots, old]) => {
    const load = s => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.src = 'data:image/png;base64,' + s; });
    const box = (img, sx, sy, sw, sh, k) => { const c = document.createElement('canvas'); c.width = sw; c.height = sh; const g = c.getContext('2d'); g.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
      const d = g.getImageData(0, 0, sw, sh).data, w = sw / k | 0, h = sh / k | 0, o = document.createElement('canvas'); o.width = w; o.height = h; const og = o.getContext('2d'), od = og.createImageData(w, h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const s = [0, 0, 0]; for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) { const q = ((y * k + j) * sw + x * k + i) * 4; s[0] += d[q]; s[1] += d[q + 1]; s[2] += d[q + 2]; }
        const q = (y * w + x) * 4; od.data[q] = s[0] / k / k; od.data[q + 1] = s[1] / k / k; od.data[q + 2] = s[2] / k / k; od.data[q + 3] = 255; }
      og.putImageData(od, 0, 0); return o; };
    const S = document.createElement('canvas'); S.width = 288 * 4; S.height = 162 * 3; const sg = S.getContext('2d');
    if (old) sg.drawImage(await load(old), 0, 0);
    else (await Promise.all(shots.map(load))).forEach((img, i) => sg.drawImage(box(img, 64, 36, 1152, 648, 4), (i % 4) * 288, Math.floor(i / 4) * 162));
    /* TILE: a 192 x 108 crop of C COMBO's still (cell 2 starts at x 576, y 0), placed so that the part the LAB shows when it holds 9 tiles
       (art x 40..151, y 21..86) holds the hero, the chained foes and CHAIN x2 (still x 652..763, y 48..113). */
    const T = document.createElement('canvas'); T.width = 192; T.height = 108; T.getContext('2d').drawImage(S, 612, 27, 192, 108, 0, 0, 192, 108);
    return [S.toDataURL(), T.toDataURL()];
  }, [shots, old]);
  if (!ONLY_TILE) fs.writeFileSync(path.join(__dirname, 'stills.png'), Buffer.from(out[0].split(',')[1], 'base64'));
  fs.writeFileSync(path.join(__dirname, '..', 'pics', 'fight12.png'), Buffer.from(out[1].split(',')[1], 'base64'));
  console.log('wrote', ONLY_TILE ? 'pics/fight12.png' : 'stills.png + pics/fight12.png'); await b.close();
})();
