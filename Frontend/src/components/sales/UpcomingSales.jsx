import { useState } from "react";
import "./UpcomingSales.css";
import { useSale } from "../../context/SaleContext";
import SaleCard from "./SaleCard";

export default function UpcomingSales() {
  const { upcomingSales } = useSale();
  const [expanded, setExpanded] = useState(false);

  const displayedSales = expanded ? upcomingSales : upcomingSales.slice(0, 4);

  return (
    <div className="upcoming-sales" id="upcoming-sales">
      <div className="upcoming-header">
        <h3 className="upcoming-title">UPCOMING SALES</h3>
        {upcomingSales.length > 2 && (
          <button className="upcoming-view-all" onClick={() => setExpanded((e) => !e)}>
            {expanded ? "Show less" : `View all (${upcomingSales.length})`}
          </button>
        )}
      </div>
      <div className="upcoming-list">
        {displayedSales.map((sale) => (
          <SaleCard key={sale.id} sale={sale} />
        ))}
      </div>
    </div>
  );
}
