"use client";

import { useEffect, useId, useRef, type MutableRefObject } from "react";

const TRAIL = 5;

type Pt = { x: number; y: number };

/**
 * Stable liquid/gooey cursor: head lerps to the pointer, a short trail of
 * circles chases it, and an SVG goo filter fuses them into one soft droplet.
 * Label sits outside the filter so “поръчай” stays sharp.
 */
export function LiquidOrderCursor({
  active,
  pointer,
  popped,
}: {
  active: boolean;
  pointer: MutableRefObject<Pt>;
  popped: boolean;
}) {
  const filterId = useId().replace(/:/g, "");
  const headRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const trailRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const head = useRef<Pt>({ x: 0, y: 0 });
  const last = useRef<Pt>({ x: 0, y: 0 });
  const trail = useRef<Pt[]>(Array.from({ length: TRAIL }, () => ({ x: 0, y: 0 })));
  const visible = useRef(false);
  const angSmooth = useRef(0);
  const popScale = useRef(1);

  useEffect(() => {
    visible.current = active;
    if (active) {
      const p = pointer.current;
      head.current = { x: p.x, y: p.y };
      last.current = { x: p.x, y: p.y };
      trail.current = Array.from({ length: TRAIL }, () => ({ x: p.x, y: p.y }));
      angSmooth.current = 0;
    }
  }, [active, pointer]);

  useEffect(() => {
    if (!popped) return;
    popScale.current = 1.14;
    const t = window.setTimeout(() => {
      popScale.current = 1;
    }, 420);
    return () => clearTimeout(t);
  }, [popped]);

  useEffect(() => {
    let raf = 0;
    let opacity = 0;
    let scale = 1;

    const loop = () => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const goal = pointer.current;
      const h = head.current;
      const follow = reduce ? 1 : 0.2;
      h.x += (goal.x - h.x) * follow;
      h.y += (goal.y - h.y) * follow;

      const vx = h.x - last.current.x;
      const vy = h.y - last.current.y;
      last.current = { x: h.x, y: h.y };
      const speed = Math.min(26, Math.hypot(vx, vy));
      const stretch = reduce ? 0 : (speed / 26) * 0.36;
      const angTarget = speed > 0.35 ? Math.atan2(vy, vx) : angSmooth.current;
      let delta = angTarget - angSmooth.current;
      while (delta > Math.PI) delta -= Math.PI * 2;
      while (delta < -Math.PI) delta += Math.PI * 2;
      angSmooth.current += delta * (reduce ? 1 : 0.2);
      const ang = angSmooth.current;

      opacity += ((visible.current ? 1 : 0) - opacity) * 0.2;
      scale += (popScale.current - scale) * 0.22;

      const headEl = headRef.current;
      if (headEl) {
        headEl.style.opacity = String(opacity);
        headEl.style.transform = `translate3d(${h.x}px, ${h.y}px, 0) translate(-50%, -50%) rotate(${ang}rad) scale(${(1 + stretch) * scale}, ${(1 - stretch * 0.55) * scale}) rotate(${-ang}rad)`;
      }
      const label = labelRef.current;
      if (label) {
        label.style.opacity = String(opacity);
        label.style.transform = `translate3d(${h.x}px, ${h.y}px, 0) translate(-50%, -50%) scale(${scale})`;
      }

      let lead = h;
      for (let i = 0; i < TRAIL; i++) {
        const d = trail.current[i];
        const k = reduce ? 1 : 0.3 - i * 0.028;
        d.x += (lead.x - d.x) * k;
        d.y += (lead.y - d.y) * k;
        lead = d;
        const el = trailRefs.current[i];
        if (!el) continue;
        const size = 32 - i * 4;
        el.style.width = `${size}px`;
        el.style.height = `${size}px`;
        el.style.opacity = String(opacity * (0.85 - i * 0.1));
        el.style.transform = `translate3d(${d.x - size / 2}px, ${d.y - size / 2}px, 0)`;
      }

      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [pointer]);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 hidden md:block">
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <defs>
          <filter id={filterId} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="8" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7"
            />
          </filter>
        </defs>
      </svg>

      <div className="absolute inset-0" style={{ filter: `url(#${filterId})` }}>
        {Array.from({ length: TRAIL }, (_, i) => (
          <span
            key={i}
            ref={(el) => {
              trailRefs.current[i] = el;
            }}
            className="hl-goo-dot absolute left-0 top-0 rounded-full will-change-transform"
          />
        ))}
        <div ref={headRef} className="hl-goo-head absolute left-0 top-0 will-change-transform" />
      </div>

      <span ref={labelRef} className="hl-goo-label absolute left-0 top-0 will-change-transform">
        {popped ? "готово" : "поръчай"}
      </span>
    </div>
  );
}
