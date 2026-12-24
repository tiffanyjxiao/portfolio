"use client";

import { useEffect, useRef } from "react";
import { liquidGlass } from "@/lib/glass";
import Moods from "./Moods";

/** The room, the ball, and the controls that float over the page. */
export default function Disco() {
  const behind = useRef<HTMLDivElement>(null);
  const front = useRef<HTMLDivElement>(null);
  const grab = useRef<HTMLDivElement>(null);
  const dock = useRef<HTMLDivElement>(null);
  const cue = useRef<HTMLAnchorElement>(null);
  const bar = useRef<HTMLElement>(null);
  const moods = useRef<HTMLDivElement>(null);
  const disco = useRef<{ enter(): void; stop(): void } | null>(null);

  useEffect(() => {
    const offDock = liquidGlass(dock.current!, { bezel: 26, bend: 70, blur: 1.2 });
    const offBar = liquidGlass(bar.current!, { bezel: 20, bend: 54, blur: 4 });
    const offMoods = liquidGlass(moods.current!, { bezel: 20, bend: 54, blur: 4 });
    let gone = false;
    import("@/lib/disco/scene")
      .then(({ startDisco }) => {
        if (gone) return;
        disco.current = startDisco({
          behind: behind.current!, front: front.current!, grab: grab.current!,
          dock: dock.current!, cue: cue.current!, bar: bar.current!, moods: moods.current!,
        });
      })
      .catch(() => {
        // No 3D here: drop the opening and show the page.
        document.documentElement.classList.replace("js", "flat");
        bar.current?.classList.remove("off");
        moods.current?.classList.remove("off");
      });
    return () => {
      gone = true;
      disco.current?.stop();
      disco.current = null;
      offDock();
      offBar();
      offMoods();
    };
  }, []);

  return (
    <>
      <div className="room disco" />
      <div className="room moon" />
      <div className="room sun" />
      <div className="layer behind" ref={behind} aria-hidden="true" />
      <div className="layer front" ref={front} aria-hidden="true" />
      <div id="grab" ref={grab} aria-hidden="true" />

      <nav id="bar" className="glass off" ref={bar} aria-label="Main">
        <a href="#projects">Projects</a>
        <a href="#work">Work</a>
        <a href="#contact">Contact</a>
      </nav>
      <div id="moods" className="glass off" ref={moods}>
        <Moods />
      </div>

      <div id="dock" className="glass" ref={dock}>
        <Moods />
      </div>
      <a
        id="cue"
        ref={cue}
        href="#projects"
        onClick={(e) => {
          if (!disco.current) return;
          e.preventDefault();
          disco.current.enter();
        }}
      >
        Scroll to continue
        <svg width="14" height="18" viewBox="0 0 14 18" aria-hidden="true">
          <path d="M7 1.5v15M1.5 11 7 16.5 12.5 11" />
        </svg>
      </a>
    </>
  );
}
