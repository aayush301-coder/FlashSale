import { createContext, useContext, useState, useEffect } from "react";
import { CURRENT_SALE, UPCOMING_SALES } from "../constants/mockData";
import useStock from "../hooks/useStock";

const SaleContext = createContext(null);

export function SaleProvider({ children }) {
  const [currentSale, setCurrentSale] = useState(CURRENT_SALE);
  const [upcomingSales, setUpcomingSales] = useState(UPCOMING_SALES);
  const [loading, setLoading] = useState(false);

  const { sold, stockLeft, percentage, setSold } = useStock(
    currentSale.initialSold,
    currentSale.totalStock
  );

  const [currentBuyers, setCurrentBuyers] = useState(currentSale.initialBuyers);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentBuyers(prev => Math.max(50, prev + Math.floor(Math.random() * 7) - 3));
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <SaleContext.Provider
      value={{
        currentSale,
        upcomingSales,
        sold,
        stockLeft,
        percentage,
        currentBuyers,
        loading,
        setSold,
        setCurrentSale,
        setUpcomingSales,
      }}
    >
      {children}
    </SaleContext.Provider>
  );
}

export function useSale() {
  return useContext(SaleContext);
}