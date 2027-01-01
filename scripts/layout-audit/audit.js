(() => {
  const W = window.innerWidth;
  const desc = (el) => {
    const t = el.closest('[data-testid]');
    const txt = (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 28);
    return `${t ? '[' + t.dataset.testid + '] ' : ''}<${el.tagName.toLowerCase()}> "${txt}"`;
  };
  const visible = (el) => {
    if (!el.checkVisibility || !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false;
    for (let e = el; e && e !== document.body; e = e.parentElement) {
      const cs = getComputedStyle(e);
      if (cs.position === 'absolute' && (cs.clip !== 'auto' || cs.clipPath !== 'none') ) return false;
      if (e.getAttribute('aria-hidden') === 'true' && e.tagName !== 'svg') { /* still visible */ }
    }
    return true;
  };
  const layerOf = (el) => {
    for (let e = el; e && e !== document.body; e = e.parentElement) {
      const p = getComputedStyle(e).position;
      if (p === 'fixed' || p === 'sticky' || p === 'absolute') return e;
    }
    return null;
  };
  const clipRect = (el, r) => {
    let x1 = r.left, y1 = r.top, x2 = r.right, y2 = r.bottom;
    for (let e = el; e && e !== document.documentElement; e = e.parentElement) {
      const cs = getComputedStyle(e);
      if (cs.overflowX !== 'visible' || cs.overflowY !== 'visible') {
        const b = e.getBoundingClientRect();
        if (cs.overflowX !== 'visible') { x1 = Math.max(x1, b.left); x2 = Math.min(x2, b.right); }
        if (cs.overflowY !== 'visible') { y1 = Math.max(y1, b.top); y2 = Math.min(y2, b.bottom); }
      }
    }
    return x2 - x1 > 1 && y2 - y1 > 1 ? { left: x1, top: y1, right: x2, bottom: y2 } : null;
  };
  const items = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (!n.nodeValue.trim()) continue;
    const el = n.parentElement;
    if (!el || !visible(el) || el.closest('script,style,noscript')) continue;
    range.selectNodeContents(n);
    const rects = [...range.getClientRects()].map((r) => clipRect(el, r)).filter(Boolean);
    if (!rects.length) continue;
    items.push({ el, node: n, rects, kind: 'text', layer: layerOf(el), lines: new Set(rects.map((r) => Math.round(r.top / 4))).size });
  }
  for (const el of document.querySelectorAll('svg, img, canvas')) {
    if (!visible(el)) continue;
    const r = clipRect(el, el.getBoundingClientRect());
    if (!r) continue;
    const pos = getComputedStyle(el).position;
    if (pos === 'absolute' || pos === 'fixed') continue;
    if (r.right - r.left > 64) continue; // pictures, not icons
    items.push({ el, rects: [r], kind: 'icon', layer: layerOf(el) });
  }
  const issues = [], info = [];
  const seen = new Set();
  const add = (list, s) => { if (!seen.has(s)) { seen.add(s); list.push(s); } };
  // off-screen
  if (document.documentElement.scrollWidth > W + 1) add(issues, `PAGE scrolls sideways: ${document.documentElement.scrollWidth} > ${W}`);
  for (const it of items) for (const r of it.rects) {
    if (r.right > W + 1 || r.left < -1) add(issues, `OFFSCREEN ${desc(it.el)} (${Math.round(r.left)}..${Math.round(r.right)})`);
  }
  // overlap
  for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
    const a = items[i], b = items[j];
    if (a.kind === 'icon' && b.kind === 'icon') continue;
    if (a.layer !== b.layer) continue;
    if (a.kind === 'icon' && a.el.contains(b.el)) continue;
    if (b.kind === 'icon' && b.el.contains(a.el)) continue;
    for (const ra of a.rects) for (const rb of b.rects) {
      const w = Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left);
      const h = Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top);
      const minH = Math.min(ra.bottom - ra.top, rb.bottom - rb.top);
      if (w > 2.5 && h > 0.4 * minH && h > 3) add(issues, `OVERLAP ${desc(a.el)} × ${desc(b.el)}`);
    }
  }
  // clipped / truncated text
  const walker2 = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walker2.nextNode(); n; n = walker2.nextNode()) {
    if (!n.nodeValue.trim()) continue;
    const el = n.parentElement;
    if (!el || !visible(el) || el.closest('script,style,noscript')) continue;
    range.selectNodeContents(n);
    for (const r of range.getClientRects()) {
      if (r.width < 1 || r.height < 1) continue;
      for (let e = el; e && e !== document.documentElement; e = e.parentElement) {
        const cs = getComputedStyle(e);
        const b = e.getBoundingClientRect();
        const tol = Math.max(3, 0.22 * parseFloat(getComputedStyle(el).fontSize));
        if ((cs.overflowX === 'hidden' || cs.overflowX === 'clip') && (r.right > b.right + 2 || r.left < b.left - 2)) {
          if (cs.textOverflow === 'ellipsis') { add(info, `TRUNCATED ${desc(e)}`); break; } else add(issues, `CLIPPED-X ${desc(el)} in ${desc(e)}`);
        }
        if ((cs.overflowY === 'hidden' || cs.overflowY === 'clip') && (r.bottom > b.bottom + tol || r.top < b.top - tol)) {
          if (cs.webkitLineClamp && cs.webkitLineClamp !== 'none') add(info, `LINECLAMP ${desc(e)}`); else add(issues, `CLIPPED-Y ${desc(el)} in ${desc(e)}`);
        }
      }
    }
  }
  // a word cut in two across lines
  for (const it of items) {
    if (it.kind !== 'text' || it.lines < 2) continue;
    const t = it.node.nodeValue; const re = /[^\s\-\/·–—]+/g; let m;
    while ((m = re.exec(t))) {
      if (m[0].length < 2) continue;
      range.setStart(it.node, m.index); range.setEnd(it.node, m.index + m[0].length);
      const rs = [...range.getClientRects()].filter((r) => r.width > 0.5);
      if (rs.length > 1 && Math.abs(rs[rs.length - 1].top - rs[0].top) > rs[0].height * 0.5) add(issues, `BROKEN-WORD "${m[0]}" in ${desc(it.el)}`);
    }
  }
  // text spilling out of its pressable / boxed parent
  for (const it of items) {
    if (it.kind !== 'text') continue;
    const box = it.el.closest('button, a, [role="button"], [role="tab"]');
    if (!box) continue;
    const b = box.getBoundingClientRect();
    for (const r of it.rects) {
      const tol = Math.max(3, 0.2 * parseFloat(getComputedStyle(it.el).fontSize));
      if (r.left < b.left - 1.5 || r.right > b.right + 1.5 || r.top < b.top - tol || r.bottom > b.bottom + tol)
        add(issues, `SPILLS ${desc(it.el)} out of ${desc(box)}`);
    }
  }
  // labels and phrases that must read on one line
  for (const it of items) {
    if (it.kind !== 'text' || it.lines < 2) continue;
    const cs = getComputedStyle(it.el);
    if (it.el.closest('[data-oneline]')) add(issues, `SPLIT ${desc(it.el)}`);
    else if (cs.textTransform === 'uppercase' && parseFloat(cs.fontSize) < 14 && it.node.nodeValue.trim().length < 40) add(info, `WRAPPED-LABEL ${desc(it.el)}`);
  }
  for (const el of document.querySelectorAll('[data-oneline]')) {
    if (!visible(el)) continue;
    range.selectNodeContents(el);
    const tops = new Set([...range.getClientRects()].filter((r) => r.width > 1).map((r) => Math.round((r.top + r.bottom) / 8)));
    const rs = [...range.getClientRects()].filter((r) => r.width > 1);
    const spread = Math.max(...rs.map((r) => r.top)) - Math.min(...rs.map((r) => r.top));
    const maxH = Math.max(...rs.map((r) => r.height));
    if (rs.length && spread > maxH * 0.8) add(issues, `SPLIT ${desc(el)}`);
  }
  return { issues, info };
})()
