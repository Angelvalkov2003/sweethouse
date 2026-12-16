"use client";

import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from "react";
import { Photo } from "@/components/ui/Photo";

export type LightboxRect = { left: number; top: number; width: number; height: number };

type Props = {
  src: string;
  alt: string;
  open: boolean;
  onClose: () => void;
  /** Thumbnail box at the moment of open – drives the FLIP “grow from photo” motion. */
  fromRect?: LightboxRect | null;
};

const ZOOM = 2.05;
const DRAG_THRESHOLD = 6;
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const OPEN_MS = 520;
const CLOSE_MS = 380;

function measureFlip(from: LightboxRect, to: DOMRect) {
  const dx = from.left + from.width / 2 - (to.left + to.width / 2);
  const dy = from.top + from.height / 2 - (to.top + to.height / 2);
  const scale = Math.max(from.width / to.width, from.height / to.height);
  return { dx, dy, scale };
}

/**
 * Full-screen brand lightbox with FLIP open/close (thumbnail → hero),
 * pointer zoom, and drag-to-pan without scrollbars.
 */
export function ImageLightbox({ src, alt, open, onClose, fromRect = null }: Props) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLButtonElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const shotRef = useRef<HTMLDivElement>(null);
  const [zoomed, setZoomed] = useState(false);
  const [tx, setTx] = useState(0);
  const [ty, setTy] = useState(0);
  const [entered, setEntered] = useState(false);
  const closing = useRef(false);
  const fromRef = useRef(fromRect);
  const drag = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    moved: boolean;
  } | null>(null);

  fromRef.current = fromRect;

  useLayoutEffect(() => {
    if (!open) {
      setZoomed(false);
      setTx(0);
      setTy(0);
      setEntered(false);
      closing.current = false;
      return;
    }

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const shot = shotRef.current;
    const backdrop = backdropRef.current;
    const stage = stageRef.current;
    const closeBtn = closeRef.current;
    if (!shot || !backdrop || !stage) return;

    closing.current = false;
    setEntered(false);

    backdrop.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: reduce ? 160 : OPEN_MS,
      easing: "ease-out",
      fill: "both",
    });

    const last = shot.getBoundingClientRect();
    const origin = fromRef.current;
    const keyframes = origin
      ? (() => {
          const { dx, dy, scale } = measureFlip(origin, last);
          return [
            {
              transform: `translate(${dx}px, ${dy}px) scale(${scale})`,
              opacity: 0.92,
              borderRadius: "2px",
            },
            { transform: "translate(0px, 0px) scale(1)", opacity: 1, borderRadius: "0px" },
          ];
        })()
      : [
          { transform: "translateY(28px) scale(0.86)", opacity: 0 },
          { transform: "translateY(0) scale(1)", opacity: 1 },
        ];

    const play = shot.animate(keyframes, {
      duration: reduce ? 160 : OPEN_MS,
      easing: EASE,
      fill: "both",
    });

    stage.animate(
      [
        { filter: "blur(8px)", opacity: 0.6 },
        { filter: "blur(0px)", opacity: 1 },
      ],
      { duration: reduce ? 160 : OPEN_MS, easing: EASE, fill: "both" },
    );

    closeBtn?.animate(
      [
        { opacity: 0, transform: "scale(0.7) rotate(-40deg)" },
        { opacity: 1, transform: "scale(1) rotate(0deg)" },
      ],
      { duration: reduce ? 120 : 420, delay: reduce ? 0 : 220, easing: EASE, fill: "both" },
    );

    void play.finished.then(() => {
      if (!closing.current) setEntered(true);
    });
  }, [open, src]);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (zoomed) {
        setZoomed(false);
        setTx(0);
        setTy(0);
        return;
      }
      void requestClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- close uses latest fromRect/zoom via refs/state at call time
  }, [open, zoomed]);

  async function requestClose() {
    if (closing.current || !open) return;
    closing.current = true;
    setEntered(false);

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const shot = shotRef.current;
    const backdrop = backdropRef.current;
    const origin = fromRef.current;

    // Settle zoom before flying home.
    if (zoomed) {
      setZoomed(false);
      setTx(0);
      setTy(0);
      await new Promise((r) => window.setTimeout(r, reduce ? 40 : 180));
    }

    const anims: Animation[] = [];
    if (backdrop) {
      anims.push(
        backdrop.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: reduce ? 120 : CLOSE_MS,
          easing: "ease-in",
          fill: "forwards",
        }),
      );
    }

    if (shot) {
      const last = shot.getBoundingClientRect();
      const end =
        origin != null
          ? (() => {
              const { dx, dy, scale } = measureFlip(origin, last);
              return { transform: `translate(${dx}px, ${dy}px) scale(${scale})`, opacity: 0.75 };
            })()
          : { transform: "translateY(18px) scale(0.9)", opacity: 0 };

      anims.push(
        shot.animate([{ transform: "translate(0px, 0px) scale(1)", opacity: 1 }, end], {
          duration: reduce ? 120 : CLOSE_MS,
          easing: EASE,
          fill: "forwards",
        }),
      );
    }

    try {
      await Promise.all(anims.map((a) => a.finished.catch(() => undefined)));
    } catch {
      /* ignore abort */
    }
    onClose();
  }

  if (!open) return null;

  function clampPan(nx: number, ny: number) {
    const el = shotRef.current;
    if (!el) return { x: nx, y: ny };
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    const maxX = (w * (ZOOM - 1)) / 2;
    const maxY = (h * (ZOOM - 1)) / 2;
    return {
      x: Math.min(maxX, Math.max(-maxX, nx)),
      y: Math.min(maxY, Math.max(-maxY, ny)),
    };
  }

  function zoomToward(clientX: number, clientY: number) {
    const el = shotRef.current;
    if (!el) {
      setZoomed(true);
      return;
    }
    const rect = el.getBoundingClientRect();
    const ox = clientX - (rect.left + rect.width / 2);
    const oy = clientY - (rect.top + rect.height / 2);
    const next = clampPan(-ox * (ZOOM - 1), -oy * (ZOOM - 1));
    setTx(next.x);
    setTy(next.y);
    setZoomed(true);
  }

  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      origX: tx,
      origY: ty,
      moved: false,
    };
  }

  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (!d?.active || d.pointerId !== e.pointerId) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (!d.moved && Math.hypot(dx, dy) > DRAG_THRESHOLD) d.moved = true;
    if (!zoomed || !d.moved) return;
    const next = clampPan(d.origX + dx, d.origY + dy);
    setTx(next.x);
    setTy(next.y);
  }

  function onPointerUp(e: PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (!d || d.pointerId !== e.pointerId) return;
    const wasDrag = d.moved;
    drag.current = null;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      /* already released */
    }
    if (wasDrag) return;
    if (zoomed) {
      setZoomed(false);
      setTx(0);
      setTy(0);
    } else {
      zoomToward(e.clientX, e.clientY);
    }
  }

  return (
    <div ref={rootRef} className={`img-lb ${entered ? "img-lb--ready" : ""}`} role="dialog" aria-modal="true" aria-label={alt || "Снимка"}>
      <button
        ref={backdropRef}
        type="button"
        className="img-lb__backdrop"
        aria-label="Затвори снимката"
        onClick={() => void requestClose()}
      />

      <button
        ref={closeRef}
        type="button"
        className="img-lb__close"
        aria-label="Затвори снимката"
        onClick={() => void requestClose()}
      >
        <svg viewBox="0 0 16 16" className="size-5" aria-hidden="true">
          <path d="M3 3l10 10M13 3L3 13" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </button>

      <p className="img-lb__hint" aria-hidden="true">
        {zoomed ? "Влачи за местене · кликни за намаляване" : "Кликни снимката за приближаване"}
      </p>

      <div ref={stageRef} className={`img-lb__stage ${zoomed ? "img-lb__stage--zoomed" : ""}`}>
        <div
          ref={shotRef}
          role="button"
          tabIndex={0}
          className={`img-lb__shot ${zoomed ? "img-lb__shot--zoomed" : ""}`}
          style={{
            transform: zoomed ? `translate3d(${tx}px, ${ty}px, 0) scale(${ZOOM})` : undefined,
          }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onKeyDown={(e) => {
            if (e.key !== "Enter" && e.key !== " ") return;
            e.preventDefault();
            if (zoomed) {
              setZoomed(false);
              setTx(0);
              setTy(0);
            } else {
              setZoomed(true);
            }
          }}
          aria-label={zoomed ? "Намали снимката или влачи за местене" : "Приближи снимката"}
        >
          <span className="img-lb__frame">
            <Photo src={src} alt={alt} sizes="100vw" priority className="img-lb__photo" />
          </span>
          <span className="img-lb__sheen" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}

/** Capture a thumbnail’s screen box before opening the lightbox. */
export function lightboxRectFromEvent(target: EventTarget | null): LightboxRect | null {
  const el = target instanceof Element ? target : null;
  const media = el?.querySelector("img") ?? el;
  if (!media) return null;
  const r = media.getBoundingClientRect();
  if (r.width < 2 || r.height < 2) return null;
  return { left: r.left, top: r.top, width: r.width, height: r.height };
}
