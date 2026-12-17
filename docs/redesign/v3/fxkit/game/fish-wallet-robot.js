/* Node + Playwright. Pass a scratch directory and the URL serving docs/redesign/v3.
   Hold species, weight draw and timing fixed. Exercise the actual bag and rod callbacks. */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const out = process.argv[2], base = process.argv[3] || 'http://127.0.0.1:8765/';
if (!out) throw Error('Pass a scratch directory.');
fs.mkdirSync(out, {recursive: true});
(async () => {
  const b = await chromium.launch();
  try {
    const p = await b.newPage({viewport: {width:1280,height:720}});
    const errors = [];
    p.on('pageerror', e => { console.error(e.message); errors.push(e.message); });
    const shot = name => p.screenshot({path:path.join(out, name + '.png')});
    await p.route('**/sea.js*', async route => {
      const response = await route.fetch();
      const src = await response.text();
      // Weight draw inferred from the logged opening catch, including its 5% streak.
      const weight = Math.pow((298108.33468176785 / 168000 - 1) / .8, 1/1.36);
      const body = src.replace('var g = Math.random(); o.giant', 'var g = ' + weight + '; o.giant');
      assert.notEqual(body, src);
      await route.fulfill({response,body});
    });
    const ready = async () => {
      await p.waitForFunction(() => window.SEA_READY && window.SEA);
      if (await p.locator('#start').isVisible()) await p.locator('#start').click();
      await p.waitForFunction(() => SEA.S.state === 'idle');
      await p.evaluate(() => {
        for (const name of ['RODRACK']) {
          const mod = window[name], open = mod.open;
          mod.open = function(host, api) { window[name + '_api'] = api; return open.call(this,host,api); };
        }
      });
    };
    await p.goto(base+'fxkit/sea/out/index.html?full=1&game=1');
    await ready();
    await p.evaluate(() => { PLAYER.beli = 6017; PLAYER.changed('beli'); SHELL.save(); SEA.cast({t:1,id:'angel',v:0}); });
    await p.waitForFunction(() => { if (SEA.S.state === 'bite') { SEA.hook(); return true; } return false; });
    await p.waitForFunction(() => SEA.S.bag.length === 1 && SEA.S.state === 'idle', null, {timeout:35000});
    const fish = await p.evaluate(() => SEA.S.bag[0]);
    console.log('catch',fish);
    assert.equal(fish.id,'angel');
    assert.equal(fish.beli,37);
    assert.equal(await p.evaluate(() => PLAYER.beli),6017);
    await p.reload(); await ready();
    assert.deepEqual(await p.evaluate(() => SEA.S.bag[0]),fish);
    await p.evaluate(() => SEA.open('bag'));
    await p.waitForTimeout(1300);
    await shot('fish-after');
    await p.getByText('SELL ALL 1', {exact:true}).click();
    await p.waitForFunction(() => SEA.S.bag.length === 0);
    assert.equal(await p.evaluate(() => PLAYER.beli),6054);
    await p.waitForTimeout(550);
    await p.evaluate(() => {SEA.close(); SEA.open('rod');});
    console.log('Brass',await p.evaluate(()=>RODRACK_api.rods[1].price));
    await p.waitForTimeout(500);
    await shot('rod-after');
    const purchase = await p.evaluate(() => {
      const a = RODRACK_api, brass = a.rods[1].price;
      const bought = a.onBuyRod(1), again = a.onBuyRod(1);
      const hook = a.upgrades[1].price(), upgraded = a.onBuyUp('hookLv');
      return [brass,bought,again,hook,upgraded,PLAYER.beli];
    });
    assert.deepEqual(purchase,[31,true,false,7,true,6016]);
    await p.reload(); await ready();
    assert.deepEqual(await p.evaluate(() => [SEA.S.rod,SEA.S.rods[1],SEA.S.hookLv,SEA.S.bag.length,PLAYER.beli]),[1,1,1,0,6016]);
    console.log('PASS bag reload, sale 6017 + 37 = 6054, Brass 31, Hook 7, reload 6016');
    await p.evaluate(() => { SEA.cast({t:1,id:'angel',v:0,twin:true}); });
    await p.waitForFunction(() => { if (SEA.S.state === 'bite') { SEA.hook(); return true; } return false; });
    await p.waitForFunction(() => SEA.S.bag.length === 2 && SEA.S.state === 'idle', null, {timeout:35000});
    assert.deepEqual(await p.evaluate(() => SEA.S.bag.map(f => [f.uid,f.beli])),[[2,41],[3,41]]);
    await p.goto(base+'fxkit/pages/fight/lab/slice2/index.html?chest=2&game=1');
    await p.waitForFunction(() => window.SHELL_FIGHT && SHELL_FIGHT.ready);
    assert.equal(await p.evaluate(() => PLAYER.beli),6016);
    await p.goto(base+'fxkit/sea/out/index.html?full=1&game=1'); await ready();
    assert.equal(await p.evaluate(() => SEA.S.bag.length),2);
    await p.goto(base+'fxkit/sea/out/index.html?full=1&game=0'); await ready();
    await p.evaluate(() => SEA.open('rod'));
    assert.deepEqual(await p.evaluate(() => [RODRACK_api.rods[1].price,SEA.S.B]),[250000,3]);
    console.log('PASS twins, return through Fight, standalone prices');
    assert.deepEqual(errors,[]);
  } finally {await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
