const RAZORPAY_SRC = "https://checkout.razorpay.com/v1/checkout.js";

let loadPromise = null;

/**
 * Lazily injects the Razorpay Checkout script into the page and resolves once
 * `window.Razorpay` is available. Only ever loads the script once, no matter how
 * many times this is called (e.g. across repeated Buy Now clicks).
 */
export function loadRazorpayScript() {
  if (window.Razorpay) return Promise.resolve(true);
  if (loadPromise) return loadPromise;

  loadPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = RAZORPAY_SRC;
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => {
      loadPromise = null;
      reject(new Error("Could not load Razorpay checkout. Check your internet connection."));
    };
    document.body.appendChild(script);
  });

  return loadPromise;
}

export default loadRazorpayScript;
