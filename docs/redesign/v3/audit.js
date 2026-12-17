// The text checker for a live design board. Paste AUDIT into a Playwright run (browser_run_code_unsafe) and call `await audit(page)`
// after the board has loaded: it finds every piece of visible text on the board and reports text that is cut off, spills out of its
// panel or button, lies off the page, or lies on top of other text. Coordinates are board pixels (1280x720).
// Stamps and banners that are meant to cover things for a moment are reported too: judge those by eye.
// the board being played: of all the frames that hold a board, the one drawn largest on the page (the others are the canvas's thumbnails)
const playFrame = async (page) => {
  let best = null;
  for (const f of page.frames()) {
    try {
      const at = await f.evaluate(() => { const r = [...document.querySelectorAll('div')].find(d => d.style.width === '1280px' && d.style.height === '720px' && d.querySelector('button')); if (!r) return null; const b = r.getBoundingClientRect(); return [b.left, b.top, b.width]; });
      if (!at) continue;
      const bb = await (await f.frameElement()).boundingBox(); if (!bb) continue;
      if (!best || bb.width > best.w) best = { f, w: bb.width, x: bb.x + at[0], y: bb.y + at[1] };
    } catch (e) {}
  }
  return best;
};
const audit = async (page) => {
  const pf = await playFrame(page); if (!pf) return { texts: 0, out: ['no board frame found'] };
  try {
    return await pf.f.evaluate(() => {
      const root = [...document.querySelectorAll('div')].find(d => d.style.width === '1280px' && d.style.height === '720px' && d.querySelector('button'));
      const R = root.getBoundingClientRect(), sc = R.width / 1280;
      const vis = (el) => { for (let e = el; e && e !== document.body; e = e.parentElement) { const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.05) return false; } return true; };
      const items = [], walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n;
      while ((n = walker.nextNode())) {
        const txt = n.nodeValue.trim(); if (!txt) continue; const el = n.parentElement; if (!el || el.tagName === 'STYLE' || el.tagName === 'SCRIPT' || !vis(el)) continue;
        const rg = document.createRange(); rg.selectNodeContents(n); const b = rg.getBoundingClientRect(); if (b.width < 1 || b.height < 1) continue;
        let x0 = b.left, y0 = b.top, x1 = b.right, y1 = b.bottom, cut = false, host = null;
        for (let e = el; e && e !== root.parentElement; e = e.parentElement) { const cs = getComputedStyle(e), r = e.getBoundingClientRect();
          if (cs.overflow === 'hidden' || cs.overflowX === 'hidden') { if (x0 < r.left - 1.5 || x1 > r.right + 1.5 || y0 < r.top - 1.5 || y1 > r.bottom + 1.5) cut = true; x0 = Math.max(x0, r.left); x1 = Math.min(x1, r.right); y0 = Math.max(y0, r.top); y1 = Math.min(y1, r.bottom); }
          if (!host && e !== el && e !== root && ((e.classList && e.classList.contains('glass')) || e.tagName === 'BUTTON')) host = e; }
        if (x1 - x0 < 1 || y1 - y0 < 1) continue;
        const it = { txt: txt.slice(0, 44), el, x0: (x0 - R.left) / sc, y0: (y0 - R.top) / sc, x1: (x1 - R.left) / sc, y1: (y1 - R.top) / sc, cut, spill: false };
        if (host) { const hr = host.getBoundingClientRect(); if (b.left < hr.left - 1.5 || b.right > hr.right + 1.5 || b.top < hr.top - 1.5 || b.bottom > hr.bottom + 1.5) it.spill = true; }
        items.push(it);
      }
      const out = [], at = (a) => ' at ' + Math.round(a.x0) + ',' + Math.round(a.y0);
      for (const a of items) { if (a.cut) out.push('CUT OFF: "' + a.txt + '"' + at(a)); if (a.spill) out.push('SPILLS OUT OF ITS BOX: "' + a.txt + '"' + at(a)); if (a.x0 < -1 || a.x1 > 1281 || a.y0 < -1 || a.y1 > 721) out.push('OFF THE PAGE: "' + a.txt + '"' + at(a)); }
      for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) { const a = items[i], b = items[j]; if (a.el === b.el || a.el.contains(b.el) || b.el.contains(a.el)) continue;
        const ox = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0), oy = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0); if (ox > 3 && oy > 3) out.push('OVERLAP: "' + a.txt + '" and "' + b.txt + '" at ' + Math.round(Math.max(a.x0, b.x0)) + ',' + Math.round(Math.max(a.y0, b.y0)) + ' (' + Math.round(ox) + 'x' + Math.round(oy) + ')'); }
      return { texts: items.length, out };
    });
  } catch (e) { return { texts: 0, out: ['checker failed: ' + String(e).slice(0, 200)] }; }
};
