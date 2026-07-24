"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, LayoutDashboard, LineChart, ListChecks, Settings, Activity, Moon, Sun } from "lucide-react";
import { getSettings, saveSettings } from "@/lib/storage";

const NAV_ITEMS = [
  { href: "/", label: "Today", icon: LayoutDashboard },
  { href: "/calendar", label: "Calendar", icon: CalendarDays },
  { href: "/analytics", label: "Analytics", icon: LineChart },
  { href: "/weekly-report", label: "Weekly Report", icon: ListChecks },
  { href: "/settings", label: "Settings", icon: Settings },
];

export default function Navigation() {
  const pathname = usePathname();
  const [theme, setTheme] = useState("dark");

  useEffect(() => {
    setTheme(getSettings().theme);
  }, []);

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    saveSettings({ theme: next });
    document.documentElement.classList.toggle("dark", next === "dark");
  }

  return (
    <>
      {/* Top bar */}
      <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/90 backdrop-blur dark:border-surface-800 dark:bg-surface-950/90">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 md:px-8">
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-accent-600 text-white">
              <Activity size={15} />
            </span>
            <span className="text-[15px] font-semibold tracking-tight">Habitline</span>
          </Link>

          <nav aria-label="Main navigation" className="hidden md:block">
            <ul className="flex items-center gap-1">
              {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
                const active = pathname === href;
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      aria-current={active ? "page" : undefined}
                      className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors duration-150 ${
                        active
                          ? "bg-accent-600/10 text-accent-600 dark:bg-accent-600/15 dark:text-accent-400"
                          : "text-gray-500 hover:bg-gray-100 hover:text-gray-800 dark:text-gray-400 dark:hover:bg-surface-800 dark:hover:text-gray-100"
                      }`}
                    >
                      <Icon size={15} />
                      {label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-gray-500 transition-colors duration-150 hover:bg-gray-100 hover:text-gray-800 dark:text-gray-400 dark:hover:bg-surface-800 dark:hover:text-gray-100"
          >
            {theme === "dark" ? <Moon size={17} /> : <Sun size={17} />}
          </button>
        </div>
      </header>

      {/* Mobile bottom nav */}
      <nav
        aria-label="Main navigation"
        className="fixed inset-x-0 bottom-0 z-40 flex justify-around border-t border-gray-200 bg-white/95 py-2 backdrop-blur md:hidden dark:border-surface-800 dark:bg-surface-950/95"
      >
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex flex-col items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium transition-colors duration-150 ${
                active ? "text-accent-500" : "text-gray-500 dark:text-gray-400"
              }`}
            >
              <Icon size={20} />
              {label === "Weekly Report" ? "Report" : label}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
