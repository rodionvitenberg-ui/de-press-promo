"use client";

import { useEffect } from "react";
import { initMenu } from "./menu";
import { initReveals } from "./reveals";
import { initTransitions, isNavEnter, startNavExit } from "./transition";

export default function ReaderNavigation() {
  useEffect(() => {
    const menu = initMenu(() => null);
    const reveals = initReveals();
    const cleanups = [menu.destroy, reveals.destroy, initTransitions()];
    const frame = requestAnimationFrame(() => {
      if (isNavEnter()) startNavExit(cleanups);
    });
    cleanups.push(() => cancelAnimationFrame(frame));
    return () => cleanups.forEach((cleanup) => cleanup());
  }, []);
  return null;
}
