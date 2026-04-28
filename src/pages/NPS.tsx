import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  RefreshCw, 
  ShieldCheck, 
  ChevronRight,
  TrendingUp,
  X,
  Target,
  BarChart,
  Edit3
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { fetchNPSNav } from '../services/mfService';
import { cn } from '../lib/utils';
import { NPSAsset } from '../types';

const NPS: React.FC = () => {
  const { data, updateNPS, refreshPortfolio } = usePortfolio();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [step, setStep] = useState(1);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isEditUnitsOpen, setIsEditUnitsOpen] = useState(false);
  const [isEditInvestedOpen, setIsEditInvestedOpen] = useState(false);
  const [editingAsset, setEditingAsset] = useState<NPSAsset | null>(null);
  const [tempUnits, setTempUnits] = useState('');
  const [tempInvested, setTempInvested] = useState('');

  // Stats
  const totalInvested = data.npsAssets.reduce((acc, a) => acc + a.investedAmount, 0);
  const totalCurrent = data.npsAssets.reduce((acc, a) => acc + (a.units * a.nav), 0);
  const totalPL = totalCurrent - totalInvested;
  const totalReturn = totalInvested > 0 ? (totalPL / totalInvested) * 100 : 0;

  // New NPS State
  const [npsForm, setNpsForm] = useState({
    totalInvested: '',
    assets: [
      { type: 'E' as const, code: 'SM001003', nav: 0, date: '', alloc: 50, units: 0 },
      { type: 'C' as const, code: 'SM001004', nav: 0, date: '', alloc: 25, units: 0 },
      { type: 'G' as const, code: 'SM001005', nav: 0, date: '', alloc: 25, units: 0 },
    ]
  });

  const handleStepNext = async () => {
    if (step === 2) {
      // Auto-fetch NAVs for all codes
      setIsRefreshing(true);
      const updatedAssets = await Promise.all(npsForm.assets.map(async (a) => {
        const info = await fetchNPSNav(a.code);
        return { ...a, nav: info.nav, date: info.date };
      }));
      setNpsForm({ ...npsForm, assets: updatedAssets });
      setIsRefreshing(false);
    }
    setStep(step + 1);
  };

  const handleSaveNPS = async () => {
    const assets: NPSAsset[] = npsForm.assets.map(a => ({
      id: Math.random().toString(36).substr(2, 9),
      type: a.type,
      schemeCode: a.code,
      nav: a.nav,
      navDate: a.date,
      allocationPercent: a.alloc,
      units: a.units,
      investedAmount: (parseFloat(npsForm.totalInvested) * a.alloc) / 100
    }));
    await updateNPS(assets);
    setIsModalOpen(false);
    resetForm();
  };

  const resetForm = () => {
    setStep(1);
    setNpsForm({
      totalInvested: '',
      assets: [
        { type: 'E' as const, code: 'SM001003', nav: 0, date: '', alloc: 50, units: 0 },
        { type: 'C' as const, code: 'SM001004', nav: 0, date: '', alloc: 25, units: 0 },
        { type: 'G' as const, code: 'SM001005', nav: 0, date: '', alloc: 25, units: 0 },
      ]
    });
  };

  const onEditUnits = (asset: NPSAsset) => {
    setEditingAsset(asset);
    setTempUnits(asset.units.toString());
    setIsEditUnitsOpen(true);
  };

  const onSaveUnits = async () => {
    if (!editingAsset) return;
    const newAssets = data.npsAssets.map(a => 
      a.id === editingAsset.id ? { ...a, units: parseFloat(tempUnits) || 0 } : a
    );
    await updateNPS(newAssets);
    setIsEditUnitsOpen(false);
  };

  const onEditInvested = () => {
    setTempInvested(totalInvested.toString());
    setIsEditInvestedOpen(true);
  };

  const onSaveInvested = async () => {
    const total = parseFloat(tempInvested) || 0;
    const newAssets = data.npsAssets.map(a => ({
      ...a,
      investedAmount: (total * a.allocationPercent) / 100
    }));
    await updateNPS(newAssets);
    setIsEditInvestedOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <ShieldCheck className="text-indigo-500" />
            NPS Portfolio
          </h2>
          <p className="text-sm text-gray-500">Tier I Account</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => refreshPortfolio()}
            className="p-2 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl hover:bg-gray-50 transition-colors"
          >
            <RefreshCw size={20} />
          </button>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="p-2 bg-indigo-600 text-white rounded-xl shadow-lg shadow-indigo-100"
          >
            <Plus size={20} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="card p-3 text-center relative">
          <button 
            onClick={onEditInvested}
            className="absolute -top-1 -right-1 p-2 text-text-muted hover:text-primary-mf transition-colors"
          >
            <Edit3 size={14} />
          </button>
          <span className="text-[10px] text-text-muted uppercase font-bold block mb-1">Invested</span>
          <span className="text-sm font-bold">₹{totalInvested.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
        </div>
        {[
          { label: 'Current', val: `₹${(totalCurrent / 1000).toFixed(0)}k` },
          { label: 'Return', val: `${totalReturn.toFixed(1)}%`, color: totalPL >= 0 ? 'text-green-600' : 'text-red-600' },
        ].map((s, idx) => (
          <div key={idx} className="card p-3 text-center">
            <span className="text-[10px] text-gray-500 uppercase font-bold block mb-1">{s.label}</span>
            <span className={cn("text-sm font-bold", s.color)}>{s.val}</span>
          </div>
        ))}
      </div>

      <div className="space-y-4">
        {data.npsAssets.map((asset) => {
          const val = asset.units * asset.nav;
          const pl = val - asset.investedAmount;
          return (
            <div key={asset.id} className="card">
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-3">
                  <div className={cn(
                    "w-10 h-10 rounded-xl flex items-center justify-center font-bold",
                    asset.type === 'E' ? 'bg-green-100 text-green-600' : 
                    asset.type === 'C' ? 'bg-blue-100 text-blue-600' : 'bg-orange-100 text-orange-600'
                  )}>
                    {asset.type}
                  </div>
                  <div>
                    <h3 className="font-bold flex items-center gap-2">
                      {asset.type === 'E' ? 'Equity' : asset.type === 'C' ? 'Corporate' : 'Govt Securities'}
                      <button 
                        onClick={() => onEditUnits(asset)}
                        className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded text-gray-400 hover:text-indigo-600"
                      >
                        <Edit3 size={12} />
                      </button>
                    </h3>
                    <p className="text-[10px] text-gray-500 uppercase tracking-widest">{asset.schemeCode}</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold">₹{val.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</div>
                  <div className={cn("text-[10px] font-bold", pl >= 0 ? 'text-green-600' : 'text-red-600')}>
                    {pl >= 0 ? '+' : ''}₹{Math.abs(pl).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 py-3 border-t border-gray-50 dark:border-gray-700">
                <div className="text-center">
                  <span className="text-[9px] text-gray-400 uppercase block">NAV</span>
                  <span className="text-xs font-bold">₹{asset.nav}</span>
                </div>
                <div className="text-center">
                  <span className="text-[9px] text-gray-400 uppercase block">Alloc</span>
                  <span className="text-xs font-bold">{asset.allocationPercent}%</span>
                </div>
                <div className="text-center">
                  <span className="text-[9px] text-gray-400 uppercase block">Units</span>
                  <span className="text-xs font-bold">{asset.units}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modern NPS Custom creation modal (Step-based) */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setIsModalOpen(false)} />
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="relative w-full max-w-md bg-white dark:bg-gray-800 rounded-[32px] p-8 shadow-2xl">
              <div className="flex justify-between items-center mb-8">
                <div>
                  <h3 className="text-xl font-bold">Update NPS Portfolio</h3>
                  <p className="text-xs text-gray-500 mt-1">Step {step} of 4</p>
                </div>
                <X onClick={() => setIsModalOpen(false)} className="cursor-pointer" />
              </div>

              {/* Progress Bar */}
              <div className="w-full bg-gray-100 dark:bg-gray-700 h-1 rounded-full mb-8 overflow-hidden">
                <motion.div className="bg-indigo-600 h-full" initial={{ width: '0%' }} animate={{ width: `${(step / 4) * 100}%` }} />
              </div>

              <div className="min-h-[250px]">
                {step === 1 && (
                  <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                    <div className="bg-indigo-50 dark:bg-indigo-900/10 p-4 rounded-2xl mb-6 flex items-center gap-4">
                      <Target className="text-indigo-600" />
                      <p className="text-sm text-indigo-900 dark:text-indigo-300">Start by entering your total invested corpus in NPS.</p>
                    </div>
                    <label className="text-xs font-bold text-gray-500 uppercase mb-2 block">Total Invested Amount</label>
                    <input 
                      type="number" 
                      placeholder="₹ 0.00" 
                      className="input-field text-2xl h-16"
                      value={npsForm.totalInvested}
                      onChange={(e) => setNpsForm({ ...npsForm, totalInvested: e.target.value })}
                    />
                  </motion.div>
                )}

                {step === 2 && (
                  <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
                    <p className="text-sm text-gray-500 mb-4">Confirm scheme codes for Equity, Corp & Govt.</p>
                    {npsForm.assets.map((a, i) => (
                      <div key={a.type} className="flex items-center gap-3 bg-gray-50 dark:bg-gray-700/50 p-3 rounded-2xl">
                        <span className="w-8 font-bold text-center">{a.type}</span>
                        <input 
                          type="text" 
                          className="flex-1 bg-transparent border-none p-0 focus:ring-0 text-sm font-mono uppercase" 
                          value={a.code}
                          onChange={(e) => {
                            const newAssets = [...npsForm.assets];
                            newAssets[i].code = e.target.value;
                            setNpsForm({ ...npsForm, assets: newAssets });
                          }}
                        />
                      </div>
                    ))}
                    {isRefreshing && <p className="text-xs text-indigo-600 animate-pulse text-center">Fetching latest NAVs...</p>}
                  </motion.div>
                )}

                {step === 3 && (
                  <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
                    <p className="text-sm text-gray-500 mb-4">Set your asset allocation percentage.</p>
                    {npsForm.assets.map((a, i) => (
                      <div key={a.type} className="space-y-1">
                        <div className="flex justify-between text-xs font-bold">
                          <span>Asset {a.type}</span>
                          <span>{a.alloc}%</span>
                        </div>
                        <input 
                          type="range" 
                          className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                          value={a.alloc}
                          onChange={(e) => {
                            const newAssets = [...npsForm.assets];
                            newAssets[i].alloc = parseInt(e.target.value);
                            setNpsForm({ ...npsForm, assets: newAssets });
                          }}
                        />
                      </div>
                    ))}
                  </motion.div>
                )}

                {step === 4 && (
                  <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
                    <p className="text-sm text-gray-500 mb-4">Finally, enter the units per asset class.</p>
                    {npsForm.assets.map((a, i) => (
                      <div key={a.type} className="grid grid-cols-2 gap-3 items-center">
                        <span className="text-sm font-bold">Asset {a.type} (Units)</span>
                        <input 
                          type="number" 
                          placeholder="0.00"
                          className="input-field p-2 py-2"
                          value={a.units}
                          onChange={(e) => {
                            const newAssets = [...npsForm.assets];
                            newAssets[i].units = parseFloat(e.target.value);
                            setNpsForm({ ...npsForm, assets: newAssets });
                          }}
                        />
                      </div>
                    ))}
                  </motion.div>
                )}
              </div>

              <div className="flex gap-4 mt-12">
                <button 
                  onClick={() => step > 1 ? setStep(step - 1) : setIsModalOpen(false)}
                  className="flex-1 py-4 rounded-2xl font-bold bg-gray-100 dark:bg-gray-700"
                >
                  {step === 1 ? 'Cancel' : 'Back'}
                </button>
                <button 
                  onClick={() => step < 4 ? handleStepNext() : handleSaveNPS()}
                  disabled={step === 1 && !npsForm.totalInvested}
                  className="flex-[2] btn-primary py-4 rounded-2xl text-lg font-bold"
                >
                  {step === 4 ? 'Save Portfolio' : 'Next'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Edit Units Modal */}
      <AnimatePresence>
        {isEditUnitsOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setIsEditUnitsOpen(false)} />
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="relative w-full max-w-sm bg-white dark:bg-gray-800 rounded-[32px] p-8 shadow-2xl">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold">Edit Units</h3>
                <X onClick={() => setIsEditUnitsOpen(false)} className="cursor-pointer" />
              </div>
              <div className="space-y-4">
                <p className="text-xs text-gray-500 uppercase font-bold">Scheme Code: {editingAsset?.schemeCode}</p>
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase mb-2 block">Number of Units</label>
                  <input 
                    type="number" 
                    step="0.0001"
                    className="input-field text-xl"
                    value={tempUnits}
                    onChange={(e) => setTempUnits(e.target.value)}
                    autoFocus
                  />
                </div>
                <div className="flex gap-3 pt-4">
                  <button onClick={() => setIsEditUnitsOpen(false)} className="flex-1 py-3 bg-gray-100 dark:bg-gray-700 rounded-xl font-bold">Cancel</button>
                  <button onClick={onSaveUnits} className="flex-[2] btn-primary py-3 rounded-xl font-bold">Update Units</button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Edit Invested Modal */}
      <AnimatePresence>
        {isEditInvestedOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setIsEditInvestedOpen(false)} />
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="relative w-full max-w-sm bg-white dark:bg-gray-800 rounded-[32px] p-8 shadow-2xl">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold">Update Total Invested</h3>
                <X onClick={() => setIsEditInvestedOpen(false)} className="cursor-pointer" />
              </div>
              <div className="space-y-4">
                <p className="text-sm text-gray-500 mb-4">Update your total corpus. This will be redistributed based on existing allocation percentages.</p>
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase mb-2 block">Invested Amount (₹)</label>
                  <input 
                    type="number" 
                    className="input-field text-xl"
                    value={tempInvested}
                    onChange={(e) => setTempInvested(e.target.value)}
                    autoFocus
                  />
                </div>
                <div className="flex gap-3 pt-4">
                  <button onClick={() => setIsEditInvestedOpen(false)} className="flex-1 py-3 bg-gray-100 dark:bg-gray-700 rounded-xl font-bold">Cancel</button>
                  <button onClick={onSaveInvested} className="flex-[2] btn-primary py-3 rounded-xl font-bold">Update Total</button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default NPS;
