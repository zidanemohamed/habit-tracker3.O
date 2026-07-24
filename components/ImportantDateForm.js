"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { todayStr } from "@/lib/dates";

export default function ImportantDateForm({ initial, onSave, onClose }) {
  const [title, setTitle] = useState(initial?.title || "");
  const [date, setDate] = useState(initial?.date || todayStr());
  const [description, setDescription] = useState(initial?.description || "");
  const [repeat, setRepeat] = useState(initial?.repeat || "never");
  const [error, setError] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim()) {
      setError("Give this event a title.");
      return;
    }
    if (!date) {
      setError("Pick a date.");
      return;
    }
    onSave({ title: title.trim(), date, description: description.trim(), repeat });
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
        aria-labelledby="event-form-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 id="event-form-title" className="text-lg font-semibold">
            {initial ? "Edit important date" : "Add important date"}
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
            <label htmlFor="event-title" className="label-text">
              Title
            </label>
            <input
              id="event-title"
              className="input-field"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. DSP Exam"
              autoFocus
            />
          </div>

          <div>
            <label htmlFor="event-date" className="label-text">
              Date
            </label>
            <input
              id="event-date"
              type="date"
              className="input-field"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="event-description" className="label-text">
              Description <span className="normal-case text-gray-400">(optional)</span>
            </label>
            <textarea
              id="event-description"
              rows={2}
              className="input-field resize-none"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add a note about this event"
            />
          </div>

          <fieldset>
            <legend className="label-text">Repeat</legend>
            <div className="grid grid-cols-2 gap-2">
              {[
                { v: "never", label: "Never" },
                { v: "yearly", label: "Every year" },
              ].map((opt) => (
                <button
                  key={opt.v}
                  type="button"
                  onClick={() => setRepeat(opt.v)}
                  className={`rounded-xl border px-3 py-2 text-sm font-medium transition ${
                    repeat === opt.v
                      ? "border-accent-500 bg-accent-600/10 text-accent-600 dark:text-accent-400"
                      : "border-gray-300 text-gray-600 hover:bg-gray-50 dark:border-surface-600 dark:text-gray-300 dark:hover:bg-surface-800"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </fieldset>

          {error && <p className="text-sm text-crimson-500">{error}</p>}

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              {initial ? "Save changes" : "Save Event"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
