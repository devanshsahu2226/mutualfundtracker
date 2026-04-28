import React, { useState, useEffect } from 'react';
import { 
  Home, 
  TrendingUp, 
  ShieldCheck, 
  PiggyBank, 
  Mail, 
  User as UserIcon, 
  LogOut, 
  RefreshCw,
  Moon,
  Sun,
  X,
  Lock,
  Settings
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import { usePortfolio } from '../context/PortfolioContext';
import { APP_VERSION } from '../constants';
import { cn } from '../lib/utils';

interface LayoutProps {
  children: React.ReactNode;
  currentPage: string;
  onPageChange: (page: string) => void;
}

const Layout: React.FC<LayoutProps> = ({ children, currentPage, onPageChange }) => {
  const { user, logout } = useAuth();
  const { refreshPortfolio, isLoading } = usePortfolio();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isDark, setIsDark] = useState(true);
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  const navItems = [
    { id: 'home', label: 'Dashboard', icon: Home },
    { id: 'mf', label: 'Mutual Funds', icon: TrendingUp },
    { id: 'nps', label: 'NPS Portfolio', icon: ShieldCheck },
    { id: 'fd', label: 'Fixed Deposits', icon: PiggyBank },
    { id: 'contact', label: 'Contact Us', icon: Mail },
  ];

  const handleLogout = () => {
    logout();
    setIsLogoutConfirmOpen(false);
    setIsProfileOpen(false);
  };

  return (
    <div className="min-h-screen bg-bg-primary text-text-primary flex overflow-hidden">
      {/* Sidebar - Desktop */}
      <aside className="hidden lg:flex w-64 bg-bg-card border-r border-border-subtle flex-col shrink-0">
        <div className="p-6 text-xl font-bold text-primary-mf tracking-tight border-b border-border-subtle">
          Tracker.io
        </div>
        <nav className="flex-1 mt-6 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onPageChange(item.id)}
                className={cn(
                  "nav-item-sidebar w-full text-left",
                  isActive && "nav-item-active"
                )}
              >
                <Icon size={18} strokeWidth={isActive ? 2.5 : 2} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
        <div 
          onClick={() => setIsProfileOpen(true)}
          className="p-6 border-t border-border-subtle cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 transition-colors flex items-center gap-3"
        >
          <div className="w-8 h-8 rounded-full bg-primary-mf flex items-center justify-center text-white font-bold text-xs uppercase">
            {user?.username?.[0]}
          </div>
          <span className="text-sm font-medium text-text-muted italic">@{user?.username}</span>
        </div>
      </aside>

      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-bg-primary border-b border-border-subtle px-6 flex items-center justify-between shrink-0">
          <div>
            <h1 className="font-bold text-base lg:text-lg text-text-primary">
              {currentPage === 'home' ? `Good morning, ${user?.username} 👋` : navItems.find(i => i.id === currentPage)?.label}
            </h1>
            {currentPage === 'home' && (
              <p className="text-[10px] text-text-muted mt-0.5 uppercase tracking-wider">
                Last updated: {new Date().toLocaleDateString('en-GB')}
              </p>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button 
              onClick={refreshPortfolio}
              disabled={isLoading}
              className="px-3 py-1.5 bg-bg-card border border-border-subtle rounded-lg text-xs font-medium hover:bg-black/5 dark:hover:bg-white/5 transition-all flex items-center gap-2"
            >
              <RefreshCw size={14} className={cn(isLoading && "animate-spin text-primary-mf")} />
              <span className="hidden sm:inline text-text-primary">Refresh</span>
            </button>
            <button 
              className="lg:hidden w-8 h-8 rounded-full bg-primary-mf flex items-center justify-center text-white font-bold text-xs uppercase shadow-lg shadow-primary-mf/20"
              onClick={() => setIsProfileOpen(true)}
            >
              {user?.username?.[0]}
            </button>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto bg-bg-primary relative">
          <div className="max-w-6xl mx-auto p-4 lg:p-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentPage}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.15 }}
              >
                {children}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>

        {/* Bottom Navigation - Mobile Only */}
        <nav className="lg:hidden h-16 bg-bg-card border-t border-border-subtle shrink-0 px-4 flex items-center justify-around">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onPageChange(item.id)}
                className={cn(
                  "p-2 rounded-xl transition-all flex flex-col items-center gap-0.5",
                  isActive ? "text-primary-mf scale-110" : "text-text-muted"
                )}
              >
                <Icon size={22} strokeWidth={isActive ? 2.5 : 2} />
              </button>
            );
          })}
        </nav>
      </div>

      {/* Profile Modal */}
      <AnimatePresence>
        {isProfileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsProfileOpen(false)}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 bottom-0 w-[85%] max-w-md bg-white dark:bg-gray-800 z-[60] shadow-2xl p-6 overflow-y-auto"
            >
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-xl font-bold">Profile</h2>
                <button onClick={() => setIsProfileOpen(false)} className="p-2">
                  <X size={24} />
                </button>
              </div>

              <div className="flex flex-col items-center mb-8">
                <div className="w-20 h-20 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center text-3xl font-bold text-indigo-600 dark:text-indigo-400 mb-4">
                  {user?.username?.[0]?.toUpperCase()}
                </div>
                <h3 className="text-xl font-bold">@{user?.username}</h3>
                <p className="text-gray-500 dark:text-gray-400">Hello! 👋</p>
              </div>

              <div className="mb-8">
                <div className="bg-bg-card border border-border-subtle p-5 rounded-2xl flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-text-muted uppercase font-bold block mb-1">Application Version</span>
                    <span className="text-lg font-bold text-primary-mf">{APP_VERSION}</span>
                  </div>
                  <div className="bg-primary-mf/10 p-2 rounded-lg">
                    <Settings className="text-primary-mf" size={20} />
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <button 
                  onClick={() => setIsDark(!isDark)}
                  className="w-full flex items-center justify-between p-4 bg-bg-card border border-border-subtle rounded-2xl hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                >
                  <div className="flex items-center gap-3 text-sm font-medium">
                    {isDark ? <Sun size={18} className="text-text-muted" /> : <Moon size={18} className="text-text-muted" />}
                    <span>Theme Mode</span>
                  </div>
                  <span className="text-xs font-bold text-primary-mf uppercase">{isDark ? 'Dark' : 'Light'}</span>
                </button>

                <button 
                  onClick={() => alert('Change Password feature coming soon!')}
                  className="w-full flex items-center justify-between p-4 bg-bg-card border border-border-subtle rounded-2xl hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                >
                  <div className="flex items-center gap-3 text-sm font-medium">
                    <Lock size={18} className="text-text-muted" />
                    <span>Change Password</span>
                  </div>
                  <Settings size={14} className="text-text-muted" />
                </button>

                <button 
                  onClick={() => {
                    setIsProfileOpen(false);
                    onPageChange('contact');
                  }}
                  className="w-full flex items-center justify-between p-4 bg-bg-card border border-border-subtle rounded-2xl hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                >
                  <div className="flex items-center gap-3 text-sm font-medium">
                    <Mail size={18} className="text-text-muted" />
                    <span>Contact Support</span>
                  </div>
                  <RefreshCw size={14} className="text-text-muted" />
                </button>

                <button 
                  onClick={() => setIsLogoutConfirmOpen(true)}
                  className="w-full flex items-center justify-between p-4 bg-red-500/10 border border-red-500/20 text-red-500 rounded-2xl hover:bg-red-500/20 transition-colors"
                >
                  <div className="flex items-center gap-3 text-sm font-bold">
                    <LogOut size={18} />
                    <span>Logout Account</span>
                  </div>
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Logout Confirmation Modal */}
      <AnimatePresence>
        {isLogoutConfirmOpen && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/50 backdrop-blur-sm"
              onClick={() => setIsLogoutConfirmOpen(false)}
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-sm bg-white dark:bg-gray-800 rounded-3xl p-6 shadow-2xl"
            >
              <h3 className="text-xl font-bold mb-2">Logout?</h3>
              <p className="text-gray-500 dark:text-gray-400 mb-6">Are you sure you want to log out of your account?</p>
              <div className="flex gap-4">
                <button 
                  onClick={() => setIsLogoutConfirmOpen(false)}
                  className="flex-1 py-3 px-4 rounded-xl font-medium bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleLogout}
                  className="flex-1 py-3 px-4 rounded-xl font-medium bg-red-600 text-white hover:bg-red-700 transition-colors"
                >
                  Logout
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Layout;
