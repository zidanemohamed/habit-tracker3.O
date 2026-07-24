"use client";

import { useEffect, useState } from "react";
import { NotebookPen, Check } from "lucide-react";

export default function DailyNote({ note, onSave }) {
  const [value, setValue] = useState(note);
  const [saved, setSaved] = useState(true);

  useEffect(() => {
    setValue(note);
    setSaved(true);
  }, [note]);

  useEffect(() => {
    if (value === note) return;
    setSaved(false);
    const t = setTimeout(() => {
      onSave(value);
      setSaved(true);
    }, 500);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return (
    <section aria-labelledby="note-heading" className="card card-hover p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between">
        <h2 id="note-heading" className="flex items-center gap-2 text-base font-semibold">
          <NotebookPen size={18} className="text-accent-500" />
          Daily Note
        </h2>
        <span className="flex items-center gap-1 text-xs text-gray-400">
          {saved && value ? (
            <>
              <Check size={12} /> Saved
            </>
          ) : !saved ? (
            "Saving…"
          ) : null}
        </span>
      </div>
      <label htmlFor="daily-note" className="sr-only">
        Note for this day
      </label>
      <textarea
        id="daily-note"
        rows={3}
        className="input-field resize-none"
        placeholder="How did today go?"
        value={value}
        onChange={(e) => setValue(e.target.value)}
      />
    </section>
  );
}
