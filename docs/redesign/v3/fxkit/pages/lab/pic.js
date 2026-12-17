/* Makes a toy's tile picture from the toy itself: its 1280 x 720 canvas sampled back to art pixels (one sample per K x K block) and cropped to 192 x 108.
   cd "/home/user/Ny mappe" && node docs/redesign/v3/fxkit/pages/lab/pic.js [skillfeel|roll|sea1|dojo|buyauto|deck] [ms] [x0] [y0]   (server on 8765 serving docs/redesign/v3)
   skillfeel: a frame of the animlab sword clip (LAB.seek).  roll: the reroll toy's mythical reveal (TOY.test.roll('mythical', 'none', 'krakenspine'), seek to reveal + ms). */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const T = {
  /* deck (brief 034): the DECK staging (fight/lab/cast/deck/, 256 x 144 art at 5x in a 1280 x 720 window), the Sea King raid 3 s in (TOY.test.raid) */
  deck: { url: 'fight/lab/cast/deck/index.html', canvas: 'toy', K: 5, ms: 3000, x0: 45, y0: 6, ready: () => window.TOY && TOY.ready,
    seek: ms => { TOY.pause(true); TOY.test.raid(); TOY.advance(ms); } },
  skillfeel: { url: 'fight/lab/animlab/index.html', canvas: 'lab', K: 5, ms: 400, x0: 62, y0: 28, ready: () => window.LAB && LAB.ready, seek: ms => LAB.seek('sword', ms) },
  roll: { url: 'rerolls/lab/toy/index.html', canvas: 'c', K: 4, ms: 120, x0: 64, y0: 36, ready: () => window.TOY && window.PEOPLE && PEOPLE.loaded,
    seek: ms => { TOY.test.pause(false); TOY.test.roll('mythical', 'none', 'krakenspine'); TOY.test.pause(true); TOY.test.seek(TOY.test.plan().reveal + ms); } },
  /* dojo: a frame of the dojo's MASTER SKILL (MAELSTROM BREAKER), DOJO.seek('skill', 'master', ms) */
  dojo: { url: 'fight/lab/dojo/index.html', canvas: 'lab', K: 5, ms: 2450, x0: 32, y0: 0, ready: () => window.DOJO && DOJO.ready, seek: ms => DOJO.seek('skill', 'master', ms) },
  /* buyauto: the BUY AUTO? toy's take 1, GHOST TWIN, at 30 s with a robot hand's casts (FIN.seek), price L */
  buyauto: { url: 'lab/buttons3/final/index.html', canvas: 'st', K: 4, ms: 30000, x0: 100, y0: 34, ready: () => window.FIN && FIN.ready(),
    seek: ms => { FIN.pause(); FIN.setTake(1); FIN.setSize('L'); FIN.pause(); FIN.seek({ T: ms, casts: FIN.demoCasts(60000, 700) }); } },
  /* sea1: the live SEA 1 toy (no seek): run at 2x until the ultimate shouts TIDE BREAKER!, then ms later freeze it */
  sea1: { url: 'fight/lab/seatoy/index.html', canvas: 'toy', K: 5, ms: 250, x0: 40, y0: 20, ready: () => window.TOY && TOY.ready,
    seek: ms => new Promise(ok => { TOY.speed(2); const t0 = performance.now(), iv = setInterval(() => { if (TOY.words().join(' ').indexOf('BREAKER') >= 0 || performance.now() - t0 > 40000) { clearInterval(iv); setTimeout(() => { TOY.pause(true); ok(); }, ms / 2); } }, 20); }) }
};
const name = process.argv[2] || 'skillfeel', t = T[name], MS = +(process.argv[3] || t.ms), X0 = +(process.argv[4] || t.x0), Y0 = +(process.argv[5] || t.y0);
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  await p.goto('http://127.0.0.1:8765/fxkit/pages/' + t.url); await p.waitForFunction(t.ready, null, { timeout: 30000 }); await p.waitForTimeout(800);
  await p.evaluate('(' + t.seek.toString() + ')(' + MS + ')');
  const url = await p.evaluate(([id, K, x0, y0]) => { const s = document.getElementById(id), o = document.createElement('canvas'); o.width = 192; o.height = 108;
    const g = o.getContext('2d'), SW = s.width, d = s.getContext('2d').getImageData(0, 0, SW, s.height).data, im = g.createImageData(192, 108), h = K >> 1;
    for (let y = 0; y < 108; y++) for (let x = 0; x < 192; x++) { const i = (((y + y0) * K + h) * SW + (x + x0) * K + h) * 4, j = (y * 192 + x) * 4; for (let k = 0; k < 4; k++) im.data[j + k] = d[i + k]; }
    g.putImageData(im, 0, 0); return o.toDataURL(); }, [t.canvas, t.K, X0, Y0]);
  const out = process.env.PIC_OUT || path.join(__dirname, 'pics', name + '.png'); fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64')); console.log('wrote', out); await b.close();
})();
