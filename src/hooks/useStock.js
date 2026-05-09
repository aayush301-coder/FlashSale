import { useState, useEffect, use } from "react";

export default function useStock(initialSold, totalStock) {
  const [sold, setSold] = useState(initialSold);

  useEffect(() => {
    const interval = setInterval(() => {
        setSold(prev => Math.min(prev+1, totalStock));
}, 5000);
    return () => clearInterval(interval);
  }, [totalStock]);

  return {
    sold,
    stockLeft: totalStock - sold,
    percentage: (sold / totalStock) * 100,
    setSold,
  }
}