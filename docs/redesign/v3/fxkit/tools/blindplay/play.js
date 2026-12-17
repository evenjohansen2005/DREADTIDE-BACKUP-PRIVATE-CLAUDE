#!/usr/bin/env node
/* BLIND PLAYER harness (brief 052). Run from the repo root ("/home/user/Ny mappe").
   node play.js open  <session> <url-or-path> [--live]   start one browser for the session (844x390), load the page
   node play.js shot  <session>                           save the current screen, print its path
   node play.js tap   <session> <x> <y>                   tap at CSS px (x,y), wait 2 s, save the screen, print its path
   node play.js log   <session>                           print the session's tap log (JSON lines)
   node play.js close <session>                           stop the session's browser
   <url-or-path>: a full URL, or a path under the preview server root (docs/redesign/v3), e.g. fxkit/pages/fight/lab/v4/index.html.
   Pacing: by default the game is FROZEN between commands (window.TOY.pause, if the page has it) and runs only during a tap's 2 s
   (and 1.5 s after loading), so a slow thinker plays the same game a child tapping every ~2 s would. --live: the page runs in real time.
   Output: runs/<session>/shots/NNN.png, runs/<session>/taps.jsonl (time, coords, element under the finger, state before/after, game events).
   The page is only READ (page.evaluate of window.TOY.state() and document.elementFromPoint); no game file is touched. */
const http = require('http'), fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const ROOT = path.resolve(__dirname, '../../../../../..');           // repo root
const SERVE_DIR = path.join(ROOT, 'docs/redesign/v3'), BASE = 'http://127.0.0.1:8765/';
const RUNS = process.env.BLINDPLAY_RUNS || path.join(__dirname, 'runs');
const W = 844, H = 390, TAP_WAIT = +(process.env.BLINDPLAY_TAP_MS || 2000), OPEN_RUN = 1500;   // round 3: BLINDPLAY_TAP_MS=3000
const [cmd, session, ...rest] = process.argv.slice(2);
const dir = s => path.join(RUNS, s), meta = s => path.join(dir(s), 'session.json');
function die(m) { console.error(m); process.exit(1); }
function get(url) { return new Promise(res => { const r = http.get(url, x => { x.resume(); res(x.statusCode); }); r.on('error', () => res(0)); r.setTimeout(3000, () => { r.destroy(); res(0); }); }); }
async function ensureServer(url) {
  if (!url.startsWith(BASE)) return;
  if (await get(BASE) > 0) return;
  const p = spawn('python3', ['-m', 'http.server', '8765', '--bind', '127.0.0.1'], { cwd: SERVE_DIR, detached: true, stdio: 'ignore' }); p.unref();
  for (let i = 0; i < 40; i++) { await new Promise(r => setTimeout(r, 250)); if (await get(BASE) > 0) return; }
  die('preview server did not start');
}
function call(s, op, body) {
  if (!fs.existsSync(meta(s))) die(`no session "${s}": run  node play.js open ${s} <url>  first`);
  const { port } = JSON.parse(fs.readFileSync(meta(s), 'utf8'));
  return new Promise((res, rej) => {
    const data = JSON.stringify(body || {});
    const r = http.request({ host: '127.0.0.1', port, path: '/' + op, method: 'POST', headers: { 'content-type': 'application/json', 'content-length': Buffer.byteLength(data) } }, x => { let b = ''; x.on('data', d => b += d); x.on('end', () => res(JSON.parse(b))); });
    r.on('error', () => rej(new Error(`session "${s}" is not running (browser gone); open it again`))); r.setTimeout(60000); r.end(data);
  });
}

/* ---------- the read-only hook: what is under the finger, and the game's own state if it exposes one ---------- */
const READ = (pt) => {
  const o = {};
  if (pt) { const e = document.elementFromPoint(pt[0], pt[1]); o.el = e ? (e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (e.className && typeof e.className === 'string' ? '.' + e.className.split(' ').join('.') : '') + (e.innerText ? ' "' + e.innerText.slice(0, 40) + '"' : '')) : null; }
  const T = window.TOY;
  if (T && T.state) {
    const s = T.state();
    o.game = { T: s.T, coins: s.coins, kills: s.kills, ships: s.ships, ship: s.ship, brig: (s.brig || []).length, view: s.view, lock: s.lock, layout: s.layout, ready: s.ready, logN: s.log.length };
    o.game.lastDown = s.lastDown; o.game.ready = s.ready;
    o.game.mode = s.mode; o.game.voyage = s.voyage; o.game.finale = s.finale; o.game.maw = s.maw;   // round 3: opening, Sea King, voyage
    o.game.sea = s.sea; o.game.kings = s.kings; o.game.slots = s.slots; o.game.choice = s.choice; o.game.stronger = s.stronger; o.game.chest = s.chest;   // round 6: chest, choice, stronger plate, sea 2
    o._log = s.log;
  }
  return o;
};
const QUIET = { cam: 1, camskip: 1, view: 1, board: 1, gun: 1, crit: 1, lock: 1, ship: 1, kill: 1, sink: 1 };   // too frequent to list one by one

async function serve(s, url, live) {
  const { chromium } = require('playwright');
  fs.mkdirSync(path.join(dir(s), 'shots'), { recursive: true });
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: H } }), errs = [];
  // round 3: EVERY page error is kept with its stack and the phase it happened in (open / before tap N / during tap N),
  // written to pageerrors.jsonl at once and attached to the tap. summarize.js and run-player.sh fail loudly on any.
  let phase = 'open';
  const errFile = path.join(dir(s), 'pageerrors.jsonl'); fs.writeFileSync(errFile, '');
  p.on('pageerror', e => { const r = { wall: new Date().toISOString(), phase, msg: String(e), stack: String(e && e.stack || '').split('\n').slice(0, 6).join(' | ') }; errs.push(r); fs.appendFileSync(errFile, JSON.stringify(r) + '\n'); });
  await p.goto(url); await p.waitForLoadState('load');
  const hasToy = await p.waitForFunction(() => window.TOY && window.TOY.ready, null, { timeout: 30000 }).then(() => true, () => false);
  const pause = async on => { if (!live && hasToy) await p.evaluate(v => window.TOY.pause(v), on); };
  await p.waitForTimeout(OPEN_RUN); await pause(true);
  let n = 0, taps = 0; const t0 = Date.now();
  const logf = path.join(dir(s), 'taps.jsonl');
  const shot = async () => { const f = path.join(dir(s), 'shots', String(++n).padStart(3, '0') + '.png'); await p.screenshot({ path: f }); return f; };
  const read = async pt => { const r = await p.evaluate(READ, pt || null); const L = r._log; delete r._log; return { r, L }; };
  // round 2: the game trims its log (splice of 1000 at 6000), so new events are found by time and count, not by index
  let lastT = -1, atLastT = 0;
  const newSince = L => { if (!L) return []; let atLastTcopy = atLastT; const o = []; for (const e of L) { if (e.T > lastT) o.push(e); else if (e.T === lastT) { if (atLastTcopy > 0) atLastTcopy--; else o.push(e); } }
    if (L.length) { const t = L[L.length - 1].T; atLastT = L.filter(e => e.T === t).length; lastT = t; } return o; };
  { const { L } = await read(); newSince(L); }
  const srv = http.createServer((q, a) => {
    let body = ''; q.on('data', d => body += d); q.on('end', async () => {
      try {
        const B = JSON.parse(body || '{}'); let out;
        if (q.url === '/shot') { const f = await shot(); fs.appendFileSync(logf, JSON.stringify({ wall: new Date().toISOString(), op: 'shot', file: path.basename(f) }) + '\n'); out = { file: f }; }
        else if (q.url === '/tap') {
          const x = +B.x, y = +B.y; taps++;
          const pre = errs.splice(0); phase = 'tap ' + taps;   // errors since the last tap (open or shots) are listed apart
          const before = await read([x, y]);
          await pause(false); await p.mouse.click(x, y);
          // round 3: an operator-only still 500 ms after the finger (the player never gets this path), to see popups that fade before the end shot
          const EARLY = 500; await p.waitForTimeout(EARLY); const early = path.join(dir(s), 'shots', String(n + 1).padStart(3, '0') + '-early.png'); await p.screenshot({ path: early });
          await p.waitForTimeout(Math.max(0, TAP_WAIT - EARLY - 0)); await pause(true); phase = 'after tap ' + taps;
          const after = await read();
          const f = await shot();
          const rec = { wall: new Date().toISOString(), op: 'tap', tap: taps, x, y, el: before.r.el, file: path.basename(f) };
          if (after.r.game) {
            const g0 = before.r.game, g1 = after.r.game, ev = newSince(after.L); rec.target = g1.lastDown ? g1.lastDown[2] : null;
            const tapEv = ev.find(e => e.kind === 'tap'); rec.hit = tapEv ? tapEv.n : 'nothing';
            rec.before = g0; rec.after = g1;
            rec.change = { coins: g1.coins - g0.coins, kills: g1.kills - g0.kills, ships: g1.ships - g0.ships };
            rec.events = ev.filter(e => !QUIET[e.kind] && e.kind !== 'tap').map(e => e.kind + (e.n ? ':' + e.n : ''));
            const sunk = ev.filter(e => e.kind === 'sunk').length; if (sunk) rec.events.push('sunk x' + sunk);
          }
          if (pre.length) rec.pageErrorsBefore = pre;
          if (errs.length) rec.pageErrors = errs.splice(0);
          fs.appendFileSync(logf, JSON.stringify(rec) + '\n'); out = { file: f };
        }
        else if (q.url === '/close') { out = { closed: true }; a.end(JSON.stringify(out)); await b.close(); process.exit(0); }
        else out = { error: 'unknown op' };
        a.end(JSON.stringify(out));
      } catch (e) { a.end(JSON.stringify({ error: String(e) })); }
    });
  });
  srv.listen(0, '127.0.0.1', () => {
    fs.writeFileSync(meta(s), JSON.stringify({ tapMs: TAP_WAIT, port: srv.address().port, pid: process.pid, url, live: !!live, started: new Date(t0).toISOString() }));
    fs.writeFileSync(logf, JSON.stringify({ wall: new Date(t0).toISOString(), op: 'open', url, live: !!live, viewport: [W, H], tapMs: TAP_WAIT, gameHook: hasToy }) + '\n');
  });
}

(async () => {
  if (!cmd || !session) die('usage: node play.js open|shot|tap|log|close <session> ...');
  if (!/^[\w-]+$/.test(session)) die('session: letters, digits, - and _ only');
  if (cmd === 'serve') return serve(session, rest[0], rest[1] === '--live');
  if (cmd === 'open') {
    let url = rest[0] || die('open needs a url or a path'); if (!/^https?:/.test(url)) url = BASE + url.replace(/^\//, '');
    await ensureServer(url);
    if (fs.existsSync(meta(session))) { try { await call(session, 'close'); } catch (e) {} fs.unlinkSync(meta(session)); }
    fs.mkdirSync(dir(session), { recursive: true });
    const child = spawn(process.execPath, [__filename, 'serve', session, url, rest.includes('--live') ? '--live' : ''], { detached: true, stdio: ['ignore', fs.openSync(path.join(dir(session), 'server.err'), 'a'), fs.openSync(path.join(dir(session), 'server.err'), 'a')] });
    child.unref();
    for (let i = 0; i < 160; i++) { await new Promise(r => setTimeout(r, 250)); if (fs.existsSync(meta(session))) { console.log(`session ${session} open: ${url}`); process.exit(0); } }
    die('browser did not start; see ' + path.join(dir(session), 'server.err'));
  }
  if (cmd === 'shot') { const r = await call(session, 'shot'); if (r.error) die(r.error); console.log(r.file); return; }
  if (cmd === 'tap') {
    const x = Number(rest[0]), y = Number(rest[1]);
    if (!isFinite(x) || !isFinite(y) || x < 0 || y < 0 || x >= W || y >= H) die(`tap needs x y inside the ${W}x${H} screen`);
    const r = await call(session, 'tap', { x, y }); if (r.error) die(r.error); console.log(r.file); return;
  }
  if (cmd === 'log') { process.stdout.write(fs.readFileSync(path.join(dir(session), 'taps.jsonl'), 'utf8')); return; }
  if (cmd === 'close') { try { await call(session, 'close'); } catch (e) {} if (fs.existsSync(meta(session))) fs.unlinkSync(meta(session)); console.log('closed'); return; }
  die('unknown command ' + cmd);
})().catch(e => die(String(e && e.stack || e)));
