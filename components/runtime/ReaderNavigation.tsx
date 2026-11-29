"use client";

import { useEffect } from "react";
import { initMenu } from "./menu";
import { initReveals } from "./reveals";

export default function ReaderNavigation() {
  useEffect(() => {
    const menu = initMenu(() => null);
    const reveals = initReveals();
    return () => {
      menu.destroy();
      reveals.destroy();
    };
  }, []);
  return null;
}
