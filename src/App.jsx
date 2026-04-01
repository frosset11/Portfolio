import { useState } from 'react';
import CsvUpload from './components/CsvUpload';
import SummaryCards from './components/SummaryCards';
import AllocationChart from './components/AllocationChart';
import HoldingsTable from './components/HoldingsTable';
import PerformanceBar from './components/PerformanceBar';
import TopHoldingsBar from './components/TopHoldingsBar';

function App() {
  const [portfolioData, setPortfolioData] = useState(null);

  const handleDataLoaded = (data) => {
    setPortfolioData(data);
  };

  const handleReset = () => {
    setPortfolioData(null);
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <svg className="w-8 h-8 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            <h1 className="text-xl font-bold text-gray-900">Portfolio Analyzer</h1>
          </div>
          {portfolioData && (
            <button
              onClick={handleReset}
              className="text-sm px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors"
            >
              Upload New CSV
            </button>
          )}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {!portfolioData ? (
          <div className="max-w-2xl mx-auto mt-16">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-gray-900 mb-3">
                Analyze Your Portfolio
              </h2>
              <p className="text-gray-500 text-lg">
                Upload a CSV with your client's positions to generate an interactive dashboard
              </p>
            </div>
            <CsvUpload onDataLoaded={handleDataLoaded} />
          </div>
        ) : (
          <div className="space-y-6">
            {/* Summary Cards */}
            <SummaryCards positions={portfolioData.positions} totalValue={portfolioData.totalValue} />

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <AllocationChart positions={portfolioData.positions} groupBy="sector" />
              <AllocationChart positions={portfolioData.positions} groupBy="assetClass" />
            </div>

            {/* Bar Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <TopHoldingsBar positions={portfolioData.positions} />
              <PerformanceBar positions={portfolioData.positions} />
            </div>

            {/* Holdings Table */}
            <HoldingsTable positions={portfolioData.positions} />
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
