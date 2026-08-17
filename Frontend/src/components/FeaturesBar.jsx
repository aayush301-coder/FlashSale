import { Fragment } from "react";
import "./FeaturesBar.css";
import { FEATURES } from "../constants/mockData";

export default function FeaturesBar() {
  return (
    <div className="features-bar" id="how-it-works">
      {FEATURES.map((feature, i) => (
        <Fragment key={feature.title}>
          <div className="feature-item">
            <img src={feature.icon} alt={feature.title} className="feature-icon" />
            <div className="feature-text">
              <span className="feature-title">{feature.title}</span>
              <span className="feature-subtitle">{feature.subtitle}</span>
            </div>
          </div>
          {i < FEATURES.length - 1 && <div className="feature-divider" />}
        </Fragment>
      ))}
    </div>
  );
}
