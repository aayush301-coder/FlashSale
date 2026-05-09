import "./UpcomingSales.css";
import { useSale } from "../../context/SaleContext";
import SaleCard from "./SaleCard";

export default function UpcomingSales() {
  const { upcomingSales } = useSale();

  return (
    <div className="upcoming-sales">
      <div className="upcoming-header">
        <h3 className="upcoming-title">UPCOMING SALES</h3>
        <button className="upcoming-view-all">View all</button>
      </div>
      <div className="upcoming-list">
        {upcomingSales.map(sale => (
          <SaleCard key={sale.id} sale={sale} />
        ))}
      </div>
    </div>
  );
}