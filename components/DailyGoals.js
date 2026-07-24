"use client";

import { useState } from "react";
import { Check, ListTodo, Pencil, Plus, Trash2, X } from "lucide-react";
import EmptyState from "@/components/EmptyState";
import ConfirmDialog from "@/components/ConfirmDialog";

export default function DailyGoals({ goals, onAdd, onUpdate, onDelete }) {
  const [text, setText] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);

  function handleAdd(e) {
    e.preventDefault();
    if (!text.trim()) return;
    onAdd(text.trim());
    setText("");
  }

  function startEdit(goal) {
    setEditingId(goal.id);
    setEditText(goal.text);
  }

  function saveEdit(goalId) {
    if (editText.trim()) onUpdate(goalId, { text: editText.trim() });
    setEditingId(null);
  }

  return (
    <section aria-labelledby="goals-heading" className="card card-hover p-4 sm:p-5">
      <h2 id="goals-heading" className="mb-4 flex items-center gap-2 text-base font-semibold">
        <ListTodo size={18} className="text-accent-500" />
        Today&apos;s Goals
      </h2>

      <form onSubmit={handleAdd} className="mb-4 flex gap-2">
        <label htmlFor="new-goal" className="sr-only">
          Add a daily goal
        </label>
        <input
          id="new-goal"
          className="input-field"
          placeholder="Add a goal for today"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button type="submit" className="btn-primary !px-3" aria-label="Add goal">
          <Plus size={18} />
        </button>
      </form>

      {goals.length === 0 ? (
        <EmptyState icon={ListTodo} title="No goals for today." />
      ) : (
        <ul className="flex flex-col gap-2">
          {goals.map((goal) => (
            <li key={goal.id} className="flex items-center gap-3 rounded-xl border border-gray-200 p-2.5 dark:border-surface-700">
              <button
                type="button"
                role="checkbox"
                aria-checked={goal.completed}
                aria-label={`Mark "${goal.text}" as ${goal.completed ? "not done" : "done"}`}
                onClick={() => onUpdate(goal.id, { completed: !goal.completed })}
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 transition ${
                  goal.completed
                    ? "border-accent-600 bg-accent-600 text-white"
                    : "border-gray-300 dark:border-surface-600"
                }`}
              >
                {goal.completed && <Check size={14} />}
              </button>

              {editingId === goal.id ? (
                <input
                  autoFocus
                  className="input-field flex-1 !py-1.5"
                  value={editText}
                  onChange={(e) => setEditText(e.target.value)}
                  onBlur={() => saveEdit(goal.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") saveEdit(goal.id);
                    if (e.key === "Escape") setEditingId(null);
                  }}
                />
              ) : (
                <span className={`flex-1 text-sm ${goal.completed ? "text-gray-400 line-through dark:text-gray-500" : ""}`}>
                  {goal.text}
                </span>
              )}

              <button
                type="button"
                aria-label={`Edit "${goal.text}"`}
                onClick={() => startEdit(goal)}
                className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 dark:hover:bg-surface-800"
              >
                <Pencil size={14} />
              </button>
              <button
                type="button"
                aria-label={`Delete "${goal.text}"`}
                onClick={() => setDeleteTarget(goal)}
                className="rounded-lg p-1.5 text-gray-400 hover:bg-crimson-600/10 hover:text-crimson-500"
              >
                <Trash2 size={14} />
              </button>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete goal?"
        message={`Remove "${deleteTarget?.text}" from today's goals?`}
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
