import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip);

export default function TopHoldingsBar({ positions }) {
  const top = [...positions]
    .sort((a, b) => b.weight - a.weight)
    .slice(0, 10);

  const data = {
    labels: top.map((p) => p.ticker),
    datasets: [
      {
        label: 'Weight %',
        data: top.map((p) => p.weight),
        backgroundColor: 'rgba(99, 102, 241, 0.7)',
        borderColor: '#6366f1',
        borderWidth: 1,
        borderRadius: 4,
      },
    ],
  };

  const options = {
    indexAxis: 'y',
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label(ctx) {
            return ` ${ctx.parsed.x.toFixed(2)}%`;
          },
        },
      },
    },
    scales: {
      x: {
        grid: { color: 'rgba(0,0,0,0.05)' },
        ticks: { callback: (v) => `${v}%` },
      },
      y: {
        grid: { display: false },
      },
    },
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">Top 10 Holdings by Weight</h3>
      <div className="h-72">
        <Bar data={data} options={options} />
      </div>
    </div>
  );
}
