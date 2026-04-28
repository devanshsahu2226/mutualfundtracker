export interface User {
  username: string;
  joinedDate: string;
}

export interface MutualFund {
  id: string;
  schemeCode: string;
  name: string;
  investedAmount: number;
  units: number;
  nav: number;
  navDate: string;
  lastUpdated: string;
}

export interface NPSAsset {
  id: string;
  type: 'E' | 'C' | 'G';
  schemeCode: string;
  nav: number;
  navDate: string;
  allocationPercent: number;
  units: number;
  investedAmount: number;
}

export interface FD {
  id: string;
  bankName: string;
  principal: number;
  interestRate: number;
  tenureMonths: number;
  startDate: string;
  maturityDate: string;
  maturityAmount: number;
}

export interface PortfolioData {
  mutualFunds: MutualFund[];
  npsAssets: NPSAsset[];
  fds: FD[];
}

export interface MarketData {
  symbol: string;
  currentPrice: number;
  change: number;
  changePercent: number;
  updatedAt: string;
}
