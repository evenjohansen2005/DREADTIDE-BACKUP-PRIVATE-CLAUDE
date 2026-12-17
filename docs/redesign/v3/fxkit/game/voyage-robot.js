/* First-voyage regression checks. Run with Node and Playwright, passing a scratch folder and the served docs/redesign/v3 URL. */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const out = process.argv[2], base = process.argv[3] || 'http://127.0.0.1:8765/';
if (!out) throw Error('Pass an output directory for screenshots.');
fs.mkdirSync(out, {recursive: true});
(async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({viewport: {width: 1280, height: 720}});
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    const shot = name => page.screenshot({path: path.join(out, name + '.png')});
    const ready = () => page.waitForFunction(() => window.HUD && HUD.ready && window.SHELL_FIGHT && SHELL_FIGHT.ready && window.SLICE && SLICE.ready && SLICE.state().cards.length === 4);
    const lock = () => page.locator('.h-auto .x-alk').isVisible();
    await page.goto(base + 'fxkit/pages/fight/lab/slice2/index.html?game=1&chest=2');
    await ready();
    await page.locator('.h-auto').waitFor();
    await page.waitForTimeout(900);
    await shot('locked');
    assert.equal(await lock(), true);
    const fruit = page.locator('.h-card.lock');
    assert.equal(await fruit.locator('.nm').textContent(), 'EMPTY');
    await fruit.click();
    await page.locator('.x-fruit-tip.on').waitFor({timeout: 3000});
    await page.waitForTimeout(520);
    await shot('empty');
    assert.equal(await page.evaluate(() => !!SLICE.state().cards[2].locked), true);
    await page.evaluate(() => {
      PLAYER.fight = {...PLAYER.fight, wave: 6, best: 6, lv: 2, xp: 0, xpMax: 100, au: true, auto: true};
      SHELL.save();
    });
    await page.reload();
    await ready();
    await page.locator('.h-auto').waitFor();
    await page.waitForTimeout(900);
    assert.equal(await lock(), false);
    await shot('auto');
    await page.locator('[data-k="modes"]').click();
    const story = page.locator('[data-k="mode-story"]');
    await story.waitFor();
    assert.match(await story.textContent(), /SOON/);
    await page.waitForTimeout(400);
    await shot('story');
    await page.goto(base + 'fxkit/pages/crew/index.html?game=1');
    await page.waitForTimeout(2400);
    await shot('crew');
    assert.deepEqual(errors, []);
    console.log('PASS empty fruit, locked and unlocked AUTO');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
