"use client";

// Task4Impact's welcome panel, redrawn live so the train can run.
// The art and the wording come from that project's StationScene and PixelTrain.
import { IBM_Plex_Sans, Space_Grotesk } from "next/font/google";
import { useEffect, useRef, useState } from "react";

const display = Space_Grotesk({ subsets: ["latin"], weight: "700", preload: false, variable: "--font-display" });
const sans = IBM_Plex_Sans({ subsets: ["latin"], weight: "400", preload: false, variable: "--font-plex" });

type Rect = [x: number, y: number, w: number, h: number, fill: string];
const DARK = "#14202e";

const STATION: Rect[] = [
  [0, 22, 30, 23, "#3563ad"], [6, 18, 16, 4, "#3563ad"], [10, 15, 8, 3, "#3563ad"],
  [40, 24, 44, 21, "#3563ad"], [50, 19, 24, 5, "#3563ad"], [56, 16, 12, 3, "#3563ad"],
  [92, 21, 48, 24, "#3563ad"], [102, 17, 28, 4, "#3563ad"], [110, 14, 12, 3, "#3563ad"],
  [0, 34, 140, 11, "#1e4280"],
  [4, 33, 48, 3, "#cfd6de"], [4, 36, 48, 1, "#8a97a6"],
  [12, 22, 26, 11, "#faf9f6"], [10, 19, 30, 3, "#129ea5"], [12, 17, 26, 2, "#0b6e73"], [9, 21, 32, 1, DARK],
  [22, 26, 5, 7, "#2958a3"], [15, 25, 4, 4, "#80ded9"], [31, 25, 4, 4, "#80ded9"],
  [23, 13, 4, 4, "#faf9f6"], [24, 14, 2, 1, DARK], [25, 14, 1, 2, DARK],
  [46, 21, 1, 12, DARK], [45, 19, 3, 2, "#f5c46b"],
  ...Array.from({ length: 28 }, (_, i): Rect => [1 + i * 5, 40, 2, 3, DARK]),
  [0, 39, 140, 1, "#cfd6de"],
];
const TRAIN: Rect[] = [
  // engine
  [16, 2, 10, 2, DARK], [18, 4, 6, 8, DARK], [14, 12, 26, 10, "#129ea5"], [14, 12, 26, 2, "#80ded9"],
  [22, 12, 2, 10, "#0b6e73"], [32, 12, 2, 10, "#0b6e73"], [28, 9, 4, 3, DARK], [10, 14, 4, 4, "#f5c46b"],
  [40, 6, 16, 16, "#2958a3"], [38, 4, 20, 2, DARK], [44, 9, 8, 6, "#80ded9"], [40, 18, 16, 1, "#1e4280"],
  [10, 22, 48, 2, DARK], [8, 20, 6, 4, DARK], [6, 22, 4, 2, DARK],
  // coach
  [58, 23, 4, 2, DARK], [62, 8, 30, 14, "#6d9dc5"], [60, 6, 34, 2, DARK], [65, 11, 6, 5, "#faf9f6"],
  [74, 11, 6, 5, "#faf9f6"], [83, 11, 6, 5, "#faf9f6"], [62, 18, 30, 1, "#2958a3"], [62, 22, 30, 2, DARK],
];
// around the center of each wheel
const HUB: Rect[] = [
  [-2, -4, 4, 8, DARK], [-4, -2, 8, 4, DARK], [-3, -3, 6, 6, DARK], [-2, -2, 4, 4, "#4f5b69"],
];
const STRAIGHT: Rect[] = [[-0.5, -3, 1, 6, "#cfd6de"], [-3, -0.5, 6, 1, "#cfd6de"]];
const SLANTED = [
  [-2.5, -2.5], [-1.5, -1.5], [0.5, 0.5], [1.5, 1.5], [1.5, -2.5], [0.5, -1.5], [-1.5, 0.5], [-2.5, 1.5],
].map(([x, y]): Rect => [x, y, 1, 1, "#cfd6de"]);
const PUFF: Rect[] = [[18, -3, 6, 4, "#cfd6de"], [19, -4, 4, 6, "#cfd6de"], [20, -2, 2, 2, "#e8edf2"]];

const draw = (rects: Rect[]) =>
  rects.map(([x, y, w, h, fill], i) => <rect key={i} x={x} y={y} width={w} height={h} fill={fill} />);

export default function TrainPanel({ label }: { label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const wanted = useRef(false);
  const [running, setRunning] = useState(false);

  // Runs while you hover or focus the card. Touch screens can't hover, so there it runs while in view.
  useEffect(() => {
    const card = ref.current!.closest(".card")!;
    const off = new AbortController();
    const start = () => {
      wanted.current = true;
      setRunning(true);
    };
    const stop = () => {
      wanted.current = false; // the train finishes its trip first
    };
    if (matchMedia("(hover: hover)").matches) {
      card.addEventListener("pointerenter", start, { signal: off.signal });
      card.addEventListener("pointerleave", stop, { signal: off.signal });
    } else {
      const seen = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()), { threshold: 0.5 });
      seen.observe(ref.current!);
      off.signal.addEventListener("abort", () => seen.disconnect());
    }
    card.addEventListener("focusin", start, { signal: off.signal });
    card.addEventListener("focusout", stop, { signal: off.signal });
    return () => off.abort();
  }, []);

  return (
    <div
      ref={ref}
      role="img"
      aria-label={label}
      className={`t4i ${display.variable} ${sans.variable}${running ? " running" : ""}`}
    >
      <div className="t4i-title">Start a project. We’ll break it into tasks.</div>
      <div className="t4i-text">
        Describe what you’re building, get a task graph, and let ready tasks find the right people.
      </div>
      <div className="t4i-stops">
        <span>Profiles with strengths and interests</span>
        <span>Task graphs generated from a description</span>
        <span>Tasks auto-assigned as work unlocks</span>
        <i />
      </div>
      <div className="t4i-scene">
        <svg viewBox="0 0 140 45" shapeRendering="crispEdges">
          {draw(STATION)}
        </svg>
        <div
          className="t4i-train"
          onAnimationIteration={(e) => {
            // wheels and smoke loop too; only the end of the train's own trip counts
            if (e.target === e.currentTarget && !wanted.current) setRunning(false);
          }}
        >
          <svg viewBox="0 -26 96 58" shapeRendering="crispEdges">
            {[0, 0.6, 1.2].map((delay) => (
              <g key={delay} className="t4i-puff" style={{ animationDelay: `${delay}s` }}>
                {draw(PUFF)}
              </g>
            ))}
            {draw(TRAIN)}
            {[20, 32, 48, 68, 86].map((x) => (
              <g key={x} transform={`translate(${x} 27)`}>
                {draw(HUB)}
                <g className="t4i-spin-a">{draw(STRAIGHT)}</g>
                <g className="t4i-spin-b">{draw(SLANTED)}</g>
                <rect x={-1} y={-1} width={2} height={2} fill="#faf9f6" />
              </g>
            ))}
            <rect className="t4i-rod" x={20} y={26} width={28} height={1.5} fill="#e1e5ea" />
          </svg>
        </div>
      </div>
    </div>
  );
}
