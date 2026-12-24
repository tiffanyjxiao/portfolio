"use client";

import { useEffect, useRef } from "react";
import { liquidGlass, type GlassOptions } from "@/lib/glass";

type Props = Partial<GlassOptions> & { className?: string; children: React.ReactNode };

export default function Glass({ className = "", bezel = 18, bend = 46, blur = 3, children }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => liquidGlass(ref.current!, { bezel, bend, blur }), [bezel, bend, blur]);
  return (
    <div ref={ref} className={`glass ${className}`}>
      {children}
    </div>
  );
}
