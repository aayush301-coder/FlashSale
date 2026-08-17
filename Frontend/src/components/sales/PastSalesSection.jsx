import "./PastSalesSection.css";

const PAST_SALES = [
  {
    id: 101,
    title: "OnePlus Nord Buds 2",
    price: 1999,
    originalPrice: 3299,
    image: "/images/buds.webp",
    soldOutIn: "3 mins",
  },
  {
    id: 102,
    title: "Fire-Boltt Ninja Call Pro Plus",
    price: 1199,
    originalPrice: 2999,
    image: "/images/smartwatch.jpeg",
    soldOutIn: "1.5 mins",
  },
  {
    id: 103,
    title: "JBL Go 3 Wireless Speaker",
    price: 1799,
    originalPrice: 3999,
    image: "/images/speaker.jpeg",
    soldOutIn: "4 mins",
  },
  {
    id: 104,
    title: "Mi 10000mAh Pocket Power Bank",
    price: 799,
    originalPrice: 1599,
    image: "/images/powerbank.jpeg",
    soldOutIn: "45 secs",
  },
];

export default function PastSalesSection() {
  return (
    <div className="past-sales-section" id="past-sales">
      <h3 className="past-sales-title">
        <span>⚡</span> PAST FLASH SALES (ENDED)
      </h3>
      <div className="past-sales-grid">
        {PAST_SALES.map((sale) => (
          <div key={sale.id} className="past-sale-card">
            <span className="past-sale-badge">Sold in {sale.soldOutIn}</span>
            <img src={sale.image} alt={sale.title} className="past-sale-img" />
            <p className="past-sale-name">{sale.title}</p>
            <div className="past-sale-prices">
              <span className="past-sale-deal">₹{sale.price}</span>
              <span className="past-sale-orig">₹{sale.originalPrice}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
