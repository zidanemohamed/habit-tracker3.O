"use client";

import { useEffect, useMemo, useState } from "react";
import { ListChecks, TrendingUp, TrendingDown, Flame, Star } from "lucide-react";
import { getHabits, getCompletions, getAllGoals } from "@/lib/storage";
import { weeklyReport } from "@/lib/analytics";
import { formatShortDate } from "@/lib/dates";
import EmptyState from "@/components/EmptyState";

function Stat({ label, value, icon: Icon, tone }) {
  return (
    <div className="card card-hover p-4">
      <p className="mb-1 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
        {Icon && <Icon size={13} className={tone} />}
        {label}
      </p>
      <p className="text-xl font-semibold">{value}</p>
    </div>
  );
}

export default function WeeklyReportPage() {
  const [ready, setReady] = useState(false);
  const [habits, setHabits] = useState([]);
  const [completions, setCompletions] = useState({});
  const [goals, setGoals] = useState({});

  useEffect(() => {
    setHabits(getHabits());
    setCompletions(getCompletions());
    setGoals(getAllGoals());
    setReady(true);
  }, []);

  const report = useMemo(() => weeklyReport(habits, completions, goals), [habits, completions, goals]);

  if (!ready) return null;

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6 animate-fadeIn">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Weekly Report</h1>
        {report && (
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {formatShortDate(report.rangeStart)} – {formatShortDate(report.rangeEnd)}
          </p>
        )}
      </header>

      {!report || !report.hasEnoughData ? (
        <div className="card p-6">
          <EmptyState icon={ListChecks} title="Not enough data yet." message="Complete a few habits this week to generate your report." />
        </div>
      ) : (
        <>
          <div className="card card-hover p-5">
            <div className="flex items-baseline justify-between">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">Overall completion</p>
                <p className="text-3xl font-semibold">{report.overallPct}%</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {report.completed}/{report.expected} habits completed
                </p>
              </div>
              {report.diff !== null && (
                <div className={`flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-medium ${
                  report.diff >= 0 ? "bg-emerald-500/10 text-emerald-500" : "bg-crimson-600/10 text-crimson-500"
                }`}>
                  {report.diff >= 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                  {report.diff >= 0 ? "+" : ""}
                  {report.diff}% vs last week
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat label="Daily goals" value={`${report.goalsCompleted}/${report.goalsTotal}`} icon={ListChecks} tone="text-accent-500" />
            <Stat label="Perfect days" value={report.perfectDays} icon={Star} tone="text-amber-500" />
            <Stat label="Current streak" value={report.currentStreak} icon={Flame} tone="text-amber-500" />
            <Stat label="Longest streak" value={report.longestStreak} icon={Flame} tone="text-amber-500" />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="card card-hover p-4">
              <p className="mb-2 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
                <TrendingUp size={14} className="text-emerald-500" /> Best habit
              </p>
              {report.best ? (
                <p className="font-medium">{report.best.habit.name} — {report.best.pct}%</p>
              ) : (
                <p className="text-sm text-gray-400">Not enough data.</p>
              )}
            </div>
            <div className="card card-hover p-4">
              <p className="mb-2 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
                <TrendingDown size={14} className="text-crimson-500" /> Least consistent
              </p>
              {report.worst ? (
                <p className="font-medium">{report.worst.habit.name} — {report.worst.pct}%</p>
              ) : (
                <p className="text-sm text-gray-400">Not enough data.</p>
              )}
            </div>
          </div>

          <div className="card p-4 text-sm text-gray-500 dark:text-gray-400">
            Previous week: <span className="font-medium text-gray-700 dark:text-gray-300">{report.prevWeekPct !== null ? `${report.prevWeekPct}%` : "no data"}</span>
            {" · "}
            Current week: <span className="font-medium text-gray-700 dark:text-gray-300">{report.currentWeekPct !== null ? `${report.currentWeekPct}%` : "no data"}</span>
          </div>
        </>
      )}
    </div>
  );
}
