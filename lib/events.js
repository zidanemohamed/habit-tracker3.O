import { daysBetween, isLeapYear, parseDateStr, safeDateInYear, todayStr } from "./dates";

// Behavior note on Feb 29 yearly events: in a non-leap year there is no
// Feb 29, so the occurrence is shown on Feb 28 instead (see safeDateInYear
// in lib/dates.js). This keeps the event visible every year without ever
// duplicating or losing the original stored date.

// Returns the next occurrence date string ("YYYY-MM-DD") for an event,
// relative to `today`. For "never" events this is just the stored date
// (even if it's in the past — callers decide whether to display it).
export function nextOccurrence(event, today = todayStr()) {
  if (event.repeat !== "yearly") return event.date;

  const original = parseDateStr(event.date);
  const month = original.getMonth();
  const day = original.getDate();
  const todayYear = parseDateStr(today).getFullYear();

  const thisYear = safeDateInYear(todayYear, month, day);
  if (thisYear >= today) return thisYear;
  return safeDateInYear(todayYear + 1, month, day);
}

export function daysUntil(dateStr, today = todayStr()) {
  return daysBetween(today, dateStr);
}

export function countdownLabel(daysLeft) {
  if (daysLeft === 0) return "Today";
  if (daysLeft === 1) return "Tomorrow";
  if (daysLeft > 1) return `${daysLeft} days left`;
  return "Past";
}

// All events, each annotated with their next occurrence + countdown,
// sorted with the nearest upcoming event first. One-time ("never") events
// whose date has already passed are excluded (but never deleted from
// storage — history is preserved).
export function getUpcomingEvents(events, today = todayStr()) {
  return events
    .map((event) => {
      const occursOn = nextOccurrence(event, today);
      return { ...event, occursOn, daysLeft: daysUntil(occursOn, today) };
    })
    .filter((event) => event.daysLeft >= 0)
    .sort((a, b) => a.daysLeft - b.daysLeft);
}

// Events that land on a specific calendar date, accounting for yearly
// recurrence (matched by month/day, with the Feb 29 fallback above).
export function getEventsForDate(events, dateStr) {
  const target = parseDateStr(dateStr);
  return events.filter((event) => {
    if (event.repeat === "yearly") {
      const occursOn = safeDateInYear(target.getFullYear(), parseDateStr(event.date).getMonth(), parseDateStr(event.date).getDate());
      return occursOn === dateStr;
    }
    return event.date === dateStr;
  });
}

export function isLeapDay(dateStr) {
  const d = parseDateStr(dateStr);
  return d.getMonth() === 1 && d.getDate() === 29 && isLeapYear(d.getFullYear());
}
