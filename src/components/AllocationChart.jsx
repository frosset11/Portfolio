import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend);

const COLORS = [
  '#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6',
  '#ec4899', '#06b6d4', '#f97316', '#6366f1', '#14b8a6',
  '#e11d48', '#84cc16', '#a855f7', '#0ea5e9', '#d946ef',
];

export default function AllocationChart({ positions, groupBy = 'sector' }) {
  const grouped = {};
  positions.forEach((p) => {
    const key = p[groupBy] || 'Other';
    grouped[key] = (grouped[key] || 0) + p.marketValue;
  });

  const sorted = Object.entries(grouped).sort((a, b) => b[1] - a[1]);
  const labels = sorted.map(([k]) => k);
  const values = sorted.map(([, v]) => v);
  const total = values.reduce((s, v) => s + v, 0);

  const data = {
    labels,
    datasets: [
      {
        data: values,
        backgroundColor: COLORS.slice(0, labels.length),
        borderWidth: 2,
        borderColor: '#fff',
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right',
        labels: { padding: 16, usePointStyle: true, pointStyleWidth: 10, font: { size: 12 } },
      },
      tooltip: {
        callbacks: {
          label(ctx) {
            const val = ctx.parsed;
            const pct = ((val / total) * 100).toFixed(1);
            return ` $${val.toLocaleString()} (${pct}%)`;
          },
        },
      },
    },
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">
        {groupBy === 'sector' ? 'Sector Allocation' : 'Asset Class Allocation'}
      </h3>
      <div className="h-72">
        <Doughnut data={data} options={options} />
      </div>
    </div>
  );
}
