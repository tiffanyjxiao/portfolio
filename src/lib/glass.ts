// Liquid glass. Chrome and Edge can bend what's behind an element with an SVG
// displacement map; every other browser keeps the frosted blur from globals.css.
export type GlassOptions = {
  /** width of the curved rim, in px */
  bezel: number;
  /** how far the rim bends the background, in px */
  bend: number;
  blur: number;
};

const NS = "http://www.w3.org/2000/svg";
let count = 0;

export function liquidGlass(el: HTMLElement, options: GlassOptions) {
  if (!/Chrome\//.test(navigator.userAgent)) return () => {};

  const id = `glass-${++count}`;
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("width", "0");
  svg.setAttribute("height", "0");
  svg.setAttribute("aria-hidden", "true");
  svg.style.position = "absolute";
  document.body.append(svg);

  let size = "";
  const draw = () => {
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    if (!w || !h || size === `${w}x${h}`) return;
    size = `${w}x${h}`;
    const radius = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, w / 2, h / 2);
    svg.innerHTML = `
      <filter id="${id}" x="0" y="0" width="${w}" height="${h}" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
        <feGaussianBlur in="SourceGraphic" stdDeviation="${options.blur}" result="blurred"/>
        <feImage href="${lensMap(w, h, radius, options.bezel)}" x="0" y="0" width="${w}" height="${h}" result="map"/>
        <feDisplacementMap in="blurred" in2="map" scale="${options.bend}" xChannelSelector="R" yChannelSelector="G"/>
      </filter>`;
    el.style.backdropFilter = `url(#${id}) saturate(165%)`;
  };

  draw();
  const watcher = new ResizeObserver(draw);
  watcher.observe(el);
  return () => {
    watcher.disconnect();
    svg.remove();
    el.style.backdropFilter = "";
  };
}

/** Red and green say how far to shift each pixel: nothing in the middle, more toward the rim. */
function lensMap(w: number, h: number, radius: number, bezel: number) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  const image = ctx.createImageData(w, h);
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      const x = i + 0.5 - w / 2;
      const y = j + 0.5 - h / 2;
      const qx = Math.abs(x) - w / 2 + radius;
      const qy = Math.abs(y) - h / 2 + radius;
      const corner = Math.hypot(Math.max(qx, 0), Math.max(qy, 0));
      const depth = radius - corner - Math.min(Math.max(qx, qy), 0);
      const rim = Math.max(0, Math.min(1, 1 - depth / bezel));
      const amount = corner <= radius ? rim * rim : 0;
      let nx = 0;
      let ny = 0;
      if (corner > 0) {
        nx = (Math.max(qx, 0) / corner) * Math.sign(x);
        ny = (Math.max(qy, 0) / corner) * Math.sign(y);
      } else if (qx > qy) nx = Math.sign(x);
      else ny = Math.sign(y);
      const at = (j * w + i) * 4;
      image.data[at] = 128 - nx * amount * 127;
      image.data[at + 1] = 128 - ny * amount * 127;
      image.data[at + 2] = 128;
      image.data[at + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
  return canvas.toDataURL();
}
