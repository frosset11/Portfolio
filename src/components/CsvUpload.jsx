import { useCallback, useState } from 'react';
import { parsePortfolioCSV } from '../utils/parseCSV';

export default function CsvUpload({ onDataLoaded }) {
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleFile = useCallback(
    async (file) => {
      if (!file) return;
      if (!file.name.endsWith('.csv')) {
        setError('Please upload a .csv file');
        return;
      }
      setError(null);
      setLoading(true);
      try {
        const data = await parsePortfolioCSV(file);
        onDataLoaded(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    },
    [onDataLoaded]
  );

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      setDragActive(false);
      const file = e.dataTransfer.files?.[0];
      handleFile(file);
    },
    [handleFile]
  );

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragActive(true);
  };

  const handleDragLeave = () => setDragActive(false);

  return (
    <div
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      className={`border-2 border-dashed rounded-2xl p-12 text-center transition-colors cursor-pointer
        ${dragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 bg-gray-50 hover:border-gray-400'}`}
      onClick={() => document.getElementById('csv-input').click()}
    >
      <input
        id="csv-input"
        type="file"
        accept=".csv"
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />

      <div className="flex flex-col items-center gap-3">
        <svg className="w-12 h-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
        </svg>

        {loading ? (
          <p className="text-gray-600 text-lg">Parsing CSV...</p>
        ) : (
          <>
            <p className="text-gray-700 text-lg font-medium">
              Drop your portfolio CSV here
            </p>
            <p className="text-gray-500 text-sm">or click to browse</p>
          </>
        )}

        {error && (
          <p className="text-red-500 text-sm mt-2 bg-red-50 px-4 py-2 rounded-lg">{error}</p>
        )}
      </div>

      <div className="mt-6 text-xs text-gray-400">
        Expected columns: Ticker, Name, Sector, Quantity, Price, Cost Basis (Market Value and Weight are auto-derived)
      </div>
    </div>
  );
}
