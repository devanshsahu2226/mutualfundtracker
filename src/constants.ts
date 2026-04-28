export const GAS_API_URL = import.meta.env.VITE_GAS_API_URL || "https://script.google.com/macros/s/YOUR_WEB_APP_URL/exec";

export const APP_VERSION = "2.0";

export const DEFAULT_NIFTY_DATA = {
  symbol: "NIFTY 50",
  currentPrice: 24500.50,
  change: 150.25,
  changePercent: 0.62,
  updatedAt: new Date().toISOString()
};
