import paymentApi from "../api/paymentApi";
import orderApi from "../api/orderApi";
import { loadRazorpayScript } from "./loadRazorpayScript";

export async function payWithRazorpay(order, user) {
  await loadRazorpayScript();
  const res = await paymentApi.createRazorpayOrder(order._id);
  const { keyId, amount, currency, razorpayOrderId } = res.data;

  return new Promise((resolve) => {
    let settled = false;
    const finish = (result) => {
      if (settled) return;
      settled = true;
      resolve(result);
    };

    const rzp = new window.Razorpay({
      key: keyId,
      amount,
      currency,
      order_id: razorpayOrderId,
      name: "FlashMart",
      description: order.productSnapshot?.title || "FlashMart purchase",
      prefill: {
        name: user?.name || "",
        email: user?.email || "",
        contact: user?.phone || "",
      },
      theme: { color: "#facc15" },
      handler: async (response) => {
        try {
          const verifyRes = await paymentApi.verifyRazorpayPayment({
            orderId: order._id,
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
          });
          finish({ ok: true, order: verifyRes.data.order, message: verifyRes.message || "Payment successful!" });
        } catch (err) {
          finish({ ok: false, message: err.message || "We couldn't verify that payment." });
        }
      },
      modal: {
        ondismiss: async () => {
          try {
            await orderApi.cancel(order._id);
          } catch {
            /* best-effort release */
          }
          finish({ ok: false, message: "Payment was cancelled." });
        },
      },
    });

    rzp.on("payment.failed", (resp) => {
      finish({ ok: false, message: resp?.error?.description || "Payment failed. Please try again." });
    });

    rzp.open();
  });
}

export default payWithRazorpay;
