import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Search, 
  RefreshCw, 
  Edit2, 
  Trash2, 
  TrendingUp, 
  ChevronRight,
  Info,
  X,
  AlertCircle
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { fetchMFNav } from '../services/mfService';
import { cn } from '../lib/utils';
import { MutualFund } from '../types';

const MutualFunds: React.FC = () => {
  const { data, addMutualFund, updateMutualFund, deleteMutualFund, refreshPortfolio } = usePortfolio();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingFund, setEditingFund] = useState<MutualFund | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Add Fund Form State
  const [newFund, setNewFund] = useState({
    schemeCode: '',
    investedAmount: '',
    units: '',
    name: '',
    nav: 0,
    navDate: ''
  });
  const [isFetching, setIsFetching] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const filteredFunds = data.mutualFunds.filter(f => 
    f.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    f.schemeCode.includes(searchQuery)
  );

  const handleFetchInfo = async () => {
    if (!newFund.schemeCode) return;
    setIsFetching(true);
    setFetchError(null);
    try {
      const info = await fetchMFNav(newFund.schemeCode);
      setNewFund(prev => ({
        ...prev,
        name: info.name,
        nav: info.nav,
        navDate: info.date
      }));
    } catch (err) {
      setFetchError("Could not find scheme. Check the code.");
    } finally {
      setIsFetching(false);
    }
  };

  const handleAddFund = async (e: React.FormEvent) => {
    e.preventDefault();
    const fund: MutualFund = {
      id: Math.random().toString(36).substr(2, 9),
      schemeCode: newFund.schemeCode,
      name: newFund.name,
      investedAmount: parseFloat(newFund.investedAmount),
      units: parseFloat(newFund.units),
      nav: newFund.nav,
      navDate: newFund.navDate,
      lastUpdated: new Date().toISOString()
    };
    await addMutualFund(fund);
    setIsAddModalOpen(false);
    setNewFund({ schemeCode: '', investedAmount: '', units: '', name: '', nav: 0, navDate: '' });
  };

  const handleUpdateFund = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFund) return;
    await updateMutualFund(editingFund.id, {
      investedAmount: editingFund.investedAmount,
      units: editingFund.units
    });
    setIsEditModalOpen(false);
  };

  const handleRefreshAll = async () => {
    await refreshPortfolio();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <TrendingUp className="text-green-500" />
            Mutual Funds
          </h2>
          <p className="text-sm text-gray-500">{data.mutualFunds.length} active funds</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={handleRefreshAll}
            className="p-2 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl hover:bg-gray-50 transition-colors"
          >
            <RefreshCw size={20} />
          </button>
          <button 
            onClick={() => setIsAddModalOpen(true)}
            className="p-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200 dark:shadow-none"
          >
            <Plus size={20} />
          </button>
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
        <input 
          type="text" 
          placeholder="Search by fund name or code..." 
          className="input-field pl-12"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="space-y-4">
        {filteredFunds.map((fund) => {
          const currentValue = fund.units * fund.nav;
          const pl = currentValue - fund.investedAmount;
          const plPct = (pl / fund.investedAmount) * 100;
          
          return (
            <motion.div 
              layout
              key={fund.id}
              className="card overflow-hidden"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                  <h3 className="font-bold text-gray-900 dark:text-white line-clamp-1">{fund.name}</h3>
                  <p className="text-xs font-mono text-gray-500 uppercase tracking-wider mt-1">Code: {fund.schemeCode}</p>
                </div>
                <div className="flex gap-1">
                  <button 
                    onClick={() => {
                      setEditingFund(fund);
                      setIsEditModalOpen(true);
                    }}
                    className="p-1.5 text-gray-400 hover:text-indigo-600 transition-colors"
                  >
                    <Edit2 size={16} />
                  </button>
                  <button 
                    onClick={() => deleteMutualFund(fund.id)}
                    className="p-1.5 text-gray-400 hover:text-red-600 transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-y-4 gap-x-2">
                <div className="bg-gray-50 dark:bg-gray-700/50 p-3 rounded-2xl">
                  <span className="text-[10px] text-gray-500 uppercase block mb-1">Current NAV</span>
                  <div className="font-bold">₹{fund.nav}</div>
                  <span className="text-[10px] text-gray-400 italic">As on {fund.navDate}</span>
                </div>
                <div className="bg-gray-50 dark:bg-gray-700/50 p-3 rounded-2xl">
                  <span className="text-[10px] text-gray-500 uppercase block mb-1">Total Power</span>
                  <div className={cn(
                    "font-bold",
                    pl >= 0 ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"
                  )}>
                    ₹{currentValue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                  </div>
                  <span className={cn(
                    "text-[10px] font-bold",
                    pl >= 0 ? "text-green-600" : "text-red-600"
                  )}>
                    {pl >= 0 ? '+' : ''}{pl.toLocaleString('en-IN', { maximumFractionDigits: 0 })} ({plPct.toFixed(1)}%)
                  </span>
                </div>
                <div className="col-span-2 flex justify-between px-2 text-xs text-gray-500">
                  <span>Invested: ₹{fund.investedAmount.toLocaleString('en-IN')}</span>
                  <span>Units: {fund.units}</span>
                </div>
              </div>
            </motion.div>
          );
        })}

        {filteredFunds.length === 0 && (
          <div className="py-20 flex flex-col items-center justify-center text-gray-400 gap-4">
            <TrendingUp size={48} className="opacity-20" />
            <p>No mutual funds found</p>
            <button 
              onClick={() => setIsAddModalOpen(true)}
              className="text-indigo-600 dark:text-indigo-400 font-bold"
            >
              + Add your first investment
            </button>
          </div>
        )}
      </div>

      {/* Add Modal */}
      <AnimatePresence>
        {isAddModalOpen && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/50 backdrop-blur-sm"
              onClick={() => setIsAddModalOpen(false)}
            />
            <motion.div 
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              className="relative w-full max-w-lg bg-white dark:bg-gray-800 rounded-t-[32px] sm:rounded-[32px] p-8 shadow-2xl overflow-y-auto max-h-[90vh]"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold">Add Mutual Fund</h3>
                <button onClick={() => setIsAddModalOpen(false)}><X /></button>
              </div>

              <form onSubmit={handleAddFund} className="space-y-6">
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase ml-1 block mb-2">Scheme Code</label>
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      placeholder="e.g. 122639" 
                      className="input-field flex-1"
                      value={newFund.schemeCode}
                      onChange={(e) => setNewFund({ ...newFund, schemeCode: e.target.value })}
                    />
                    <button 
                      type="button"
                      onClick={handleFetchInfo}
                      disabled={isFetching || !newFund.schemeCode}
                      className="px-6 bg-gray-100 dark:bg-gray-700 rounded-xl font-bold hover:bg-gray-200 disabled:opacity-50"
                    >
                      {isFetching ? <RefreshCw className="animate-spin" size={20} /> : "Search"}
                    </button>
                  </div>
                  {fetchError && <p className="text-red-500 text-xs mt-2 flex items-center gap-1"><AlertCircle size={12}/>{fetchError}</p>}
                </div>

                {newFund.name && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-indigo-50 dark:bg-indigo-900/10 p-4 rounded-2xl border border-indigo-100 dark:border-indigo-900/30">
                    <h4 className="font-bold text-indigo-900 dark:text-indigo-300 text-sm leading-tight">{newFund.name}</h4>
                    <p className="text-xs text-indigo-700 dark:text-indigo-400 mt-2">Current NAV: ₹{newFund.nav} ({newFund.navDate})</p>
                  </motion.div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-gray-500 uppercase ml-1 block mb-2">Invested Amount</label>
                    <input 
                      type="number" 
                      placeholder="₹" 
                      className="input-field" 
                      value={newFund.investedAmount}
                      onChange={(e) => setNewFund({ ...newFund, investedAmount: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-gray-500 uppercase ml-1 block mb-2">Units</label>
                    <input 
                      type="number" 
                      step="0.001"
                      placeholder="0.000" 
                      className="input-field"
                      value={newFund.units}
                      onChange={(e) => setNewFund({ ...newFund, units: e.target.value })}
                    />
                  </div>
                </div>

                <button 
                  type="submit" 
                  disabled={!newFund.name || !newFund.investedAmount || !newFund.units}
                  className="w-full btn-primary py-4 rounded-2xl text-lg font-bold"
                >
                  Save Investment
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Edit Modal */}
      <AnimatePresence>
        {isEditModalOpen && editingFund && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/50 backdrop-blur-sm"
              onClick={() => setIsEditModalOpen(false)}
            />
            <motion.div 
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              className="relative w-full max-w-lg bg-white dark:bg-gray-800 rounded-t-[32px] sm:rounded-[32px] p-8 shadow-2xl"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold">Edit Fund</h3>
                <button onClick={() => setIsEditModalOpen(false)}><X /></button>
              </div>

              <form onSubmit={handleUpdateFund} className="space-y-6">
                <div className="bg-gray-50 dark:bg-gray-700/50 p-4 rounded-2xl">
                  <h4 className="font-bold text-sm">{editingFund.name}</h4>
                  <p className="text-xs text-gray-500 mt-1">Code: {editingFund.schemeCode}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-gray-500 uppercase ml-1 block mb-2">Invested Amount</label>
                    <input 
                      type="number" 
                      className="input-field" 
                      value={editingFund.investedAmount}
                      onChange={(e) => setEditingFund({ ...editingFund, investedAmount: parseFloat(e.target.value) })}
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-gray-500 uppercase ml-1 block mb-2">Units</label>
                    <input 
                      type="number" 
                      step="0.001"
                      className="input-field"
                      value={editingFund.units}
                      onChange={(e) => setEditingFund({ ...editingFund, units: parseFloat(e.target.value) })}
                    />
                  </div>
                </div>

                <button 
                  type="submit" 
                  className="w-full btn-primary py-4 rounded-2xl text-lg font-bold"
                >
                  Save Changes
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MutualFunds;
