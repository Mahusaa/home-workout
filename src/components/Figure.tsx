"use client";

import { useEffect, useMemo, useRef } from "react";
import { ANIMS } from "@/data/anims";
import { camera, compile, poseAt, render, VIEW_H, VIEW_W, type Compiled } from "@/lib/rig";

const cache = new Map<string, Compiled>();
function get(id: string) {
  let c = cache.get(id);
  if (!c && ANIMS[id]) {
    c = compile(ANIMS[id]);
    cache.set(id, c);
  }
  return c;
}

/**
 * Animated cartoon demo for an exercise. Animates only while on screen.
 * `still` renders the first key pose (or a fixed time `at` in ms).
 */
export default function Figure({
  id,
  className = "",
  still = false,
  at,
  speed = 1,
  bg = true,
}: {
  id: string;
  className?: string;
  still?: boolean;
  at?: number;
  speed?: number;
  bg?: boolean;
}) {
  const ref = useRef<SVGGElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const c = get(id);
  const cam = useMemo(() => (c ? camera(c) : null), [c]);
  const first = useMemo(() => (c && cam ? render(c, poseAt(c, at ?? 0), cam) : ""), [c, cam, at]);

  useEffect(() => {
    if (!c || !cam || still || at !== undefined) return;
    const g = ref.current;
    const svg = svgRef.current;
    if (!g || !svg) return;
    let raf = 0;
    let visible = false;
    let t0 = performance.now() - Math.random() * 300;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tick = (now: number) => {
      g.innerHTML = render(c, poseAt(c, (now - t0) * speed * (reduce ? 0.5 : 1)), cam);
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !visible) {
          visible = true;
          t0 = performance.now();
          raf = requestAnimationFrame(tick);
        } else if (!e.isIntersecting && visible) {
          visible = false;
          cancelAnimationFrame(raf);
        }
      },
      { rootMargin: "80px" },
    );
    io.observe(svg);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [c, cam, still, at, speed]);

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      className={className}
      role="img"
      aria-label="exercise animation"
      preserveAspectRatio="xMidYMid meet"
      style={bg ? { background: "linear-gradient(180deg,#ffffff 0%,#eef3fb 100%)" } : undefined}
    >
      <g ref={ref} dangerouslySetInnerHTML={{ __html: first }} />
    </svg>
  );
}
