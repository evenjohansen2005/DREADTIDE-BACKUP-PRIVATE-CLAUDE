// A small stand-in for the design canvas's runtime, so the boards can run in a plain page.
// A board is a template with {{holes}}, <sc-if value>, <sc-for list as> and onXxx="{{handler}}", plus a class with renderVals().
// mdcMount(host, page, props) builds the template once, then every frame writes only the values that changed.
(function () {
  class DCLogic { constructor() { this.props = {}; this.state = {}; } setState(s) { Object.assign(this.state, s); } forceUpdate() {} }
  window.DCLogic = DCLogic;
  const HOLE = /\{\{\s*([\w$]+(?:\.[\w$]+)*)\s*\}\}/g, ONE = /\{\{\s*([\w$]+(?:\.[\w$]+)*)\s*\}\}/;
  const get = (scope, path) => { let o = scope; for (const k of path.split('.')) { if (o == null) return undefined; o = o[k]; } return o; };
  const fill = (text, sc) => text.replace(HOLE, (m, p) => { const x = get(sc, p); return x == null ? '' : x; });
  function make(tplNodes) {      // one copy of a block's contents, kept in a wrapper that takes no part in layout
    const box = document.createElement('div'); box.style.display = 'contents'; const ups = [];
    tplNodes.forEach(n => box.appendChild(n.cloneNode(true))); [...box.childNodes].forEach(n => bind(n, ups));
    return { box, ups };
  }
  function block(node, tag, out) {
    const anchor = document.createComment(tag), kids = [...node.childNodes]; node.replaceWith(anchor);
    if (tag === 'sc-if') {
      const p = ONE.exec(node.getAttribute('value') || ''); let inst = null;
      out.push((sc) => { const on = p ? !!get(sc, p[1]) : false; if (on && !inst) { inst = make(kids); anchor.after(inst.box); } else if (!on && inst) { inst.box.remove(); inst = null; } if (inst) inst.ups.forEach(u => u(sc)); });
    } else {
      const p = ONE.exec(node.getAttribute('list') || ''), as = node.getAttribute('as'), items = [];
      out.push((sc) => { const list = (p && get(sc, p[1])) || [];
        while (items.length > list.length) items.pop().box.remove();
        while (items.length < list.length) { const inst = make(kids); (items.length ? items[items.length - 1].box : anchor).after(inst.box); items.push(inst); }
        for (let i = 0; i < list.length; i++) { const s2 = Object.create(sc); s2[as] = list[i]; items[i].ups.forEach(u => u(s2)); } });
    }
  }
  function bind(node, out) {
    if (node.nodeType === 3) { const t = node.nodeValue; if (t.indexOf('{{') >= 0) { let last; out.push((sc) => { const v = fill(t, sc); if (v !== last) { node.nodeValue = v; last = v; } }); } return; }
    if (node.nodeType !== 1) return;
    const tag = node.tagName.toLowerCase(); if (tag === 'sc-for' || tag === 'sc-if') { block(node, tag, out); return; }
    for (const a of [...node.attributes]) {
      const name = a.name, val = a.value; if (name.indexOf('hint-') === 0) { node.removeAttribute(name); continue; } if (val.indexOf('{{') < 0) continue;
      if (/^on[a-z]+$/.test(name)) { const p = ONE.exec(val); node.removeAttribute(name); let cur = null; node.addEventListener(name.slice(2), (e) => { if (typeof cur === 'function') cur(e); }); out.push((sc) => { cur = p ? get(sc, p[1]) : null; }); continue; }
      let last; out.push((sc) => { const v = fill(val, sc); if (v !== last) { node.setAttribute(name, v); last = v; } });
    }
    [...node.childNodes].forEach(c => bind(c, out));
  }
  // a board's own style sheet, kept to its host so two boards' class names cannot clash
  function scoped(css, id) { return css.replace(/(^|\})\s*([^{}@]+)\{/g, (m, a, sel) => a + sel.split(',').map(s => /^\s*(body|html)\b/.test(s) ? '#' + id : '#' + id + ' ' + s.trim()).join(',') + '{'); }
  window.mdcMount = function (host, page, props) {
    const tmp = document.createElement('div'); tmp.innerHTML = page.head || '';
    tmp.querySelectorAll('link[href]').forEach(l => { if (!document.head.querySelector('link[href="' + l.getAttribute('href') + '"]')) document.head.appendChild(l); });
    const style = document.createElement('style'); style.textContent = [...tmp.querySelectorAll('style')].map(s => scoped(s.textContent, host.id)).join('\n'); document.head.appendChild(style);
    const C = page.make(), c = new C(); c.props = Object.assign({}, page.props, props); c.state = {}; c.setState = (s) => { Object.assign(c.state, s); }; c.forceUpdate = () => {};
    const t = document.createElement('template'); t.innerHTML = page.tpl; const ups = []; [...t.content.childNodes].forEach(n => bind(n, ups)); host.appendChild(t.content);
    let alive = true; const draw = () => { const v = c.renderVals(); for (const u of ups) u(v); };
    draw(); if (c.componentDidMount) c.componentDidMount();
    const loop = () => { if (!alive) return; try { draw(); } catch (e) { console.error(e); } requestAnimationFrame(loop); }; requestAnimationFrame(loop);
    return { c, unmount() { alive = false; try { if (c.componentWillUnmount) c.componentWillUnmount(); } catch (e) {}
      host.querySelectorAll('canvas').forEach(cv => { try { const g = cv.getContext('webgl2') || cv.getContext('webgl'), x = g && g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } catch (e) {} });
      host.innerHTML = ''; style.remove(); } };
  };
})();
