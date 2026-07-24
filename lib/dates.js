// All dates are represented as local "YYYY-MM-DD" strings. Never use
// toISOString() (UTC) for these — always build from local y/m/d parts.

function pad(n) {
  return String(n).padStart(2, "0");
}

export function toDateStr(d) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function todayStr() {
  return toDateStr(new Date());
}

// Parse "YYYY-MM-DD" into a local Date at midnight (avoids UTC shift bugs).
export function parseDateStr(str) {
  const [y, m, d] = str.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(dateStr, amount) {
  const d = parseDateStr(dateStr);
  d.setDate(d.getDate() + amount);
  return toDateStr(d);
}

// 0 = Sunday ... 6 = Saturday
export function getDayOfWeek(dateStr) {
  return parseDateStr(dateStr).getDay();
}

export function isBefore(a, b) {
  return a < b;
}
export function isAfter(a, b) {
  return a > b;
}
export function isSameOrBefore(a, b) {
  return a <= b;
}

export function daysBetween(a, b) {
  const d1 = parseDateStr(a);
  const d2 = parseDateStr(b);
  return Math.round((d2 - d1) / 86400000);
}

export function isLeapYear(year) {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

// Clamp a month/day to a real calendar date in `year` (handles Feb 29 in
// non-leap years by falling back to Feb 28 — see lib/events.js for the
// documented behavior this supports).
export function safeDateInYear(year, month, day) {
  const clampedDay = month === 1 && day === 29 && !isLeapYear(year) ? 28 : day;
  return toDateStr(new Date(year, month, clampedDay));
}

// weekStart: 'monday' | 'sunday'
export function startOfWeek(dateStr, weekStart = "monday") {
  const dow = getDayOfWeek(dateStr);
  const offset = weekStart === "monday" ? (dow === 0 ? 6 : dow - 1) : dow;
  return addDays(dateStr, -offset);
}

export function endOfWeek(dateStr, weekStart = "monday") {
  return addDays(startOfWeek(dateStr, weekStart), 6);
}

export function getWeekDates(dateStr, weekStart = "monday") {
  const start = startOfWeek(dateStr, weekStart);
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
}

export function startOfMonth(dateStr) {
  const d = parseDateStr(dateStr);
  return toDateStr(new Date(d.getFullYear(), d.getMonth(), 1));
}

export function daysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate();
}

// Returns weeks (arrays of 7 date strings, some may be null for padding)
export function getMonthMatrix(year, month, weekStart = "monday") {
  const first = toDateStr(new Date(year, month, 1));
  const total = daysInMonth(year, month);
  const firstDow = getDayOfWeek(first);
  const leadingBlank = weekStart === "monday" ? (firstDow === 0 ? 6 : firstDow - 1) : firstDow;

  const cells = [];
  for (let i = 0; i < leadingBlank; i++) cells.push(null);
  for (let day = 1; day <= total; day++) {
    cells.push(toDateStr(new Date(year, month, day)));
  }
  while (cells.length % 7 !== 0) cells.push(null);

  const weeks = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export const DAY_NAMES_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function formatDisplayDate(dateStr) {
  const d = parseDateStr(dateStr);
  return `${DAY_NAMES[d.getDay()]}, ${MONTH_NAMES[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
}

export function formatShortDate(dateStr) {
  const d = parseDateStr(dateStr);
  return `${MONTH_NAMES[d.getMonth()].slice(0, 3)} ${d.getDate()}`;
}

export function monthLabel(year, month) {
  return `${MONTH_NAMES[month]} ${year}`;
}

export function orderedDayNames(weekStart = "monday") {
  const names = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  if (weekStart === "monday") return [...names.slice(1), names[0]];
  return names;
}
