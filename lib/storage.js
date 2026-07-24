const KEYS = {
  HABITS: "ht_habits",
  COMPLETIONS: "ht_completions",
  GOALS: "ht_goals",
  NOTES: "ht_notes",
  SETTINGS: "ht_settings",
  IMPORTANT_DATES: "ht_important_dates",
};

const isClient = () => typeof window !== "undefined";

function read(key, fallback) {
  if (!isClient()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function write(key, value) {
  if (!isClient()) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage full or unavailable — fail silently
  }
}

// ---------- Habits ----------
export function getHabits() {
  return read(KEYS.HABITS, []);
}
export function saveHabits(habits) {
  write(KEYS.HABITS, habits);
}
export function addHabit(habit) {
  const habits = getHabits();
  habits.push(habit);
  saveHabits(habits);
  return habits;
}
export function updateHabit(id, patch) {
  const habits = getHabits().map((h) => (h.id === id ? { ...h, ...patch } : h));
  saveHabits(habits);
  return habits;
}
export function deleteHabit(id) {
  const habits = getHabits().filter((h) => h.id !== id);
  saveHabits(habits);
  const completions = getCompletions();
  delete completions[id];
  saveCompletions(completions);
  return habits;
}

// ---------- Completions: { [habitId]: { [dateStr]: true } } ----------
export function getCompletions() {
  return read(KEYS.COMPLETIONS, {});
}
export function saveCompletions(data) {
  write(KEYS.COMPLETIONS, data);
}
export function isCompleted(habitId, dateStr) {
  const c = getCompletions();
  return !!(c[habitId] && c[habitId][dateStr]);
}
export function toggleCompletion(habitId, dateStr) {
  const completions = getCompletions();
  if (!completions[habitId]) completions[habitId] = {};
  if (completions[habitId][dateStr]) {
    delete completions[habitId][dateStr];
  } else {
    completions[habitId][dateStr] = true;
  }
  saveCompletions(completions);
  return completions;
}

// ---------- Daily goals: { [dateStr]: [{id, text, completed}] } ----------
export function getAllGoals() {
  return read(KEYS.GOALS, {});
}
export function getGoalsForDate(dateStr) {
  const all = getAllGoals();
  return all[dateStr] || [];
}
export function saveGoalsForDate(dateStr, goals) {
  const all = getAllGoals();
  all[dateStr] = goals;
  write(KEYS.GOALS, all);
}
export function addGoal(dateStr, text) {
  const goals = getGoalsForDate(dateStr);
  goals.push({ id: `g_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`, text, completed: false });
  saveGoalsForDate(dateStr, goals);
  return goals;
}
export function updateGoal(dateStr, goalId, patch) {
  const goals = getGoalsForDate(dateStr).map((g) => (g.id === goalId ? { ...g, ...patch } : g));
  saveGoalsForDate(dateStr, goals);
  return goals;
}
export function deleteGoal(dateStr, goalId) {
  const goals = getGoalsForDate(dateStr).filter((g) => g.id !== goalId);
  saveGoalsForDate(dateStr, goals);
  return goals;
}

// ---------- Notes: { [dateStr]: string } ----------
export function getAllNotes() {
  return read(KEYS.NOTES, {});
}
export function getNoteForDate(dateStr) {
  const all = getAllNotes();
  return all[dateStr] || "";
}
export function saveNoteForDate(dateStr, text) {
  const all = getAllNotes();
  if (text && text.trim()) {
    all[dateStr] = text;
  } else {
    delete all[dateStr];
  }
  write(KEYS.NOTES, all);
}

// ---------- Important dates: [{id, title, date, description, repeat}] ----------
export function getImportantDates() {
  return read(KEYS.IMPORTANT_DATES, []);
}
export function saveImportantDates(events) {
  write(KEYS.IMPORTANT_DATES, events);
}
export function addImportantDate(event) {
  const events = getImportantDates();
  events.push(event);
  saveImportantDates(events);
  return events;
}
export function updateImportantDate(id, patch) {
  const events = getImportantDates().map((e) => (e.id === id ? { ...e, ...patch } : e));
  saveImportantDates(events);
  return events;
}
export function deleteImportantDate(id) {
  const events = getImportantDates().filter((e) => e.id !== id);
  saveImportantDates(events);
  return events;
}

// ---------- Settings ----------
const DEFAULT_SETTINGS = { theme: "dark", weekStart: "monday" };
export function getSettings() {
  return { ...DEFAULT_SETTINGS, ...read(KEYS.SETTINGS, {}) };
}
export function saveSettings(patch) {
  const merged = { ...getSettings(), ...patch };
  write(KEYS.SETTINGS, merged);
  return merged;
}

// ---------- Export / Import / Reset ----------
export function exportAllData() {
  return {
    habits: getHabits(),
    habitCompletions: getCompletions(),
    dailyGoals: getAllGoals(),
    dailyNotes: getAllNotes(),
    importantDates: getImportantDates(),
    settings: getSettings(),
    exportedAt: new Date().toISOString(),
    version: 1,
  };
}

export function importAllData(data) {
  if (!data || typeof data !== "object") {
    throw new Error("Invalid backup file.");
  }
  if (!Array.isArray(data.habits)) {
    throw new Error("Backup is missing a valid habits list.");
  }
  write(KEYS.HABITS, data.habits || []);
  write(KEYS.COMPLETIONS, data.habitCompletions || {});
  write(KEYS.GOALS, data.dailyGoals || {});
  write(KEYS.NOTES, data.dailyNotes || {});
  write(KEYS.IMPORTANT_DATES, Array.isArray(data.importantDates) ? data.importantDates : []);
  if (data.settings) write(KEYS.SETTINGS, { ...DEFAULT_SETTINGS, ...data.settings });
}

export function resetAllData() {
  if (!isClient()) return;
  Object.values(KEYS).forEach((k) => window.localStorage.removeItem(k));
}
