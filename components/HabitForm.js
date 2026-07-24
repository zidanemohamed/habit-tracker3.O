"use client";

import { useState } from "react";
import * as Icons from "lucide-react";
import { X } from "lucide-react";
import { HABIT_ICONS, HABIT_COLORS } from "@/lib/constants";

const DAY_LABELS = ["S", "M", "T", "W", "T", "F", "S"];

export default function HabitForm({ initial, onSave, onClose }) {
  const [name, setName] = useState(initial?.name || "");
  const [freqType, setFreqType] = useState(initial?.frequency?.type || "daily");
  const [customDays, setCustomDays] = useState(initial?.frequency?.days || [1, 3, 5]);
  const [weeklyTarget, setWeeklyTarget] = useState(initial?.frequency?.target || 3);
  const [icon, setIcon] = useState(initial?.icon || HABIT_ICONS[0]);
  const [color, setColor] = useState(initial?.color || HABIT_COLORS[0]);
  const [error, setError] = useState("");

  function toggleDay(d) {
    setCustomDays((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d].sort()));
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim()) {
      setError("Give your habit a name.");
      return;
    }
    if (freqType === "custom" && customDays.length === 0) {
      setError("Pick at least one day.");
      return;
    }

    const frequency =
      freqType === "custom"
        ? { type: "custom", days: customDays }
        : freqType === "weekly"
        ? { type: "weekly", target: Math.max(1, Math.min(7, Number(weeklyTarget) || 1)) }
        : { type: freqType };

    onSave({ name: name.trim(), icon, color, frequency });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 animate-fadeIn sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="card max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-2xl p-6 animate-pop sm:rounded-2xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="habit-form-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 id="habit-form-title" className="text-lg font-semibold">
            {initial ? "Edit habit" : "New habit"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 dark:hover:bg-surface-800"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div>
            <label htmlFor="habit-name" className="label-text">
              Name
            </label>
            <input
              id="habit-name"
              className="input-field"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Read 20 minutes"
              autoFocus
            />
          </div>

          <fieldset>
            <legend className="label-text">Frequency</legend>
            <div className="grid grid-cols-2 gap-2">
              {[
                { v: "daily", label: "Every day" },
                { v: "weekdays", label: "Weekdays" },
                { v: "custom", label: "Custom days" },
                { v: "weekly", label: "X times/week" },
              ].map((opt) => (
                <button
                  key={opt.v}
                  type="button"
                  onClick={() => setFreqType(opt.v)}
                  className={`rounded-xl border px-3 py-2 text-sm font-medium transition ${
                    freqType === opt.v
                      ? "border-accent-500 bg-accent-600/10 text-accent-600 dark:text-accent-400"
                      : "border-gray-300 text-gray-600 hover:bg-gray-50 dark:border-surface-600 dark:text-gray-300 dark:hover:bg-surface-800"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </fieldset>

          {freqType === "custom" && (
            <div>
              <span className="label-text">Days of the week</span>
              <div className="flex gap-1.5">
                {DAY_LABELS.map((label, i) => (
                  <button
                    type="button"
                    key={i}
                    aria-pressed={customDays.includes(i)}
                    aria-label={
                      ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][i]
                    }
                    onClick={() => toggleDay(i)}
                    className={`h-9 w-9 rounded-full text-xs font-semibold transition ${
                      customDays.includes(i)
                        ? "bg-accent-600 text-white"
                        : "bg-gray-100 text-gray-500 dark:bg-surface-800 dark:text-gray-400"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {freqType === "weekly" && (
            <div>
              <label htmlFor="weekly-target" className="label-text">
                Weekly target
              </label>
              <input
                id="weekly-target"
                type="number"
                min={1}
                max={7}
                className="input-field"
                value={weeklyTarget}
                onChange={(e) => setWeeklyTarget(e.target.value)}
              />
            </div>
          )}

          <div>
            <span className="label-text">Icon</span>
            <div className="grid grid-cols-9 gap-2">
              {HABIT_ICONS.map((iconName) => {
                const IconComp = Icons[iconName];
                return (
                  <button
                    type="button"
                    key={iconName}
                    aria-label={iconName}
                    aria-pressed={icon === iconName}
                    onClick={() => setIcon(iconName)}
                    className={`flex h-9 w-9 items-center justify-center rounded-lg transition ${
                      icon === iconName
                        ? "bg-accent-600 text-white"
                        : "bg-gray-100 text-gray-500 dark:bg-surface-800 dark:text-gray-400"
                    }`}
                  >
                    {IconComp && <IconComp size={16} />}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span className="label-text">Color</span>
            <div className="flex flex-wrap gap-2">
              {HABIT_COLORS.map((c) => (
                <button
                  type="button"
                  key={c}
                  aria-label={`Color ${c}`}
                  aria-pressed={color === c}
                  onClick={() => setColor(c)}
                  className="h-8 w-8 rounded-full ring-offset-2 ring-offset-white transition dark:ring-offset-surface-900"
                  style={{ backgroundColor: c, boxShadow: color === c ? `0 0 0 2px ${c}` : "none" }}
                />
              ))}
            </div>
          </div>

          {error && <p className="text-sm text-crimson-500">{error}</p>}

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              {initial ? "Save changes" : "Create habit"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
