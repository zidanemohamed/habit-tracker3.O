"use client";

import { useEffect, useMemo, useState } from "react";
import * as Icons from "lucide-react";
import { ChevronLeft, ChevronRight, X, NotebookPen } from "lucide-react";
import {
  getMonthMatrix,
  monthLabel,
  orderedDayNames,
  todayStr,
  formatDisplayDate,
  parseDateStr,
} from "@/lib/dates";
import { dayStats } from "@/lib/analytics";
import { getScheduledHabitsForDate } from "@/lib/streaks";
import { getEventsForDate } from "@/lib/events";
import {
  getHabits,
  getCompletions,
  getGoalsForDate,
  getNoteForDate,
  getSettings,
  getImportantDates,
  addImportantDate,
  updateImportantDate,
  deleteImportantDate,
} from "@/lib/storage";
import ImportantDates from "@/components/ImportantDates";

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
  none: "bg-transparent",
  zero: "bg-gray-200 dark:bg-surface-700",
  low: "bg-accent-900/40",
  mid: "bg-accent-700/60",
  high: "bg-accent-600/80",
  higher: "bg-accent-500",
  full: "bg-accent-500",
};

export default function CalendarPage() {
  const today = todayStr();
  const now = parseDateStr(today);
  const [ready, setReady] = useState(false);
  const [habits, setHabits] = useState([]);
  const [completions, setCompletions] = useState({});
  const [weekStart, setWeekStart] = useState("monday");
  const [events, setEvents] = useState([]);
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    setHabits(getHabits());
    setCompletions(getCompletions());
    setWeekStart(getSettings().weekStart);
    setEvents(getImportantDates());
    setReady(true);
  }, []);

  const weeks = useMemo(() => getMonthMatrix(year, month, weekStart), [year, month, weekStart]);
  const dayNames = orderedDayNames(weekStart);

  function prevMonth() {
    setSelected(null);
    if (month === 0) {
      setMonth(11);
      setYear((y) => y - 1);
    } else setMonth((m) => m - 1);
  }
  function nextMonth() {
    setSelected(null);
    if (month === 11) {
      setMonth(0);
      setYear((y) => y + 1);
    } else setMonth((m) => m + 1);
  }

  if (!ready) return null;

  function handleAddEvent(data) {
    const event = { id: `e_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`, ...data };
    setEvents(addImportantDate(event));
  }
  function handleUpdateEvent(id, patch) {
    setEvents(updateImportantDate(id, patch));
  }
  function handleDeleteEvent(id) {
    setEvents(deleteImportantDate(id));
  }

  const detail = selected
    ? {
        stats: dayStats(habits, completions, selected),
        scheduled: getScheduledHabitsForDate(habits, selected),
        goals: getGoalsForDate(selected),
        note: getNoteForDate(selected),
        events: getEventsForDate(events, selected),
      }
    : null;

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6 animate-fadeIn">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Calendar</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">Real completion history, day by day.</p>
      </header>

      <div className="card card-hover p-4 sm:p-5">
        <div className="mb-4 flex items-center justify-between">
          <button type="button" aria-label="Previous month" onClick={prevMonth} className="rounded-lg p-2 hover:bg-gray-100 dark:hover:bg-surface-800">
            <ChevronLeft size={18} />
          </button>
          <h2 className="text-base font-semibold">{monthLabel(year, month)}</h2>
          <button type="button" aria-label="Next month" onClick={nextMonth} className="rounded-lg p-2 hover:bg-gray-100 dark:hover:bg-surface-800">
            <ChevronRight size={18} />
          </button>
        </div>

        {habits.length === 0 && (
          <p className="mb-3 text-xs text-gray-500 dark:text-gray-400">
            No habits yet — create one on the Today page to see completion history here.
          </p>
        )}

        <div className="grid grid-cols-7 gap-1.5 text-center text-xs text-gray-500 dark:text-gray-400">
          {dayNames.map((d) => (
            <div key={d} className="pb-1 font-medium">{d}</div>
          ))}
          {weeks.flat().map((dateStr, i) => {
            if (!dateStr) return <div key={i} />;
            const isFuture = dateStr > today;
            const stats = isFuture ? { expected: 0, completed: 0, pct: null } : dayStats(habits, completions, dateStr);
            const bucket = isFuture ? "none" : bucketFor(stats.pct);
            const isToday = dateStr === today;
            const dayNum = Number(dateStr.slice(8, 10));
            const dayEvents = getEventsForDate(events, dateStr);
            return (
              <button
                key={dateStr}
                type="button"
                onClick={() => setSelected(dateStr)}
                aria-label={`${formatDisplayDate(dateStr)}: ${
                  stats.pct === null ? "no habits scheduled" : `${stats.completed}/${stats.expected} completed`
                }${dayEvents.length ? `, ${dayEvents.length} important date${dayEvents.length > 1 ? "s" : ""}` : ""}`}
                className={`relative flex aspect-square flex-col items-center justify-center rounded-lg text-sm transition ${BUCKET_CLASS[bucket]} ${
                  bucket === "zero" || bucket === "none" ? "text-gray-700 dark:text-gray-300" : "text-white"
                } ${isToday ? "ring-2 ring-accent-400" : ""} ${isFuture ? "opacity-60" : "hover:scale-105"}`}
              >
                {dayNum}
                {dayEvents.length > 0 && (
                  <span
                    className="absolute bottom-1 h-1.5 w-1.5 rounded-full bg-amber-400"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {selected && detail && (
        <div className="card p-5" role="region" aria-label={`Details for ${formatDisplayDate(selected)}`}>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-semibold">{formatDisplayDate(selected)}</h3>
            <button type="button" aria-label="Close details" onClick={() => setSelected(null)} className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 dark:hover:bg-surface-800">
              <X size={16} />
            </button>
          </div>

          {detail.events.length > 0 && (
            <div className="mb-4 flex flex-col gap-2">
              {detail.events.map((event) => (
                <div key={event.id} className="rounded-xl border border-amber-400/30 bg-amber-400/5 p-3">
                  <p className="text-sm font-medium">{event.title}</p>
                  {event.description && <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">{event.description}</p>}
                  {event.repeat === "yearly" && (
                    <p className="mt-1 text-[11px] font-medium text-gray-400 dark:text-gray-500">Repeats every year</p>
                  )}
                </div>
              ))}
            </div>
          )}

          {detail.stats.expected === 0 ? (
            <p className="text-sm text-gray-500 dark:text-gray-400">No habits were scheduled this day.</p>
          ) : (
            <p className="mb-3 text-sm text-gray-600 dark:text-gray-400">
              {detail.stats.completed}/{detail.stats.expected} habits completed ({detail.stats.pct}%)
            </p>
          )}

          {detail.scheduled.length > 0 && (
            <ul className="mb-4 flex flex-col gap-1.5">
              {detail.scheduled.map((h) => {
                const done = completions[h.id] && completions[h.id][selected];
                const IconComp = Icons[h.icon] || Icons.Target;
                return (
                  <li key={h.id} className="flex items-center gap-2 text-sm">
                    <IconComp size={14} style={{ color: h.color }} />
                    <span className={done ? "" : "text-gray-400 dark:text-gray-500"}>{h.name}</span>
                    <span className={`ml-auto text-xs font-medium ${done ? "text-emerald-500" : "text-gray-400"}`}>
                      {done ? "Completed" : "Missed"}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}

          {detail.goals.length > 0 && (
            <div className="mb-4">
              <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">Goals</p>
              <ul className="flex flex-col gap-1">
                {detail.goals.map((g) => (
                  <li key={g.id} className={`text-sm ${g.completed ? "text-gray-400 line-through" : ""}`}>
                    {g.text}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {detail.note && (
            <div>
              <p className="mb-1.5 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
                <NotebookPen size={12} /> Note
              </p>
              <p className="text-sm">{detail.note}</p>
            </div>
          )}
        </div>
      )}

      <ImportantDates
        events={events}
        onAdd={handleAddEvent}
        onUpdate={handleUpdateEvent}
        onDelete={handleDeleteEvent}
      />
    </div>
  );
}
