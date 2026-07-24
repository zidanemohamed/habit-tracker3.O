"use client";

import { useState } from "react";
import { Plus, ListChecks } from "lucide-react";
import HabitCard from "@/components/HabitCard";
import HabitForm from "@/components/HabitForm";
import ConfirmDialog from "@/components/ConfirmDialog";
import EmptyState from "@/components/EmptyState";
import { calculateStreak } from "@/lib/streaks";

export default function HabitList({
  scheduledHabits,
  allHabitsCount,
  completions,
  dateStr,
  onToggle,
  onAddHabit,
  onUpdateHabit,
  onDeleteHabit,
}) {
  const [formOpen, setFormOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  function openAdd() {
    setEditingHabit(null);
    setFormOpen(true);
  }
  function openEdit(habit) {
    setEditingHabit(habit);
    setFormOpen(true);
  }
  function handleSave(data) {
    if (editingHabit) onUpdateHabit(editingHabit.id, data);
    else onAddHabit(data);
    setFormOpen(false);
    setEditingHabit(null);
  }

  return (
    <section aria-labelledby="habits-heading" className="card card-hover p-4 sm:p-5">
      <div className="mb-4 flex items-center justify-between">
        <h2 id="habits-heading" className="flex items-center gap-2 text-base font-semibold">
          <ListChecks size={18} className="text-accent-500" />
          Today&apos;s Habits
        </h2>
        <button type="button" onClick={openAdd} className="btn-primary !px-3 !py-2 text-xs">
          <Plus size={15} /> Add habit
        </button>
      </div>

      {scheduledHabits.length === 0 ? (
        allHabitsCount === 0 ? (
          <EmptyState
            icon={ListChecks}
            title="No habits yet."
            message="Create your first habit to start tracking."
            action={
              <button type="button" onClick={openAdd} className="btn-primary mt-1">
                <Plus size={16} /> Create a habit
              </button>
            }
          />
        ) : (
          <EmptyState icon={ListChecks} title="Nothing scheduled today." message="Enjoy the day off — check back tomorrow." />
        )
      ) : (
        <div className="flex flex-col gap-2.5">
          {scheduledHabits.map((habit) => {
            const completed = !!(completions[habit.id] && completions[habit.id][dateStr]);
            const streak = calculateStreak(habit, completions, dateStr);
            return (
              <HabitCard
                key={habit.id}
                habit={habit}
                completed={completed}
                streak={streak}
                onToggle={() => onToggle(habit.id)}
                onEdit={() => openEdit(habit)}
                onDelete={() => setDeleteTarget(habit)}
              />
            );
          })}
        </div>
      )}

      {formOpen && (
        <HabitForm
          initial={editingHabit}
          onSave={handleSave}
          onClose={() => {
            setFormOpen(false);
            setEditingHabit(null);
          }}
        />
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete habit?"
        message={`This will permanently remove "${deleteTarget?.name}" and all of its completion history. This can't be undone.`}
        confirmLabel="Delete"
        onConfirm={() => {
          onDeleteHabit(deleteTarget.id);
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </section>
  );
}
