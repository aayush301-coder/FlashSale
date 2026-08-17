import "./ProductSection.css";
import { useSale } from "../../context/SaleContext";
import ProductDisplay from "./ProductDisplay";
import ProductDetails from "./ProductDetails";
import StockPanel from "./StockPanel";
import StatsBar from "../StatsBar";
import FeaturesBar from "../FeaturesBar";

export default function ProductSection() {
  const { currentSale, sold, stockLeft, percentage, currentBuyers } = useSale();

  return (
    <div className="product-section" id="product-section">
      <div className="product-top">
        <ProductDisplay image={currentSale.image} />
        <ProductDetails
          title={currentSale.title}
          subtitle={currentSale.subtitle}
          rating={currentSale.rating}
          reviews={currentSale.reviews}
          price={currentSale.price}
          originalPrice={currentSale.originalPrice}
          discount={currentSale.discount}
          description={currentSale.description}
          specs={currentSale.specs}
        />
        <StockPanel
          stockLeft={stockLeft}
          sold={sold}
          totalStock={currentSale.totalStock}
          maxPerUser={currentSale.maxPerUser}
          percentage={percentage}
        />
      </div>
      <StatsBar
        totalStock={currentSale.totalStock}
        sold={sold}
        currentBuyers={currentBuyers}
      />
      <FeaturesBar />
    </div>
  );
}
