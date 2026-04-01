import { useState } from 'react';

const fmt = (n, d = 2) =>
  n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default function HoldingsTable({ positions }) {
  const [sortKey, setSortKey] = useState('marketValue');
  const [sortAsc, setSortAsc] = useState(false);

  const handleSort = (key) => {
    if (sortKey === key) {
      setSortAsc(!sortAsc);
    } else {
      setSortKey(key);
      setSortAsc(false);
    }
  };

  const sorted = [...positions].sort((a, b) => {
    const va = a[sortKey];
    const vb = b[sortKey];
    if (typeof va === 'string') return sortAsc ? va.localeCompare(vb) : vb.localeCompare(va);
    return sortAsc ? va - vb : vb - va;
  });

  const columns = [
    { key: 'ticker', label: 'Ticker' },
    { key: 'name', label: 'Name' },
    { key: 'sector', label: 'Sector' },
    { key: 'quantity', label: 'Qty' },
    { key: 'price', label: 'Price' },
    { key: 'costBasis', label: 'Cost Basis' },
    { key: 'marketValue', label: 'Market Value' },
    { key: 'weight', label: 'Weight %' },
    { key: 'gainLoss', label: 'Gain/Loss %' },
  ];

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <h3 className="text-lg font-semibold text-gray-800 p-6 pb-0">Holdings</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm mt-4">
          <thead>
            <tr className="border-b border-gray-200 text-left text-gray-500">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className="px-6 py-3 font-medium cursor-pointer hover:text-gray-800 select-none whitespace-nowrap"
                  onClick={() => handleSort(col.key === 'gainLoss' ? 'marketValue' : col.key)}
                >
                  {col.label}
                  {sortKey === col.key && (
                    <span className="ml-1">{sortAsc ? '↑' : '↓'}</span>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sorted.map((p, i) => {
              const gainLossPct = p.costBasis > 0 ? ((p.price - p.costBasis) / p.costBasis) * 100 : 0;
              return (
                <tr
                  key={p.ticker + i}
                  className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                >
                  <td className="px-6 py-3 font-semibold text-gray-900">{p.ticker}</td>
                  <td className="px-6 py-3 text-gray-700 max-w-48 truncate">{p.name}</td>
                  <td className="px-6 py-3 text-gray-600">{p.sector}</td>
                  <td className="px-6 py-3 text-gray-700 text-right">{fmt(p.quantity, 0)}</td>
                  <td className="px-6 py-3 text-gray-700 text-right">${fmt(p.price)}</td>
                  <td className="px-6 py-3 text-gray-700 text-right">${fmt(p.costBasis)}</td>
                  <td className="px-6 py-3 text-gray-900 font-medium text-right">${fmt(p.marketValue)}</td>
                  <td className="px-6 py-3 text-gray-700 text-right">{fmt(p.weight)}%</td>
                  <td className={`px-6 py-3 text-right font-medium ${gainLossPct >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {gainLossPct >= 0 ? '+' : ''}{fmt(gainLossPct)}%
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
