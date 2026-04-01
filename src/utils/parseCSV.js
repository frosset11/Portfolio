import Papa from 'papaparse';

/**
 * Expected CSV columns (case-insensitive, flexible matching):
 *  - ticker / symbol
 *  - name / security / description
 *  - sector (optional)
 *  - asset_class / asset class / type (optional)
 *  - quantity / shares / units
 *  - price / current_price / market_price
 *  - cost_basis / avg_cost / purchase_price (optional)
 *  - market_value / value (optional – derived if missing)
 *  - weight / allocation (optional – derived if missing)
 *  - currency (optional, defaults to USD)
 */

const COLUMN_MAP = {
  ticker: ['ticker', 'symbol', 'stock'],
  name: ['name', 'security', 'description', 'company'],
  sector: ['sector', 'industry', 'gics_sector'],
  assetClass: ['asset_class', 'asset class', 'type', 'asset_type', 'asset type'],
  quantity: ['quantity', 'shares', 'units', 'qty'],
  price: ['price', 'current_price', 'market_price', 'last_price', 'close'],
  costBasis: ['cost_basis', 'avg_cost', 'purchase_price', 'cost', 'average_cost'],
  marketValue: ['market_value', 'value', 'mkt_value', 'mkt_val'],
  weight: ['weight', 'allocation', 'pct', 'percent'],
  currency: ['currency', 'ccy'],
};

function resolveColumns(headers) {
  const mapping = {};
  const lowerHeaders = headers.map((h) => h.trim().toLowerCase().replace(/[^a-z0-9_]/g, '_'));

  for (const [field, aliases] of Object.entries(COLUMN_MAP)) {
    const idx = lowerHeaders.findIndex((h) => aliases.includes(h));
    if (idx !== -1) {
      mapping[field] = headers[idx];
    }
  }
  return mapping;
}

function toNum(val) {
  if (val == null || val === '') return 0;
  const cleaned = String(val).replace(/[$,€£%]/g, '').trim();
  const n = parseFloat(cleaned);
  return isNaN(n) ? 0 : n;
}

export function parsePortfolioCSV(file) {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete(results) {
        if (!results.data || results.data.length === 0) {
          return reject(new Error('CSV file is empty or has no valid rows.'));
        }

        const colMap = resolveColumns(results.meta.fields);

        if (!colMap.ticker && !colMap.name) {
          return reject(
            new Error('CSV must have at least a "Ticker" or "Name" column.')
          );
        }
        if (!colMap.quantity && !colMap.marketValue && !colMap.weight) {
          return reject(
            new Error(
              'CSV must have at least one of: Quantity, Market Value, or Weight columns.'
            )
          );
        }

        const positions = results.data.map((row) => {
          const quantity = toNum(row[colMap.quantity]);
          const price = toNum(row[colMap.price]);
          const costBasis = toNum(row[colMap.costBasis]);
          let marketValue = toNum(row[colMap.marketValue]);
          if (!marketValue && quantity && price) {
            marketValue = quantity * price;
          }

          return {
            ticker: (row[colMap.ticker] || '').trim().toUpperCase(),
            name: (row[colMap.name] || row[colMap.ticker] || '').trim(),
            sector: (row[colMap.sector] || 'Other').trim(),
            assetClass: (row[colMap.assetClass] || 'Equity').trim(),
            quantity,
            price,
            costBasis: costBasis || price,
            marketValue,
            weight: toNum(row[colMap.weight]),
            currency: (row[colMap.currency] || 'USD').trim().toUpperCase(),
          };
        });

        // Derive weights if not provided
        const totalValue = positions.reduce((s, p) => s + p.marketValue, 0);
        if (totalValue > 0) {
          positions.forEach((p) => {
            if (!p.weight) {
              p.weight = (p.marketValue / totalValue) * 100;
            }
          });
        }

        resolve({ positions, totalValue });
      },
      error(err) {
        reject(err);
      },
    });
  });
}
