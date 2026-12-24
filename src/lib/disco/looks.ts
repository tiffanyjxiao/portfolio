import type { Mood } from "../mood";

type Lamp = [color: string, brightness: number, x: number, y: number, z: number, size: number];

export type Look = {
  /** what the mirrors reflect */
  room: { top: string; middle: string; bottom: string; lamps: Lamp[]; exposure: number };
  /** the light thrown on the wall */
  light: {
    colors: [string, string, string, string];
    /** overall brightness */
    gain: number;
    /** brightness once you're reading the page, as a share of gain */
    reading: number;
    /** color split at the edge of each spot */
    prism: number;
    /** wash the color split out toward white, for light backgrounds */
    pale: number;
    /** darkness in the corners */
    shade: number;
    /** strength of the glow when the ball opens */
    burst: number;
  };
};

export const looks: Record<Mood, Look> = {
  disco: {
    room: {
      top: "#1d8588", middle: "#07383c", bottom: "#e2502a", exposure: 1.12,
      lamps: [["#ffffff", 9, 5, 7, 6, 3.4], ["#ff5a30", 7, -8, -1, 5, 3.6], ["#9ff3ea", 6, 8, -2, 3, 3], ["#ffe2b0", 6, -3, 9, -2, 2.4], ["#ffffff", 5, 1, 1, 10, 1.2]],
    },
    light: { colors: ["#fff4e2", "#ff8f66", "#a9f2ea", "#ffe0ae"], gain: 0.82, reading: 0.26, prism: 0.24, pale: 0, shade: 0.34, burst: 0.8 },
  },
  star: {
    room: {
      top: "#3a4ea8", middle: "#0a1030", bottom: "#6d4c98", exposure: 1.12,
      lamps: [["#eef2ff", 9, 5, 8, 5, 2.6], ["#ffcf73", 7, -7, 1, 6, 2.2], ["#8fa8ff", 6, 8, -3, 3, 3], ["#ffffff", 6, -2, 5, 9, 0.9]],
    },
    light: { colors: ["#eef1ff", "#ffd48a", "#a9b9ff", "#ffffff"], gain: 0.7, reading: 0.26, prism: 0.26, pale: 0, shade: 0.36, burst: 0.8 },
  },
  sun: {
    room: {
      top: "#6fb0c8", middle: "#cfd6cc", bottom: "#e58f5c", exposure: 0.92,
      lamps: [["#fffbe8", 8, 6, 7, 5, 4], ["#ffd982", 5, -8, 2, 5, 3], ["#1f4a5a", 1, -4, -5, 7, 4.4], ["#1b323b", 1, 7, -4, 5, 4], ["#2c5866", 1, -5, 8, 3, 3.4]],
    },
    light: { colors: ["#fffdf2", "#fff0c4", "#ffffff", "#ffe9b0"], gain: 1.45, reading: 0.4, prism: 0.7, pale: 0.7, shade: 0.05, burst: 1.1 },
  },
};
