// Shared ink engine: broken, swelling pen lines and cross-hatching on a 2D canvas.
window.Ink = (() => {
  const NS = 'http://www.w3.org/2000/svg', cache = new Map();
  const rng = s => () => ((s = Math.imul(s ^ s >>> 15, 2246822519) + 0x9e3779b9 | 0) >>> 0) / 4294967296;
  // SVG path string -> evenly spaced points
  function pts(d) {
    if (cache.has(d)) return cache.get(d);
    const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d);
    const n = Math.max(2, Math.ceil(p.getTotalLength() / 2)), L = p.getTotalLength(), out = [];
    for (let i = 0; i <= n; i++) { const q = p.getPointAtLength(L * i / n); out.push([q.x, q.y]); }
    cache.set(d, out); return out;
  }
  // One pen stroke. broken = chance of lifting the pen; upto = 0..1 for drawing on.
  function line(c, d, { w = 2.4, broken = .5, seed = 7, wob = .7, upto = 1 } = {}) {
    const p = typeof d === 'string' ? pts(d) : d, r = rng(seed * 7919 + p.length), n = p.length;
    const a = r() * 9, b = r() * 9; let gap = 0, next = 14 + r() * 40;
    c.lineCap = 'round';
    for (let i = 1; i < n * upto; i++) {
      if (gap > 0) { gap--; continue; }
      if (--next < 0) { next = 16 + r() * 46; if (r() < broken && i < n - 8) { dot(c, p[i][0], p[i][1], w * .62); gap = 2 + r() * 3; continue; } }
      const j = k => [p[k][0] + Math.sin(k * .11 + a) * wob, p[k][1] + Math.cos(k * .09 + b) * wob];
      const [x0, y0] = j(i - 1), [x1, y1] = j(i);
      c.lineWidth = w * (.62 + .3 * Math.sin(i * .07 + a) + .22 * r()) * Math.min(1, .55 + (n - i) / 14);
      c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
    }
    if (upto > 0) dot(c, p[0][0], p[0][1], w * .6);
  }
  function dot(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
  // Hatching inside a closed path
  function hatch(c, d, { gap = 7, angle = -.9, w = 1, seed = 3, cross = false, alpha = .85 } = {}) {
    const P = pts(d), xs = P.map(p => p[0]), ys = P.map(p => p[1]);
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
    const R = Math.hypot(Math.max(...xs) - cx, Math.max(...ys) - cy) + 6, r = rng(seed * 104729);
    c.save(); c.clip(new Path2D(d)); c.globalAlpha *= alpha;
    for (const an of cross ? [angle, angle + 1.25] : [angle]) {
      c.save(); c.translate(cx, cy); c.rotate(an);
      for (let y = -R; y < R; y += gap * (.65 + r() * .7)) {
        c.lineWidth = w * (.6 + r() * .8); c.beginPath();
        c.moveTo(-R + r() * 8, y + r() * 3); c.lineTo(R - r() * 8, y + (r() - .5) * 7); c.stroke();
      }
      c.restore();
    }
    c.restore();
  }
  // Size a canvas to its box and hand back a context scaled to a virtual width x height
  function fit(cv, vw, vh) {
    const k = Math.min(devicePixelRatio || 1, 2), w = cv.clientWidth, h = cv.clientHeight;
    cv.width = w * k; cv.height = h * k;
    const c = cv.getContext('2d'), s = Math.min(w / vw, h / vh) * k;
    c.setTransform(s, 0, 0, s, (cv.width - vw * s) / 2, (cv.height - vh * s) / 2);
    c.strokeStyle = c.fillStyle = getComputedStyle(cv).color; return c;
  }
  return { pts, line, dot, hatch, fit, rng };
})();
