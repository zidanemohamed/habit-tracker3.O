import { addDays, getDayOfWeek, getWeekDates, startOfWeek, isBefore, todayStr } from "./dates";

// Is this habit expected on this date at all (based on frequency + creation date)?
export function isScheduled(habit, dateStr) {
  if (isBefore(dateStr, habit.createdAt)) return false;
  const freq = habit.frequency || { type: "daily" };
  switch (freq.type) {
    case "weekdays": {
      const dow = getDayOfWeek(dateStr);
      return dow >= 1 && dow <= 5;
    }
    case "custom": {
      const dow = getDayOfWeek(dateStr);
      return (freq.days || []).includes(dow);
    }
    case "weekly":
      // Available every day; success is judged weekly against a target.
      return true;
    case "daily":
    default:
      return true;
  }
}

export function getScheduledHabitsForDate(habits, dateStr) {
  return habits.filter((h) => isScheduled(h, dateStr));
}

function completedSet(completions, habitId) {
  return completions[habitId] || {};
}

// Weekly-target progress for a specific week (array of 7 date strings).
export function weeklyProgress(habit, completions, weekDates) {
  const set = completedSet(completions, habit.id);
  const target = (habit.frequency && habit.frequency.target) || 1;
  const completedDays = weekDates.filter((d) => set[d]);
  return {
    completed: completedDays.length,
    target,
    achieved: completedDays.length >= target,
    completedDays,
  };
}

// Current + longest streak, computed purely from completion history & frequency.
export function calculateStreak(habit, completions, today = todayStr()) {
  const set = completedSet(completions, habit.id);
  const freq = habit.frequency || { type: "daily" };

  if (freq.type === "weekly") {
    return calculateWeeklyStreak(habit, completions, today);
  }

  // Build ordered list of scheduled dates from creation through today.
  const scheduledDates = [];
  let cursor = habit.createdAt;
  while (!isBefore(today, cursor)) {
    if (isScheduled(habit, cursor)) scheduledDates.push(cursor);
    cursor = addDays(cursor, 1);
  }

  // Longest streak: longest run of consecutive scheduled dates all completed.
  let longest = 0;
  let run = 0;
  for (const d of scheduledDates) {
    if (set[d]) {
      run += 1;
      longest = Math.max(longest, run);
    } else {
      run = 0;
    }
  }

  // Current streak: walk backward from today. If today is scheduled but not
  // yet completed, that's fine (day isn't over) — start counting from the
  // most recent scheduled day, but a scheduled+incomplete day (other than
  // today) breaks the streak.
  let current = 0;
  for (let i = scheduledDates.length - 1; i >= 0; i--) {
    const d = scheduledDates[i];
    if (set[d]) {
      current += 1;
    } else if (d === today) {
      // today not done yet — skip without breaking
      continue;
    } else {
      break;
    }
  }

  return { current, longest };
}

function calculateWeeklyStreak(habit, completions, today) {
  const set = completedSet(completions, habit.id);
  const target = (habit.frequency && habit.frequency.target) || 1;

  // Build list of week-start dates from habit creation to current week.
  const weekStarts = [];
  let cursor = startOfWeek(habit.createdAt, "monday");
  const lastWeekStart = startOfWeek(today, "monday");
  while (!isBefore(lastWeekStart, cursor)) {
    weekStarts.push(cursor);
    cursor = addDays(cursor, 7);
  }

  const weekAchieved = weekStarts.map((ws) => {
    const dates = Array.from({ length: 7 }, (_, i) => addDays(ws, i));
    const completed = dates.filter((d) => set[d]).length;
    return { ws, completed, achieved: completed >= target, isCurrent: ws === lastWeekStart };
  });

  let longest = 0;
  let run = 0;
  for (const w of weekAchieved) {
    if (w.isCurrent) break; // don't count an in-progress week toward "longest" history
    if (w.achieved) {
      run += 1;
      longest = Math.max(longest, run);
    } else {
      run = 0;
    }
  }

  let current = 0;
  for (let i = weekAchieved.length - 1; i >= 0; i--) {
    const w = weekAchieved[i];
    if (w.isCurrent) {
      if (w.achieved) current += 1;
      continue;
    }
    if (w.achieved) {
      current += 1;
    } else {
      break;
    }
  }
  longest = Math.max(longest, current);

  return { current, longest };
}

export function totalCompletions(habit, completions) {
  const set = completedSet(completions, habit.id);
  return Object.keys(set).length;
}
