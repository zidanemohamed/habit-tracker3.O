"use client";

import { useEffect, useMemo, useState } from "react";
import * as Icons from "lucide-react";
import { Chart as ChartJS, BarElement, CategoryScale, LinearScale, Tooltip } from "chart.js";
import { Bar } from "react-chartjs-2";
import { LineChart, TrendingUp, TrendingDown, Flame } from "lucide-react";
import { getHabits, getCompletions, getSettings } from "@/lib/storage";
import { overallAnalytics, habitAnalytics } from "@/lib/analytics";
import { getWeekDates, todayStr, DAY_NAMES_SHORT } from "@/lib/dates";
import EmptyState from "@/components/EmptyState";

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip);

function StatCard({ label, value }) {
  return (
    <div className="card card-hover p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">{label}</p>
      <p className="mt-1 text-xl font-semibold">{value}</p>
    </div>
  );
}

export default function AnalyticsPage() {
  const [ready, setReady] = useState(false);
  const [habits, setHabits] = useState([]);
  const [completions, setCompletions] = useState({});
  const [weekStart, setWeekStart] = useState("monday");
  const [selectedId, setSelectedId] = useState(null);

  useEffect(() => {
    setHabits(getHabits());
    setCompletions(getCompletions());
    setWeekStart(getSettings().weekStart);
    setReady(true);
  }, []);

  const overall = useMemo(() => overallAnalytics(habits, completions), [habits, completions]);
  const selectedHabit = habits.find((h) => h.id === selectedId) || habits[0];
  const detail = useMemo(
    () => (selectedHabit ? habitAnalytics(selectedHabit, habits, completions) : null),
    [selectedHabit, habits, completions]
  );

  if (!ready) return null;

  if (!habits.length || !overall) {
    return (
      <div className="mx-auto max-w-4xl">
        <header className="mb-6">
          <h1 className="text-2xl font-semibold tracking-tight">Analytics</h1>
        </header>
        <div className="card p-6">
          <EmptyState icon={LineChart} title="Start completing habits to see analytics." />
        </div>
      </div>
    );
  }

  const weekDates = getWeekDates(todayStr(), weekStart);
  const weeklyBarData = {
    labels: DAY_NAMES_SHORT.map((_, i) => weekDates[i]),
    datasets: [
      {
        label: "Completed",
        data: weekDates.map((d) => {
          let c = 0;
          habits.forEach((h) => {
            if (completions[h.id] && completions[h.id][d]) c += 1;
          });
          return c;
        }),
        backgroundColor: "#22b28d",
        borderRadius: 6,
      },
    ],
  };
  const barOptions = {
    plugins: { legend: { display: false } },
    scales: {
      x: { ticks: { color: "#9ca3af" }, grid: { display: false } },
      y: { beginAtZero: true, ticks: { color: "#9ca3af", precision: 0 }, grid: { color: "rgba(148,163,184,0.15)" } },
    },
    maintainAspectRatio: false,
  };

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6 animate-fadeIn">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Analytics</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">Computed entirely from your stored history.</p>
      </header>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="Overall completion" value={overall.overallPct !== null ? `${overall.overallPct}%` : "—"} />
        <StatCard label="Total completions" value={overall.totalCompletions} />
        <StatCard label="This week" value={overall.weeklyPct !== null ? `${overall.weeklyPct}%` : "—"} />
        <StatCard label="This month" value={overall.monthlyPct !== null ? `${overall.monthlyPct}%` : "—"} />
      </div>

      <div className="card card-hover p-5">
        <h2 className="mb-3 text-base font-semibold">Habit completions this week</h2>
        <div className="h-56">
          <Bar data={weeklyBarData} options={barOptions} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="card card-hover p-4">
          <p className="mb-2 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
            <TrendingUp size={14} className="text-emerald-500" /> Most consistent
          </p>
          {overall.mostConsistent ? (
            <p className="font-medium">{overall.mostConsistent.habit.name} — {overall.mostConsistent.pct}%</p>
          ) : (
            <p className="text-sm text-gray-400">Not enough data yet.</p>
          )}
        </div>
        <div className="card card-hover p-4">
          <p className="mb-2 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
            <TrendingDown size={14} className="text-crimson-500" /> Least consistent
          </p>
          {overall.leastConsistent ? (
            <p className="font-medium">{overall.leastConsistent.habit.name} — {overall.leastConsistent.pct}%</p>
          ) : (
            <p className="text-sm text-gray-400">Not enough data yet.</p>
          )}
        </div>
      </div>

      <section className="card card-hover p-5">
        <h2 className="mb-3 text-base font-semibold">Habit detail</h2>
        <div className="mb-4 flex flex-wrap gap-2">
          {habits.map((h) => {
            const IconComp = Icons[h.icon] || Icons.Target;
            const active = selectedHabit && h.id === selectedHabit.id;
            return (
              <button
                key={h.id}
                type="button"
                onClick={() => setSelectedId(h.id)}
                className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                  active
                    ? "border-accent-500 bg-accent-600/10 text-accent-600 dark:text-accent-400"
                    : "border-gray-300 text-gray-600 hover:bg-gray-50 dark:border-surface-600 dark:text-gray-300 dark:hover:bg-surface-800"
                }`}
              >
                <IconComp size={13} style={{ color: h.color }} />
                {h.name}
              </button>
            );
          })}
        </div>

        {detail && (
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <StatCard label="Current streak" value={<><Flame size={16} className="mr-1 inline text-amber-500" />{detail.streak.current}</>} />
              <StatCard label="Longest streak" value={detail.streak.longest} />
              <StatCard label="Total completions" value={detail.total} />
              <StatCard label="Completion %" value={detail.overallPct !== null ? `${detail.overallPct}%` : "—"} />
            </div>

            <div>
              <p className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">Recent history</p>
              <div className="flex flex-wrap gap-1.5">
                {detail.recent.map((r) => (
                  <span
                    key={r.date}
                    title={r.date}
                    className={`flex h-8 w-8 items-center justify-center rounded-lg text-xs font-medium ${
                      !r.scheduled
                        ? "bg-gray-100 text-gray-300 dark:bg-surface-800 dark:text-gray-600"
                        : r.completed
                        ? "bg-accent-600 text-white"
                        : "bg-gray-200 text-gray-400 dark:bg-surface-700"
                    }`}
                  >
                    {Number(r.date.slice(8, 10))}
                  </span>
                ))}
              </div>
            </div>

            <p className="text-sm text-gray-500 dark:text-gray-400">
              Weekly performance: <span className="font-medium text-gray-700 dark:text-gray-300">{detail.weeklyPct !== null ? `${detail.weeklyPct}%` : "—"}</span>
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
