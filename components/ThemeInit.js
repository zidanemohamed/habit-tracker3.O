"use client";

import { useEffect } from "react";
import { getSettings } from "@/lib/storage";

// Applies the persisted theme class to <html> on mount. A tiny inline
// script in this same component prevents a flash of the wrong theme.
export default function ThemeInit() {
  useEffect(() => {
    const { theme } = getSettings();
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, []);

  return (
    <script
      dangerouslySetInnerHTML={{
        __html: `
          try {
            var raw = window.localStorage.getItem("ht_settings");
            var theme = raw ? JSON.parse(raw).theme : "dark";
            if (theme !== "light") document.documentElement.classList.add("dark");
          } catch (e) {
            document.documentElement.classList.add("dark");
          }
        `,
      }}
    />
  );
}
