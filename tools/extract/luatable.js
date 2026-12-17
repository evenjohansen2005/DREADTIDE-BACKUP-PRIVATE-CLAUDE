// Minimal parser for Luau table-literal data files. Strict: throws on any expression it does not understand,
// so nothing is silently skipped. Supports strings (with escapes), numbers, true/false/nil, unary minus,
// table constructors (positional, Name=, [expr]=), comments. No arithmetic, calls or variable references.
const fs = require('fs');

function tokenize(src) {
  const toks = [];
  let i = 0, line = 1;
  const n = src.length;
  while (i < n) {
    const c = src[i];
    if (c === '\n') { line++; i++; continue; }
    if (/\s/.test(c)) { i++; continue; }
    if (src.startsWith('--', i)) {
      const lm = /^--\[(=*)\[/.exec(src.slice(i, i + 20));
      if (lm) { const end = src.indexOf(']' + lm[1] + ']', i); line += src.slice(i, end).split('\n').length - 1; i = end + lm[1].length + 2; }
      else { while (i < n && src[i] !== '\n') i++; }
      continue;
    }
    if (c === '"' || c === "'") {
      // Lua strings are byte strings: collect bytes, decode as UTF-8 at the end (\xHH escapes encode UTF-8 bytes).
      const bytes = [], j0 = i + 1, startLine = line;
      let j = j0;
      const pushStr = (str) => bytes.push(...Buffer.from(str, 'utf8'));
      while (src[j] !== c) {
        if (j >= n || src[j] === '\n') throw new Error(`unterminated string at line ${line}`);
        if (src[j] === '\\') {
          const e = src[j + 1];
          const map = { n: '\n', t: '\t', r: '\r', '\\': '\\', '"': '"', "'": "'", '\n': '\n', a: '\x07', b: '\b', f: '\f', v: '\v' };
          if (e in map) { pushStr(map[e]); if (e === '\n') line++; j += 2; }
          else if (/\d/.test(e)) { const m = /^\d{1,3}/.exec(src.slice(j + 1)); bytes.push(+m[0]); j += 1 + m[0].length; }
          else if (e === 'x') { bytes.push(parseInt(src.substr(j + 2, 2), 16)); j += 4; }
          else if (e === 'u') { const m = /^\{([0-9a-fA-F]+)\}/.exec(src.slice(j + 2)); pushStr(String.fromCodePoint(parseInt(m[1], 16))); j += 2 + m[0].length; }
          else if (e === 'z') { j += 2; while (/\s/.test(src[j])) { if (src[j] === '\n') line++; j++; } }
          else throw new Error(`unknown escape \\${e} at line ${line}`);
        } else { const cp = src.codePointAt(j); const ch = String.fromCodePoint(cp); pushStr(ch); j += ch.length; }
      }
      toks.push({ t: 'str', v: Buffer.from(bytes).toString('utf8'), line: startLine }); i = j + 1; continue;
    }
    const lm = /^\[(=*)\[/.exec(src.slice(i, i + 20));
    if (lm) { const end = src.indexOf(']' + lm[1] + ']', i); const s = src.slice(i + lm[0].length, end); toks.push({ t: 'str', v: s.replace(/^\n/, ''), line }); line += s.split('\n').length - 1; i = end + lm[1].length + 2; continue; }
    const nm = /^(0[xX][0-9a-fA-F_]+|(\d[\d_]*\.?[\d_]*|\.\d[\d_]*)([eE][+-]?\d+)?)/.exec(src.slice(i, i + 64));
    if (nm && /[\d.]/.test(c) && !(c === '.' && !/\d/.test(src[i + 1] || ''))) {
      const raw = nm[0]; toks.push({ t: 'num', v: Number(raw.replace(/_/g, '')), raw, line }); i += raw.length; continue;
    }
    const im = /^[A-Za-z_]\w*/.exec(src.slice(i, i + 256));
    if (im) { toks.push({ t: 'id', v: im[0], line }); i += im[0].length; continue; }
    const pm = /^(\.\.\.|\.\.|==|~=|<=|>=|::|[{}()\[\]=,;.:+\-*\/%^#<>])/.exec(src.slice(i, i + 3));
    if (pm) { toks.push({ t: 'p', v: pm[0], line }); i += pm[0].length; continue; }
    throw new Error(`unexpected char ${JSON.stringify(c)} at line ${line}`);
  }
  toks.push({ t: 'eof', line });
  return toks;
}

// Parse the value expression starting at token index `pos`. Returns {value, end}.
function parseValue(toks, pos) {
  let p = pos;
  const peek = () => toks[p];
  const fail = (msg) => { throw new Error(`${msg} at line ${toks[p].line} (token ${JSON.stringify(toks[p].v)})`); };
  function value() {
    const tk = toks[p];
    if (tk.t === 'str' || tk.t === 'num') { p++; return tk.v; }
    if (tk.t === 'id' && (tk.v === 'true' || tk.v === 'false')) { p++; return tk.v === 'true'; }
    if (tk.t === 'id' && tk.v === 'nil') { p++; return null; }
    if (tk.t === 'p' && tk.v === '-' && toks[p + 1].t === 'num') { p += 2; return -toks[p - 1].v; }
    if (tk.t === 'p' && tk.v === '{') return table();
    fail('unsupported expression');
  }
  function afterValue() {
    const tk = peek();
    if (!(tk.t === 'p' && (tk.v === ',' || tk.v === ';' || tk.v === '}' || tk.v === ')'))) fail('unsupported operator/expression after value');
  }
  function table() {
    const startLine = toks[p].line;
    p++; // {
    const arr = [], obj = [];
    let hasKeys = false;
    while (!(peek().t === 'p' && peek().v === '}')) {
      if (peek().t === 'id' && toks[p + 1].t === 'p' && toks[p + 1].v === '=') {
        const k = peek().v; p += 2; obj.push([k, value()]); afterValue(); hasKeys = true;
      } else if (peek().t === 'p' && peek().v === '[') {
        p++; const k = value(); if (!(peek().v === ']')) fail('expected ]'); p++;
        if (peek().v !== '=') fail('expected ='); p++; obj.push([k, value()]); afterValue(); hasKeys = true;
      } else { arr.push(value()); afterValue(); }
      if (peek().t === 'p' && (peek().v === ',' || peek().v === ';')) p++;
      else if (!(peek().t === 'p' && peek().v === '}')) fail('expected , or }');
    }
    p++; // }
    if (!hasKeys) return arr;
    const o = {};
    Object.defineProperty(o, '__line', { value: startLine, enumerable: false });
    arr.forEach((v, i) => { o[i + 1] = v; });
    for (const [k, v] of obj) { if (k in o) throw new Error(`duplicate key ${k} near line ${toks[p - 1].line}`); o[k] = v; }
    return o;
  }
  const v = value();
  return { value: v, end: p };
}

// Find `Owner.Key = <value>` at top level and parse the value.
function extractAssign(toks, owner, key) {
  for (let i = 0; i < toks.length - 3; i++) {
    if (toks[i].t === 'id' && toks[i].v === owner && toks[i + 1].v === '.' && toks[i + 2].v === key && toks[i + 3].v === '=') {
      return { ...parseValue(toks, i + 4), line: toks[i].line };
    }
  }
  throw new Error(`assignment ${owner}.${key} not found`);
}

const read = (f) => fs.readFileSync(f, 'utf8');
module.exports = { tokenize, parseValue, extractAssign, read };
