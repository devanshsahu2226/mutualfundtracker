import React, { createContext, useContext, useState, useEffect } from 'react';
import { PortfolioData, MutualFund, NPSAsset, FD } from '../types';
import ApiService from '../services/apiService';
import { useAuth } from './AuthContext';

interface PortfolioContextType {
  data: PortfolioData;
  isLoading: boolean;
  refreshPortfolio: () => Promise<void>;
  updatePortfolio: (newData: Partial<PortfolioData>) => Promise<void>;
  addMutualFund: (fund: MutualFund) => Promise<void>;
  updateMutualFund: (id: string, updates: Partial<MutualFund>) => Promise<void>;
  deleteMutualFund: (id: string) => Promise<void>;
  addFD: (fd: FD) => Promise<void>;
  updateFD: (id: string, updates: Partial<FD>) => Promise<void>;
  deleteFD: (id: string) => Promise<void>;
  updateNPS: (assets: NPSAsset[]) => Promise<void>;
}

const PortfolioContext = createContext<PortfolioContextType | undefined>(undefined);

const INITIAL_DATA: PortfolioData = {
  mutualFunds: [],
  npsAssets: [],
  fds: [],
};

export const PortfolioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<PortfolioData>(INITIAL_DATA);
  const [isLoading, setIsLoading] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      loadPortfolio();
    } else {
      setData(INITIAL_DATA);
    }
  }, [user]);

  const refreshPortfolio = async () => {
    if (!user) return;
    setIsLoading(true);
    try {
      const response = await ApiService.loadPortfolio(user.username);
      if (response.success && response.portfolio) {
        let currentPortfolio = response.portfolio;

        // Fetch latest NAVs for all Mutual Funds
        const updatedMFs = await Promise.all(currentPortfolio.mutualFunds.map(async (mf) => {
          try {
            const navData = await (await import('../services/mfService')).fetchMFNav(mf.schemeCode);
            return { 
              ...mf, 
              nav: navData.nav, 
              navDate: navData.date,
              lastUpdated: new Date().toISOString()
            };
          } catch (e) {
            console.error(`Failed to refresh NAV for ${mf.name}`, e);
            return mf;
          }
        }));

        // Fetch latest NAVs for all NPS Assets
        const updatedNPS = await Promise.all(currentPortfolio.npsAssets.map(async (nps) => {
          try {
            const navData = await (await import('../services/mfService')).fetchNPSNav(nps.schemeCode);
            return { 
              ...nps, 
              nav: navData.nav, 
              navDate: navData.date
            };
          } catch (e) {
            console.error(`Failed to refresh NPS for ${nps.schemeCode}`, e);
            return nps;
          }
        }));

        const finalData: PortfolioData = {
          ...currentPortfolio,
          mutualFunds: updatedMFs,
          npsAssets: updatedNPS
        };

        setData(finalData);
        // Persist the updated NAVs to the backend
        await ApiService.savePortfolio(user.username, finalData);
      }
    } catch (error) {
      console.error('Failed to load portfolio:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadPortfolio = async () => {
    if (!user) return;
    setIsLoading(true);
    try {
      const response = await ApiService.loadPortfolio(user.username);
      if (response.success && response.portfolio) {
        setData(response.portfolio);
      }
    } catch (error) {
      console.error('Failed to load portfolio:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const saveToBackend = async (newData: PortfolioData) => {
    if (!user) return;
    try {
      await ApiService.savePortfolio(user.username, newData);
    } catch (error) {
      console.error('Failed to save portfolio:', error);
    }
  };

  const updatePortfolio = async (newData: Partial<PortfolioData>) => {
    const updated = { ...data, ...newData };
    setData(updated);
    await saveToBackend(updated);
  };

  const addMutualFund = async (fund: MutualFund) => {
    const updated = { ...data, mutualFunds: [...data.mutualFunds, fund] };
    setData(updated);
    await saveToBackend(updated);
  };

  const updateMutualFund = async (id: string, updates: Partial<MutualFund>) => {
    const updated = {
      ...data,
      mutualFunds: data.mutualFunds.map(f => f.id === id ? { ...f, ...updates } : f)
    };
    setData(updated);
    await saveToBackend(updated);
  };

  const deleteMutualFund = async (id: string) => {
    const updated = {
      ...data,
      mutualFunds: data.mutualFunds.filter(f => f.id !== id)
    };
    setData(updated);
    await saveToBackend(updated);
  };

  const addFD = async (fd: FD) => {
    const updated = { ...data, fds: [...data.fds, fd] };
    setData(updated);
    await saveToBackend(updated);
  };

  const updateFD = async (id: string, updates: Partial<FD>) => {
    const updated = {
      ...data,
      fds: data.fds.map(f => f.id === id ? { ...f, ...updates } : f)
    };
    setData(updated);
    await saveToBackend(updated);
  };

  const deleteFD = async (id: string) => {
    const updated = {
      ...data,
      fds: data.fds.filter(f => f.id !== id)
    };
    setData(updated);
    await saveToBackend(updated);
  };

  const updateNPS = async (assets: NPSAsset[]) => {
    const updated = { ...data, npsAssets: assets };
    setData(updated);
    await saveToBackend(updated);
  };

  return (
    <PortfolioContext.Provider value={{
      data,
      isLoading,
      refreshPortfolio,
      updatePortfolio,
      addMutualFund,
      updateMutualFund,
      deleteMutualFund,
      addFD,
      updateFD,
      deleteFD,
      updateNPS
    }}>
      {children}
    </PortfolioContext.Provider>
  );
};

export const usePortfolio = () => {
  const context = useContext(PortfolioContext);
  if (context === undefined) {
    throw new Error('usePortfolio must be used within a PortfolioProvider');
  }
  return context;
};
