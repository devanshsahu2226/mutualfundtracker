import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { TrendingUp, ArrowUpRight, ArrowDownRight, Wallet, TrendingDown, PieChart as PieChartIcon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { usePortfolio } from '../context/PortfolioContext';
import { DEFAULT_NIFTY_DATA } from '../constants';
import { cn } from '../lib/utils';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import ApiService from '../services/apiService';
import { MarketData } from '../types';

const Home: React.FC = () => {
  const { user } = useAuth();
  const { data } = usePortfolio();
  const [niftyData, setNiftyData] = useState<MarketData | typeof DEFAULT_NIFTY_DATA>(DEFAULT_NIFTY_DATA);

  useEffect(() => {
    const fetchMarket = async () => {
      try {
        const res = await ApiService.fetchMarketData("NIFTY 50");
        if (res.success && res.data) {
          setNiftyData(res.data);
        }
      } catch (err) {
        console.error("Failed to fetch market data", err);
      }
    };

    fetchMarket();
    const interval = setInterval(fetchMarket, 60000); // Update every minute
    return () => clearInterval(interval);
  }, []);

  // Calculations
  const mfInvested = data.mutualFunds.reduce((acc, f) => acc + f.investedAmount, 0);
  const mfCurrent = data.mutualFunds.reduce((acc, f) => acc + (f.units * f.nav), 0);
  
  const npsInvested = data.npsAssets.reduce((acc, a) => acc + a.investedAmount, 0);
  const npsCurrent = data.npsAssets.reduce((acc, a) => acc + (a.units * a.nav), 0);
  
  const fdInvested = data.fds.reduce((acc, f) => acc + f.principal, 0);
  const fdCurrent = data.fds.reduce((acc, f) => acc + f.maturityAmount, 0);

  const totalInvested = mfInvested + npsInvested + fdInvested;
  const totalCurrent = mfCurrent + npsCurrent + fdCurrent;
  const totalPL = totalCurrent - totalInvested;
  const totalReturnPct = totalInvested > 0 ? (totalPL / totalInvested) * 100 : 0;

  const chartData = [
    { name: 'Equity (MF)', value: mfCurrent, color: '#4ade80' },
    { name: 'Retirement (NPS)', value: npsCurrent, color: '#818cf8' },
    { name: 'Debt (FD)', value: fdCurrent, color: '#fbbf24' },
  ].filter(item => item.value > 0);

  if (chartData.length === 0) {
    chartData.push({ name: 'Empty', value: 1, color: '#374151' });
  }

  return (
    <div className="space-y-6 max-w-full">
      {/* Nifty Ticker Style at top */}
      <div className="bg-primary-mf/10 border border-primary-mf/20 p-4 rounded-lg">
        <div className="flex justify-between items-center">
          <div>
            <span className="font-bold text-sm">NSE {niftyData.symbol}</span>
            <span className="ml-2 text-[10px] text-text-muted uppercase tracking-widest font-medium">Live</span>
          </div>
          <div className="text-right">
            <div className="font-bold text-sm">₹{niftyData.currentPrice.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</div>
            <div className={cn("text-[10px] font-bold", niftyData.change >= 0 ? "text-profit" : "text-loss")}>
              {niftyData.change >= 0 ? '+' : ''}{niftyData.change.toFixed(2)} ({niftyData.changePercent.toFixed(2)}%)
            </div>
          </div>
        </div>
      </div>

      {/* Allocation Section - Moved here just below Nifty Card */}
      <section className="card p-6">
        <div className="flex flex-col md:flex-row items-center gap-8">
          <div className="flex-1">
            <h3 className="font-bold text-sm uppercase tracking-tight mb-2">Portfolio Allocation</h3>
            <p className="text-xs text-text-muted mb-4">Distribution of your assets across different investment classes.</p>
            <div className="space-y-3">
              {chartData[0]?.name !== 'Empty' ? chartData.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-3">
                    <div className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: item.color }} />
                    <span className="text-text-muted font-medium">{item.name}</span>
                  </div>
                  <span className="font-bold text-text-primary">{((item.value / (totalCurrent || 1)) * 100).toFixed(0)}%</span>
                </div>
              )) : <p className="text-xs text-text-muted italic">Portfolio currently empty</p>}
            </div>
          </div>

          <div className="h-48 w-48 flex items-center justify-center relative my-4 shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  innerRadius={65}
                  outerRadius={85}
                  paddingAngle={8}
                  dataKey="value"
                  stroke="none"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1f2937', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', fontSize: '12px' }}
                  itemStyle={{ color: '#f9fafb' }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="font-bold text-lg text-text-primary">₹{(totalCurrent / 100000).toFixed(1)}L</span>
              <span className="text-[9px] font-bold text-text-muted uppercase tracking-tighter">Total Assets</span>
            </div>
          </div>
        </div>
      </section>

      {/* High Density Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Invested', value: `₹${totalInvested.toLocaleString('en-IN')}`, sub: 'Baseline Capital', color: 'text-text-primary' },
          { label: 'Current Value', value: `₹${totalCurrent.toLocaleString('en-IN')}`, sub: `${totalPL >= 0 ? '+' : ''}${totalReturnPct.toFixed(1)}% Overall`, color: totalPL >= 0 ? 'text-profit' : 'text-loss' },
          { label: 'Total Profit/Loss', value: `${totalPL >= 0 ? '+' : '-'}₹${Math.abs(totalPL).toLocaleString('en-IN')}`, sub: totalPL >= 0 ? '↑ Market High' : '↓ Market Low', color: totalPL >= 0 ? 'text-profit' : 'text-loss' },
          { label: 'Portfolio Health', value: '14.82%', sub: 'Annualized XIRR', color: 'text-text-primary' },
        ].map((stat, idx) => (
          <div key={idx} className="card">
            <p className="text-[10px] font-bold text-text-muted uppercase tracking-wider mb-2">{stat.label}</p>
            <div className={cn("text-xl font-bold mb-1", (idx === 1 || idx === 2) ? stat.color : "")}>{stat.value}</div>
            <p className={cn("text-[10px] font-medium", (idx === 1 || idx === 2) ? stat.color : "text-text-muted")}>{stat.sub}</p>
          </div>
        ))}
      </div>

      {/* Market & Breakdown Section - Now full width at the bottom */}
      <section className="card p-6 flex flex-col">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-bold text-sm uppercase tracking-tight">Asset Class Breakdown</h3>
          <span className="text-[10px] text-text-muted cursor-pointer hover:text-primary-mf">View Detailed List →</span>
        </div>

        <div className="space-y-1">
          <div className="grid grid-cols-[40px_1fr_1fr_1fr] py-2 border-b-2 border-border-subtle text-[10px] font-bold text-text-muted uppercase tracking-widest mb-2">
            <div></div>
            <div>Asset Class</div>
            <div>Invested</div>
            <div>Current Value</div>
          </div>
          {[
            { label: 'Mutual Funds', invested: mfInvested, current: mfCurrent, color: 'bg-primary-mf' },
            { label: 'NPS (Tier I)', invested: npsInvested, current: npsCurrent, color: 'bg-primary-nps' },
            { label: 'Fixed Deposits', invested: fdInvested, current: fdCurrent, color: 'bg-primary-fd' },
            { label: 'Cash / Liquid', invested: 0, current: 0, color: 'bg-text-muted' },
          ].map((row, idx) => (
            <div key={idx} className="grid grid-cols-[40px_1fr_1fr_1fr] py-3 border-b border-border-subtle items-center text-sm font-medium">
              <div className={cn("w-5 h-5 rounded-md", row.color)}></div>
              <div className="text-text-primary text-[13px]">{row.label}</div>
              <div className="text-text-muted text-[13px]">₹{row.invested.toLocaleString('en-IN')}</div>
              <div className={cn("text-[13px]", row.current > row.invested ? "text-profit" : "")}>₹{row.current.toLocaleString('en-IN')}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Home;
