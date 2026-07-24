"use client";

import { Chart as ChartJS, ArcElement, Tooltip } from "chart.js";
import { Doughnut } from "react-chartjs-2";
import { PieChart } from "lucide-react";
import EmptyState from "@/components/EmptyState";

ChartJS.register(ArcElement, Tooltip);

export default function ProgressChart({ completed, total }) {
  if (total === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center">
        <EmptyState icon={PieChart} title="Nothing scheduled yet." message="Add a habit to see today's progress." />
      </div>
    );
  }

  const remaining = Math.max(total - completed, 0);
  const pct = Math.round((completed / total) * 100);

  const data = {
    labels: ["Completed", "Remaining"],
    datasets: [
      {
        data: [completed, remaining],
        backgroundColor: ["#22b28d", "rgba(148,163,184,0.2)"],
        borderWidth: 0,
        hoverOffset: 4,
      },
    ],
  };

  const options = {
    cutout: "72%",
    plugins: {
      tooltip: {
        callbacks: {
          label: (ctx) => `${ctx.label}: ${ctx.raw}`,
        },
      },
    },
    animation: { duration: 400 },
    maintainAspectRatio: false,
  };

  return (
    <div className="relative mx-auto h-48 w-48">
      <Doughnut data={data} options={options} />
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-semibold">{pct}%</span>
        <span className="text-xs text-gray-500 dark:text-gray-400">
          {completed}/{total} done
        </span>
      </div>
    </div>
  );
}
