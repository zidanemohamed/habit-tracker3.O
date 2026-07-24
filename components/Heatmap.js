"use client";

import { useMemo, useState } from "react";
import { addDays, formatDisplayDate, getDayOfWeek, todayStr } from "@/lib/dates";
import { dayStats } from "@/lib/analytics";

function bucketFor(pct) {
  if (pct === null) return "none";
  if (pct === 0) return "zero";
  if (pct <= 25) return "low";
  if (pct <= 50) return "mid";
  if (pct <= 75) return "high";
  if (pct <= 99) return "higher";
  return "full";
}

const BUCKET_CLASS = {
  none: "bg-gray-100 dark:bg-surface-800",
  zero: "bg-gray-200 dark:bg-surface-700",
  low: "bg-accent-900/40",
  mid: "bg-accent-700/60",
  high: "bg-accent-600/80",
  higher: "bg-accent-500",
  full: "bg-accent-500 ring-1 ring-accent-300",
};

export default function Heatmap({ habits, completions, weeks = 12, onSelectDate, selectedDate }) {
  const today = todayStr();
  const [hovered, setHovered] = useState(null);

  const columns = useMemo(() => {
    const totalDays = weeks * 7;
    // Align end of grid to the coming Saturday so columns are full weeks.
    const todayDow = getDayOfWeek(today);
    const end = addDays(today, 6 - todayDow);
    const start = addDays(end, -(totalDays - 1));

    const days = [];
    let cursor = start;
    for (let i = 0; i < totalDays; i++) {
      days.push(cursor);
      cursor = addDays(cursor, 1);
    }
    const cols = [];
    for (let i = 0; i < days.length; i += 7) cols.push(days.slice(i, i + 7));
    return cols;
  }, [weeks, today]);

  return (
    <div>
      <div className="flex gap-1 overflow-x-auto pb-1">
        {columns.map((col, ci) => (
          <div key={ci} className="flex flex-col gap-1">
            {col.map((dateStr) => {
              const isFuture = dateStr > today;
              const stats = isFuture ? { expected: 0, completed: 0, pct: null } : dayStats(habits, completions, dateStr);
              const bucket = isFuture ? "none" : bucketFor(stats.pct);
              const isSelected = selectedDate === dateStr;
              return (
                <button
                  key={dateStr}
                  type="button"
                  disabled={isFuture}
                  aria-label={`${formatDisplayDate(dateStr)}: ${
                    stats.pct === null ? "no habits scheduled" : `${stats.completed}/${stats.expected} completed (${stats.pct}%)`
                  }`}
                  onClick={() => onSelectDate && onSelectDate(dateStr)}
                  onMouseEnter={() => setHovered(dateStr)}
                  onMouseLeave={() => setHovered((h) => (h === dateStr ? null : h))}
                  onFocus={() => setHovered(dateStr)}
                  className={`h-3.5 w-3.5 rounded-[3px] transition sm:h-4 sm:w-4 ${BUCKET_CLASS[bucket]} ${
                    isSelected ? "ring-2 ring-accent-400" : ""
                  } ${isFuture ? "opacity-30" : "hover:scale-110"}`}
                />
              );
            })}
          </div>
        ))}
      </div>

      <div className="mt-3 flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
        <div className="flex items-center gap-1">
          <span>Less</span>
          {["zero", "low", "mid", "high", "higher", "full"].map((b) => (
            <span key={b} className={`h-3 w-3 rounded-[3px] ${BUCKET_CLASS[b]}`} />
          ))}
          <span>More</span>
        </div>
        {hovered && (
          <span className="font-medium text-gray-700 dark:text-gray-300">
            {formatDisplayDate(hovered)} —{" "}
            {(() => {
              const s = dayStats(habits, completions, hovered);
              return s.pct === null ? "no habits" : `${s.completed}/${s.expected} (${s.pct}%)`;
            })()}
          </span>
        )}
      </div>
    </div>
  );
}
