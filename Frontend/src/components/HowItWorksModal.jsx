import "./HowItWorksModal.css";

export default function HowItWorksModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div className="how-it-works-modal-overlay" onClick={onClose}>
      <div className="how-it-works-modal-card" onClick={(e) => e.stopPropagation()}>
        <button className="how-it-works-close" onClick={onClose}>
          ✕
        </button>
        <h2 className="how-it-works-title">⚡ How FlashMart Works</h2>
        <p className="how-it-works-subtitle">
          Grab high-demand tech products at unmatchable prices before stock runs out.
        </p>

        <div className="how-steps-grid">
          <div className="how-step-card">
            <div className="how-step-num">STEP 1</div>
            <h4 className="how-step-heading">Watch the Clock</h4>
            <p className="how-step-desc">
              Sales launch at scheduled times with limited inventory. Set reminders so you don't miss out!
            </p>
          </div>
          <div className="how-step-card">
            <div className="how-step-num">STEP 2</div>
            <h4 className="how-step-heading">Instant Stock Lock</h4>
            <p className="how-step-desc">
              When you click Buy Now, item stock is atomically reserved for your checkout attempt.
            </p>
          </div>
          <div className="how-step-card">
            <div className="how-step-num">STEP 3</div>
            <h4 className="how-step-heading">1-Per-Customer Cap</h4>
            <p className="how-step-desc">
              Strict per-user quotas ensure real buyers get equal opportunity without scalper bots.
            </p>
          </div>
          <div className="how-step-card">
            <div className="how-step-num">STEP 4</div>
            <h4 className="how-step-heading">Fast Delivery</h4>
            <p className="how-step-desc">
              Orders are immediately confirmed and dispatched via our high-speed fulfillment network.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
