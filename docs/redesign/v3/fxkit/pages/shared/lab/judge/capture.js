// Judge's own capture: opens each dressing room, clicks gear + animations (real clicks), then renders figures through each engine at 1 art px.
const { chromium } = require('/opt/node-tools/node_modules/playwright'); const fs = require('fs'); const path = require('path');
const B = 'http://127.0.0.1:8765/fxkit/pages/shared/lab/'; const OUT = path.join(__dirname, 'evidence');
const RAR = ['common','uncommon','rare','epic','legendary','mythical'];
// in-page adapters: J.list() -> {slot:[{id,rar}]}, J.hero() -> starter spec (gear map), J.fig(gear, anim, tick, opt) -> canvas, J.len(gear, anim), J.foe(id, anim, tick), J.small(gear)
const AD = {
 paperdoll: () => { window.J = {
   W: 260, H: 220, gx: 130, gy: 190,
   list() { var o = {}; PD.SLOTS.forEach(s => o[s] = PD.bySlot(s).map(id => ({ id, rar: PD.ITEMS[id].rar == null ? (PD.rarOf ? PD.rarOf(id) : null) : PD.ITEMS[id].rar }))); return o; },
   starter() { return JSON.parse(JSON.stringify(DRESS.hero.gear)); },
   spec(gear, o) { var s = JSON.parse(JSON.stringify(DRESS.hero)); s.build = 'slim'; s.race = 'human'; s.stance = 'blade'; s.skin = 'skin2'; s.hair = { style: 'spiky', col: 'black' }; s.gear = gear; Object.assign(s, o || {}); return s; },
   cv(w, h) { var c = document.createElement('canvas'); c.width = w || this.W; c.height = h || this.H; c.getContext('2d').imageSmoothingEnabled = false; return c; },
   fig(gear, anim, tick, o) { var c = this.cv(); PD.draw(c.getContext('2d'), this.spec(gear, o), anim, tick, this.gx, this.gy, 1, {}); return c; },
   len(gear, anim) { return PD.frames(this.spec(gear), anim); },
   foes: { grunt: ['recruit', 1], brute: ['galley', 1], beast: ['serpent', 1], fish: ['lancer', 1], boss: ['boss', 1], boss2: ['boss', 2] },
   foe(k, anim, tick) { var c = this.cv(420, 320), f = this.foes[k]; PD.draw(c.getContext('2d'), PD.foe(f[0], f[1]), anim, tick, 210, 290, 1, { flip: 1 }); c._g = [210, 290]; return c; },
   foeLen(k, anim) { var f = this.foes[k]; return PD.frames(PD.foe(f[0], f[1]), anim); },
   small(gear) { return this.fig(gear, 'idle', 0, { build: 'chibi' }); }
 }; },
 rig: () => { window.J = {
   W: 260, H: 220, gx: 130, gy: 190,
   list() { var o = {}; RIG.SLOTS.forEach(s => o[s] = RIG.byslot(s).map(id => ({ id, rar: RIG.items[id].rar }))); return o; },
   starter() { return { hat: 'bandana', coat: 'shirt', boots: 'trousers', weapon: 'cutlass' }; },
   mk(gear) { var g = {}; for (var k in gear) if (gear[k]) g[k] = gear[k]; if (!g.coat) g.coat = 'shirt'; if (!g.boots) g.boots = 'trousers'; return RIG.make({ rig: 'human', gear: g, race: 'human', style: 'blade', look: { hair: 'spiky', mark: null }, pal: { s: RIG.SKIN[1], h: RIG.HAIRC.black, e: '#3a6ea8' } }); },
   cv(w, h) { var c = document.createElement('canvas'); c.width = w || this.W; c.height = h || this.H; c.getContext('2d').imageSmoothingEnabled = false; return c; },
   A(ch, anim) { return (ch.anims && ch.anims[anim]) || RIG.anims[ch.animSet][anim] || RIG.anims.human[anim]; },
   fig(gear, anim, tick) { var c = this.cv(), ch = this.mk(gear); RIG.draw(c.getContext('2d'), RIG.frame(ch, anim, tick, tick), this.gx, this.gy, 1); return c; },
   len(gear, anim) { return this.A(this.mk(gear), anim).n; },
   foes: { grunt: 'recruit', brute: 'bruiser', beast: 'hound', fish: 'lancer', boss: 'boss', boss2: 'boss2', bossB: 'kraken', bossB2: 'kraken2' },
   foe(k, anim, tick) { var c = this.cv(520, 360), ch = RIG.make(this.foes[k]); RIG.draw(c.getContext('2d'), RIG.frame(ch, anim, tick, tick), 260, 320, 1, true); c._g = [260, 320]; return c; },
   foeLen(k, anim) { return this.A(RIG.make(this.foes[k]), anim).n; },
   small(gear) { return null; }
 }; },
 maker: () => { window.J = {
   W: 260, H: 220, gx: 130, gy: 190,
   list() { var o = {}; RIG.SLOTS.forEach(s => o[s] = RIG.bySlot(s).map(id => ({ id, rar: RIG.RAR.indexOf(RIG.ITEMS[id].r) }))); return o; },
   starter() { var h = RIG.HERO, g = {}; RIG.SLOTS.forEach(s => g[s] = h[s]); return g; },
   rc(gear, o) { var r = JSON.parse(JSON.stringify(RIG.HERO)); RIG.SLOTS.forEach(s => r[s] = gear[s] || null); if (!r.coat) r.coat = 'vest'; if (!r.boots) r.boots = 'sandals'; Object.assign(r, o || {}); return r; },
   cv(w, h) { var c = document.createElement('canvas'); c.width = w || this.W; c.height = h || this.H; c.getContext('2d').imageSmoothingEnabled = false; return c; },
   fig(gear, anim, tick, o) { var c = this.cv(); RIG.draw(c.getContext('2d'), this.rc(gear, o), anim, tick, this.gx, this.gy, 1, { st: tick }); return c; },
   L(rc, anim) { var n = 0; RIG.anim(rc, anim).forEach(f => n += f.hold); return n; },
   len(gear, anim) { return this.L(this.rc(gear), anim); },
   F(k) { var m = { grunt: 'recruit', brute: 'bruiser', beast: 'seaking', fish: 'sharkcap' }; if (k === 'boss') return RIG.BOSS; if (k === 'boss2') return RIG.BOSS2; if (k === 'bossB') return RIG.BOSSB; return RIG.FOES.filter(f => f.id === m[k])[0]; },
   foe(k, anim, tick) { var c = this.cv(520, 360); RIG.draw(c.getContext('2d'), this.F(k), anim, tick, 260, 320, 1, { flip: 1, st: tick }); c._g = [260, 320]; return c; },
   foeLen(k, anim) { return this.L(this.F(k), anim); },
   small(gear) { return this.fig(gear, 'idle', 0, { build: 'mini' }); }
 }; },
 threed: () => { window.J = {
   W: 260, H: 220, gx: 130, gy: 190,
   list() { var o = {}; R3D.WEAR.forEach(s => o[s] = R3D.list(s).map(it => ({ id: it.id, rar: it.rar }))); return o; },
   starter() { return Object.assign({}, R3D.STARTER); },
   rec(gear) { var w = {}; R3D.WEAR.forEach(s => w[s] = gear[s] || null); return { race: 'human', stance: 'blade', skin: 'skin1', hair: 'spiky', hairCol: 'hairBlack', wear: w }; },
   cv(w, h) { var c = document.createElement('canvas'); c.width = w || this.W; c.height = h || this.H; c.getContext('2d').imageSmoothingEnabled = false; return c; },
   fig(gear, anim, tick) { var f = R3D.figure(this.rec(gear)), r = R3D.render(f, { anim, f: tick, w: this.W, h: this.H, ox: this.gx, oy: this.gy, tick }); var c = this.cv(); c.getContext('2d').drawImage(R3D.canvas(r), 0, 0); return c; },
   len(gear, anim) { return R3D.bakeAnim(R3D.figure(this.rec(gear)), anim).length; },
   F(k) { var m = { grunt: 'recruit', brute: 'bruiser', beast: 'serpent', fish: 'lancer', boss: 'boss', boss2: 'boss' }; var r = R3D.FOES[m[k]]; return R3D.figure(k === 'boss2' ? R3D.phase2(r) : r); },
   foe(k, anim, tick) { var f = this.F(k), r = R3D.render(f, { anim, f: tick, w: 520, h: 360, ox: 260, oy: 320, tick }); var c = this.cv(520, 360), x = c.getContext('2d'); x.translate(520, 0); x.scale(-1, 1); x.drawImage(R3D.canvas(r), 0, 0); c._g = [260, 320]; return c; },
   foeLen(k, anim) { return R3D.bakeAnim(this.F(k), anim).length; },
   small(gear) { var f = R3D.figure(R3D.small(this.rec(gear))), r = R3D.render(f, { w: 96, h: 96, ox: 48, oy: 80, f: 0, tick: 0, aura: false }); var c = this.cv(96, 96); c.getContext('2d').drawImage(R3D.canvas(r), 0, 0); c._g = [48, 80]; return c; }
 }; }
};
const UI = {
 paperdoll: { tab: s => `#tabs .b[data-slot="${s}"]`, item: id => `#cards .card[data-id="${id}"]`, anim: a => `#anim_${a}`, foeNext: '#foe_next', extra: ['#fight', '#phase', '#random', '#race', '#stance', '#body'] },
 rig: { tab: s => `#tabs button[data-tab="${s}"]`, item: id => `#tiles .t[data-id="${id}"]`, anim: a => `#anims button[data-anim="${a}"]`, foeNext: '#foe', extra: ['#rand'] },
 maker: { tab: s => `#tab_${s}`, item: id => `#items .it[data-id="${id}"]`, anim: a => `#a_${a}`, foeNext: '#f_next', extra: ['#b_dice', '#b_race', '#b_style', '#b_fin'] },
 threed: { tab: s => `#tabs .b:text-is("${s.toUpperCase()}")`, item: null, anim: a => `#anims .b[data-a="${a}"]`, foeNext: '#fnext', extra: ['#ph2', '#turn'] }
};
function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
(async () => {
  const only = process.argv[2]; const br = await chromium.launch(); const meta = {};
  for (const name of Object.keys(AD)) {
    if (only && only !== name) continue;
    const dir = path.join(OUT, name); fs.mkdirSync(dir, { recursive: true }); const errs = [];
    const p = await br.newPage({ viewport: { width: 1280, height: 720 } });
    p.on('console', m => { if (m.type() === 'error' && !/fonts|net::ERR/.test(m.text())) errs.push('console: ' + m.text().slice(0, 200)); });
    p.on('pageerror', e => errs.push('page: ' + String(e).slice(0, 200)));
    await p.goto(B + name + '/index.html'); await p.waitForTimeout(1200);
    await p.evaluate(AD[name]);
    const list = await p.evaluate(() => J.list()); const starter = await p.evaluate(() => J.starter());
    const slots = Object.keys(list);
    const top = {}, leg = {};
    for (const s of slots) { const L = list[s].filter(i => i.rar != null); const srt = L.slice().sort((a, b) => b.rar - a.rar); top[s] = (srt[0] || list[s][list[s].length - 1]).id; const l4 = L.filter(i => i.rar === 4); leg[s] = (l4[0] || srt[0] || list[s][list[s].length - 1]).id; }
    // ---------- 1. real clicks: starter shot, dress to the best outfit, each animation, foes
    const u = UI[name]; let clicks = 0;
    await p.screenshot({ path: path.join(dir, 'room_start.png') });
    const t0 = Date.now();
    for (const s of slots) {
      try { await p.click(u.tab(s), { timeout: 3000 }); clicks++; await p.waitForTimeout(120);
        if (u.item) { await p.click(u.item(top[s]), { timeout: 3000 }); clicks++; }
        else { const idx = list[s].findIndex(i => i.id === top[s]); await p.locator('#grid .tile').nth(idx).click({ timeout: 3000 }); clicks++; }
      } catch (e) { errs.push('click ' + s + ' ' + top[s] + ': ' + String(e).slice(0, 120)); }
      await p.waitForTimeout(150);
    }
    await p.waitForTimeout(400); await p.screenshot({ path: path.join(dir, 'room_best.png') });
    for (const a of ['attack', 'cast', 'hit', 'victory', 'defeated', 'idle']) { try { await p.click(u.anim(a), { timeout: 3000 }); clicks++; await p.waitForTimeout(a === 'attack' ? 330 : 500); await p.screenshot({ path: path.join(dir, 'room_anim_' + a + '.png') }); await p.waitForTimeout(900); } catch (e) { errs.push('anim ' + a + ': ' + String(e).slice(0, 120)); } }
    for (let i = 0; i < 7; i++) { try { await p.click(u.foeNext, { timeout: 3000 }); clicks++; await p.waitForTimeout(350); await p.screenshot({ path: path.join(dir, 'room_foe' + i + '.png') }); } catch (e) { errs.push('foe: ' + String(e).slice(0, 120)); } }
    for (const sel of u.extra) { try { await p.click(sel, { timeout: 3000 }); clicks++; await p.waitForTimeout(300); } catch (e) { errs.push('extra ' + sel + ': ' + String(e).slice(0, 120)); } }
    await p.screenshot({ path: path.join(dir, 'room_after_extras.png') });
    // ---------- 2. engine renders at 1 art px (fresh load so the room state is the shipped one)
    await p.goto(B + name + '/index.html'); await p.waitForTimeout(1000); await p.evaluate(AD[name]);
    const save = async (file, expr, arg) => { const r = await p.evaluate(([e, a]) => { const c = (new Function('a', 'return ' + e))(a); if (!c) return null; return { url: c.toDataURL(), g: c._g || [J.gx, J.gy] }; }, [expr, arg]); if (!r) return null; fs.writeFileSync(path.join(dir, file + '.png'), Buffer.from(r.url.split(',')[1], 'base64')); return r.g; };
    const m = { starter, top, leg, list, g: {}, errs, clicks };
    const T = async (label, fn) => { const t = Date.now(); await fn(); return Date.now() - t; };
    m.g.hero = await save('hero', 'J.fig(a,"idle",0)', starter);
    m.g.best = await save('best', 'J.fig(a,"idle",0)', top);
    m.g.best3 = await save('best_t3', 'J.fig(a,"idle",3)', top);
    m.g.leg = await save('leg', 'J.fig(a,"idle",0)', leg);
    m.attackLen = await p.evaluate(a => J.len(a, 'attack'), starter);
    for (let i = 0; i < m.attackLen; i++) await save('atk_' + i, `J.fig(a,"attack",${i})`, starter);
    m.attackLenBest = await p.evaluate(a => J.len(a, 'attack'), top);
    for (let i = 0; i < m.attackLenBest; i++) await save('atkbest_' + i, `J.fig(a,"attack",${i})`, top);
    for (const an of ['cast', 'hit', 'victory', 'defeated', 'idle']) { const n = await p.evaluate(([a, an]) => J.len(a, an), [starter, an]); m[an + 'Len'] = n; for (let i = 0; i < n; i++) await save(an + '_' + i, `J.fig(a,"${an}",${i})`, starter); }
    m.foes = {};
    const fk = await p.evaluate(() => Object.keys(J.foes || { grunt: 1, brute: 1, beast: 1, fish: 1, boss: 1, boss2: 1, bossB: 1 }));
    for (const k of fk) { try { m.g['foe_' + k] = await save('foe_' + k, `J.foe("${k}","idle",0)`); const n = await p.evaluate(k => J.foeLen(k, 'attack'), k); m.foes[k] = n; if (k === 'boss' || k === 'grunt' || k === 'boss2') for (let i = 0; i < n; i++) await save('foeatk_' + k + '_' + i, `J.foe("${k}","attack",${i})`); } catch (e) { errs.push('foe ' + k + ': ' + String(e).slice(0, 160)); } }
    m.g.small = await save('small', 'J.small(a)', starter); m.g.smallbest = await save('small_best', 'J.small(a)', top);
    const r = rng(20261214); m.outfits = [];
    for (let i = 0; i < 12; i++) { const g = {}; for (const s of slots) { const L = list[s]; const need = s === 'coat' || s === 'boots' || s === 'weapon'; g[s] = (need || r() < (s === 'aura' ? 0.35 : 0.8)) ? L[Math.floor(r() * L.length)].id : null; if (!need && g[s] == null) r(); } m.outfits.push(g); await save('outfit_' + i, 'J.fig(a,"idle",0)', g); if (i < 6) await save('smalloutfit_' + i, 'J.small(a)', g); }
    m.ms = await p.evaluate(a => { var t = performance.now(), n = 0; for (var i = 0; i < 10; i++) { J.fig(a, 'attack', i % 5 + 100 * 0); n++; } return (performance.now() - t) / n; }, top);
    m.errs = errs; meta[name] = m; fs.writeFileSync(path.join(dir, 'meta.json'), JSON.stringify(m, null, 1));
    console.log(name, 'clicks', clicks, 'errs', JSON.stringify(errs), 'atk frames', m.attackLen, 'top', JSON.stringify(top), 'ms/frame', m.ms.toFixed(1));
    await p.close();
  }
  await br.close();
})();
