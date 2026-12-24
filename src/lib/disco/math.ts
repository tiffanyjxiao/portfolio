export const clamp = (v: number, min = 0, max = 1) => Math.max(min, Math.min(max, v));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (t: number) => {
  const k = clamp(t);
  return k * k * (3 - 2 * k);
};
/** Random numbers that come out the same on every visit. */
export function seeded(seed: number) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
/** Rows of mirrors from the bottom of the ball to the top. The light uses the same grid. */
export const ROWS = 27;
