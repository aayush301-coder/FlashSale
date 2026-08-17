import { Link } from "react-router";
import "./CategoryStrip.css";

const CATEGORIES = [
  { key: "laptops", label: "Laptops" },
  { key: "mobiles", label: "Mobiles" },
  { key: "clothing", label: "Clothing" },
  { key: "shoes", label: "Shoes" },
  { key: "books", label: "Books" },
  { key: "audio", label: "Audio" },
  { key: "headphones", label: "Headphones" },
  { key: "wearables", label: "Wearables" },
];

export default function CategoryStrip() {
  return (
    <div className="category-strip">
      <div className="category-strip-header">
        <h2>Shop by category</h2>
        <Link to="/shop" className="category-strip-link">
          View all products →
        </Link>
      </div>
      <div className="category-strip-items">
        {CATEGORIES.map((c) => (
          <Link key={c.key} to={`/shop?category=${c.key}`} className="category-strip-chip">
            {c.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
