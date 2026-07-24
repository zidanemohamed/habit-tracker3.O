"use client";

import { useEffect, useRef, useState } from "react";
import { Download, Upload, Trash2, Check, AlertCircle } from "lucide-react";
import { getSettings, saveSettings, exportAllData, importAllData, resetAllData } from "@/lib/storage";
import ThemeToggle from "@/components/ThemeToggle";
import ConfirmDialog from "@/components/ConfirmDialog";

export default function SettingsPage() {
  const [ready, setReady] = useState(false);
  const [settings, setSettings] = useState({ theme: "dark", weekStart: "monday" });
  const [resetOpen, setResetOpen] = useState(false);
  const [message, setMessage] = useState(null);
  const fileRef = useRef(null);

  useEffect(() => {
    setSettings(getSettings());
    setReady(true);
  }, []);

  function updateTheme(theme) {
    const merged = saveSettings({ theme });
    setSettings(merged);
    document.documentElement.classList.toggle("dark", theme === "dark");
  }
  function updateWeekStart(weekStart) {
    setSettings(saveSettings({ weekStart }));
  }

  function handleExport() {
    const data = exportAllData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `habitline-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMessage({ type: "success", text: "Backup downloaded." });
  }

  function handleImportClick() {
    fileRef.current?.click();
  }

  function handleImportFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        importAllData(parsed);
        setMessage({ type: "success", text: "Backup imported. Reloading…" });
        setTimeout(() => window.location.reload(), 800);
      } catch (err) {
        setMessage({ type: "error", text: err.message || "That file isn't a valid backup." });
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  function handleReset() {
    resetAllData();
    setResetOpen(false);
    window.location.reload();
  }

  if (!ready) return null;

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 animate-fadeIn">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
      </header>

      {message && (
        <div
          role="status"
          className={`flex items-center gap-2 rounded-xl px-4 py-3 text-sm ${
            message.type === "success"
              ? "bg-emerald-500/10 text-emerald-500"
              : "bg-crimson-600/10 text-crimson-500"
          }`}
        >
          {message.type === "success" ? <Check size={16} /> : <AlertCircle size={16} />}
          {message.text}
        </div>
      )}

      <section className="card card-hover flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-medium">Appearance</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">Choose light or dark mode.</p>
        </div>
        <ThemeToggle theme={settings.theme} onChange={updateTheme} />
      </section>

      <section className="card card-hover flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-medium">Week starts on</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">Affects calendar and weekly goal views.</p>
        </div>
        <div className="inline-flex rounded-xl border border-gray-300 p-1 dark:border-surface-600">
          {["monday", "sunday"].map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={settings.weekStart === v}
              onClick={() => updateWeekStart(v)}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium capitalize transition ${
                settings.weekStart === v ? "bg-accent-600 text-white" : "text-gray-600 dark:text-gray-300"
              }`}
            >
              {v}
            </button>
          ))}
        </div>
      </section>

      <section className="card flex flex-col gap-4 p-5">
        <div>
          <h2 className="font-medium">Backup</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">Your data lives only in this browser. Export it to keep a copy.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn-secondary" onClick={handleExport}>
            <Download size={16} /> Export data as JSON
          </button>
          <button type="button" className="btn-secondary" onClick={handleImportClick}>
            <Upload size={16} /> Import JSON backup
          </button>
          <input ref={fileRef} type="file" accept="application/json" className="hidden" onChange={handleImportFile} />
        </div>
      </section>

      <section className="card flex flex-col gap-4 border-crimson-600/30 p-5">
        <div>
          <h2 className="font-medium text-crimson-500">Danger zone</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">Permanently erase every habit, goal, note, and setting.</p>
        </div>
        <button type="button" onClick={() => setResetOpen(true)} className="btn-primary w-fit">
          <Trash2 size={16} /> Reset all data
        </button>
      </section>

      <ConfirmDialog
        open={resetOpen}
        title="Reset all data?"
        message="This permanently deletes every habit, goal, note, and setting stored in this browser. This can't be undone."
        confirmLabel="Reset everything"
        onConfirm={handleReset}
        onCancel={() => setResetOpen(false)}
      />
    </div>
  );
}
