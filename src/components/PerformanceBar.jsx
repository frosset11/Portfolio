import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

export default function PerformanceBar({ positions }) {
  // Show top 15 by market value, with gain/loss per position
  const top = [...positions]
    .sort((a, b) => b.marketValue - a.marketValue)
    .slice(0, 15);

  const gains = top.map((p) => {
    const totalCost = p.costBasis * p.quantity;
    return p.marketValue - totalCost;
  });

  const data = {
    labels: top.map((p) => p.ticker),
    datasets: [
      {
        label: 'Gain/Loss ($)',
        data: gains,
        backgroundColor: gains.map((g) => (g >= 0 ? 'rgba(16, 185, 129, 0.7)' : 'rgba(239, 68, 68, 0.7)')),
        borderColor: gains.map((g) => (g >= 0 ? '#10b981' : '#ef4444')),
        borderWidth: 1,
        borderRadius: 4,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label(ctx) {
            const val = ctx.parsed.y;
            return ` ${val >= 0 ? '+' : ''}$${val.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
          },
        },
      },
    },
    scales: {
      y: {
        grid: { color: 'rgba(0,0,0,0.05)' },
        ticks: {
          callback: (v) => `$${v.toLocaleString()}`,
        },
      },
      x: {
        grid: { display: false },
      },
    },
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">Gain/Loss by Position</h3>
      <div className="h-72">
        <Bar data={data} options={options} />
      </div>
    </div>
  );
}
