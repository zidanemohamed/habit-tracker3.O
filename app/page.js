"use client";

import { useEffect, useMemo, useState } from "react";
import { todayStr, formatDisplayDate, formatShortDate } from "@/lib/dates";
import { getScheduledHabitsForDate } from "@/lib/streaks";
import { getUpcomingEvents } from "@/lib/events";
import {
  getHabits,
  addHabit as storeAddHabit,
  updateHabit as storeUpdateHabit,
  deleteHabit as storeDeleteHabit,
  getCompletions,
  toggleCompletion,
  getGoalsForDate,
  addGoal,
  updateGoal,
  deleteGoal,
  getNoteForDate,
  saveNoteForDate,
  getSettings,
  getImportantDates,
} from "@/lib/storage";
import HabitList from "@/components/HabitList";
import DailyGoals from "@/components/DailyGoals";
import DailyNote from "@/components/DailyNote";
import ProgressChart from "@/components/ProgressChart";
import Heatmap from "@/components/Heatmap";
import { CalendarHeart } from "lucide-react";

export default function TodayPage() {
  const today = todayStr();
  const [ready, setReady] = useState(false);
  const [habits, setHabits] = useState([]);
  const [completions, setCompletions] = useState({});
  const [goals, setGoals] = useState([]);
  const [note, setNote] = useState("");
  const [weekStart, setWeekStart] = useState("monday");
  const [events, setEvents] = useState([]);

  useEffect(() => {
    setHabits(getHabits());
    setCompletions(getCompletions());
    setGoals(getGoalsForDate(today));
    setNote(getNoteForDate(today));
    setWeekStart(getSettings().weekStart);
    setEvents(getImportantDates());
    setReady(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const scheduledHabits = useMemo(() => getScheduledHabitsForDate(habits, today), [habits, today]);
  const completedCount = scheduledHabits.filter((h) => completions[h.id] && completions[h.id][today]).length;
  const nextEvent = useMemo(() => getUpcomingEvents(events, today)[0] || null, [events, today]);

  function handleToggle(habitId) {
    const updated = toggleCompletion(habitId, today);
    setCompletions({ ...updated });
  }
  function handleAddHabit(data) {
    const habit = { id: `h_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`, createdAt: today, ...data };
    setHabits(storeAddHabit(habit));
  }
  function handleUpdateHabit(id, patch) {
    setHabits(storeUpdateHabit(id, patch));
  }
  function handleDeleteHabit(id) {
    setHabits(storeDeleteHabit(id));
    setCompletions(getCompletions());
  }
  function handleAddGoal(text) {
    setGoals(addGoal(today, text));
  }
  function handleUpdateGoal(goalId, patch) {
    setGoals(updateGoal(today, goalId, patch));
  }
  function handleDeleteGoal(goalId) {
    setGoals(deleteGoal(today, goalId));
  }
  function handleSaveNote(text) {
    saveNoteForDate(today, text);
  }

  if (!ready) return null;

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const remaining = Math.max(scheduledHabits.length - completedCount, 0);

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6 animate-fadeIn">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">{greeting}</h1>
        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{formatDisplayDate(today)}</p>
      </header>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-5">
        <div className="card card-hover flex flex-col items-center justify-center gap-4 p-5 md:col-span-2">
          <ProgressChart completed={completedCount} total={scheduledHabits.length} />
          {scheduledHabits.length > 0 && (
            <div className="flex w-full items-center justify-center gap-4 text-sm">
              <span className="text-gray-600 dark:text-gray-300">
                <strong className="text-accent-500">{completedCount}</strong> done
              </span>
              <span className="h-3 w-px bg-gray-200 dark:bg-surface-700" />
              <span className="text-gray-500 dark:text-gray-400">
                <strong className="text-gray-700 dark:text-gray-300">{remaining}</strong> remaining
              </span>
            </div>
          )}
        </div>
        <div className="card card-hover p-5 md:col-span-3">
          <h2 className="mb-3 text-base font-semibold">Last 12 weeks</h2>
          <Heatmap habits={habits} completions={completions} weeks={12} />
        </div>
      </div>

      <div className="card card-hover p-4 sm:p-5">
        <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
          <CalendarHeart size={15} className="text-accent-500" />
          Next Important Event
        </h2>
        {nextEvent ? (
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate font-medium">{nextEvent.title}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">{formatShortDate(nextEvent.occursOn)}</p>
            </div>
            <span
              className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${
                nextEvent.daysLeft <= 1
                  ? "bg-accent-600/10 text-accent-600 dark:text-accent-400"
                  : "bg-gray-100 text-gray-600 dark:bg-surface-800 dark:text-gray-300"
              }`}
            >
              {nextEvent.daysLeft === 0 ? "Today" : nextEvent.daysLeft === 1 ? "Tomorrow" : `${nextEvent.daysLeft} days left`}
            </span>
          </div>
        ) : (
          <p className="text-sm text-gray-500 dark:text-gray-400">No upcoming important dates.</p>
        )}
      </div>

      <HabitList
        scheduledHabits={scheduledHabits}
        allHabitsCount={habits.length}
        completions={completions}
        dateStr={today}
        onToggle={handleToggle}
        onAddHabit={handleAddHabit}
        onUpdateHabit={handleUpdateHabit}
        onDeleteHabit={handleDeleteHabit}
      />

      <DailyGoals goals={goals} onAdd={handleAddGoal} onUpdate={handleUpdateGoal} onDelete={handleDeleteGoal} />

      <DailyNote note={note} onSave={handleSaveNote} />
    </div>
  );
}
