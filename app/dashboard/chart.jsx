"use client";

import { Bar } from "react-chartjs-2";
import { Chart as ChartJS, BarElement, CategoryScale, LinearScale, Tooltip, Legend } from "chart.js";

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip, Legend);

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function monthlyCounts(records, year) {
  const counts = Array(12).fill(0);
  for (const { createdDate } of records) {
    if (!createdDate) continue;
    const date = new Date(createdDate);
    if (date.getFullYear() === year) counts[date.getMonth()] += 1;
  }
  return counts;
}

export default function ActivityChart({ properties, leads, year }) {
  return (
    <div className="activity-chart">
      <Bar
        role="img"
        aria-label={`Monthly property and lead counts for ${year}`}
        data={{
          labels: months,
          datasets: [
            { label: "Properties", data: monthlyCounts(properties ?? [], year), backgroundColor: "#056455", borderRadius: 5, maxBarThickness: 26 },
            { label: "Customer leads", data: monthlyCounts(leads ?? [], year), backgroundColor: "#f7bd51", borderRadius: 5, maxBarThickness: 26 },
          ].filter(({ label }) => label === "Properties" ? properties : leads),
        }}
        options={{
          maintainAspectRatio: false,
          plugins: { legend: { position: "bottom", labels: { usePointStyle: true, padding: 20 } } },
          scales: {
            x: { grid: { display: false } },
            y: { beginAtZero: true, suggestedMax: 4, ticks: { precision: 0 }, grid: { color: "#e8eeeb" }, border: { display: false } },
          },
        }}
      />
    </div>
  );
}
