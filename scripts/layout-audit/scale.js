(mode) => {
  const root = document.documentElement;
  window.__fs = window.__fs || new Map();
  for (const [el, v] of window.__fs) el.style.fontSize = v;
  window.__fs.clear();
  root.style.fontSize = '';
  if (mode.startsWith('root')) { root.style.fontSize = (parseFloat(mode.slice(4)) * 100) + '%'; return; }
  if (mode.startsWith('text')) {
    const f = parseFloat(mode.slice(4));
    const all = [...document.querySelectorAll('body, body *')].filter((e) => !(e instanceof SVGElement) || e.tagName === 'svg');
    const sizes = all.map((e) => parseFloat(getComputedStyle(e).fontSize));
    all.forEach((e, i) => { window.__fs.set(e, e.style.fontSize); e.style.fontSize = (sizes[i] * f) + 'px'; });
  }
}
