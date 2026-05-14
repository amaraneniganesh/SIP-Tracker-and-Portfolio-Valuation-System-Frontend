"use client";

import { createContext, useContext, useState, useEffect, useCallback } from "react";

const MarketDataContext = createContext();

export function MarketDataProvider({ children }) {
  const [funds, setFunds] = useState([]);
  const [isLoadingMarketData, setIsLoadingMarketData] = useState(true);

  const fetchMarketData = useCallback(async () => {
    try {
      setIsLoadingMarketData(true);
      const res = await fetch('/api/funds');
      const data = await res.json();
      setFunds(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error fetching market data:", err);
      setFunds([]);
    } finally {
      setIsLoadingMarketData(false);
    }
  }, []);

  useEffect(() => {
    fetchMarketData();
  }, [fetchMarketData]);

  return (
    <MarketDataContext.Provider value={{ funds, isLoadingMarketData, fetchMarketData }}>
      {children}
    </MarketDataContext.Provider>
  );
}

export function useMarketData() {
  return useContext(MarketDataContext);
}
