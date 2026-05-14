"use client";

import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useAuth } from "./AuthContext";

const PortfolioContext = createContext();

export function PortfolioProvider({ children }) {
  const { user } = useAuth();
  const [netWorth, setNetWorth] = useState(0);
  const [holdings, setHoldings] = useState([]);
  const [isLoadingPortfolio, setIsLoadingPortfolio] = useState(true);

  const fetchPortfolioData = useCallback(async () => {
    if (!user) {
      setNetWorth(0);
      setHoldings([]);
      setIsLoadingPortfolio(false);
      return;
    }

    try {
      setIsLoadingPortfolio(true);
      const [netWorthRes, holdingsRes] = await Promise.all([
        fetch(`/api/investors/${user.id}/networth`),
        fetch(`/api/investors/${user.id}/holdings`)
      ]);

      const netWorthData = await netWorthRes.json();
      const holdingsData = await holdingsRes.json();

      setNetWorth(Number(netWorthData.total_net_worth) || 0);
      setHoldings(Array.isArray(holdingsData) ? holdingsData : []);
    } catch (err) {
      console.error("Error fetching portfolio data:", err);
      setNetWorth(0);
      setHoldings([]);
    } finally {
      setIsLoadingPortfolio(false);
    }
  }, [user]);

  useEffect(() => {
    fetchPortfolioData();
  }, [fetchPortfolioData]);

  return (
    <PortfolioContext.Provider value={{ netWorth, holdings, isLoadingPortfolio, fetchPortfolioData }}>
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio() {
  return useContext(PortfolioContext);
}
