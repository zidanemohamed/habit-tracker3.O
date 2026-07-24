"use client";

import { useMemo, useState } from "react";
import { CalendarHeart, Pencil, Plus, Repeat, Trash2 } from "lucide-react";
import ImportantDateForm from "@/components/ImportantDateForm";
import ConfirmDialog from "@/components/ConfirmDialog";
import EmptyState from "@/components/EmptyState";
import { getUpcomingEvents } from "@/lib/events";
import { formatDisplayDate, todayStr } from "@/lib/dates";

export default function ImportantDates({ events, onAdd, onUpdate, onDelete, compact = false }) {
  const [formOpen, setFormOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const upcoming = useMemo(() => getUpcomingEvents(events, todayStr()), [events]);

  function openAdd() {
    setEditingEvent(null);
    setFormOpen(true);
  }
  function openEdit(event) {
    setEditingEvent(event);
    setFormOpen(true);
  }
  function handleSave(data) {
    if (editingEvent) onUpdate(editingEvent.id, data);
    else onAdd(data);
    setFormOpen(false);
    setEditingEvent(null);
  }

  return (
    <section aria-labelledby="important-dates-heading" className="card card-hover p-4 sm:p-5">
      <div className="mb-4 flex items-center justify-between">
        <h2 id="important-dates-heading" className="flex items-center gap-2 text-base font-semibold">
          <CalendarHeart size={18} className="text-accent-500" />
          Upcoming Important Dates
        </h2>
        <button type="button" onClick={openAdd} className="btn-primary !px-3 !py-2 text-xs">
          <Plus size={15} /> Add Important Date
        </button>
      </div>

      {upcoming.length === 0 ? (
        <EmptyState
          icon={CalendarHeart}
          title="No important dates yet."
          message="Add birthdays, deadlines, exams, or anything worth counting down to."
        />
      ) : (
        <ul className={`grid grid-cols-1 gap-2.5 ${compact ? "" : "sm:grid-cols-2"}`}>
          {upcoming.map((event) => (
            <li
              key={event.id}
              className="flex items-start justify-between gap-3 rounded-xl border border-gray-200 p-3 dark:border-surface-700"
            >
              <div className="min-w-0">
                <p className="truncate font-medium">{event.title}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{formatDisplayDate(event.occursOn)}</p>
                {event.description && (
                  <p className="mt-1 truncate text-xs text-gray-500 dark:text-gray-400">{event.description}</p>
                )}
                {event.repeat === "yearly" && (
                  <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-gray-400 dark:text-gray-500">
                    <Repeat size={11} /> Every year
                  </span>
                )}
              </div>
              <div className="flex shrink-0 flex-col items-end gap-2">
                <span
                  className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${
                    event.daysLeft <= 1
                      ? "bg-accent-600/10 text-accent-600 dark:text-accent-400"
                      : "bg-gray-100 text-gray-600 dark:bg-surface-800 dark:text-gray-300"
                  }`}
                >
                  {event.daysLeft === 0 ? "Today" : event.daysLeft === 1 ? "Tomorrow" : `${event.daysLeft} days left`}
                </span>
                <div className="flex gap-1">
                  <button
                    type="button"
                    aria-label={`Edit ${event.title}`}
                    onClick={() => openEdit(event)}
                    className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 dark:hover:bg-surface-800"
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${event.title}`}
                    onClick={() => setDeleteTarget(event)}
                    className="rounded-lg p-1.5 text-gray-400 hover:bg-crimson-600/10 hover:text-crimson-500"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {formOpen && (
        <ImportantDateForm
          initial={editingEvent}
          onSave={handleSave}
          onClose={() => {
            setFormOpen(false);
            setEditingEvent(null);
          }}
        />
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete this important date?"
        message={`This will permanently remove "${deleteTarget?.title}". This can't be undone.`}
        confirmLabel="Delete"
        onConfirm={() => {
          onDelete(deleteTarget.id);
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </section>
  );
}
