"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from "react";
import { imageAtWidth } from "@/lib/media";

export type LightboxImage = { src: string; alt: string };

/** Thumbnail box (and the thumbnail file already in the browser cache) at the moment of open. */
export type LightboxRect = { left: number; top: number; width: number; height: number; thumb?: string };

type Props = {
  images: LightboxImage[];
  /** Open photo; null = closed. */
  index: number | null;
  onIndexChange?: (index: number) => void;
  onClose: () => void;
  /** Drives the FLIP "grow from the thumbnail" motion on open and close. */
  fromRect?: LightboxRect | null;
};

const MAX_SCALE = 4;
const TAP_ZOOM = 2.5;
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const OPEN_MS = 480;
const CLOSE_MS = 340;
const MOVE_SLOP = 8;
const DOUBLE_TAP_MS = 300;

/* ------------------------------------------------------------------
   Full-size URLs and preloading – the same URL is used to warm the cache
   and to show the photo, so opening is instant once it has been fetched.
   ------------------------------------------------------------------ */

/** Large version of a photo: Cloudinary resizes itself, local files go through the Next.js optimizer. */
export function lightboxSrc(src: string): string {
  if (/^https:\/\/res\.cloudinary\.com\//.test(src)) return imageAtWidth(src, 1600);
  if (src.startsWith("/")) return `/_next/image?url=${encodeURIComponent(src)}&w=1920&q=75`;
  return src;
}

const warmed = new Map<string, Promise<void>>();

/** Fetch and decode a photo ahead of time (once per URL). */
export function preloadLightboxImage(src: string): Promise<void> {
  const url = lightboxSrc(src);
  let p = warmed.get(url);
  if (!p) {
    const img = new Image();
    img.decoding = "async";
    img.src = url;
    p = img.decode().catch(() => undefined);
    warmed.set(url, p);
  }
  return p;
}

function saveData() {
  return Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);
}

/**
 * Warms the full-size photos of a gallery once it comes near the screen (in idle time),
 * so a tap opens them without waiting. Skipped when the visitor saves data.
 */
export function useLightboxPreload(ref: RefObject<Element | null>, srcs: string[]) {
  const key = srcs.join("|");
  useEffect(() => {
    const el = ref.current;
    if (!el || saveData()) return;
    const list = key ? key.split("|") : [];
    let idle = 0;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        const run = () => list.forEach((s) => void preloadLightboxImage(s));
        // Safari has no requestIdleCallback – a short timeout is close enough.
        const ric = typeof window.requestIdleCallback === "function";
        idle = ric ? window.requestIdleCallback(run, { timeout: 1500 }) : -window.setTimeout(run, 300);
      },
      { rootMargin: "600px 0px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      if (idle > 0) window.cancelIdleCallback(idle);
      else if (idle < 0) window.clearTimeout(-idle);
    };
  }, [ref, key]);
}

/** Capture a thumbnail's screen box (and its loaded file) before opening the lightbox. */
export function lightboxRectFromEvent(target: EventTarget | null): LightboxRect | null {
  const el = target instanceof Element ? target : null;
  const img = el instanceof HTMLImageElement ? el : el?.querySelector("img");
  const media = img ?? el;
  if (!media) return null;
  const r = media.getBoundingClientRect();
  if (r.width < 2 || r.height < 2) return null;
  return { left: r.left, top: r.top, width: r.width, height: r.height, thumb: img?.currentSrc || undefined };
}

/* ------------------------------------------------------------------ */

type View = { s: number; x: number; y: number };
type Gesture =
  | { kind: "idle" }
  | { kind: "pending"; id: number; x0: number; y0: number; t0: number; view: View; pointer: string; onShot: boolean }
  | { kind: "pan"; id: number; x0: number; y0: number; view: View }
  | { kind: "swipe"; id: number; x0: number; t0: number }
  | { kind: "dismiss"; id: number; y0: number }
  | { kind: "pinch"; d0: number; mx0: number; my0: number; view: View };

function reduceMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Brand lightbox: grows out of the thumbnail, pinch / double-tap / wheel zoom toward the
 * finger or cursor, drag to pan, swipe or arrows to leaf through, swipe down to close.
 */
export function ImageLightbox({ images, index, onIndexChange, onClose, fromRect = null }: Props) {
  const open = index !== null && images[index] != null;
  const current = open ? images[index] : null;
  const count = images.length;

  const backdropRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const slideRef = useRef<HTMLDivElement>(null);
  const shotRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const view = useRef<View>({ s: 1, x: 0, y: 0 });
  const gesture = useRef<Gesture>({ kind: "idle" });
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const lastTap = useRef<{ t: number; x: number; y: number } | null>(null);
  const closing = useRef(false);
  const openedAt = useRef<number | null>(null);
  const enterDir = useRef(0);

  const [zoomed, setZoomed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [ratio, setRatio] = useState(0.8);
  const [hint, setHint] = useState(true);
  const [coarse, setCoarse] = useState(false);

  /* ---------- transform helpers (direct style writes, no re-render per frame) ---------- */

  const clamp = useCallback((v: View): View => {
    const el = shotRef.current;
    if (!el) return v;
    const w = el.offsetWidth * v.s;
    const h = el.offsetHeight * v.s;
    const maxX = Math.max(0, (w - window.innerWidth) / 2);
    const maxY = Math.max(0, (h - window.innerHeight) / 2);
    return { s: v.s, x: Math.min(maxX, Math.max(-maxX, v.x)), y: Math.min(maxY, Math.max(-maxY, v.y)) };
  }, []);

  const apply = useCallback((v: View, animate = false) => {
    view.current = v;
    const el = shotRef.current;
    if (!el) return;
    el.style.transition = animate && !reduceMotion() ? `transform 380ms ${EASE}` : "none";
    el.style.transform = v.s === 1 && v.x === 0 && v.y === 0 ? "" : `translate3d(${v.x}px, ${v.y}px, 0) scale(${v.s})`;
    setZoomed(v.s > 1.01);
  }, []);

  /** Zoom to scale `s`, keeping the screen point (cx, cy) under the finger/cursor. */
  const zoomAt = useCallback(
    (s: number, cx: number, cy: number, animate = false, from: View = view.current) => {
      const next = Math.min(MAX_SCALE, Math.max(1, s));
      if (next <= 1.001) {
        apply({ s: 1, x: 0, y: 0 }, animate);
        return;
      }
      const qx = cx - window.innerWidth / 2;
      const qy = cy - window.innerHeight / 2;
      const k = next / from.s;
      apply(clamp({ s: next, x: qx - (qx - from.x) * k, y: qy - (qy - from.y) * k }), animate);
    },
    [apply, clamp],
  );

  const resetZoom = useCallback((animate = true) => apply({ s: 1, x: 0, y: 0 }, animate), [apply]);

  const setSlide = useCallback((x: number, y: number, animate: boolean) => {
    const el = slideRef.current;
    if (!el) return;
    el.style.transition = animate && !reduceMotion() ? `transform 320ms ${EASE}, opacity 320ms ease` : "none";
    el.style.transform = x || y ? `translate3d(${x}px, ${y}px, 0)` : "";
    const fade = y ? Math.max(0.25, 1 - Math.abs(y) / 420) : 1;
    if (backdropRef.current) backdropRef.current.style.opacity = String(fade);
  }, []);

  /* ---------- open / close ---------- */

  const go = useCallback(
    (dir: number) => {
      if (index === null) return;
      const next = index + dir;
      if (next < 0 || next >= count) {
        setSlide(0, 0, true);
        return;
      }
      enterDir.current = dir;
      resetZoom(false);
      setSlide(0, 0, false);
      onIndexChange?.(next);
    },
    [count, index, onIndexChange, resetZoom, setSlide],
  );

  const requestClose = useCallback(async () => {
    if (closing.current) return;
    closing.current = true;
    const reduce = reduceMotion();
    const slide = slideRef.current;
    const backdrop = backdropRef.current;
    const anims: Animation[] = [];
    if (view.current.s > 1.01) {
      resetZoom(true);
      await new Promise((r) => window.setTimeout(r, reduce ? 0 : 160));
    }
    if (backdrop) {
      anims.push(
        backdrop.animate([{ opacity: backdrop.style.opacity || 1 }, { opacity: 0 }], {
          duration: reduce ? 80 : CLOSE_MS,
          easing: "ease-in",
          fill: "forwards",
        }),
      );
    }
    if (slide) {
      const origin = index === openedAt.current ? fromRect : null;
      const last = slide.getBoundingClientRect();
      const end = origin
        ? {
            transform: `translate(${origin.left + origin.width / 2 - (last.left + last.width / 2)}px, ${
              origin.top + origin.height / 2 - (last.top + last.height / 2)
            }px) scale(${origin.width / last.width})`,
            opacity: 0.8,
          }
        : { transform: `${slide.style.transform || ""} scale(0.92)`, opacity: 0 };
      anims.push(
        slide.animate([{ transform: slide.style.transform || "none", opacity: 1 }, end], {
          duration: reduce ? 80 : CLOSE_MS,
          easing: EASE,
          fill: "forwards",
        }),
      );
    }
    await Promise.all(anims.map((a) => a.finished.catch(() => undefined)));
    onClose();
  }, [fromRect, index, onClose, resetZoom]);

  // Open (FLIP from the thumbnail) and every change of photo (short slide-in).
  useLayoutEffect(() => {
    if (!open) {
      openedAt.current = null;
      closing.current = false;
      return;
    }
    const slide = slideRef.current;
    const backdrop = backdropRef.current;
    if (!slide || !backdrop) return;
    const reduce = reduceMotion();
    view.current = { s: 1, x: 0, y: 0 };
    if (shotRef.current) shotRef.current.style.transform = "";
    slide.style.transform = "";
    backdrop.style.opacity = "1";

    if (openedAt.current === null) {
      openedAt.current = index;
      backdrop.animate([{ opacity: 0 }, { opacity: 1 }], { duration: reduce ? 80 : OPEN_MS, easing: "ease-out" });
      const last = slide.getBoundingClientRect();
      const origin = fromRect;
      const frames = origin
        ? [
            {
              transform: `translate(${origin.left + origin.width / 2 - (last.left + last.width / 2)}px, ${
                origin.top + origin.height / 2 - (last.top + last.height / 2)
              }px) scale(${Math.max(origin.width / last.width, origin.height / last.height)})`,
            },
            { transform: "none" },
          ]
        : [{ transform: "translateY(24px) scale(0.92)", opacity: 0 }, { transform: "none", opacity: 1 }];
      slide.animate(frames, { duration: reduce ? 80 : OPEN_MS, easing: EASE });
      closeRef.current?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: reduce ? 80 : 300, delay: reduce ? 0 : 200, fill: "both" });
    } else if (!reduce && enterDir.current) {
      slide.animate(
        [
          { transform: `translateX(${enterDir.current * 56}px)`, opacity: 0.35 },
          { transform: "none", opacity: 1 },
        ],
        { duration: 300, easing: EASE },
      );
    }
    enterDir.current = 0;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs per open/photo; fromRect is read at that moment
  }, [open, index]);

  // Per photo: placeholder ratio, loaded flag, warm the neighbours.
  const src = current?.src ?? "";
  const thumb = index !== null && index === openedAt.current ? fromRect?.thumb : undefined;
  const full = src ? lightboxSrc(src) : "";
  useEffect(() => {
    if (!open || index === null) return;
    setLoaded(false);
    void preloadLightboxImage(src).then(() => setLoaded(true));
    if (images[index + 1]) void preloadLightboxImage(images[index + 1].src);
    if (images[index - 1]) void preloadLightboxImage(images[index - 1].src);
  }, [open, index, src, images]);

  // Keyboard, scroll lock, hint, pointer kind.
  useEffect(() => {
    if (!open) return;
    setCoarse(window.matchMedia("(pointer: coarse)").matches);
    setHint(true);
    const hideHint = window.setTimeout(() => setHint(false), 2800);
    closeRef.current?.focus({ preventScroll: true });
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.clearTimeout(hideHint);
      document.body.style.overflow = prev;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        if (view.current.s > 1.01) resetZoom();
        else void requestClose();
      } else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "+" || e.key === "=") zoomAt(view.current.s * 1.5, window.innerWidth / 2, window.innerHeight / 2, true);
      else if (e.key === "-") zoomAt(view.current.s / 1.5, window.innerWidth / 2, window.innerHeight / 2, true);
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [open, go, requestClose, resetZoom, zoomAt]);

  // Wheel / trackpad zoom toward the cursor (non-passive so the page never scrolls).
  useEffect(() => {
    const stage = stageRef.current;
    if (!open || !stage) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      setHint(false);
      const unit = e.deltaMode === 1 ? 16 : 1;
      const k = Math.exp(-e.deltaY * unit * (e.ctrlKey ? 0.01 : 0.0022));
      zoomAt(view.current.s * k, e.clientX, e.clientY);
    };
    stage.addEventListener("wheel", onWheel, { passive: false });
    return () => stage.removeEventListener("wheel", onWheel);
  }, [open, zoomAt]);

  /* ---------- pointer gestures ---------- */

  function onPointerDown(e: ReactPointerEvent<HTMLDivElement>) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if ((e.target as Element).closest("button")) return;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* pointer already gone */
    }
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    setHint(false);
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      setSlide(0, 0, true);
      gesture.current = {
        kind: "pinch",
        d0: Math.hypot(a.x - b.x, a.y - b.y) || 1,
        mx0: (a.x + b.x) / 2,
        my0: (a.y + b.y) / 2,
        view: { ...view.current },
      };
    } else if (pointers.current.size === 1) {
      gesture.current = {
        kind: "pending",
        id: e.pointerId,
        x0: e.clientX,
        y0: e.clientY,
        t0: performance.now(),
        view: { ...view.current },
        pointer: e.pointerType,
        onShot: Boolean((e.target as Element).closest(".img-lb__shot")),
      };
    }
  }

  function onPointerMove(e: ReactPointerEvent<HTMLDivElement>) {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const g = gesture.current;

    if (g.kind === "pinch" && pointers.current.size >= 2) {
      const [a, b] = [...pointers.current.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2;
      const s = Math.min(MAX_SCALE * 1.15, Math.max(0.85, (g.view.s * d) / g.d0));
      // Keep the start midpoint under the fingers, and follow the fingers as they move.
      const qx0 = g.mx0 - window.innerWidth / 2;
      const qy0 = g.my0 - window.innerHeight / 2;
      const k = s / g.view.s;
      const x = mx - window.innerWidth / 2 - (qx0 - g.view.x) * k;
      const y = my - window.innerHeight / 2 - (qy0 - g.view.y) * k;
      view.current = { s, x, y };
      const el = shotRef.current;
      if (el) {
        el.style.transition = "none";
        el.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${s})`;
      }
      return;
    }

    if (g.kind === "pending" && g.id === e.pointerId) {
      const dx = e.clientX - g.x0;
      const dy = e.clientY - g.y0;
      if (Math.hypot(dx, dy) < MOVE_SLOP) return;
      if (g.view.s > 1.01) gesture.current = { kind: "pan", id: g.id, x0: g.x0, y0: g.y0, view: g.view };
      else if (Math.abs(dx) >= Math.abs(dy)) gesture.current = { kind: "swipe", id: g.id, x0: g.x0, t0: g.t0 };
      else if (g.pointer !== "mouse") gesture.current = { kind: "dismiss", id: g.id, y0: g.y0 };
      else return;
    }

    const h = gesture.current;
    if (h.kind === "pan" && h.id === e.pointerId) {
      apply(clamp({ s: h.view.s, x: h.view.x + e.clientX - h.x0, y: h.view.y + e.clientY - h.y0 }));
    } else if (h.kind === "swipe" && h.id === e.pointerId) {
      let dx = e.clientX - h.x0;
      const atEdge = (dx > 0 && index === 0) || (dx < 0 && index === count - 1);
      if (atEdge || count < 2) dx *= 0.3;
      setSlide(dx, 0, false);
    } else if (h.kind === "dismiss" && h.id === e.pointerId) {
      setSlide(0, e.clientY - h.y0, false);
    }
  }

  function onPointerCancel(e: ReactPointerEvent<HTMLDivElement>) {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size > 0) return;
    gesture.current = { kind: "idle" };
    setSlide(0, 0, true);
    if (view.current.s < 1.05) resetZoom(true);
  }

  function onPointerUp(e: ReactPointerEvent<HTMLDivElement>) {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.delete(e.pointerId);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      /* already released */
    }
    const g = gesture.current;

    if (g.kind === "pinch") {
      if (pointers.current.size === 0) {
        gesture.current = { kind: "idle" };
        const v = view.current;
        if (v.s < 1.05) resetZoom(true);
        else apply(clamp({ ...v, s: Math.min(MAX_SCALE, v.s) }), true);
      }
      return;
    }
    gesture.current = { kind: "idle" };

    if (g.kind === "swipe") {
      const dx = e.clientX - g.x0;
      const v = dx / Math.max(1, performance.now() - g.t0);
      if (dx < -70 || (dx < -24 && v < -0.45)) go(1);
      else if (dx > 70 || (dx > 24 && v > 0.45)) go(-1);
      else setSlide(0, 0, true);
    } else if (g.kind === "dismiss") {
      if (Math.abs(e.clientY - g.y0) > 110) void requestClose();
      else setSlide(0, 0, true);
    } else if (g.kind === "pending") {
      // A tap on the dark area around the photo closes, like the backdrop.
      if (!g.onShot && g.view.s <= 1.01) {
        void requestClose();
        return;
      }
      // On the photo: mouse clicks toggle zoom, touch needs a double tap (a single tap must not jump).
      if (g.pointer === "mouse") {
        if (view.current.s > 1.01) resetZoom(true);
        else zoomAt(TAP_ZOOM, e.clientX, e.clientY, true);
        return;
      }
      const now = performance.now();
      const prev = lastTap.current;
      if (prev && now - prev.t < DOUBLE_TAP_MS && Math.hypot(prev.x - e.clientX, prev.y - e.clientY) < 30) {
        lastTap.current = null;
        if (view.current.s > 1.01) resetZoom(true);
        else zoomAt(TAP_ZOOM, e.clientX, e.clientY, true);
      } else {
        lastTap.current = { t: now, x: e.clientX, y: e.clientY };
      }
    }
  }

  if (!open || !current) return null;

  const hintText = zoomed
    ? coarse
      ? "Плъзни за местене · докосни два пъти за намаляване"
      : "Влачи за местене · кликни за намаляване"
    : coarse
      ? "Щипни или докосни два пъти за приближаване"
      : "Кликни или превърти за приближаване";

  return (
    <div className="img-lb" role="dialog" aria-modal="true" aria-label={current.alt || "Снимка"}>
      <button ref={backdropRef} type="button" tabIndex={-1} className="img-lb__backdrop" aria-label="Затвори снимката" onClick={() => void requestClose()} />

      <div
        ref={stageRef}
        className={`img-lb__stage ${zoomed ? "img-lb__stage--zoomed" : ""}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
      >
        <div ref={slideRef} className="img-lb__slide">
          <div ref={shotRef} className="img-lb__shot" style={{ "--r": ratio } as CSSProperties}>
            {thumb && !loaded && (
              // eslint-disable-next-line @next/next/no-img-element -- the exact cached thumbnail file
              <img
                src={thumb}
                alt=""
                aria-hidden="true"
                draggable={false}
                className="img-lb__img"
                onLoad={(e) => {
                  const t = e.currentTarget;
                  if (t.naturalWidth && t.naturalHeight) setRatio(t.naturalWidth / t.naturalHeight);
                }}
              />
            )}
            {/* eslint-disable-next-line @next/next/no-img-element -- prewarmed URL, must match the preload exactly */}
            <img
              key={full}
              src={full}
              alt={current.alt}
              draggable={false}
              decoding="async"
              className={`img-lb__img ${loaded || !thumb ? "img-lb__img--in" : ""}`}
              onLoad={(e) => {
                const t = e.currentTarget;
                if (t.naturalWidth && t.naturalHeight) setRatio(t.naturalWidth / t.naturalHeight);
                setLoaded(true);
              }}
            />
          </div>
        </div>
      </div>

      <button ref={closeRef} type="button" className="img-lb__btn img-lb__close" aria-label="Затвори снимката" onClick={() => void requestClose()}>
        <svg viewBox="0 0 16 16" className="size-5" aria-hidden="true">
          <path d="M3 3l10 10M13 3L3 13" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </button>

      <p className={`img-lb__hint ${hint ? "img-lb__hint--on" : ""}`} aria-hidden="true">
        {hintText}
      </p>

      {count > 1 && (
        <div className="img-lb__nav">
          <button type="button" className="img-lb__btn img-lb__prev" aria-label="Предишна снимка" disabled={index === 0} onClick={() => go(-1)}>
            <svg viewBox="0 0 16 16" className="size-5" aria-hidden="true">
              <path d="M10 3L5 8l5 5" fill="none" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </button>
          <p className="img-lb__count" aria-live="polite">
            {index + 1} / {count}
          </p>
          <button type="button" className="img-lb__btn img-lb__next" aria-label="Следваща снимка" disabled={index === count - 1} onClick={() => go(1)}>
            <svg viewBox="0 0 16 16" className="size-5" aria-hidden="true">
              <path d="M6 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
}
