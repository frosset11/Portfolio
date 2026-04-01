const fmt = (n, decimals = 2) =>
  n.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

const fmtCurrency = (n) => `$${fmt(n)}`;

export default function SummaryCards({ positions, totalValue }) {
  const totalCost = positions.reduce((s, p) => s + p.costBasis * p.quantity, 0);
  const totalGainLoss = totalValue - totalCost;
  const totalGainLossPct = totalCost > 0 ? (totalGainLoss / totalCost) * 100 : 0;
  const numPositions = positions.length;
  const topHolding = positions.reduce((max, p) => (p.marketValue > max.marketValue ? p : max), positions[0]);

  const cards = [
    { label: 'Total Market Value', value: fmtCurrency(totalValue), color: 'bg-blue-50 text-blue-700 border-blue-200' },
    {
      label: 'Total Gain/Loss',
      value: `${totalGainLoss >= 0 ? '+' : ''}${fmtCurrency(totalGainLoss)}`,
      sub: `${totalGainLossPct >= 0 ? '+' : ''}${fmt(totalGainLossPct)}%`,
      color: totalGainLoss >= 0 ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-700 border-red-200',
    },
    { label: 'Positions', value: numPositions, color: 'bg-purple-50 text-purple-700 border-purple-200' },
    { label: 'Largest Holding', value: topHolding?.ticker || '-', sub: `${fmt(topHolding?.weight || 0)}%`, color: 'bg-amber-50 text-amber-700 border-amber-200' },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((c) => (
        <div key={c.label} className={`rounded-xl border p-5 ${c.color}`}>
          <p className="text-sm font-medium opacity-80">{c.label}</p>
          <p className="text-2xl font-bold mt-1">{c.value}</p>
          {c.sub && <p className="text-sm mt-0.5 opacity-70">{c.sub}</p>}
        </div>
      ))}
    </div>
  );
}
