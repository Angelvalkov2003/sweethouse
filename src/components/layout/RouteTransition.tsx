"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { PageLoader } from "./PageLoader";

const MIN_MS = 520;
const MAX_MS = 1100;

/**
 * Soft full-screen brand loader on client navigations within the public site.
 * Shows immediately on internal link clicks, holds briefly, then fades out.
 */
export function RouteTransition() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const first = useRef(true);
  const showAt = useRef(0);
  const hideTimer = useRef(0);
  const leaveTimer = useRef(0);

  function reveal() {
    window.clearTimeout(hideTimer.current);
    window.clearTimeout(leaveTimer.current);
    setLeaving(false);
    setVisible(true);
    showAt.current = Date.now();
  }

  function conceal() {
    const waited = Date.now() - showAt.current;
    const wait = Math.max(0, MIN_MS - waited);
    hideTimer.current = window.setTimeout(() => {
      setLeaving(true);
      leaveTimer.current = window.setTimeout(() => {
        setVisible(false);
        setLeaving(false);
      }, 280);
    }, Math.min(wait, MAX_MS));
  }

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    reveal();
    conceal();
    return () => {
      window.clearTimeout(hideTimer.current);
      window.clearTimeout(leaveTimer.current);
    };
  }, [pathname]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a) return;
      const href = a.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("tel:") || href.startsWith("mailto:")) return;
      if (a.target === "_blank" || a.hasAttribute("download")) return;
      try {
        const url = new URL(href, window.location.href);
        if (url.origin !== window.location.origin) return;
        if (url.pathname === window.location.pathname && url.search === window.location.search) return;
        if (url.pathname.startsWith("/admin")) return;
        reveal();
      } catch {
        /* ignore bad href */
      }
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  if (!visible) return null;

  return (
    <div
      className={`page-loader-shell ${leaving ? "page-loader-shell--out" : "page-loader-shell--in"}`}
      aria-hidden={leaving}
    >
      <PageLoader />
    </div>
  );
}
