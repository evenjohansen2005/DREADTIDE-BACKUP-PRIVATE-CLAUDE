// Minimal stdio MCP client for Roblox Studio MCP.
// usage: node rbx.mjs list | node rbx.mjs call <tool> '<json args>'|@args.json
// env: RBX_STUDIO (studio id; auto-picked when exactly one Studio is open), RBX_IMG (where image results go)
// exit code: 0 on success, 1 on any error, timeout or tool-reported failure
import { spawn } from 'node:child_process';
import { join } from 'node:path';
import { readFileSync, writeFileSync } from 'node:fs';

const bat = join(process.env.LOCALAPPDATA, 'Roblox', 'mcp.bat');
const p = spawn('cmd.exe', ['/c', bat], { stdio: ['pipe', 'pipe', 'inherit'] });
let buf = '', id = 0;
const pending = new Map();
p.stdout.on('data', d => {
  buf += d;
  let i;
  while ((i = buf.indexOf('\n')) >= 0) {
    const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
    if (!line) continue;
    try { const m = JSON.parse(line); pending.get(m.id)?.(m); } catch {}
  }
});
const fail = msg => { console.error('rbx: ' + msg); p.removeAllListeners('exit'); p.kill(); process.exit(1); };
p.on('exit', code => fail('mcp server exited with code ' + code));
const rpc = (method, params, ms = 120000) => new Promise(r => {
  const n = ++id;
  const t = setTimeout(() => r({ error: { message: `timeout after ${ms}ms on ${method}` } }), ms);
  pending.set(n, m => { clearTimeout(t); pending.delete(n); r(m); });
  p.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: n, method, params }) + '\n');
});

const init = await rpc('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'cli', version: '1' } }, 15000);
if (init.error) fail(JSON.stringify(init.error));
p.stdin.write(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) + '\n');

const [cmd, tool, args] = process.argv.slice(2);
let studio = process.env.RBX_STUDIO;
if (cmd !== 'list') {
  // the proxy links up with the Studio plugin a moment after startup, so poll instead of sleeping
  for (const end = Date.now() + 10000; ;) {
    const r = await rpc('tools/call', { name: 'list_roblox_studios', arguments: {} }, 5000);
    let studios = [];
    try { studios = JSON.parse(r.result.content[0].text).studios; } catch {}
    if (studio ? studios.some(s => s.id === studio) : studios.length === 1) { studio ??= studios[0].id; break; }
    if (!studio && studios.length > 1) fail('several Studios open, set RBX_STUDIO to one of: ' + studios.map(s => `${s.id} (${s.name})`).join(', '));
    if (Date.now() > end) fail(studio ? `Studio ${studio} is not connected` : 'no Roblox Studio connected (open the place and turn on Assistant > MCP Servers)');
    await new Promise(r => setTimeout(r, 250));
  }
}

const res = cmd === 'list' ? await rpc('tools/list', {}) : await rpc('tools/call', { name: tool, arguments: { studio_id: studio, ...JSON.parse(args?.startsWith('@') ? readFileSync(args.slice(1), 'utf8') : args || '{}') } });
if (res.error) fail(JSON.stringify(res.error));
const out = res.result;
if (cmd === 'list') for (const t of out.tools) console.log(`- ${t.name}: ${t.description}\n  ${JSON.stringify(t.inputSchema.properties)}`);
else for (const c of out.content ?? []) {
  if (c.type === 'image') { const f = process.env.RBX_IMG || 'shot.png'; writeFileSync(f, Buffer.from(c.data, 'base64')); console.log('saved ' + f); }
  else console.log(c.text ?? JSON.stringify(c).slice(0, 300));
}
p.removeAllListeners('exit'); p.kill(); process.exit(out.isError ? 1 : 0);
