import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  PiggyBank, 
  Plus, 
  Trash2, 
  Edit2, 
  Calendar, 
  Percent, 
  ChevronRight,
  TrendingUp,
  X,
  CreditCard
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { cn } from '../lib/utils';
import { FD } from '../types';
import { format, addMonths, differenceInMonths } from 'date-fns';

const FDPage: React.FC = () => {
  const { data, addFD, updateFD, deleteFD } = usePortfolio();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingFd, setEditingFd] = useState<FD | null>(null);

  const [fdForm, setFdForm] = useState({
    bankName: '',
    principal: '',
    interestRate: '',
    tenureMonths: '',
    startDate: format(new Date(), 'yyyy-MM-dd')
  });

  const calculateMaturity = (principal: number, rate: number, months: number, startDate: string) => {
    const years = months / 12;
    const interest = (principal * rate * years) / 100;
    const maturityAmount = principal + interest;
    const maturityDate = format(addMonths(new Date(startDate), months), 'yyyy-MM-dd');
    return { maturityAmount, maturityDate };
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const { maturityAmount, maturityDate } = calculateMaturity(
      parseFloat(fdForm.principal),
      parseFloat(fdForm.interestRate),
      parseInt(fdForm.tenureMonths),
      fdForm.startDate
    );

    const fd: FD = {
      id: editingFd?.id || Math.random().toString(36).substr(2, 9),
      bankName: fdForm.bankName,
      principal: parseFloat(fdForm.principal),
      interestRate: parseFloat(fdForm.interestRate),
      tenureMonths: parseInt(fdForm.tenureMonths),
      startDate: fdForm.startDate,
      maturityDate,
      maturityAmount
    };

    if (editingFd) {
      await updateFD(editingFd.id, fd);
    } else {
      await addFD(fd);
    }
    closeModal();
  };

  const openModal = (fd?: FD) => {
    if (fd) {
      setEditingFd(fd);
      setFdForm({
        bankName: fd.bankName,
        principal: fd.principal.toString(),
        interestRate: fd.interestRate.toString(),
        tenureMonths: fd.tenureMonths.toString(),
        startDate: fd.startDate
      });
    } else {
      setEditingFd(null);
      setFdForm({
        bankName: '',
        principal: '',
        interestRate: '',
        tenureMonths: '',
        startDate: format(new Date(), 'yyyy-MM-dd')
      });
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingFd(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center text-orange-500">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <PiggyBank />
            FD Portfolio
          </h2>
          <p className="text-sm text-gray-500">{data.fds.length} active deposits</p>
        </div>
        <button 
          onClick={() => openModal()}
          className="p-2 bg-orange-600 text-white rounded-xl shadow-lg shadow-orange-100 dark:shadow-none"
        >
          <Plus size={20} />
        </button>
      </div>

      <div className="space-y-4">
        {data.fds.map((fd) => {
          const isMatured = new Date(fd.maturityDate) < new Date();
          return (
            <motion.div layout key={fd.id} className="card relative overflow-hidden">
              <div className={cn(
                "absolute top-0 right-0 px-3 py-1 rounded-bl-xl text-[10px] font-bold uppercase",
                isMatured ? "bg-gray-100 text-gray-500" : "bg-green-100 text-green-600"
              )}>
                {isMatured ? "Matured" : "Active"}
              </div>

              <div className="flex justify-between items-start mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-orange-50 dark:bg-orange-900/10 rounded-2xl flex items-center justify-center text-orange-600">
                    <CreditCard size={24} />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">{fd.bankName}</h3>
                    <p className="text-xs text-gray-500">Fixed Deposit</p>
                  </div>
                </div>
                <div className="flex gap-1 mt-6">
                  <button onClick={() => openModal(fd)} className="p-1.5 text-gray-400 hover:text-indigo-600"><Edit2 size={16} /></button>
                  <button onClick={() => deleteFD(fd.id)} className="p-1.5 text-gray-400 hover:text-red-600"><Trash2 size={16} /></button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-[10px] text-gray-400 uppercase font-bold block mb-1">Principal</span>
                  <div className="text-xl font-bold">₹{fd.principal.toLocaleString('en-IN')}</div>
                </div>
                <div>
                  <span className="text-[10px] text-gray-400 uppercase font-bold block mb-1">Maturity Amount</span>
                  <div className="text-xl font-bold text-green-600 dark:text-green-400">₹{fd.maturityAmount.toLocaleString('en-IN')}</div>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-gray-50 dark:border-gray-700 grid grid-cols-2 gap-2 text-xs">
                <div className="flex items-center gap-2 text-gray-500">
                  <Percent size={14} className="text-orange-500" />
                  <span>{fd.interestRate}% for {fd.tenureMonths}m</span>
                </div>
                <div className="flex items-center gap-2 text-gray-500">
                  <Calendar size={14} className="text-orange-500" />
                  <span>Mat: {format(new Date(fd.maturityDate), 'dd MMM yyyy')}</span>
                </div>
              </div>
            </motion.div>
          );
        })}
        
        {data.fds.length === 0 && (
          <div className="py-20 flex flex-col items-center justify-center text-gray-400 gap-4">
            <PiggyBank size={48} className="opacity-20" />
            <p>No Fixed Deposits found</p>
          </div>
        )}
      </div>

      {/* Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={closeModal} />
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="relative w-full max-w-md bg-white dark:bg-gray-800 rounded-[32px] p-8 shadow-2xl">
              <h3 className="text-xl font-bold mb-6">{editingFd ? 'Edit' : 'Add'} Fixed Deposit</h3>
              <form onSubmit={handleSave} className="space-y-4">
                <div>
                  <label className="text-[10px] font-bold text-gray-500 uppercase ml-1 mb-1 block">Bank Name</label>
                  <input type="text" required placeholder="e.g. HDFC Bank" className="input-field" value={fdForm.bankName} onChange={e => setFdForm({...fdForm, bankName: e.target.value})} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-bold text-gray-500 uppercase ml-1 mb-1 block">Principal</label>
                    <input type="number" required placeholder="₹" className="input-field" value={fdForm.principal} onChange={e => setFdForm({...fdForm, principal: e.target.value})} />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-gray-500 uppercase ml-1 mb-1 block">Interest %</label>
                    <input type="number" step="0.1" required placeholder="%" className="input-field" value={fdForm.interestRate} onChange={e => setFdForm({...fdForm, interestRate: e.target.value})} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-bold text-gray-500 uppercase ml-1 mb-1 block">Tenure (Months)</label>
                    <input type="number" required placeholder="m" className="input-field" value={fdForm.tenureMonths} onChange={e => setFdForm({...fdForm, tenureMonths: e.target.value})} />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-gray-500 uppercase ml-1 mb-1 block">Start Date</label>
                    <input type="date" required className="input-field" value={fdForm.startDate} onChange={e => setFdForm({...fdForm, startDate: e.target.value})} />
                  </div>
                </div>

                <div className="pt-6">
                  <button type="submit" className="w-full btn-primary py-4 rounded-2xl text-lg font-bold">Save FD</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default FDPage;
