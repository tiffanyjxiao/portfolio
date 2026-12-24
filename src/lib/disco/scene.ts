// Ties the ball, the light and the page to the scrollbar.
import * as THREE from "three";
import { getMood, onMood } from "../mood";
import { Ball } from "./ball";
import { Light } from "./light";
import { looks } from "./looks";
import { clamp, mix, smooth } from "./math";

// Colors in looks.ts were picked by eye without color management; keep them that way.
THREE.ColorManagement.enabled = false;

/** Turning speed at rest. Negative turns the ball to the left. */
const IDLE = -0.0032;
/** How far the ball winds up as you scroll, in radians. */
const WIND = -7;

// The opening, as shares of the scroll from the ball (0) to the name (1).
const OPENS = 0.28;
const OPENED = 0.82;
const NAME_IN = [0.6, 0.92] as const;

export type Parts = {
  behind: HTMLElement;
  front: HTMLElement;
  grab: HTMLElement;
  dock: HTMLElement;
  cue: HTMLElement;
  bar: HTMLElement;
  moods: HTMLElement;
};

export function startDisco(parts: Parts) {
  const root = document.documentElement;
  const section = document.getElementById("open")!;
  const stage = section.querySelector<HTMLElement>(".stage")!;
  const name = document.getElementById("name")!;
  const still = matchMedia("(prefers-reduced-motion: reduce)");

  const light = new Light();
  const ball = new Ball();
  const sparkle = document.createElement("canvas");
  const pen = sparkle.getContext("2d")!;
  parts.behind.append(light.canvas);
  parts.front.append(sparkle, ball.canvas);

  // ---------- size ----------
  let W = 0, H = 0, view = 0, radius = 1, centerY = 0, travel = 1, cueY = 0;

  function resize() {
    W = root.clientWidth;
    H = sparkle.clientHeight || innerHeight; // the tallest the screen gets, so phone toolbars don't resize it
    view = stage.offsetHeight;
    const phone = W <= 820;
    radius = Math.min(view * 0.23, W * (phone ? 0.33 : 0.25));
    centerY = view * (phone ? 0.4 : 0.42);
    travel = Math.max(1, section.offsetHeight - view);
    ball.resize(W, H, radius);
    light.resize(W, H, radius, ball.dist, centerY, phone);
    const k = Math.min(devicePixelRatio || 1, 2);
    sparkle.width = W * k;
    sparkle.height = H * k;
    pen.setTransform(k, 0, 0, k, 0, 0);
    Object.assign(parts.grab.style, { left: `${W / 2 - radius}px`, top: `${centerY - radius}px`, width: `${radius * 2}px`, height: `${radius * 2}px` });
    parts.dock.style.top = `${centerY + radius + view * 0.035}px`;
    cueY = parts.cue.offsetTop + parts.cue.offsetHeight / 2;
    plan();
    wake();
  }

  // ---------- turning ----------
  let spin = 0.4, speed = IDLE, tilt = 0.12, opening = false;
  let drag: { x: number; y: number } | null = null;

  const wind = (p: number) => {
    const k = clamp(p / 0.4);
    return WIND * (k * k * (1.5 - 0.5 * k) + 0.14 * smooth((p - 0.3) / 0.7));
  };
  const plan = () => {
    ball.pose(spin + wind((OPENS + OPENED) / 2.4), 0.12);
    ball.aim();
  };

  const events = new AbortController();
  const on = { signal: events.signal };
  parts.grab.addEventListener("pointerdown", (e) => {
    drag = { x: e.clientX, y: e.clientY };
    parts.grab.setPointerCapture(e.pointerId);
  }, on);
  parts.grab.addEventListener("pointermove", (e) => {
    if (!drag) return;
    speed = (e.clientX - drag.x) * 0.006;
    spin += speed;
    tilt = clamp(tilt + (e.clientY - drag.y) * 0.004, -0.6, 0.6);
    drag = { x: e.clientX, y: e.clientY };
    wake();
  }, on);
  for (const type of ["pointerup", "pointercancel"]) parts.grab.addEventListener(type, () => (drag = null), on);

  // ---------- color scheme ----------
  function paint(now: boolean) {
    const look = looks[getMood()];
    ball.setLook(look.room);
    light.setLook(look.light, now);
    if (!now && !still.matches) speed -= 0.1; // a little whirl
    wake();
  }
  const offMood = onMood(() => paint(still.matches));

  // ---------- every frame ----------
  let p = clamp(scrollY / Math.max(1, section.offsetHeight - stage.offsetHeight));
  let last = 0, lastSpin = 0, frames = 0, queued = 0;

  function frame(t: number) {
    queued = 0;
    const calm = still.matches;
    const dt = Math.min(0.05, (t - last) / 1000 || 0.016);
    last = t;
    const target = clamp(scrollY / travel);
    const past = Math.max(0, scrollY - travel);
    p = calm ? (target > 0.5 ? 1 : 0) : p + (target - p) * (1 - Math.exp(-dt * 8));
    if (Math.abs(target - p) < 0.0006) p = target;

    const open = clamp((p - OPENS) / (OPENED - OPENS));
    if (open > 0 && !opening) plan();
    opening = open > 0;

    if (!drag) {
      const pace = dt * 60;
      speed += (IDLE - speed) * 0.03 * pace;
      if (!calm && !opening) spin += speed * pace;
      tilt += (0.12 - tilt) * 0.01 * pace;
    }
    const angle = spin + wind(p);
    const rate = Math.abs(angle - lastSpin) / Math.max(dt, 0.008);
    lastSpin = angle;
    ball.pose(angle, tilt);

    const early = 1 - smooth((p - 0.06) / 0.2);
    const zoom = 1 + 1.1 * smooth((p - 0.1) / 0.6);
    const lift = mix((H / 2 - centerY) / radius, 0, smooth((p - 0.18) / 0.5));

    // Once you're reading, half the frames are enough for the light.
    if (past < view * 0.6 || ++frames % 2 === 0) {
      const u = light.uniforms;
      if (p < 0.3) u.quiet.value.set(W / 2, H - cueY, 150, 46);
      else u.quiet.value.set(W / 2, H - view / 2 + past, W * 0.46, view * 0.3);
      u.hush.value = p < 0.3 ? 0.9 * early : 0.62 * smooth((p - 0.5) / 0.3);
      const burst = Math.sin(Math.PI * clamp((p - OPENS) / 0.55)) ** 2;
      light.render(ball.turn, smooth(past / (view * 0.7)), calm ? 0 : rate, burst, calm);
    }

    const showBall = open < 1;
    ball.canvas.style.visibility = showBall ? "" : "hidden";
    if (showBall) ball.render(open, zoom, lift, calm ? 0 : t);
    drawSparkle(early, radius * zoom, H / 2 - lift * radius);

    const seen = smooth((p - NAME_IN[0]) / (NAME_IN[1] - NAME_IN[0]));
    name.style.opacity = String(seen);
    name.classList.toggle("unseen", seen < 0.5);
    name.style.transform = seen < 1 ? `scale(${mix(0.6, 1, seen)})` : "";
    name.style.filter = seen > 0 && seen < 0.98 ? `blur(${((1 - seen) * 14).toFixed(1)}px)` : "";

    const landing = 1 - smooth(p / 0.14);
    fade(parts.dock, landing);
    fade(parts.cue, landing);
    const page = smooth((p - 0.84) / 0.12);
    fade(parts.bar, page);
    fade(parts.moods, page);
    parts.dock.style.transform = parts.cue.style.transform = `translateY(${(1 - landing) * 30}px)`;
    parts.grab.style.display = p > 0.12 ? "none" : "";

    if (!calm) wake();
  }

  function fade(el: HTMLElement, a: number) {
    const gone = a < 0.02;
    el.classList.toggle("off", gone);
    el.style.opacity = gone ? "" : String(a);
  }

  // ---------- the cord, and the glints on mirrors that catch a lamp ----------
  const glints = [[0.55, 0.62, 0.56], [-0.72, 0.25, 0.65], [0.12, -0.42, 0.9]].map(([x, y, z]) =>
    new THREE.Vector3(x, y, z).normalize().add(new THREE.Vector3(0, 0, 1)).normalize(),
  );
  const normal = new THREE.Vector3();
  const place = new THREE.Vector3();

  function drawSparkle(alpha: number, r: number, y: number) {
    pen.clearRect(0, 0, W, H);
    if (alpha <= 0) return;
    pen.globalAlpha = 0.55 * alpha;
    pen.strokeStyle = getComputedStyle(root).getPropertyValue("--ink");
    pen.lineWidth = 1.2;
    pen.beginPath();
    pen.moveTo(W / 2, 0);
    pen.lineTo(W / 2, (y - r) * alpha);
    pen.stroke();
    for (const m of ball.mirrors) {
      normal.copy(m.normal).applyQuaternion(ball.turn);
      if (normal.z < 0.25) continue;
      for (const g of glints) {
        const k = (normal.dot(g) - 0.9968) / 0.0032;
        if (k <= 0) continue;
        place.copy(m.home).applyQuaternion(ball.turn);
        star(W / 2 + place.x * r, y - place.y * r, ((14 + k * 46) * r) / 190, k * alpha);
      }
    }
  }

  function star(x: number, y: number, size: number, alpha: number) {
    pen.globalAlpha = alpha;
    let g = pen.createRadialGradient(x, y, 0, x, y, size * 0.5);
    g.addColorStop(0, "#fffd");
    g.addColorStop(0.3, "#fff4");
    g.addColorStop(1, "#fff0");
    pen.fillStyle = g;
    pen.beginPath();
    pen.arc(x, y, size * 0.5, 0, 7);
    pen.fill();
    for (const turn of [0.12, 0.12 + Math.PI / 2]) {
      pen.save();
      pen.translate(x, y);
      pen.rotate(turn);
      g = pen.createLinearGradient(-size, 0, size, 0);
      g.addColorStop(0, "#fff0");
      g.addColorStop(0.5, "#fff");
      g.addColorStop(1, "#fff0");
      pen.fillStyle = g;
      pen.beginPath();
      pen.ellipse(0, 0, size, Math.max(0.6, size * 0.022), 0, 0, 7);
      pen.fill();
      pen.restore();
    }
  }

  function wake() {
    if (!queued) queued = requestAnimationFrame(frame);
  }

  // ---------- go ----------
  const size = new ResizeObserver(resize);
  size.observe(stage);
  addEventListener("scroll", wake, { ...on, passive: true });
  still.addEventListener("change", wake, on);
  resize();
  paint(true);
  root.classList.add("ready");

  return {
    /** Scroll from the ball to the name at an even pace. Touching the page takes over. */
    enter() {
      if (still.matches) return scrollTo(0, travel);
      const from = scrollY;
      const start = performance.now();
      const stop = new AbortController();
      for (const type of ["wheel", "touchstart", "keydown"]) addEventListener(type, () => stop.abort(), { signal: stop.signal, passive: true });
      const step = () => {
        if (stop.signal.aborted) return;
        const k = clamp((performance.now() - start) / 1500);
        scrollTo({ top: mix(from, travel, smooth(k)), behavior: "instant" });
        if (k < 1) requestAnimationFrame(step);
        else stop.abort();
      };
      step();
    },
    stop() {
      cancelAnimationFrame(queued);
      queued = -1;
      events.abort();
      size.disconnect();
      offMood();
      light.dispose();
      ball.dispose();
      sparkle.remove();
      root.classList.remove("ready");
    },
  };
}
