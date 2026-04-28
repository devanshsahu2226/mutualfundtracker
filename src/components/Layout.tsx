import React, { useState, useEffect } from "react";
import {
  Home,
  TrendingUp,
  ShieldCheck,
  PiggyBank,
  Mail,
  LogOut,
  RefreshCw,
  Moon,
  Sun,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { usePortfolio } from "../context/PortfolioContext";
import { cn } from "../lib/utils";

interface LayoutProps {
  children: React.ReactNode;
  currentPage: string;
  onPageChange: (page: string) => void;
}

const Layout: React.FC<LayoutProps> = ({
  children,
  currentPage,
  onPageChange,
}) => {
  const { user, logout } = useAuth();
  const { refreshPortfolio, isLoading } = usePortfolio();

  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
  }, [isDark]);

  const navItems = [
    { id: "home", label: "Dashboard", icon: Home },
    { id: "mf", label: "Mutual Funds", icon: TrendingUp },
    { id: "nps", label: "NPS Portfolio", icon: ShieldCheck },
    { id: "fd", label: "Fixed Deposits", icon: PiggyBank },
    { id: "contact", label: "Contact", icon: Mail },
  ];

  const handleLogout = () => {
    logout();
    setIsProfileOpen(false);
  };

  return (
    <div className="h-screen flex bg-bg-primary text-text-primary overflow-hidden">
      {/* Sidebar */}
      <aside className="hidden lg:flex w-64 bg-bg-card border-r flex-col">
        <div className="p-6 font-bold border-b">Tracker.io</div>

        <nav className="flex-1 p-2 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = currentPage === item.id;

            return (
              <button
                key={item.id}
                onClick={() => onPageChange(item.id)}
                className={cn(
                  "w-full flex items-center gap-2 p-2 rounded",
                  active && "bg-black/10"
                )}
              >
                <Icon size={18} />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div
          className="p-4 border-t cursor-pointer"
          onClick={() => setIsProfileOpen(true)}
        >
          @{user?.username}
        </div>
      </aside>

      {/* Right side */}
      <div className="flex-1 flex flex-col h-full">
        {/* Header */}
        <header className="h-14 flex items-center justify-between px-4 border-b sticky top-0 bg-bg-primary z-10">
          <h1 className="font-bold">
            {currentPage === "home"
              ? `Hello, ${user?.username}`
              : currentPage}
          </h1>

          <div className="flex gap-2">
            <button onClick={refreshPortfolio} disabled={isLoading}>
              <RefreshCw size={16} className={cn(isLoading && "animate-spin")} />
            </button>

            <button onClick={() => setIsDark(!isDark)}>
              {isDark ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto p-4">
          {children}
        </main>

        {/* Bottom nav - Mobile */}
        <nav className="lg:hidden h-14 flex justify-around items-center border-t">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = currentPage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onPageChange(item.id)}
                className={cn(active && "text-blue-500")}
              >
                <Icon size={20} />
              </button>
            );
          })}
        </nav>
      </div>

      {/* Profile Panel */}
      {isProfileOpen && (
        <div className="fixed inset-0 bg-black/40 flex justify-end z-50">
          <div className="w-72 bg-bg-card dark:bg-gray-800 p-4 h-full shadow-xl">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-bold">Profile</h3>
              <button 
                onClick={() => setIsProfileOpen(false)}
                className="p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-2">
              <p className="text-sm text-gray-500">Signed in as</p>
              <p className="font-medium">@{user?.username}</p>
            </div>

            <div className="mt-6 pt-4 border-t">
              <button 
                onClick={handleLogout}
                className="w-full flex items-center gap-2 p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded"
              >
                <LogOut size={16} />
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Layout;