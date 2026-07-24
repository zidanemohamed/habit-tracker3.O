import { addDays, isBefore, startOfWeek, todayStr, isSameOrBefore } from "./dates";
import { isScheduled, calculateStreak, totalCompletions } from "./streaks";

// Expected vs completed count for a single date across all habits.
export function dayStats(habits, completions, dateStr) {
  const scheduled = habits.filter((h) => isScheduled(h, dateStr));
  const completed = scheduled.filter((h) => completions[h.id] && completions[h.id][dateStr]);
  return {
    expected: scheduled.length,
    completed: completed.length,
    pct: scheduled.length ? Math.round((completed.length / scheduled.length) * 100) : null,
  };
}

// Aggregate expected/completed across a date range (inclusive).
export function rangeStats(habits, completions, startStr, endStr) {
  let expected = 0;
  let completed = 0;
  let cursor = startStr;
  while (isSameOrBefore(cursor, endStr)) {
    const s = dayStats(habits, completions, cursor);
    expected += s.expected;
    completed += s.completed;
    cursor = addDays(cursor, 1);
  }
  return {
    expected,
    completed,
    pct: expected ? Math.round((completed / expected) * 100) : null,
  };
}

export function earliestHabitDate(habits) {
  if (!habits.length) return todayStr();
  return habits.reduce((min, h) => (isBefore(h.createdAt, min) ? h.createdAt : min), habits[0].createdAt);
}

export function overallAnalytics(habits, completions) {
  const today = todayStr();
  if (!habits.length) return null;

  const start = earliestHabitDate(habits);
  const overall = rangeStats(habits, completions, start, today);

  const weekStart = startOfWeek(today, "monday");
  const weekly = rangeStats(habits, completions, weekStart, today);

  const monthStart = today.slice(0, 8) + "01";
  const monthly = rangeStats(habits, completions, monthStart, today);

  const perHabit = habits.map((h) => {
    const streak = calculateStreak(h, completions, today);
    const hStats = rangeStats([h], completions, h.createdAt, today);
    return { habit: h, streak, total: totalCompletions(h, completions), pct: hStats.pct };
  });

  const withData = perHabit.filter((p) => p.pct !== null);
  const mostConsistent = withData.length
    ? withData.reduce((a, b) => (b.pct > a.pct ? b : a))
    : null;
  const leastConsistent = withData.length
    ? withData.reduce((a, b) => (b.pct < a.pct ? b : a))
    : null;

  const totalCompletionsAll = habits.reduce((sum, h) => sum + totalCompletions(h, completions), 0);

  return {
    overallPct: overall.pct,
    totalCompletions: totalCompletionsAll,
    weeklyPct: weekly.pct,
    monthlyPct: monthly.pct,
    perHabit,
    mostConsistent,
    leastConsistent,
  };
}

export function habitAnalytics(habit, habits, completions) {
  const today = todayStr();
  const streak = calculateStreak(habit, completions, today);
  const total = totalCompletions(habit, completions);
  const overall = rangeStats([habit], completions, habit.createdAt, today);
  const weekStart = startOfWeek(today, "monday");
  const weekly = rangeStats([habit], completions, weekStart, today);

  const recent = [];
  let cursor = today;
  for (let i = 0; i < 14; i++) {
    if (isBefore(cursor, habit.createdAt)) break;
    const set = completions[habit.id] || {};
    recent.unshift({
      date: cursor,
      scheduled: isScheduled(habit, cursor),
      completed: !!set[cursor],
    });
    cursor = addDays(cursor, -1);
  }

  return { streak, total, overallPct: overall.pct, weeklyPct: weekly.pct, recent };
}

// Weekly report comparing the current week (through today) with the previous week.
export function weeklyReport(habits, completions, dailyGoalsAll, today = todayStr()) {
  const weekStart = startOfWeek(today, "monday");
  const prevWeekStart = addDays(weekStart, -7);
  const prevWeekEnd = addDays(weekStart, -1);

  if (!habits.length) return null;

  const earliest = earliestHabitDate(habits);
  const hasCurrentWeekData = !isBefore(today, weekStart);
  const hasPrevWeekData = !isBefore(prevWeekEnd, earliest) && !isBefore(earliest, addDays(prevWeekStart, 7));

  const current = rangeStats(habits, completions, weekStart, today);
  const previous = isBefore(earliest, prevWeekStart) || earliest <= prevWeekEnd
    ? rangeStats(habits, completions, prevWeekStart, prevWeekEnd)
    : { expected: 0, completed: 0, pct: null };

  // Daily goals completed/total for the current week so far.
  let goalsCompleted = 0;
  let goalsTotal = 0;
  let cursor = weekStart;
  while (isSameOrBefore(cursor, today)) {
    const goals = dailyGoalsAll[cursor] || [];
    goalsTotal += goals.length;
    goalsCompleted += goals.filter((g) => g.completed).length;
    cursor = addDays(cursor, 1);
  }

  // Perfect days: every scheduled habit completed that day.
  let perfectDays = 0;
  cursor = weekStart;
  while (isSameOrBefore(cursor, today)) {
    const s = dayStats(habits, completions, cursor);
    if (s.expected > 0 && s.completed === s.expected) perfectDays += 1;
    cursor = addDays(cursor, 1);
  }

  const perHabit = habits.map((h) => {
    const stats = rangeStats([h], completions, weekStart, today);
    const streak = calculateStreak(h, completions, today);
    return { habit: h, pct: stats.pct, streak };
  });
  const withData = perHabit.filter((p) => p.pct !== null);
  const best = withData.length ? withData.reduce((a, b) => (b.pct > a.pct ? b : a)) : null;
  const worst = withData.length ? withData.reduce((a, b) => (b.pct < a.pct ? b : a)) : null;

  const bestStreak = perHabit.reduce(
    (acc, p) => (p.streak.current > acc.current ? p.streak : acc),
    { current: 0, longest: 0 }
  );
  const longestStreak = perHabit.reduce((max, p) => Math.max(max, p.streak.longest), 0);

  return {
    rangeStart: weekStart,
    rangeEnd: today,
    overallPct: current.pct,
    completed: current.completed,
    expected: current.expected,
    goalsCompleted,
    goalsTotal,
    perfectDays,
    best,
    worst,
    currentStreak: bestStreak.current,
    longestStreak,
    prevWeekPct: hasPrevWeekData ? previous.pct : null,
    currentWeekPct: current.pct,
    diff: hasPrevWeekData && previous.pct !== null && current.pct !== null ? current.pct - previous.pct : null,
    hasEnoughData: hasCurrentWeekData && current.expected > 0,
  };
}
