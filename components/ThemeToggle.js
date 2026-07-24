"use client";

import { Moon, Sun } from "lucide-react";

export default function ThemeToggle({ theme, onChange }) {
  return (
    <div className="inline-flex rounded-xl border border-gray-300 p-1 dark:border-surface-600" role="group" aria-label="Theme">
      <button
        type="button"
        aria-pressed={theme === "light"}
        onClick={() => onChange("light")}
        className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
          theme === "light" ? "bg-accent-600 text-white" : "text-gray-600 dark:text-gray-300"
        }`}
      >
        <Sun size={15} /> Light
      </button>
      <button
        type="button"
        aria-pressed={theme === "dark"}
        onClick={() => onChange("dark")}
        className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
          theme === "dark" ? "bg-accent-600 text-white" : "text-gray-600 dark:text-gray-300"
        }`}
      >
        <Moon size={15} /> Dark
      </button>
    </div>
  );
}
