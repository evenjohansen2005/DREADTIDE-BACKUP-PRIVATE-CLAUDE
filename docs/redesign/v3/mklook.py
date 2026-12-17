# Writes .playwright-mcp/look.js: one Playwright run that opens a board on the public canvas, waits until it is really drawn,
# finds where the play frame sits, then runs the given steps. In the steps: `await shot('name')`, `await tap(x, y)` (board pixels),
# `await check('label')` (the text checker from audit.js), `await wait(ms)`.
# usage: python mklook.py <BoardFileNameWithoutExt> <prefix> "<steps js>"
import io, sys, time
NL = chr(10)
board, prefix, steps = sys.argv[1], sys.argv[2], sys.argv[3]
audit = io.open('audit.min.js', encoding='utf-8').read()
js = """async (page) => {
  AUDIT
  await page.setViewportSize({ width: 1500, height: 980 });
  await page.goto('https://claude.ai/artifact/Q6iUDFBj1jV4b5ouHx7XMf?r=STAMP#play-BOARD', { waitUntil: 'domcontentloaded', timeout: 60000 });
  let a = null, pf = null; for (let i = 0; i < 32; i++) { await page.waitForTimeout(3500); pf = await playFrame(page); if (pf && pf.w > 1200) { a = await audit(page); if (a.texts > 5) break; } }
  if (!a || a.texts <= 5) return 'never loaded: ' + JSON.stringify(a);
  await page.waitForTimeout(6000); pf = await playFrame(page);
  const fx = pf.x, fy = pf.y;
  const clip = { x: Math.round(fx), y: Math.round(fy), width: 1280, height: 720 }, log = ['frame at ' + clip.x + ',' + clip.y];
  const shot = (n) => page.screenshot({ path: '.playwright-mcp/PREFIX_' + n + '.jpg', type: 'jpeg', quality: 88, clip });
  const tap = (x, y) => page.mouse.click(clip.x + x, clip.y + y);
  const wait = (ms) => page.waitForTimeout(ms);
  const check = async (tag) => { const r = await audit(page); log.push(tag + ': ' + (r.out.length ? r.out.join(' | ') : 'clean (' + r.texts + ' texts)')); };
  STEPS
  return log.join('\\n');
}
""".replace('AUDIT', audit).replace('STAMP', prefix + str(int(time.time()) % 100000)).replace('BOARD', board).replace('PREFIX', prefix).replace('STEPS', steps)
io.open('../../../.playwright-mcp/look.js', 'w', encoding='utf-8', newline=NL).write(js)
print('look.js written', len(js))
