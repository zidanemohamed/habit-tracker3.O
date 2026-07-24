"use client";

import * as Icons from "lucide-react";
import { Check, Flame, MoreVertical, Pencil, Trash2 } from "lucide-react";
import { useState, useRef, useEffect } from "react";

const FREQ_LABEL = {
  daily: "Every day",
  weekdays: "Weekdays",
  custom: "Custom days",
  weekly: "times/week",
};

function freqLabel(habit) {
  if (habit.frequency.type === "weekly") return `${habit.frequency.target}x / week`;
  return FREQ_LABEL[habit.frequency.type] || "Every day";
}

export default function HabitCard({ habit, completed, streak, onToggle, onEdit, onDelete }) {
  const IconComp = Icons[habit.icon] || Icons.Target;
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    function onClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  return (
    <div className="card card-hover flex items-center gap-3 p-3.5 transition-transform">
      <button
        type="button"
        role="checkbox"
        aria-checked={completed}
        aria-label={`Mark ${habit.name} as ${completed ? "not done" : "done"}`}
        onClick={onToggle}
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 transition ${
          completed
            ? "border-transparent text-white"
            : "border-gray-300 text-gray-300 hover:border-gray-400 dark:border-surface-600"
        }`}
        style={completed ? { backgroundColor: habit.color, borderColor: habit.color } : undefined}
      >
        {completed ? <Check size={20} /> : <IconComp size={18} />}
      </button>

      <div className="min-w-0 flex-1">
        <p className={`truncate font-medium ${completed ? "text-gray-400 line-through dark:text-gray-500" : ""}`}>
          {habit.name}
        </p>
        <p className="text-xs text-gray-500 dark:text-gray-400">{freqLabel(habit)}</p>
      </div>

      <div className="flex items-center gap-1 text-sm font-medium text-amber-500">
        <Flame size={16} className={streak.current > 0 ? "fill-amber-500" : ""} />
        {streak.current}
      </div>

      <div className="relative" ref={menuRef}>
        <button
          type="button"
          aria-label={`Options for ${habit.name}`}
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((v) => !v)}
          className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 dark:hover:bg-surface-800"
        >
          <MoreVertical size={18} />
        </button>
        {menuOpen && (
          <div
            role="menu"
            className="card absolute right-0 z-20 mt-1 w-36 overflow-hidden p-1"
          >
            <button
              role="menuitem"
              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-surface-800"
              onClick={() => {
                setMenuOpen(false);
                onEdit();
              }}
            >
              <Pencil size={14} /> Edit
            </button>
            <button
              role="menuitem"
              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-crimson-500 hover:bg-crimson-600/10"
              onClick={() => {
                setMenuOpen(false);
                onDelete();
              }}
            >
              <Trash2 size={14} /> Delete
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
