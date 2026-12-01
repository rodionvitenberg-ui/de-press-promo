"use client";

import { useEffect } from "react";
import { applyDeviceFlags, detectCapabilities } from "../runtime/capabilities";
import { initHeader } from "../runtime/header";
import { initMenu } from "../runtime/menu";
import { initTheme } from "../runtime/theme";
import { initTransitions, isNavEnter, startNavExit } from "../runtime/transition";

/**
 * Lightweight runtime boot for `/meanings/*` Almanac SEO pages.
 * Wires the Dual Dark Sanctuary theme toggle, fullscreen burger menu,
 * sticky header, and curtain transitions without waiting on the 3D GLB
 * island or setting `lock-scroll`, keeping SEO LCP fast.
 */
export default function AlmanacRuntimeBoot() {
  useEffect(() => {
    const caps = detectCapabilities();
    applyDeviceFlags(caps);

    document.body.classList.remove("lock-scroll");
    document.body.dataset.page = "almanac";
    document.body.dataset.theme = "almanac";

    const cleanups: (() => void)[] = [];
    cleanups.push(initTheme());
    const menu = initMenu(() => null);
    cleanups.push(menu.destroy);
    cleanups.push(initHeader(menu.isOpen));
    cleanups.push(initTransitions());

    // Ensure `js-in-view` footer/header blocks reveal smoothly on Almanac.
    document.querySelectorAll<HTMLElement>(".js-in-view").forEach((el) => {
      el.classList.add("in-view");
    });

    if (isNavEnter()) {
      startNavExit(cleanups);
    }

    return () => {
      for (const fn of cleanups.reverse()) {
        try {
          fn();
        } catch {
          /* ignore */
        }
      }
    };
  }, []);

  return null;
}
